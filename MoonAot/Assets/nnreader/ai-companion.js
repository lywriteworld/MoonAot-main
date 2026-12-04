/*
 * AI 伴读（PC 端电子书阅读器功能文档 · 最终版 实现）
 * ------------------------------------------------------------------
 * 运行在 readest 静态阅读器页面内，由 reader.html 注入。阅读器内核是预构建产物，
 * 本脚本不修改任何内核代码，只通过 foliate-view / getContents() 的 DOM 做旁路增强。
 *
 * 模块顺序：
 *   0 常量/默认配置   1 工具   2 持久化   3 阅读器适配（正文/锚点/截图/高亮）
 *   4 AI 请求链（去重/放弃/统计）   5 朗读引擎   6 图表讲解   7 理解与检索
 *   8 对话读书   9 UI（六个页签）   10 快捷键/无障碍/启动
 */
(function () {
  'use strict';
  if (window.__moonAiCompanion) return;
  window.__moonAiCompanion = true;

  /* ==================== 0. 常量与默认配置 ==================== */

  var S = {
    CONFIG: 'config', STATE: 'state', EXPLAIN: 'explain', CHAT: 'chat',
    PRESET: 'preset', PENDING: 'pending', SKIPS: 'skips', ROLEMAP: 'rolemap',
    HOTKEYS: 'hotkeys', SCRIPT: 'script', SUMMARY: 'summary'
  };
  var SCOPES = ['config', 'state', 'explain', 'chat', 'preset', 'pending', 'skips', 'rolemap', 'hotkeys', 'script', 'summary'];
  var CFG_KEY = 'main';

  var DEFAULT_CFG = {
    version: 1, language: 'zh',
    baseUrl: '', apiKey: '',
    models: { text: '', vision: '', tts: '' },
    modelPresets: [], activeModelPreset: '',
    temperature: 0.3, maxChars: 6000, timeoutSeconds: 60,
    useCloudTts: false, cloudVoice: 'alloy',
    rate: 1, pitch: 1, sentencePause: 120, paragraphPause: 320,
    voiceZh: '', voiceEn: '', gender: 'auto', mixedLang: true,
    highlight: true, follow: true, subtitle: true, subtitleFontSize: 16, highContrast: false,
    readScope: 'page',
    autoChart: false, chartDetail: 'brief', template: 'academic',
    customPrompt: '', activeScript: '',
    allowScreenshot: false, screenshotNoticeSeen: false,
    autoLimit: 1, prefetch: true, queueLimit: 2,
    termExplain: false, termWhitelist: '', termDetail: 'brief',
    pricePrompt: 0, priceCompletion: 0, monthlyThreshold: 0,
    presets: {}, activePresetName: '', bookOverrides: {},
    roleEnabled: false, roleVoices: {},
    searchMode: 'keyword'
  };

  var TEMPLATES = {
    academic: { label: '学术严谨', sys: '你是严谨的学术图表讲解员。措辞客观、术语准确，先给图表类型与主题，再讲趋势和结构，最后点出关键数值与结论。' },
    casual: { label: '口语通俗', sys: '你是亲切的伴读助手。用日常口语讲清这张图在说什么，少用术语，像给朋友讲解一样。' },
    story: { label: '故事生动', sys: '你是绘声绘色的说书人。用有画面感的语言把图表讲成一个小故事，但仍然忠于图中数据。' }
  };
  var DETAILS = {
    brief: '精简版：只讲主题、整体趋势、2~3 个关键数值和一句结论，控制在 120 字内。',
    full: '详细解读版：逐项说明数据系列、坐标轴与单位、图例、极值与异常点，再给趋势与结论，控制在 300 字内。'
  };
  var SYS_CHART_TAIL = '严禁虚构图中不存在的数值、单位或结论。若页面没有图表，只回答「NO_CHART」。若为扫描件，请先做 OCR 识别图中文字，再讲解。多张图表按阅读顺序分段，用【图表2】这样的标记分隔。输出纯文本，不要 Markdown 标题。';
  var SYS_CHAT = '你是这本书的伴读助手。只依据提供的书中上下文回答，不做无根据的延伸；若上下文不足以回答，明确说明。回答末尾用一行给出最相关的原文位置，格式：引用：<章节名> · 段落#<序号>。';
  var SYS_RERANK = '你是检索重排器。下面给出若干候选段落，请选出与问题最相关的 5 个，只输出编号，用英文逗号分隔，例如 3,1,7,2,9。不要输出其它文字。';

  var DEFAULT_HOTKEYS = {
    playPause: 'Alt+P', next: 'Alt+ArrowRight', prev: 'Alt+ArrowLeft',
    stop: 'Alt+S', explain: 'Alt+G', detail: 'Alt+D', subtitle: 'Alt+B'
  };
  var HOTKEY_LABELS = {
    playPause: '播放 / 暂停', next: '下一段', prev: '上一段', stop: '停止',
    explain: '触发 AI 读图', detail: '切换讲解详略', subtitle: '显示 / 隐藏字幕窗'
  };

  var I18N = {
    zh: {
      title: 'AI 伴读', read: '朗读', chart: '图表', understand: '理解', chat: '对话',
      settings: '设置', govern: '治理', play: '播放', pause: '暂停', prev: '上一段',
      next: '下一段', stop: '停止', close: '收起', open: '展开', save: '保存',
      reset: '恢复默认', refresh: '刷新', clear: '清空', export: '导出', import: '导入'
    },
    en: {
      title: 'AI Companion', read: 'Read', chart: 'Charts', understand: 'Insight', chat: 'Chat',
      settings: 'Settings', govern: 'Governance', play: 'Play', pause: 'Pause', prev: 'Prev',
      next: 'Next', stop: 'Stop', close: 'Collapse', open: 'Expand', save: 'Save',
      reset: 'Reset', refresh: 'Refresh', clear: 'Clear', export: 'Export', import: 'Import'
    }
  };

  var cfg = Object.assign({}, DEFAULT_CFG);
  var bookId = '';
  var bookMeta = { title: '', format: '' };
  var activeTab = 'read';
  var toastBox = null, panel = null, panelBody = null, subtitleWin = null, selPopup = null;
  var readLog = [];
  var currentAnchor = null;
  var prefetchCtl = null;
  var lastPageKey = '';
  var explainedTerms = {};
  var usageCache = null;

  /* ==================== 1. 通用工具 ==================== */

  function t(k) { return (I18N[cfg.language] || I18N.zh)[k] || k; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function hash(s) {
    var h = 2166136261, i;
    s = String(s || '');
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h.toString(36);
  }
  function cleanText(s) {
    return String(s || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .replace(/[ \t\u00a0]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
  function fmtDate(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function download(name, text, mime) {
    try {
      var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    } catch (e) { toast('导出失败：' + e.message, 'err'); }
  }
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'style') e.setAttribute('style', v);
      else if (k === 'value') e.value = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
      else e.setAttribute(k, v);
    });
    function append(c) {
      if (c == null) return;
      if (Array.isArray(c)) { c.forEach(append); return; }
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    (kids || []).forEach(append);
    return e;
  }
  function toast(msg, kind, ms) {
    if (!toastBox) {
      toastBox = h('div', { id: 'moon-ai-toasts', 'aria-live': 'polite' });
      document.body.appendChild(toastBox);
    }
    var d = h('div', { class: 'moon-ai-toast' + (kind ? ' ' + kind : ''), text: String(msg || '') });
    toastBox.appendChild(d);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 300); }, ms || 3800);
  }
  function btn(label, onClick, attrs) {
    return h('button', Object.assign({
      class: 'ai-btn', type: 'button', text: label, onclick: onClick, 'aria-label': label
    }, attrs || {}));
  }
  function section(title) { return h('div', { class: 'ai-sec-title', text: title }); }
  function row(label, control, hint) {
    return h('div', { class: 'ai-row' }, [
      h('label', { class: 'ai-label', text: label }), control,
      hint ? h('div', { class: 'ai-hint', text: hint }) : null
    ]);
  }
  function input(attrs) { return h('input', Object.assign({ class: 'ai-input', type: 'text' }, attrs || {})); }
  function select(options, value, onChange, attrs) {
    var s = h('select', Object.assign({ class: 'ai-select' }, attrs || {}));
    options.forEach(function (o) {
      var v = typeof o === 'string' ? o : o.value;
      var l = typeof o === 'string' ? o : o.label;
      s.appendChild(h('option', { value: v, text: l }));
    });
    s.value = value;
    if (onChange) s.addEventListener('change', function () { onChange(s.value); });
    return s;
  }
  function checkbox(label, checked, onChange, attrs) {
    var cb = h('input', Object.assign({ type: 'checkbox', class: 'ai-check' }, attrs || {}));
    cb.checked = !!checked;
    cb.addEventListener('change', function () { onChange(cb.checked); });
    return h('label', { class: 'ai-check-row' }, [cb, h('span', { text: label })]);
  }
  function slider(min, max, step, value, onInput, onChange, attrs) {
    var r = h('input', Object.assign({
      type: 'range', class: 'ai-range', min: min, max: max, step: step, value: value
    }, attrs || {}));
    if (onInput) r.addEventListener('input', function () { onInput(Number(r.value)); });
    if (onChange) r.addEventListener('change', function () { onChange(Number(r.value)); });
    return r;
  }
  function debounce(fn, ms) {
    var timer = null;
    return function () {
      var args = arguments, self = this;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { timer = null; fn.apply(self, args); }, ms);
    };
  }

  /* ==================== 2. 持久化（离线优先 + 崩溃恢复） ==================== */

  var DB = {};
  var pendingKeys = {};
  var MIRROR_KEY = 'moonai-mirror-v1';

  function kOf(scope, key) { return scope + '|' + key; }
  function mirrorSave() { try { localStorage.setItem(MIRROR_KEY, JSON.stringify(DB)); } catch (e) { /* 超出配额时忽略 */ } }
  function mirrorLoad() { try { return JSON.parse(localStorage.getItem(MIRROR_KEY) || '{}') || {}; } catch (e) { return {}; } }

  var store = {
    get: function (scope, key, def) {
      var v = DB[kOf(scope, key)];
      return v === undefined ? def : v;
    },
    set: function (scope, key, val) {
      DB[kOf(scope, key)] = val;
      mirrorSave();
      pendingKeys[kOf(scope, key)] = { scope: scope, key: key };
      scheduleFlush();
    },
    del: function (scope, key) {
      delete DB[kOf(scope, key)];
      mirrorSave();
      fetch('/api/ai/store?scope=' + encodeURIComponent(scope) + '&key=' + encodeURIComponent(key), { method: 'DELETE' }).catch(function () { });
    },
    list: function (scope) {
      var out = [], pre = scope + '|';
      Object.keys(DB).forEach(function (k) { if (k.indexOf(pre) === 0) out.push({ key: k.slice(pre.length), value: DB[k] }); });
      return out;
    }
  };

  function flushOne(scope, key, keepalive) {
    var raw = DB[kOf(scope, key)];
    if (raw === undefined) return;
    return fetch('/api/ai/store', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope: scope, key: key, value: JSON.stringify(raw) }),
      keepalive: !!keepalive
    }).then(function (r) { if (r.ok) delete pendingKeys[kOf(scope, key)]; }).catch(function () { });
  }

  var flushScheduled = false;
  function scheduleFlush() {
    if (flushScheduled) return;
    flushScheduled = true;
    setTimeout(function () {
      flushScheduled = false;
      Object.keys(pendingKeys).slice(0, 40).forEach(function (k) {
        var p = pendingKeys[k]; flushOne(p.scope, p.key, false);
      });
    }, 350);
  }
  function flushAll() {
    Object.keys(pendingKeys).forEach(function (k) {
      var p = pendingKeys[k]; flushOne(p.scope, p.key, true);
    });
  }

  function decodeValue(v) { try { return JSON.parse(v); } catch (e) { return null; } }

  function initStore() {
    var mirror = mirrorLoad();
    Object.keys(mirror).forEach(function (k) { DB[k] = mirror[k]; });
    fetch('/api/ai/ping').then(function (r) { return r.json(); }).then(function () {
      return Promise.all(SCOPES.map(function (scope) {
        return fetch('/api/ai/store/list?scope=' + scope).then(function (r) { return r.json(); })
          .then(function (d) {
            ((d && d.items) || []).forEach(function (it) {
              var v = decodeValue(it.value);
              if (v !== null) DB[kOf(it.scope, it.key)] = v;
            });
          }).catch(function () { });
      }));
    }).then(function () {
      // 服务端可用时把本地镜像回灌，保证异常退出后的数据不丢（F-04）。
      Object.keys(DB).forEach(function (k) {
        var i = k.indexOf('|');
        pendingKeys[k] = { scope: k.slice(0, i), key: k.slice(i + 1) };
      });
      mirrorSave();
      scheduleFlush();
      applyConfig();
      renderTab();
    }).catch(function () {
      applyConfig();
      renderTab();
      toast('AI 数据服务不可用，已切换到本地离线镜像', 'warn');
    });
  }

  function applyConfig() {
    var saved = store.get(S.CONFIG, CFG_KEY, null);
    cfg = Object.assign({}, DEFAULT_CFG, saved || {});
    cfg.models = Object.assign({}, DEFAULT_CFG.models, (saved && saved.models) || {});
    cfg.bookOverrides = (saved && saved.bookOverrides) || {};
    var ov = cfg.bookOverrides[bookId];
    if (ov && ov.fields) Object.assign(cfg, ov.fields); // D-01：本书单独配置的项优先
    applyI18n();
  }
  function saveConfig() {
    store.set(S.CONFIG, CFG_KEY, cfg);
    applyI18n();
  }

  /* ==================== 3. 阅读器适配层 ==================== */

  function getView() { return document.querySelector('foliate-view'); }

  function iframeDocs(v) {
    var docs = [], seen = {};
    function add(d) { if (d && d.body && !seen[d]) { seen[d] = 1; docs.push(d); } }
    var targets = [v, v && v.renderer];
    targets.forEach(function (o) {
      if (!o || typeof o.getContents !== 'function') return;
      try {
        var cs = o.getContents() || [];
        cs.forEach(function (c) { add(c && (c.doc || c.document || c.contentDocument)); });
      } catch (e) { }
    });
    if (!docs.length && v) {
      var ifr = v.querySelectorAll ? v.querySelectorAll('iframe') : [];
      for (var i = 0; i < ifr.length; i++) { try { add(ifr[i].contentDocument); } catch (e) { } }
    }
    if (!docs.length && v && v.shadowRoot) docs.push(v.shadowRoot);
    return docs;
  }

  function pageText() {
    var v = getView();
    if (!v) return '';
    var parts = [];
    iframeDocs(v).forEach(function (d) {
      var txt = (d.body && d.body.innerText) || (d.textContent) || '';
      if (txt) parts.push(txt);
    });
    if (!parts.length) {
      try {
        var loc = v.lastLocation || (v.renderer && v.renderer.lastLocation);
        if (loc && loc.range) parts.push(loc.range.toString());
      } catch (e) { }
    }
    return cleanText(parts.join('\n')).slice(0, 14000);
  }

  function chapterName() {
    var v = getView();
    try {
      var b = v && v.book, r = v && v.renderer;
      if (b && b.sections && r && typeof r.index === 'number') {
        var s = b.sections[r.index];
        if (s) return cleanText(s.label || s.title || '阅读页').slice(0, 60);
      }
    } catch (e) { }
    var hd = document.querySelector('header, .chapter-title, [class*="chapter"]');
    return hd ? cleanText(hd.textContent).slice(0, 60) : '阅读页';
  }

  function anchorFor(text) {
    return {
      bookId: bookId, chapter: chapterName(), fp: hash(cleanText(text).slice(0, 160)),
      head: cleanText(text).slice(0, 40), ts: Date.now()
    };
  }
  function anchorKey(a) { return a.bookId + '|' + a.chapter + '|' + a.fp; }

  var pushIndex = debounce(function () {
    var txt = pageText();
    if (txt.length < 80) return;
    var chunks = [], body = cleanText(txt);
    for (var i = 0; i < body.length && chunks.length < 20; i += 500)
      chunks.push({ chapter: chapterName(), text: body.slice(i, i + 500) });
    fetch('/api/ai/booktext', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId: bookId, fingerprint: hash(body.slice(0, 200)), chunks: chunks }),
      keepalive: true
    }).catch(function () { });
  }, 1800);

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = reject;
      im.src = src;
    });
  }

  /** B-03：按内容区域捕获，而不是窗口像素。优先 PDF.js 的 canvas，其次页内 img/svg。 */
  async function capturePageImage() {
    var docs = iframeDocs(getView());
    for (var di = 0; di < docs.length; di++) {
      var d = docs[di];
      try {
        var cs = Array.prototype.slice.call(d.querySelectorAll('canvas'))
          .filter(function (c) { return c.width > 150 && c.height > 150; })
          .sort(function (a, b) { return b.width * b.height - a.width * a.height; });
        if (cs.length) {
          var url = cs[0].toDataURL('image/jpeg', 0.82);
          if (url && url.length > 2000) return { url: url, kind: 'canvas', count: 1 };
        }
      } catch (e) { /* 画布被跨域内容污染 */ }

      var items = [];
      Array.prototype.slice.call(d.querySelectorAll('img')).forEach(function (im) {
        if (im.naturalWidth > 110 && im.naturalHeight > 80 && im.src) items.push({ src: im.src, w: im.naturalWidth, h: im.naturalHeight });
      });
      Array.prototype.slice.call(d.querySelectorAll('svg')).forEach(function (sv) {
        var r = sv.getBoundingClientRect();
        if (r.width > 110 && r.height > 80) {
          try {
            var xml = new XMLSerializer().serializeToString(sv);
            items.push({ src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml), w: r.width, h: r.height });
          } catch (e) { }
        }
      });
      if (!items.length) continue;
      var cv = document.createElement('canvas');
      var maxW = 1400, totalH = 0, scale = 1;
      items.slice(0, 4).forEach(function (it) { totalH += it.h; });
      if (totalH > 1800) scale = 1800 / totalH;
      cv.width = Math.round(maxW * scale); cv.height = Math.round(Math.min(totalH, 1800) * scale);
      var cx = cv.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
      var y = 0, drawn = 0;
      for (var i = 0; i < items.slice(0, 4).length; i++) {
        try {
          var im = await loadImage(items[i].src);
          var w = Math.min(items[i].w * scale, cv.width), hh = items[i].h * scale;
          cx.drawImage(im, 0, y, w, hh); y += hh; drawn++;
        } catch (e) { }
      }
      if (drawn) return { url: cv.toDataURL('image/jpeg', 0.85), kind: 'elements', count: drawn };
    }
    return null;
  }

  function captionText() {
    var out = [];
    iframeDocs(getView()).forEach(function (d) {
      Array.prototype.slice.call(d.querySelectorAll('figcaption, caption, img[alt], .caption')).forEach(function (e) {
        var s = cleanText(e.getAttribute('alt') || e.textContent || '');
        if (s && s.length < 300) out.push(s);
      });
    });
    return out.slice(0, 6).join('；');
  }

  /* ---- 句级高亮（CSS Custom Highlight，不改动阅读器 DOM） ---- */
  var HIGHLIGHT_NAME = 'moon-ai-speak';
  var highlightDocs = {};

  function ensureHighlightStyle(d) {
    if (!d || highlightDocs[d]) return;
    try {
      var st = d.createElement('style');
      st.setAttribute('data-moon-ai', 'highlight');
      st.textContent = '::highlight(' + HIGHLIGHT_NAME + '){background:rgba(88,166,255,.38);color:inherit;border-radius:3px;}';
      (d.head || d.body || d).appendChild(st);
      highlightDocs[d] = 1;
    } catch (e) { }
  }

  function findRange(d, needle) {
    try {
      var walker = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, null);
      var nodes = [], all = '', n;
      while ((n = walker.nextNode())) {
        if (!n.parentNode || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName)) continue;
        var s = String(n.data || '').replace(/\s+/g, ' ');
        nodes.push({ node: n, start: all.length, end: all.length + s.length });
        all += s;
      }
      var target = String(needle || '').replace(/\s+/g, ' ').trim().slice(0, 70);
      var pos = all.indexOf(target);
      if (pos < 0 || !nodes.length) return null;
      var endPos = pos + target.length, a = null, b = null;
      for (var i = 0; i < nodes.length; i++) {
        if (!a && pos >= nodes[i].start && pos < nodes[i].end) a = nodes[i];
        if (endPos > nodes[i].start && endPos <= nodes[i].end) { b = nodes[i]; break; }
      }
      if (!a) return null;
      if (!b) b = nodes[nodes.length - 1];
      var r = d.createRange();
      r.setStart(a.node, clamp(pos - a.start, 0, a.node.data.length));
      r.setEnd(b.node, clamp(endPos - b.start, 0, b.node.data.length));
      return r;
    } catch (e) { return null; }
  }

  function highlight(text) {
    clearHighlight();
    if (!cfg.highlight || !text) return;
    iframeDocs(getView()).forEach(function (d) {
      ensureHighlightStyle(d);
      var r = findRange(d, text);
      if (!r) return;
      try {
        var w = d.defaultView || window;
        if (w.CSS && w.CSS.highlights && typeof w.Highlight === 'function') {
          w.CSS.highlights.set(HIGHLIGHT_NAME, new w.Highlight(r));
          if (cfg.follow && r.startContainer && r.startContainer.parentElement) {
            var p = r.startContainer.parentElement;
            var rect = p.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > (w.innerHeight || 800))
              p.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }
        }
      } catch (e) { }
    });
  }
  function clearHighlight() {
    iframeDocs(getView()).forEach(function (d) {
      try { var w = d.defaultView || window; if (w.CSS && w.CSS.highlights) w.CSS.highlights.delete(HIGHLIGHT_NAME); } catch (e) { }
    });
  }

  function bindHotkeys(d) {
    if (!d || d.__moonAiKeyBound) return;
    d.__moonAiKeyBound = 1;
    d.addEventListener('keydown', onHotkey, true);
  }

  function bindSelection(d) {
    if (!d || d.__moonAiSelBound) return;
    d.__moonAiSelBound = 1;
    d.addEventListener('mouseup', function () {
      setTimeout(function () {
        var sel = d.getSelection ? d.getSelection() : null;
        var txt = sel ? cleanText(String(sel)) : '';
        if (txt.length >= 2 && txt.length <= 300) showSelectionPopup(txt);
      }, 30);
    });
  }

  /* ==================== 4. AI 请求链（E-04/E-06/E-09） ==================== */

  var flights = {};

  function aiChat(messages, feature, opt) {
    opt = opt || {};
    var key = opt.key || (feature + ':' + hash(JSON.stringify(messages).slice(0, 3000)));
    if (opt.dedup !== false && flights[key]) return flights[key].promise;
    var own = new AbortController();
    var signal = opt.ctl ? opt.ctl.signal : own.signal;
    var promise = (async function () {
      if (!cfg.baseUrl || !cfg.models.text) throw new Error('请先在「设置」中填写 AI 接口地址与文本模型。');
      var r = await fetch('/api/ai/proxy', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: signal,
        body: JSON.stringify({
          url: cfg.baseUrl, apiKey: cfg.apiKey,
          model: opt.model || cfg.models.text, messages: messages,
          temperature: opt.temperature != null ? opt.temperature : cfg.temperature,
          maxTokens: opt.maxTokens || 1200, feature: feature, timeoutSeconds: cfg.timeoutSeconds
        })
      });
      var d = await r.json();
      if (!d.ok) throw new Error(d.error || 'AI 调用失败');
      return d.content;
    })();
    flights[key] = { promise: promise, ctl: own };
    promise.then(function () { }, function () { }).then(function () {
      if (flights[key] && flights[key].promise === promise) delete flights[key];
    });
    return promise;
  }

  function abortPrefix(prefix) {
    Object.keys(flights).forEach(function (k) {
      if (k.indexOf(prefix) !== 0) return;
      try { flights[k].ctl.abort(); } catch (e) { }
      delete flights[k];
    });
  }

  function checkConsent() {
    if (cfg.allowScreenshot) return Promise.resolve(true);
    return new Promise(function (resolve) {
      var mask = h('div', { class: 'ai-mask' });
      var box = h('div', { class: 'ai-dialog', role: 'dialog', 'aria-label': '截图外传告知' }, [
        h('h3', { text: '页面截图将发送至第三方模型' }),
        h('p', { class: 'ai-hint', text: '图表讲解会把当前阅读页的内容区域截图（PNG/JPEG）连同提示词一起发给你配置的 AI 服务。正文朗读不上传任何内容。你可以随时在「设置」中关闭此开关；关闭后图表讲解不可用。' }),
        h('div', { class: 'ai-btn-row' }, [
          btn('取消', function () { mask.remove(); resolve(false); }),
          btn('允许并继续', function () {
            cfg.allowScreenshot = true; cfg.screenshotNoticeSeen = true;
            saveConfig(); mask.remove(); resolve(true);
          }, { class: 'ai-btn primary' })
        ])
      ]);
      mask.appendChild(box); document.body.appendChild(mask);
    });
  }

  /* ==================== 5. 朗读引擎（A 域） ==================== */

  var voicesCache = [];
  function refreshVoices() { try { voicesCache = window.speechSynthesis.getVoices() || []; } catch (e) { voicesCache = []; } }
  function voiceOptions() {
    var zh = voicesCache.filter(function (v) { return /^zh|Chinese|中文/i.test(v.lang + ' ' + v.name); });
    var en = voicesCache.filter(function (v) { return /^en|English/i.test(v.lang + ' ' + v.name); });
    return { zh: zh, en: en };
  }
  function pickVoice(lang, role) {
    var o = voiceOptions(), pool = (lang === 'en' ? o.en : o.zh);
    if (!pool.length) pool = voicesCache;
    if (role && cfg.roleEnabled && cfg.roleVoices[role]) {
      var byRole = voicesCache.find(function (v) { return v.name === cfg.roleVoices[role]; });
      if (byRole) return byRole;
    }
    var wanted = lang === 'en' ? cfg.voiceEn : cfg.voiceZh;
    if (wanted) {
      var exact = voicesCache.find(function (v) { return v.name === wanted; });
      if (exact) return exact;
    }
    if (cfg.gender === 'male') {
      var m = pool.find(function (v) { return /male|男|Yunxi|Yunjian|Kangkang|David|George/i.test(v.name); });
      if (m) return m;
    }
    if (cfg.gender === 'female') {
      var f = pool.find(function (v) { return /female|女|Xiaoxiao|晓晓|Yaoyao|Zira|Aria/i.test(v.name); });
      if (f) return f;
    }
    return pool.find(function (v) { return /Natural|Neural|Online|晓|Natural/i.test(v.name); }) || pool[0] || null;
  }

  function splitSentences(text) {
    var s = cleanText(text), raw = s.match(/[^。！？；!?;\n]+[。！？；!?;\n]*/g) || [], out = [];
    raw.forEach(function (x) {
      x = x.trim();
      if (!x) return;
      x.split(/(?<=[.!?])\s+/).forEach(function (piece) {
        piece = piece.trim(); if (!piece) return;
        while (piece.length > 180) { out.push(piece.slice(0, 180)); piece = piece.slice(180); }
        if (piece) out.push(piece);
      });
    });
    return out;
  }

  /** A-06：按中文/拉丁字符把句子切成语种段，避免中文书里英文术语被中文音读。 */
  function langSegments(sentence) {
    if (!cfg.mixedLang) return [{ text: sentence, lang: /[\u4e00-\u9fff]/.test(sentence) ? 'zh' : 'en' }];
    var parts = [], buf = '', cur = null, i, ch, l;
    for (i = 0; i < sentence.length; i++) {
      ch = sentence[i];
      l = /[\u4e00-\u9fff]/.test(ch) ? 'zh' : (/[A-Za-z]/.test(ch) ? 'en' : null);
      if (l === null) { buf += ch; continue; }
      if (cur === null) cur = l;
      if (l !== cur) {
        if (buf.trim()) parts.push({ text: buf.trim(), lang: cur });
        buf = ch; cur = l;
      } else buf += ch;
    }
    if (buf.trim()) parts.push({ text: buf.trim(), lang: cur || 'zh' });
    var merged = [];
    parts.forEach(function (p) {
      if (merged.length && (p.text.length < 3 || merged[merged.length - 1].lang === p.lang))
        merged[merged.length - 1].text += ' ' + p.text;
      else merged.push({ text: p.text, lang: p.lang });
    });
    return merged.length ? merged : [{ text: sentence, lang: 'zh' }];
  }

  function detectRole(sentence) {
    if (!cfg.roleEnabled) return '';
    var m = sentence.match(/^\s*[「“"'']?[^，。：:]{1,12}(?:说|问|答|道|喊)[：:]/);
    if (m) return cleanText(m[0]).replace(/[：:说道问答喊「“"'']/g, '').slice(0, 12);
    return /^[「“"']/.test(sentence) ? '对白' : '';
  }

  function skipKeySet() {
    var arr = store.get(S.SKIPS, bookId, []) || [], set = {};
    arr.forEach(function (x) { set[x] = 1; });
    return set;
  }

  function buildQueue(text, opt) {
    opt = opt || {};
    var sentences = splitSentences(text), skips = skipKeySet(), q = [];
    sentences.forEach(function (s, si) {
      if (skips[hash(s.slice(0, 40))]) return;
      var role = detectRole(s);
      langSegments(s).forEach(function (seg, gi) {
        q.push({
          text: seg.text, lang: seg.lang, role: role,
          kind: opt.kind || 'body', sentenceIndex: si,
          pauseAfter: /[。！？!?]$/.test(s) ? cfg.sentencePause : (gi === 0 ? cfg.paragraphPause : 40)
        });
      });
    });
    return q;
  }

  var speech = {
    q: [], i: 0, active: false, paused: false, session: 0,
    audio: null, timer: null, keepAlive: null, current: null,

    start: function (q, from) {
      this.cancelTimers();
      this.session++;
      this.q = q || []; this.i = clamp(from || 0, 0, Math.max(0, this.q.length - 1));
      this.active = this.q.length > 0; this.paused = false;
      readLog = [];
      explainedTerms = {};
      if (!this.active) { toast('当前页没有可朗读的文字', 'warn'); return; }
      this.play();
    },
    append: function (entries) {
      if (!entries || !entries.length) return;
      this.q.splice(this.i + 1, 0, ...entries);
      if (!this.active) { this.active = true; this.play(); }
    },
    cancelTimers: function () {
      if (this.timer) { clearTimeout(this.timer); this.timer = null; }
      if (this.keepAlive) { clearInterval(this.keepAlive); this.keepAlive = null; }
      if (this.audio) { try { this.audio.pause(); } catch (e) { } this.audio = null; }
    },
    speakHardCancel: function () {
      try { window.speechSynthesis.cancel(); } catch (e) { }
    },
    play: function () {
      if (!this.active || this.paused) return;
      if (this.i >= this.q.length) { this.finish(); return; }
      var e = this.q[this.i], session = this.session;
      this.current = e;
      highlight(e.text);
      setSubtitle(e.text, e.kind === 'explain' ? '图表讲解' : (e.role ? '角色：' + e.role : '正文'));
      readLog.push({ kind: e.kind, text: e.text });
      saveReadState(e);
      if (cfg.useCloudTts) this.cloud(e, session); else this.local(e, session);
    },
    local: function (e, session) {
      var self = this;
      try {
        var u = new SpeechSynthesisUtterance(e.text);
        var v = pickVoice(e.lang, e.role);
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = e.lang === 'en' ? 'en-US' : 'zh-CN';
        u.rate = clamp(cfg.rate, 0.25, 5);
        u.pitch = clamp(cfg.pitch, 0.1, 2);
        u.onend = function () { if (session === self.session) self.advance(); };
        u.onerror = function (ev) {
          if (session !== self.session) return; // 用户主动停止不误报失败
          if (ev && (ev.error === 'canceled' || ev.error === 'interrupted')) return;
          toast('本地朗读遇到问题，已跳过这一句', 'warn');
          self.advance();
        };
        window.speechSynthesis.speak(u);
        // Chromium 长文本暂停后需要周期性 resume，否则会静默停止
        this.keepAlive && clearInterval(this.keepAlive);
        this.keepAlive = setInterval(function () {
          if (session !== self.session || self.paused || !window.speechSynthesis.speaking) return;
          try { window.speechSynthesis.pause(); window.speechSynthesis.resume(); } catch (err) { }
        }, 9000);
      } catch (err) { toast('本地语音不可用', 'err'); self.advance(); }
    },
    cloud: function (e, session) {
      var self = this, ctl = new AbortController();
      var timeout = setTimeout(function () { ctl.abort(); }, 2000); // A-13：2 秒内降级
      fetch('/api/ai/tts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ url: cfg.baseUrl, apiKey: cfg.apiKey, model: cfg.models.tts || 'tts-1', voice: cfg.cloudVoice, input: e.text, speed: cfg.rate })
      }).then(function (r) { if (!r.ok) throw new Error('tts ' + r.status); return r.blob(); })
        .then(function (blob) {
          clearTimeout(timeout);
          if (session !== self.session) return;
          var audio = new Audio(URL.createObjectURL(blob));
          self.audio = audio;
          audio.onended = function () { if (session === self.session) self.advance(); };
          audio.onerror = function () { if (session === self.session) self.local(e, session); };
          audio.play().catch(function () { if (session === self.session) self.local(e, session); });
        })
        .catch(function () {
          clearTimeout(timeout);
          if (session !== self.session) return;
          toast('云端语音不可用，已切换本地离线朗读', 'warn');
          self.local(e, session);
        });
    },
    advance: function () {
      if (!this.active || this.paused) return;
      var wait = this.current ? (this.current.pauseAfter || 0) : 0;
      var self = this, session = this.session;
      this.cancelTimers();
      this.timer = setTimeout(function () {
        if (session !== self.session || !self.active) return;
        self.i++;
        self.play();
      }, wait);
    },
    pause: function () {
      if (!this.active) return;
      this.paused = true;
      try { window.speechSynthesis.pause(); } catch (e) { }
      if (this.audio) { try { this.audio.pause(); } catch (e) { } }
      updatePlayButtons();
    },
    resume: function () {
      if (!this.active) return;
      this.paused = false;
      try { window.speechSynthesis.resume(); } catch (e) { }
      if (this.audio) { try { this.audio.play(); } catch (e) { } }
      else this.play();
      updatePlayButtons();
    },
    toggle: function () { this.paused ? this.resume() : this.pause(); },
    next: function () {
      if (!this.active) return;
      this.session++; // 让上一句的 onend/onerror 失效，避免重复跳句
      this.cancelTimers(); this.speakHardCancel(); this.paused = false;
      this.i = Math.min(this.q.length - 1, this.i + 1);
      this.play();
    },
    prev: function () {
      if (!this.active) return;
      this.session++;
      this.cancelTimers(); this.speakHardCancel(); this.paused = false;
      this.i = Math.max(0, this.i - 1);
      this.play();
    },
    stop: function () {
      this.session++; this.active = false; this.paused = false;
      this.cancelTimers(); this.speakHardCancel();
      clearHighlight(); setSubtitle('', ''); updatePlayButtons();
      saveReadState(this.current);
    },
    finish: function () {
      this.active = false; this.paused = false;
      this.cancelTimers(); clearHighlight(); setSubtitle('朗读完成', '');
      updatePlayButtons();
    }
  };

  var saveReadState = debounce(function (entry) {
    if (!currentAnchor) return;
    store.set(S.STATE, bookId, {
      anchor: currentAnchor, sentenceIndex: speech.i,
      sentenceText: entry ? entry.text : '', rate: cfg.rate,
      preset: cfg.activePresetName, ts: Date.now()
    });
  }, 700);

  function resumeIndex(sentences) {
    var st = store.get(S.STATE, bookId, null);
    if (!st || !st.anchor) return { index: 0, notice: '' };
    if (st.anchor.fp === currentAnchor.fp) return { index: clamp(st.sentenceIndex || 0, 0, sentences.length - 1), notice: '已从上次位置续读' };
    var head = cleanText(st.anchor.head || st.sentenceText || '').slice(0, 18);
    if (head) {
      for (var i = 0; i < sentences.length; i++)
        if (sentences[i].indexOf(head) >= 0) return { index: i, notice: '排版变化，已按段落首句回退定位（位置可能偏移）' };
    }
    return { index: 0, notice: '未找到上次朗读锚点，已从本页开头开始' };
  }

  function startReading(opt) {
    opt = opt || {};
    var txt = opt.text || pageText();
    if (!txt) { toast('未能取得当前页正文，请稍后重试', 'warn'); return; }
    currentAnchor = anchorFor(txt);
    var sentences = splitSentences(txt);
    var q = buildQueue(txt, { kind: opt.kind || 'body' });
    var from = 0;
    if (opt.resume !== false) {
      var r = resumeIndex(sentences);
      from = r.index;
      if (r.notice) toast(r.notice, r.notice.indexOf('偏移') >= 0 ? 'warn' : 'info');
    }
    speech.start(q, from);
    updatePlayButtons();
    if (cfg.autoChart) prepareChartForReading(currentAnchor);
    if (!cfg.subtitle) hideSubtitle(); else showSubtitle();
  }

  /* ==================== 6. 图表讲解（B 域） ==================== */

  function chartCacheKey(a) {
    return hash([
      a.bookId, a.chapter, a.fp, cfg.template, cfg.chartDetail,
      cfg.customPrompt, cfg.activeScript, cfg.models.vision || cfg.models.text
    ].join('||'));
  }

  function markPending(a, reason) {
    store.set(S.PENDING, anchorKey(a), { anchor: a, reason: reason, ts: Date.now() });
  }
  function clearPending(a) { store.del(S.PENDING, anchorKey(a)); }

  function chartPrompt() {
    var tpl = TEMPLATES[cfg.template] || TEMPLATES.academic;
    return [tpl.sys, DETAILS[cfg.chartDetail] || DETAILS.brief,
      cfg.customPrompt ? '用户补充要求：' + cfg.customPrompt : '', SYS_CHART_TAIL].filter(Boolean).join('\n');
  }

  async function explainPage(a, opt) {
    opt = opt || {};
    var ck = chartCacheKey(a);
    var cached = store.get(S.EXPLAIN, ck, null);
    if (cached && !opt.force) return { text: cached.text, fromCache: true, level: 0 };

    if (!cfg.allowScreenshot) {
      if (!opt.prefetch && !(await checkConsent())) return { text: '', level: 2, note: '用户未授权截图外传' };
      if (opt.prefetch) return { text: '', level: 2, note: '截图外传未开启' };
    }
    if (!cfg.baseUrl || !cfg.models.text) {
      markPending(a, '未配置 AI 接口');
      return { text: '', level: 2, note: '未配置 AI 接口，已标记待讲解' };
    }

    var img = await capturePageImage();
    if (!img) {
      var cap = captionText();
      if (cap) return { text: '（降级：仅朗读图表标题与图注）' + cap, level: 1, fromCache: false };
      return { text: '', level: 1, note: '当前页未发现可解析的图像内容' };
    }

    var msgs = [
      { role: 'system', content: chartPrompt() },
      {
        role: 'user',
        content: '请讲解这张阅读页中的图表。页面文字（供参考，不要照抄）：\n' + cleanText(pageText()).slice(0, 1200),
        image: img.url
      }
    ];
    try {
      var out = await aiChat(msgs, 'chart', {
        model: cfg.models.vision || cfg.models.text,
        maxTokens: cfg.chartDetail === 'full' ? 900 : 450,
        key: (opt.prefetch ? 'pre:' : 'chart:') + ck,
        ctl: opt.prefetch ? prefetchCtl : null
      });
      var text = cleanText(out);
      if (!text || text.indexOf('NO_CHART') >= 0) {
        clearPending(a);
        return { text: '', level: 0, note: '视觉模型判断本页没有图表' };
      }
      // B-07：编辑过的讲解也进缓存；缓存键含模板/模型，切换自动失效（B-08/E-02）
      store.set(S.EXPLAIN, ck, { text: text, anchor: a, ts: Date.now(), edited: false, key: ck });
      clearPending(a);
      return { text: text, level: 0, fromCache: false, image: img };
    } catch (e) {
      var cap2 = captionText();
      if (cap2) return { text: '（降级：仅朗读图表标题与图注）' + cap2, level: 1, note: e.message };
      markPending(a, e.message);
      store.set(S.EXPLAIN, ck, null);
      return { text: '', level: 2, note: e.message };
    }
  }

  function prepareChartForReading(a) {
    if (!cfg.autoChart || !cfg.allowScreenshot) return;
    var k = anchorKey(a);
    var auto = store.get(S.EXPLAIN, 'auto:' + k, 0) || 0; // E-06 单锚点自动触发上限
    if (auto >= cfg.autoLimit) return;
    store.set(S.EXPLAIN, 'auto:' + k, auto + 1);
    toast('正在准备本页图表讲解…', 'info', 1800);
    explainPage(a, { force: false }).then(function (res) {
      if (!res.text) {
        if (res.level > 0) toast('图表讲解降级：' + (res.note || '已标记待讲解'), 'warn');
        return;
      }
      if (!speech.active) return;
      speech.append(buildQueue(res.text, { kind: 'explain' }));
      readLog.push({ kind: 'explain', text: res.text });
      toast(res.fromCache ? '已加入讲解（命中缓存）' : '已加入讲解，与正文连续朗读', 'info');
    });
  }

  function manualExplain() {
    var a = anchorFor(pageText());
    if (!cfg.allowScreenshot) {
      checkConsent().then(function (ok) { if (ok) doExplain(a); });
      return;
    }
    doExplain(a);
  }

  async function doExplain(a, force) {
    toast('正在解析本页图表…', 'info', 2000);
    var res = await explainPage(a, { force: !!force });
    if (!res.text) {
      toast(res.note || '本页没有可讲解的图表', res.level > 0 ? 'warn' : 'info');
    } else if (res.level === 1) {
      toast('视觉解析失败，已降级为图注朗读：' + (res.note || ''), 'warn');
    } else {
      toast(res.fromCache ? '命中讲解缓存，未产生新调用' : '讲解已生成', 'info');
    }
    lastExplain = res;
    if (activeTab === 'chart') renderTab();
  }
  var lastExplain = null;

  function prefetchCurrent() {
    if (!cfg.prefetch || !cfg.autoChart || !cfg.allowScreenshot) return;
    if (prefetchCtl) { try { prefetchCtl.abort(); } catch (e) { } }
    prefetchCtl = new AbortController();
    var a = anchorFor(pageText());
    explainPage(a, { prefetch: true }).catch(function () { });
  }

  /* ==================== 7. 理解与检索（C 域） ==================== */

  async function bookChunks() {
    try {
      var r = await fetch('/api/ai/booktext?id=' + encodeURIComponent(bookId));
      var d = await r.json();
      return d.chunks || [];
    } catch (e) { return []; }
  }

  async function doSearch(q, mode) {
    var r = await fetch('/api/ai/search', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId: bookId, query: q, limit: 20 })
    });
    var d = await r.json();
    var hits = d.hits || [];
    if (mode === 'semantic' && hits.length) {
      var list = hits.map(function (x, i) { return '[' + i + '] ' + x.chapter + '：' + x.text.slice(0, 160); }).join('\n');
      try {
        var out = await aiChat([
          { role: 'system', content: SYS_RERANK },
          { role: 'user', content: '问题：' + q + '\n候选段落：\n' + list }
        ], 'search', { maxTokens: 60, temperature: 0 });
        var order = String(out).match(/\d+/g) || [];
        var picked = order.map(function (n) { return hits[Number(n)]; }).filter(Boolean);
        if (picked.length) hits = picked;
      } catch (e) { toast('语义重排失败，已显示关键词结果', 'warn'); }
    }
    lastHits = hits;
    if (activeTab === 'understand') renderTab();
    return hits;
  }
  var lastHits = null;

  async function makeSummary(kind) {
    var ctxText = kind === 'book'
      ? (await bookChunks()).slice(0, 30).map(function (c) { return c.text; }).join('\n').slice(0, cfg.maxChars)
      : cleanText(pageText()).slice(0, cfg.maxChars);
    if (!ctxText) { toast('没有可用的正文内容', 'warn'); return; }
    var p = kind === 'book' ? '请总结全书的核心要点，分条列出，不超过 400 字。' : '请总结本页/本章的核心要点，分条列出，不超过 250 字。';
    toast('正在生成摘要…', 'info', 2000);
    try {
      var out = await aiChat([
        { role: 'system', content: '你是严谨的读书助手，摘要必须忠于原文事实，不得添加原文没有的信息。' },
        { role: 'user', content: p + '\n\n正文：\n' + ctxText }
      ], 'summary', { maxTokens: 900 });
      store.set(S.SUMMARY, bookId + ':' + kind, { text: out, ts: Date.now() });
      lastSummary = out;
      if (activeTab === 'understand') renderTab();
      toast('摘要已生成', 'info');
    } catch (e) { toast(e.message, 'err'); }
  }
  var lastSummary = '';

  async function rewriteText() {
    var src = cleanText(pageText()).slice(0, 3000);
    if (!src) { toast('没有可用的正文内容', 'warn'); return; }
    toast('正在通俗化改写…', 'info', 2000);
    try {
      var out = await aiChat([
        { role: 'system', content: '把下面的文字改写成通俗易懂的中文，绝对不得改变原意、不得增删事实，保持段落结构，只输出改写后的正文。' },
        { role: 'user', content: src }
      ], 'rewrite', { maxTokens: 1800 });
      lastRewrite = out;
      if (activeTab === 'understand') renderTab();
    } catch (e) { toast(e.message, 'err'); }
  }
  var lastRewrite = '';

  function showSelectionPopup(text) {
    if (!selPopup) {
      selPopup = h('div', { id: 'moon-ai-sel', class: 'ai-popup', role: 'dialog' });
      document.body.appendChild(selPopup);
    }
    selPopup.innerHTML = '';
    selPopup.appendChild(h('div', { class: 'ai-popup-text', text: text.slice(0, 120) }));
    var res = h('div', { class: 'ai-popup-result', text: '' });
    var rowBtns = h('div', { class: 'ai-btn-row' }, [
      btn('翻译', async function () {
        res.textContent = '翻译中…';
        try {
          var r = await fetch('/api/ai/translate', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text, langPair: /[\u4e00-\u9fff]/.test(text) ? 'zh-CN|en' : 'en|zh-CN' })
          });
          var d = await r.json();
          res.textContent = d.ok ? d.text : (d.error || '翻译失败');
        } catch (e) { res.textContent = '翻译服务不可用'; }
      }),
      btn('AI 释义', async function () {
        res.textContent = '释义中…';
        try {
          var out = await aiChat([
            { role: 'system', content: '解释选中文字在本书语境中的含义；若是英文给出中文释义与读音要点；若是术语给出简明定义。控制在 120 字内。' },
            { role: 'user', content: '上下文：' + cleanText(pageText()).slice(0, 800) + '\n选中：' + text }
          ], 'explain', { maxTokens: 260 });
          res.textContent = out;
        } catch (e) { res.textContent = e.message; }
      }),
      btn('朗读', function () { startReading({ text: text, kind: 'selection', resume: false }); }),
      btn('×', function () { selPopup.style.display = 'none'; }, { 'aria-label': '关闭' })
    ]);
    selPopup.appendChild(rowBtns); selPopup.appendChild(res);
    selPopup.style.display = 'block';
  }

  /* ==================== 8. 对话读书（C-09） ==================== */

  function chatHistory() { return store.get(S.CHAT, bookId, []) || []; }

  function appendChatMessage(box, role, text, anchor) {
    var wrap = h('div', { class: 'ai-msg ' + role }, [
      h('div', { class: 'ai-msg-role', text: role === 'user' ? '我' : 'AI 伴读' }),
      h('div', { class: 'ai-msg-text', text: text })
    ]);
    if (anchor) {
      wrap.appendChild(h('div', { class: 'ai-cite' }, [
        h('span', { text: '引用：' + anchor.chapter + ' · ' + cleanText(anchor.head).slice(0, 24) }),
        btn('朗读该段', function () { startReading({ text: anchor.head, kind: 'citation', resume: false }); }, { class: 'ai-btn tiny' })
      ]));
    }
    box.appendChild(wrap);
    box.scrollTop = box.scrollHeight;
  }

  async function sendChat(q, box) {
    if (!q.trim()) return;
    var a = anchorFor(pageText());
    appendChatMessage(box, 'user', q, null);
    var hist = chatHistory().slice(-6);
    var msgs = [{ role: 'system', content: SYS_CHAT }];
    hist.forEach(function (m) { msgs.push({ role: 'user', content: m.q }); msgs.push({ role: 'assistant', content: m.a }); });
    var cachedExplain = store.list(S.EXPLAIN).filter(function (x) { return x.value && x.value.anchor && x.value.anchor.fp === a.fp; })
      .map(function (x) { return x.value.text; }).slice(0, 1);
    var chunks = (await bookChunks()).slice(0, 12).map(function (c, i) { return '[' + i + '][' + c.chapter + '] ' + c.text.slice(0, 260); }).join('\n');
    msgs.push({
      role: 'user',
      content: '【本书上下文】\n' + cleanText(pageText()).slice(0, 2200) +
        (chunks ? '\n【全书段落候选】\n' + chunks : '') +
        (cachedExplain.length ? '\n【本页已有图表讲解，直接复用，勿重复解析】\n' + cachedExplain[0] : '') +
        '\n【问题】' + q
    });
    var thinking = h('div', { class: 'ai-msg assistant', text: '正在思考…' });
    box.appendChild(thinking); box.scrollTop = box.scrollHeight;
    try {
      var out = await aiChat(msgs, 'chat', { maxTokens: 1200 });
      thinking.remove();
      appendChatMessage(box, 'assistant', out, a);
      var arr = chatHistory(); arr.push({ q: q, a: out, ts: Date.now(), anchor: a });
      store.set(S.CHAT, bookId, arr.slice(-100));
    } catch (e) {
      thinking.remove();
      appendChatMessage(box, 'assistant', '抱歉：' + e.message, null);
    }
  }

  /* ==================== 9. UI ==================== */

  var CSS = `
#moon-ai-root, #moon-ai-root * { box-sizing: border-box; }
#moon-ai-root { font-family: -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; font-size: 12px; color: #e3e6ec; }
.ai-launch { position: fixed; left: 18px; bottom: 18px; z-index: 2147483000; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(120,180,255,.35); background: rgba(22,26,34,.94); color: #7db8ff; cursor: pointer; box-shadow: 0 8px 26px rgba(0,0,0,.45); font-size: 17px; }
.ai-launch:hover { background: rgba(40,52,72,.98); }
.ai-panel { position: fixed; left: 18px; bottom: 72px; z-index: 2147483000; width: 392px; max-height: min(78vh, 720px); display: flex; flex-direction: column; background: rgba(18,21,28,.97); border: 1px solid rgba(255,255,255,.09); border-radius: 14px; box-shadow: 0 18px 60px rgba(0,0,0,.62); backdrop-filter: blur(18px); overflow: hidden; }
.ai-head { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,.07); }
.ai-title { font-weight: 600; font-size: 13px; letter-spacing: .3px; flex: 1; }
.ai-badge { font-size: 10px; padding: 2px 7px; border-radius: 10px; background: rgba(88,166,255,.14); color: #7db8ff; }
.ai-tabs { display: flex; gap: 2px; padding: 6px 8px 0; border-bottom: 1px solid rgba(255,255,255,.06); overflow-x: auto; }
.ai-tab { flex: 1; min-width: 52px; padding: 7px 2px; text-align: center; border: 0; background: transparent; color: #8a90a0; cursor: pointer; border-radius: 8px 8px 0 0; font-size: 11px; white-space: nowrap; }
.ai-tab.sel { background: rgba(88,166,255,.13); color: #8dc0ff; }
.ai-body { padding: 12px; overflow-y: auto; flex: 1; }
.ai-body::-webkit-scrollbar { width: 7px; } .ai-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,.14); border-radius: 4px; }
.ai-row { display: flex; flex-direction: column; gap: 5px; margin-bottom: 11px; }
.ai-label { font-size: 11px; color: #a7adbb; }
.ai-hint { font-size: 10px; color: #6f7686; line-height: 1.5; }
.ai-sec-title { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: #666e80; font-weight: 600; margin: 14px 0 8px; border-bottom: 1px solid rgba(255,255,255,.05); padding-bottom: 5px; }
.ai-sec-title:first-child { margin-top: 0; }
.ai-btn-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.ai-btn { padding: 6px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,.10); background: rgba(255,255,255,.035); color: #cfd4df; cursor: pointer; font-size: 11px; font-family: inherit; }
.ai-btn:hover { background: rgba(88,166,255,.14); border-color: rgba(88,166,255,.35); }
.ai-btn.primary { background: rgba(88,166,255,.20); border-color: rgba(88,166,255,.45); color: #a9d0ff; }
.ai-btn.tiny { padding: 2px 7px; font-size: 10px; }
.ai-btn.danger:hover { background: rgba(255,90,90,.16); border-color: rgba(255,90,90,.4); }
.ai-input, .ai-select, .ai-textarea { width: 100%; padding: 7px 9px; border-radius: 8px; border: 1px solid rgba(255,255,255,.10); background: rgba(0,0,0,.28); color: #e3e6ec; font-size: 11px; font-family: inherit; outline: none; }
.ai-input:focus, .ai-select:focus, .ai-textarea:focus { border-color: rgba(88,166,255,.5); }
.ai-textarea { min-height: 74px; resize: vertical; line-height: 1.55; }
.ai-range { width: 100%; accent-color: #5aa9ff; }
.ai-check-row { display: flex; align-items: center; gap: 7px; cursor: pointer; font-size: 11px; color: #c6cbd6; margin: 3px 0; }
.ai-check { accent-color: #5aa9ff; width: 14px; height: 14px; }
.ai-kv { display: flex; justify-content: space-between; gap: 8px; padding: 5px 0; border-bottom: 1px dashed rgba(255,255,255,.05); font-size: 11px; }
.ai-kv span:last-child { color: #8dc0ff; }
.ai-list { max-height: 190px; overflow-y: auto; border: 1px solid rgba(255,255,255,.06); border-radius: 8px; padding: 7px; }
.ai-hit { padding: 7px; border-bottom: 1px solid rgba(255,255,255,.05); font-size: 11px; line-height: 1.5; }
.ai-hit:last-child { border-bottom: 0; }
.ai-hit b { color: #8dc0ff; font-weight: 500; }
.ai-msg { margin-bottom: 9px; padding: 8px 10px; border-radius: 9px; line-height: 1.6; font-size: 11px; white-space: pre-wrap; }
.ai-msg.user { background: rgba(88,166,255,.12); }
.ai-msg.assistant { background: rgba(255,255,255,.045); }
.ai-msg-role { font-size: 10px; color: #7f8798; margin-bottom: 3px; }
.ai-cite { margin-top: 6px; font-size: 10px; color: #8dc0ff; display: flex; gap: 8px; align-items: center; }
.ai-subtitle { position: fixed; left: 50%; transform: translateX(-50%); bottom: 84px; z-index: 2147483100; min-width: 280px; max-width: min(72vw, 760px); background: rgba(12,14,20,.93); border: 1px solid rgba(120,180,255,.28); border-radius: 12px; padding: 10px 14px; box-shadow: 0 12px 40px rgba(0,0,0,.55); text-align: center; }
.ai-subtitle .cap { font-size: 10px; color: #6f9bd0; margin-bottom: 3px; }
.ai-subtitle .txt { line-height: 1.55; }
.ai-subtitle.hc { background: #000; color: #ffe680; border-color: #ffe680; }
.ai-subtitle .srow { display: flex; gap: 6px; justify-content: center; margin-top: 7px; }
#moon-ai-toasts { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 2147483600; display: flex; flex-direction: column; gap: 6px; align-items: center; pointer-events: none; }
.moon-ai-toast { padding: 7px 14px; border-radius: 9px; background: rgba(24,28,38,.96); border: 1px solid rgba(255,255,255,.10); color: #e3e6ec; font: 12px -apple-system,"Segoe UI","Microsoft YaHei",sans-serif; box-shadow: 0 8px 24px rgba(0,0,0,.4); transition: opacity .3s; max-width: 520px; }
.moon-ai-toast.warn { border-color: rgba(255,190,80,.5); color: #ffd591; }
.moon-ai-toast.err { border-color: rgba(255,100,100,.5); color: #ffb3b3; }
.moon-ai-toast.info { border-color: rgba(88,166,255,.45); }
.moon-ai-toast.out { opacity: 0; }
.ai-popup { position: fixed; left: 50%; transform: translateX(-50%); bottom: 24px; z-index: 2147483500; width: 380px; max-width: 90vw; padding: 11px; border-radius: 12px; background: rgba(20,23,30,.98); border: 1px solid rgba(120,180,255,.3); box-shadow: 0 14px 40px rgba(0,0,0,.55); }
.ai-popup-text { font-size: 11px; color: #a9d0ff; margin-bottom: 8px; max-height: 60px; overflow: hidden; }
.ai-popup-result { font-size: 11px; line-height: 1.6; margin-top: 8px; color: #d8dde6; max-height: 140px; overflow-y: auto; }
.ai-mask { position: fixed; inset: 0; z-index: 2147483550; background: rgba(0,0,0,.55); display: flex; align-items: center; justify-content: center; }
.ai-dialog { width: 420px; max-width: 92vw; padding: 20px; border-radius: 14px; background: #181c25; border: 1px solid rgba(255,255,255,.12); box-shadow: 0 20px 60px rgba(0,0,0,.6); }
.ai-dialog h3 { margin: 0 0 10px; font-size: 14px; color: #e6eaf2; }
.ai-dialog .ai-hint { font-size: 11px; margin-bottom: 14px; }
#moon-ai-root .ai-panel.hc, #moon-ai-root .ai-subtitle.hc { }
@media (prefers-reduced-motion: reduce) { .ai-panel, .ai-subtitle { transition: none; } }
`;

  function injectCss() {
    if (document.getElementById('moon-ai-css')) return;
    document.head.appendChild(h('style', { id: 'moon-ai-css', text: CSS }));
  }

  function setSubtitle(text, cap) {
    if (!subtitleWin) {
      subtitleWin = h('div', { class: 'ai-subtitle', id: 'moon-ai-subtitle', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(subtitleWin);
    }
    subtitleWin.innerHTML = '';
    subtitleWin.appendChild(h('div', { class: 'cap', text: cap || t('title') }));
    subtitleWin.appendChild(h('div', { class: 'txt', text: text || '' }));
    var srow = h('div', { class: 'srow' }, [
      btn('⏮', function () { speech.prev(); }, { 'aria-label': '上一段', 'data-ai': 'sub-prev' }),
      btn('⏯', function () { speech.toggle(); }, { 'aria-label': '播放暂停', 'data-ai': 'sub-toggle' }),
      btn('⏭', function () { speech.next(); }, { 'aria-label': '下一段', 'data-ai': 'sub-next' }),
      btn('⏹', function () { speech.stop(); }, { 'aria-label': '停止', 'data-ai': 'sub-stop' })
    ]);
    subtitleWin.appendChild(srow);
    subtitleWin.querySelector('.txt').style.fontSize = cfg.subtitleFontSize + 'px';
    subtitleWin.classList.toggle('hc', !!cfg.highContrast);
    subtitleWin.style.display = cfg.subtitle && text ? 'block' : 'none';
  }
  function showSubtitle() { if (subtitleWin) subtitleWin.style.display = cfg.subtitle ? 'block' : 'none'; }
  function hideSubtitle() { if (subtitleWin) subtitleWin.style.display = 'none'; }

  function makeDraggable(node, handle) {
    var sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
    handle.addEventListener('pointerdown', function (ev) {
      dragging = true; sx = ev.clientX; sy = ev.clientY;
      ox = node.offsetLeft; oy = node.offsetTop;
      node.style.left = ox + 'px'; node.style.top = oy + 'px'; node.style.bottom = 'auto'; node.style.right = 'auto';
      handle.setPointerCapture && handle.setPointerCapture(ev.pointerId);
    });
    handle.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      node.style.left = clamp(ox + ev.clientX - sx, 0, window.innerWidth - 120) + 'px';
      node.style.top = clamp(oy + ev.clientY - sy, 0, window.innerHeight - 60) + 'px';
    });
    handle.addEventListener('pointerup', function () { dragging = false; });
  }

  function updatePlayButtons() {
    var b = document.querySelector('[data-ai="play"]');
    if (b) b.textContent = speech.active && !speech.paused ? t('pause') : t('play');
    var st = document.querySelector('[data-ai="status"]');
    if (st) st.textContent = speech.active ? (speech.paused ? '已暂停' : '朗读中 ' + (speech.i + 1) + '/' + speech.q.length) : '未开始';
  }

  function applyI18n() {
    var ti = document.querySelector('[data-ai="title"]'); if (ti) ti.textContent = t('title');
    document.querySelectorAll('[data-ai-tab]').forEach(function (b) {
      var map = { read: 'read', chart: 'chart', understand: 'understand', chat: 'chat', settings: 'settings', govern: 'govern' };
      b.textContent = t(map[b.getAttribute('data-ai-tab')] || 'read');
    });
    document.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = t(e.getAttribute('data-i18n')); });
  }

  function buildPanel() {
    var root = h('div', { id: 'moon-ai-root' });
    var launch = btn('✦', function () {
      panel.style.display = panel.style.display === 'none' ? 'flex' : 'none';
      if (panel.style.display !== 'none') renderTab();
    }, { class: 'ai-launch', 'data-ai': 'toggle', 'aria-label': 'AI 伴读', title: 'AI 伴读' });
    panel = h('div', { class: 'ai-panel', 'data-ai': 'panel', role: 'region', 'aria-label': 'AI 伴读面板' });
    panel.style.display = 'none';
    var head = h('div', { class: 'ai-head' }, [
      h('span', { class: 'ai-title', text: t('title'), 'data-ai': 'title' }),
      h('span', { class: 'ai-badge', text: '本地优先', 'data-ai': 'badge' }),
      btn('—', function () { panel.style.display = 'none'; }, { 'aria-label': t('close'), 'data-ai': 'collapse' })
    ]);
    var tabs = h('div', { class: 'ai-tabs' });
    [['read', t('read')], ['chart', t('chart')], ['understand', t('understand')],
     ['chat', t('chat')], ['settings', t('settings')], ['govern', t('govern')]].forEach(function (x) {
      tabs.appendChild(btn(x[1], function () { activeTab = x[0]; renderTab(); },
        { class: 'ai-tab' + (x[0] === activeTab ? ' sel' : ''), 'data-ai-tab': x[0] }));
    });
    panelBody = h('div', { class: 'ai-body', 'data-ai': 'body' });
    panel.appendChild(head); panel.appendChild(tabs); panel.appendChild(panelBody);
    root.appendChild(launch); root.appendChild(panel);
    document.body.appendChild(root);
    makeDraggable(panel, head);
  }

  function renderTab() {
    if (!panelBody) return;
    panelBody.innerHTML = '';
    document.querySelectorAll('[data-ai-tab]').forEach(function (b) {
      b.classList.toggle('sel', b.getAttribute('data-ai-tab') === activeTab);
    });
    ({ read: buildReadTab, chart: buildChartTab, understand: buildUnderstandTab,
       chat: buildChatTab, settings: buildSettingsTab, govern: buildGovernTab }[activeTab] || buildReadTab)();
    applyI18n();
  }

  /* ---- 朗读页签 ---- */
  function buildReadTab() {
    var b = panelBody;
    b.appendChild(h('div', { class: 'ai-kv' }, [h('span', { text: '状态' }), h('span', { text: '未开始', 'data-ai': 'status' })]));
    var playBtn = btn(t('play'), function () {
      if (!speech.active) startReading({ resume: true }); else speech.toggle();
    }, { 'data-ai': 'play', class: 'ai-btn primary' });
    b.appendChild(h('div', { class: 'ai-btn-row', style: 'margin:10px 0' }, [
      playBtn,
      btn('⏮ 上一段', function () { speech.prev(); }, { 'data-ai': 'prev' }),
      btn('⏭ 下一段', function () { speech.next(); }, { 'data-ai': 'next' }),
      btn('停止', function () { speech.stop(); }, { 'data-ai': 'stop' })
    ]));

    b.appendChild(section('语音参数'));
    var rateLbl = h('span', { class: 'ai-kv', text: '' });
    var rateVal = h('span', { text: cfg.rate.toFixed(2) + 'x', 'data-ai': 'rate-val' });
    b.appendChild(h('div', { class: 'ai-kv' }, [h('span', { text: '语速（0.25x – 5x，即时生效）' }), rateVal]));
    b.appendChild(slider(0.25, 5, 0.05, cfg.rate, function (v) {
      cfg.rate = v; rateVal.textContent = v.toFixed(2) + 'x';
      saveConfig();
    }, function () { saveConfig(); }, { 'data-ai-rate': '1' }));
    b.appendChild(h('div', { class: 'ai-btn-row' }, [0.75, 1, 1.25, 1.5, 2, 3].map(function (r) {
      return btn(r + 'x', function () {
        cfg.rate = r; rateVal.textContent = r.toFixed(2) + 'x'; saveConfig(); renderTab();
      }, { class: 'ai-btn tiny', 'data-ai-preset': String(r) });
    })));

    var opts = voiceOptions();
    var zhSel = select([{ value: '', label: '自动选择' }].concat(opts.zh.map(function (v) { return { value: v.name, label: v.name }; })),
      cfg.voiceZh, function (v) { cfg.voiceZh = v; saveConfig(); });
    var enSel = select([{ value: '', label: '自动选择' }].concat(opts.en.map(function (v) { return { value: v.name, label: v.name }; })),
      cfg.voiceEn, function (v) { cfg.voiceEn = v; saveConfig(); });
    b.appendChild(row('中文音色', zhSel, '系统未安装自然语音时自动使用本地语音；朗读中切换不会丢失位置'));
    b.appendChild(row('英文音色（中英混排）', enSel));
    b.appendChild(row('性别偏好', select(['auto', 'male', 'female'].map(function (v) {
      return { value: v, label: { auto: '自动', male: '男声优先', female: '女声优先' }[v] };
    }), cfg.gender, function (v) { cfg.gender = v; saveConfig(); })));
    b.appendChild(row('语调', slider(0.1, 2, 0.1, cfg.pitch, function (v) { cfg.pitch = v; saveConfig(); }, null, { 'data-ai': 'pitch' }),
      '当前 ' + cfg.pitch.toFixed(1)));
    b.appendChild(row('句间停顿 ' + cfg.sentencePause + ' ms', slider(0, 1200, 20, cfg.sentencePause,
      function (v) { cfg.sentencePause = v; saveConfig(); }, function () { renderTab(); })));
    b.appendChild(row('段间停顿 ' + cfg.paragraphPause + ' ms', slider(0, 2000, 20, cfg.paragraphPause,
      function (v) { cfg.paragraphPause = v; saveConfig(); }, function () { renderTab(); })));
    b.appendChild(checkbox('中英混排按语种切换音色 / 读音规则', cfg.mixedLang, function (v) { cfg.mixedLang = v; saveConfig(); }));

    b.appendChild(section('朗读定位与内容控制'));
    b.appendChild(checkbox('句级高亮 + 页面跟随滚动', cfg.highlight, function (v) { cfg.highlight = v; if (!v) clearHighlight(); saveConfig(); }));
    b.appendChild(checkbox('朗读字幕悬浮窗（可拖动）', cfg.subtitle, function (v) { cfg.subtitle = v; v ? showSubtitle() : hideSubtitle(); saveConfig(); }));
    b.appendChild(row('字幕字号', slider(12, 32, 1, cfg.subtitleFontSize, function (v) {
      cfg.subtitleFontSize = v; saveConfig();
      if (subtitleWin) { var x = subtitleWin.querySelector('.txt'); if (x) x.style.fontSize = v + 'px'; }
    }, null)));
    b.appendChild(checkbox('字幕高对比度（无障碍）', cfg.highContrast, function (v) { cfg.highContrast = v; saveConfig(); setSubtitle('', ''); }));
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('标记本段跳过', function () {
        var st = store.get(S.SKIPS, bookId, []) || [];
        var cur = speech.current ? hash(speech.current.text.slice(0, 40)) : hash(pageText().slice(0, 40));
        if (st.indexOf(cur) < 0) st.push(cur);
        store.set(S.SKIPS, bookId, st); toast('已标记跳过，下次朗读自动略过', 'info');
      }, { 'data-ai': 'skip' }),
      btn('清除跳过标记', function () { store.set(S.SKIPS, bookId, []); toast('已清除', 'info'); }),
      btn('导出朗读文稿', function () { exportScript('txt'); }, { 'data-ai': 'export-script' }),
      btn('导出 Markdown', function () { exportScript('md'); })
    ]));
    var st = store.get(S.STATE, bookId, null);
    b.appendChild(h('div', { class: 'ai-hint', text: st ? '上次朗读：' + fmtDate(st.ts) + ' · ' + (st.anchor ? st.anchor.chapter : '') : '尚无朗读记录' }));
    updatePlayButtons();
  }

  function exportScript(ext) {
    if (!readLog.length) { toast('还没有朗读内容可导出', 'warn'); return; }
    var lines = readLog.map(function (x) { return (x.kind === 'explain' ? '【图表讲解】' : '') + x.text; });
    var text = ext === 'md'
      ? '# ' + (bookMeta.title || '朗读文稿') + '\n\n' + lines.join('\n\n')
      : (bookMeta.title || '朗读文稿') + '\n\n' + lines.join('\n');
    download('朗读文稿-' + fmtDate() + '.' + ext, text, ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8');
  }

  /* ---- 图表页签 ---- */
  function buildChartTab() {
    var b = panelBody;
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('解析本页图表', manualExplain, { class: 'ai-btn primary', 'data-ai': 'explain' }),
      btn('重新生成', function () { doExplain(anchorFor(pageText()), true); }, { 'data-ai': 'regen' })
    ]));
    b.appendChild(checkbox('自动检测页面图表并触发讲解', cfg.autoChart, function (v) { cfg.autoChart = v; saveConfig(); },
      { 'data-ai': 'auto-chart' }));
    b.appendChild(checkbox('允许将页面截图发送给 AI 服务', cfg.allowScreenshot, function (v) {
      cfg.allowScreenshot = v; saveConfig();
      if (!v) toast('图表讲解已停用；正文朗读不受影响', 'info');
    }, { 'data-ai': 'consent' }));
    b.appendChild(row('讲解详略', select([{ value: 'brief', label: '精简版（结论 + 关键数值）' }, { value: 'full', label: '详细解读版（逐项数据）' }],
      cfg.chartDetail, function (v) { cfg.chartDetail = v; saveConfig(); toast('详略已切换，旧缓存自动失效', 'info'); }), { 'data-ai': 'detail' }));
    b.appendChild(row('朗读风格模板', select(Object.keys(TEMPLATES).map(function (k) { return { value: k, label: TEMPLATES[k].label }; }),
      cfg.template, function (v) { cfg.template = v; saveConfig(); toast('模板已切换，旧缓存自动失效', 'info'); })));

    var scripts = store.list(S.SCRIPT).map(function (x) { return { value: x.key, label: x.key }; });
    b.appendChild(row('朗读脚本 / 自定义提示词', select([{ value: '', label: '默认提示词' }].concat(scripts),
      cfg.activeScript, function (v) {
        cfg.activeScript = v;
        var sc = v ? store.get(S.SCRIPT, v, null) : null;
        cfg.customPrompt = sc ? sc.prompt : '';
        saveConfig(); renderTab();
      })));
    var prompt = h('textarea', { class: 'ai-textarea', placeholder: '自定义提示词：控制讲解视角、措辞、详略…', 'data-ai': 'prompt' });
    prompt.value = cfg.customPrompt || '';
    b.appendChild(prompt);
    var nameIn = input({ placeholder: '脚本名称，例如：论文图表', 'data-ai': 'script-name' });
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('保存为脚本', function () {
        var n = cleanText(nameIn.value); if (!n) { toast('请填写脚本名称', 'warn'); return; }
        store.set(S.SCRIPT, n, { prompt: prompt.value, ts: Date.now() });
        cfg.customPrompt = prompt.value; cfg.activeScript = n; saveConfig();
        toast('脚本已保存，可在不同书籍间复用', 'info'); renderTab();
      }),
      btn('应用提示词', function () { cfg.customPrompt = prompt.value; saveConfig(); toast('提示词已生效，缓存键已更新', 'info'); })
    ]));

    b.appendChild(section('讲解结果'));
    var cached = lastExplain || (function () {
      var a = anchorFor(pageText()); var c = store.get(S.EXPLAIN, chartCacheKey(a), null);
      return c ? { text: c.text, level: 0, fromCache: true } : null;
    })();
    var area = h('textarea', { class: 'ai-textarea', 'data-ai': 'explain-text', placeholder: '讲解结果会显示在这里，可直接编辑纠错。' });
    area.value = cached ? cached.text : '';
    b.appendChild(area);
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('保存编辑', function () {
        var a = anchorFor(pageText()), ck = chartCacheKey(a);
        store.set(S.EXPLAIN, ck, { text: area.value, anchor: a, ts: Date.now(), edited: true, key: ck });
        toast('编辑结果已保留并纳入缓存', 'info');
      }),
      btn('朗读讲解', function () { if (area.value.trim()) startReading({ text: area.value, kind: 'explain', resume: false }); }),
      btn('清空本页缓存', function () {
        store.del(S.EXPLAIN, chartCacheKey(anchorFor(pageText())));
        store.set(S.EXPLAIN, 'auto:' + anchorKey(anchorFor(pageText())), 0);
        toast('已清空，可重新生成', 'info');
      })
    ]));
    var pend = store.list(S.PENDING);
    b.appendChild(section('待讲解页面（' + pend.length + '）'));
    if (!pend.length) b.appendChild(h('div', { class: 'ai-hint', text: '暂无。视觉接口不可用或网络中断时会自动标记。' }));
    pend.slice(0, 12).forEach(function (p) {
      b.appendChild(h('div', { class: 'ai-kv' }, [
        h('span', { text: (p.value.anchor ? p.value.anchor.chapter : p.key).slice(0, 24) }),
        btn('补讲', function () {
          var a = p.value.anchor || anchorFor(pageText());
          doExplain(a, true).then(function () { clearPending(a); });
        }, { class: 'ai-btn tiny' })
      ]));
    });
    if (pend.length) b.appendChild(btn('批量补讲', function () {
      pend.forEach(function (p) { if (p.value.anchor) doExplain(p.value.anchor, true); });
      toast('已提交 ' + pend.length + ' 页补讲（按顺序串行）', 'info');
    }));
  }

  /* ---- 理解与检索页签 ---- */
  function buildUnderstandTab() {
    var b = panelBody;
    var q = input({ placeholder: '输入关键词或自然语言问题…', 'data-ai': 'search-input' });
    var mode = select([{ value: 'keyword', label: '关键词检索' }, { value: 'semantic', label: 'AI 语义检索' }],
      cfg.searchMode, function (v) { cfg.searchMode = v; saveConfig(); }, { 'data-ai': 'search-mode' });
    b.appendChild(h('div', { class: 'ai-btn-row' }, [q, mode,
      btn('检索', function () { doSearch(q.value, mode.value).then(function (hits) { if (!hits.length) toast('没有找到相关内容', 'warn'); }); },
        { class: 'ai-btn primary', 'data-ai': 'search' })
    ]));
    b.appendChild(h('div', { class: 'ai-hint', text: '语义检索 = 关键词召回 + AI 重排（无需向量数据库）；索引按书籍指纹增量构建。' }));
    var list = h('div', { class: 'ai-list', 'data-ai': 'hits' });
    (lastHits || []).forEach(function (hit) {
      list.appendChild(h('div', { class: 'ai-hit' }, [
        h('b', { text: '[' + hit.index + '] ' + (hit.chapter || '') }),
        h('div', { text: hit.text.slice(0, 220) + (hit.text.length > 220 ? '…' : '') }),
        h('div', { class: 'ai-btn-row', style: 'margin-top:5px' }, [
          btn('从这里朗读', function () { startReading({ text: hit.text, kind: 'search', resume: false }); }, { class: 'ai-btn tiny' }),
          btn('尝试跳转', function () { jumpToHit(hit); }, { class: 'ai-btn tiny' })
        ])
      ]));
    });
    if (!lastHits) list.appendChild(h('div', { class: 'ai-hint', text: '检索结果会显示在这里。' }));
    b.appendChild(list);

    b.appendChild(section('摘要与改写'));
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('章节 / 本页摘要', function () { makeSummary('chapter'); }),
      btn('全书摘要', function () { makeSummary('book'); }),
      btn('先听摘要', function () {
        var s = lastSummary || (store.get(S.SUMMARY, bookId + ':chapter', null) || {}).text;
        if (!s) { toast('请先生成摘要', 'warn'); return; }
        startReading({ text: s, kind: 'summary', resume: false });
      })
    ]));
    if (lastSummary) b.appendChild(h('div', { class: 'ai-msg assistant', text: lastSummary }));
    b.appendChild(h('div', { class: 'ai-btn-row', style: 'margin-top:8px' }, [
      btn('通俗化改写本页', rewriteText),
      btn('朗读改写版', function () {
        if (!lastRewrite) { toast('请先生成改写', 'warn'); return; }
        startReading({ text: lastRewrite, kind: 'rewrite', resume: false });
      })
    ]));
    if (lastRewrite) b.appendChild(h('div', { class: 'ai-msg assistant', text: lastRewrite.slice(0, 600) }));
    b.appendChild(h('div', { class: 'ai-hint', text: '原文始终保留；改写版仅用于朗读对照，不会改动书籍文件。' }));

    b.appendChild(section('划词与术语'));
    b.appendChild(h('div', { class: 'ai-hint', text: '在阅读页选中文字即弹出词典：中英互译 / AI 释义 / 朗读。' }));
    b.appendChild(checkbox('朗读中自动解释专业术语', cfg.termExplain, function (v) { cfg.termExplain = v; saveConfig(); }));
    var wl = input({ placeholder: '术语白名单，用逗号分隔', value: cfg.termWhitelist });
    wl.addEventListener('change', function () { cfg.termWhitelist = wl.value; saveConfig(); });
    b.appendChild(wl);
    b.appendChild(row('解释详细程度', select([{ value: 'brief', label: '简短（一句话）' }, { value: 'full', label: '详细' }],
      cfg.termDetail, function (v) { cfg.termDetail = v; saveConfig(); })));
  }

  function jumpToHit(hit) {
    var v = getView();
    var done = false;
    try { if (v && typeof v.goTo === 'function') { v.goTo(hit.chapter); done = true; } } catch (e) { }
    try { if (!done && v && v.renderer && typeof v.renderer.goTo === 'function') { v.renderer.goTo({ index: hit.index }); done = true; } } catch (e) { }
    toast(done ? '已尝试跳转到该位置' : '当前格式不支持自动跳转，可直接「从这里朗读」', done ? 'info' : 'warn');
  }

  /* ---- 对话页签 ---- */
  function buildChatTab() {
    var b = panelBody;
    b.appendChild(h('div', { class: 'ai-hint', text: '回答基于本书上下文，附带可跳转的原文引用；涉及图表时复用本页已有讲解，不重复调用视觉模型。' }));
    var box = h('div', { class: 'ai-list', style: 'max-height:330px', 'data-ai': 'chat-log' });
    chatHistory().slice(-20).forEach(function (m) {
      appendChatMessage(box, 'user', m.q, null);
      appendChatMessage(box, 'assistant', m.a, m.anchor);
    });
    b.appendChild(box);
    var ta = h('textarea', { class: 'ai-textarea', placeholder: '就当前段落提问…（Enter 发送，Shift+Enter 换行）', 'data-ai': 'chat-input' });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(ta.value, box); ta.value = ''; }
    });
    b.appendChild(ta);
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('发送', function () { sendChat(ta.value, box); ta.value = ''; }, { class: 'ai-btn primary', 'data-ai': 'chat-send' }),
      btn('清空对话', function () { store.set(S.CHAT, bookId, []); box.innerHTML = ''; }, { class: 'ai-btn danger' })
    ]));
  }

  /* ---- 设置页签 ---- */
  function buildSettingsTab() {
    var b = panelBody;
    if (!cfg.baseUrl) {
      b.appendChild(h('div', { class: 'ai-msg assistant', text: '首次使用引导：① 填入任意 OpenAI 兼容服务的 Base URL 与 API Key；② 填写文本 / 视觉 / 语音模型名；③ 点「连通性自检」；④ 回到「朗读」页开始听书。不配置也能使用本地离线朗读、划词词典与关键词检索。' }));
    }
    b.appendChild(section('接口与模型（E-01 / E-02）'));
    var url = input({ value: cfg.baseUrl, placeholder: 'https://api.openai.com/v1', 'data-ai': 'base-url' });
    url.addEventListener('change', function () { cfg.baseUrl = url.value.trim(); saveConfig(); });
    b.appendChild(row('Base URL', url, '填写 /v1 结尾的地址即可，宿主会自动补 /chat/completions 与 /audio/speech'));
    var key = input({ type: 'password', value: cfg.apiKey, placeholder: 'sk-…', 'data-ai': 'api-key' });
    key.addEventListener('change', function () { cfg.apiKey = key.value.trim(); saveConfig(); });
    b.appendChild(row('API Key', key, '仅保存在本机 SQLite，不会写入日志或随书籍上传'));
    ['text', 'vision', 'tts'].forEach(function (k) {
      var lab = { text: '文本模型', vision: '视觉模型', tts: '语音合成模型' }[k];
      var el = input({ value: cfg.models[k] || '', 'data-ai': 'model-' + k, placeholder: k === 'text' ? 'gpt-4o-mini' : (k === 'vision' ? '可留空则复用文本模型' : 'tts-1') });
      el.addEventListener('change', function () { cfg.models[k] = el.value.trim(); saveConfig(); });
      b.appendChild(row(lab, el, k === 'vision' ? '填多模态模型名；留空自动用文本模型。指向 localhost 即可使用本地模型（D-04）' : ''));
    });
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('连通性自检', function () {
        if (!cfg.baseUrl || !cfg.models.text) { toast('请先填写 Base URL 与文本模型', 'warn'); return; }
        toast('正在自检…', 'info', 2000);
        fetch('/api/ai/selftest', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: cfg.baseUrl, apiKey: cfg.apiKey, model: cfg.models.text })
        }).then(function (r) { return r.json(); }).then(function (d) {
          toast(d.ok ? '自检通过（' + d.latencyMs + ' ms）' : '自检失败：' + d.message, d.ok ? 'info' : 'err', 6000);
        }).catch(function (e) { toast('自检失败：' + e.message, 'err'); });
      }, { class: 'ai-btn primary', 'data-ai': 'selftest' })
    ]));
    var mpOptions = [{ value: '', label: '不使用预设' }].concat((cfg.modelPresets || []).map(function (p) { return { value: p.name, label: p.name }; }));
    b.appendChild(row('多模型预设一键切换', select(mpOptions, cfg.activeModelPreset, function (v) {
      var p = (cfg.modelPresets || []).find(function (x) { return x.name === v; });
      cfg.activeModelPreset = v;
      if (p) { cfg.baseUrl = p.url; cfg.apiKey = p.key; cfg.models = Object.assign({}, cfg.models, p.models); }
      saveConfig(); renderTab(); toast(p ? '已切换模型预设，讲解缓存因模型标识变化自动失效' : '已取消预设', 'info');
    })));
    var pn = input({ placeholder: '预设名称' });
    b.appendChild(h('div', { class: 'ai-btn-row' }, [pn,
      btn('保存当前为预设', function () {
        var n = cleanText(pn.value); if (!n) { toast('请填写名称', 'warn'); return; }
        cfg.modelPresets = (cfg.modelPresets || []).filter(function (p) { return p.name !== n; });
        cfg.modelPresets.push({ name: n, url: cfg.baseUrl, key: cfg.apiKey, models: Object.assign({}, cfg.models) });
        cfg.activeModelPreset = n; saveConfig(); renderTab(); toast('预设已保存', 'info');
      }),
      btn('删除当前预设', function () {
        cfg.modelPresets = (cfg.modelPresets || []).filter(function (p) { return p.name !== cfg.activeModelPreset; });
        cfg.activeModelPreset = ''; saveConfig(); renderTab();
      }, { class: 'ai-btn danger' })
    ]));

    b.appendChild(section('语音与朗读（A / D）'));
    b.appendChild(checkbox('使用云端 AI 语音合成（失败 2 秒内降级本地）', cfg.useCloudTts, function (v) { cfg.useCloudTts = v; saveConfig(); },
      { 'data-ai': 'cloud-tts' }));
    var cv = input({ value: cfg.cloudVoice, placeholder: 'alloy' });
    cv.addEventListener('change', function () { cfg.cloudVoice = cv.value.trim(); saveConfig(); });
    b.appendChild(row('云端音色', cv));
    b.appendChild(row('温度', slider(0, 1, 0.05, cfg.temperature, function (v) { cfg.temperature = v; saveConfig(); }, null)));
    b.appendChild(row('上下文最大字符', slider(1000, 16000, 500, cfg.maxChars, function (v) { cfg.maxChars = v; saveConfig(); }, function () { renderTab(); })));
    b.appendChild(row('界面语言', select([{ value: 'zh', label: '中文' }, { value: 'en', label: 'English' }],
      cfg.language, function (v) { cfg.language = v; saveConfig(); renderTab(); })));

    b.appendChild(section('朗读参数预设（D-01）'));
    var presetNames = Object.keys(cfg.presets || {});
    b.appendChild(row('选择预设', select([{ value: '', label: '未使用预设' }].concat(presetNames.map(function (n) { return { value: n, label: n }; })),
      cfg.activePresetName, function (v) {
        cfg.activePresetName = v;
        var p = v ? cfg.presets[v] : null;
        if (p) Object.assign(cfg, p.fields || {});
        saveConfig(); renderTab(); toast('已应用预设', 'info');
      })));
    var newName = input({ placeholder: '新预设名称' });
    b.appendChild(h('div', { class: 'ai-btn-row' }, [newName,
      btn('保存当前参数', function () {
        var n = cleanText(newName.value); if (!n) { toast('请填写名称', 'warn'); return; }
        cfg.presets[n] = { fields: snapshotParams(), ts: Date.now() };
        cfg.activePresetName = n; saveConfig(); renderTab(); toast('预设已保存', 'info');
      }),
      btn('仅本书使用', function () {
        cfg.bookOverrides[bookId] = { presetName: cfg.activePresetName, fields: snapshotParams(), ts: Date.now() };
        saveConfig(); toast('已为本书单独保存参数（优先于全局）', 'info');
      }),
      btn('清除本书覆盖', function () {
        delete cfg.bookOverrides[bookId]; saveConfig(); toast('已恢复跟随全局', 'info');
      })
    ]));
    b.appendChild(h('div', { class: 'ai-hint', text: '继承规则：本书单独配置的项优先，未单独配置的项跟随全局预设。' }));

    b.appendChild(section('角色音色模拟（D-02）'));
    b.appendChild(checkbox('识别对白并按人物分配音色', cfg.roleEnabled, function (v) { cfg.roleEnabled = v; saveConfig(); }));
    var rm = h('textarea', { class: 'ai-textarea', placeholder: '每行一条：角色名=系统音色名，例如\n林黛玉=Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)' });
    var roles = cfg.roleVoices || {};
    rm.value = Object.keys(roles).map(function (k) { return k + '=' + roles[k]; }).join('\n');
    b.appendChild(rm);
    b.appendChild(btn('保存人物—音色映射', function () {
      var map = {};
      rm.value.split('\n').forEach(function (line) {
        var i = line.indexOf('=');
        if (i > 0) map[cleanText(line.slice(0, i))] = cleanText(line.slice(i + 1));
      });
      cfg.roleVoices = map; saveConfig(); toast('映射已按书保存', 'info');
    }));

    b.appendChild(section('快捷键（可自定义 / 冲突检测）'));
    var hk = store.get(S.HOTKEYS, 'main', null) || DEFAULT_HOTKEYS;
    Object.keys(DEFAULT_HOTKEYS).forEach(function (action) {
      var f = input({ value: hk[action] || DEFAULT_HOTKEYS[action], 'data-ai-hotkey': action, readonly: 'readonly' });
      f.addEventListener('keydown', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var combo = [];
        if (ev.altKey) combo.push('Alt');
        if (ev.ctrlKey) combo.push('Ctrl');
        if (ev.shiftKey) combo.push('Shift');
        if (ev.key && ['Alt', 'Control', 'Shift', 'Meta'].indexOf(ev.key) < 0) combo.push(ev.key);
        if (!combo.length) return;
        var val = combo.join('+');
        var dup = Object.keys(hk).some(function (a) { return a !== action && hk[a] === val; });
        if (dup) { toast('快捷键冲突：' + val + ' 已被其它动作占用', 'err'); return; }
        hk[action] = val; f.value = val;
        store.set(S.HOTKEYS, 'main', hk);
      });
      b.appendChild(row(HOTKEY_LABELS[action], f));
    });
    b.appendChild(btn('恢复默认快捷键', function () {
      store.set(S.HOTKEYS, 'main', Object.assign({}, DEFAULT_HOTKEYS)); renderTab();
    }));
    b.appendChild(h('div', { class: 'ai-hint', text: '输入框获得焦点时自动禁用阅读/朗读类快捷键；点击输入框后直接按下组合键即可绑定。' }));
  }

  function snapshotParams() {
    return {
      rate: cfg.rate, pitch: cfg.pitch, sentencePause: cfg.sentencePause, paragraphPause: cfg.paragraphPause,
      voiceZh: cfg.voiceZh, voiceEn: cfg.voiceEn, gender: cfg.gender, mixedLang: cfg.mixedLang,
      template: cfg.template, chartDetail: cfg.chartDetail, customPrompt: cfg.customPrompt,
      models: Object.assign({}, cfg.models), activeScript: cfg.activeScript
    };
  }

  /* ---- 治理页签 ---- */
  function buildGovernTab() {
    var b = panelBody;
    b.appendChild(section('调用统计与成本（E-05）'));
    var box = h('div', { 'data-ai': 'usage' });
    box.appendChild(h('div', { class: 'ai-hint', text: '正在读取统计…' }));
    b.appendChild(box);
    fetch('/api/ai/usage').then(function (r) { return r.json(); }).then(function (d) {
      usageCache = d.items || [];
      renderUsage(box);
    }).catch(function () { box.textContent = '统计不可用'; });

    var pp = input({ type: 'number', step: '0.001', value: String(cfg.pricePrompt) });
    pp.addEventListener('change', function () { cfg.pricePrompt = Number(pp.value) || 0; saveConfig(); renderUsage(box); });
    var pc = input({ type: 'number', step: '0.001', value: String(cfg.priceCompletion) });
    pc.addEventListener('change', function () { cfg.priceCompletion = Number(pc.value) || 0; saveConfig(); renderUsage(box); });
    var th = input({ type: 'number', step: '1', value: String(cfg.monthlyThreshold) });
    th.addEventListener('change', function () { cfg.monthlyThreshold = Number(th.value) || 0; saveConfig(); renderUsage(box); });
    b.appendChild(row('输入单价（¥ / 1K tokens）', pp));
    b.appendChild(row('输出单价（¥ / 1K tokens）', pc));
    b.appendChild(row('月度提醒阈值（¥，0 表示不提醒）', th));
    b.appendChild(btn('清零统计', function () {
      fetch('/api/ai/usage', { method: 'DELETE' }).then(function () { usageCache = []; renderUsage(box); toast('统计已清零', 'info'); });
    }, { class: 'ai-btn danger' }));

    b.appendChild(section('缓存与隐私（E-07 / E-08 / F-03）'));
    b.appendChild(h('div', { class: 'ai-hint', text: '截图只以内存 data URL 传递，从不落盘，因此不存在临时图片残留；异常退出后下次启动会自动清理过期条目。' }));
    b.appendChild(checkbox('截图外传开关', cfg.allowScreenshot, function (v) { cfg.allowScreenshot = v; saveConfig(); }));
    var statsBox = h('div', { 'data-ai': 'cache-stats' });
    b.appendChild(statsBox);
    fetch('/api/ai/stats').then(function (r) { return r.json(); }).then(function (d) {
      statsBox.innerHTML = '';
      Object.keys(d.scopes || {}).forEach(function (s) {
        statsBox.appendChild(h('div', { class: 'ai-kv' }, [
          h('span', { text: s }),
          h('span', { text: d.scopes[s].count + ' 条 / ' + (d.scopes[s].bytes / 1024).toFixed(1) + ' KB' })
        ]));
      });
    }).catch(function () { });
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('清理讲解缓存', function () { fetch('/api/ai/store/clear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scope: 'explain' }) }).then(function () { toast('讲解缓存已清理', 'info'); renderTab(); }); }),
      btn('清理对话历史', function () { fetch('/api/ai/store/clear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scope: 'chat' }) }).then(function () { toast('对话历史已清理', 'info'); renderTab(); }); }),
      btn('清理正文索引', function () { fetch('/api/ai/store/clear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scope: 'booktext' }) }).then(function () { toast('正文索引已清理，将按需重建', 'info'); renderTab(); }); })
    ]));

    b.appendChild(section('备份与跨设备同步（F-05）'));
    b.appendChild(h('div', { class: 'ai-btn-row' }, [
      btn('导出备份 JSON', function () {
        fetch('/api/ai/backup').then(function (r) { return r.json(); }).then(function (d) {
          download('AI伴读备份-' + fmtDate() + '.json', JSON.stringify(d, null, 2), 'application/json');
          toast('备份已导出（不含书籍源文件）', 'info');
        });
      }, { 'data-ai': 'backup-export' }),
      btn('导入备份', function () { document.querySelector('[data-ai="backup-file"]').click(); })
    ]));
    var file = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none', 'data-ai': 'backup-file' });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var data = JSON.parse(String(fr.result));
          fetch('/api/ai/backup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
            .then(function (r) { return r.json(); }).then(function (d) {
              toast(d.ok ? '已导入 ' + d.imported + ' 条记录' : '导入失败：' + d.error, d.ok ? 'info' : 'err');
              initStore();
            });
        } catch (e) { toast('备份文件不是合法 JSON', 'err'); }
      };
      fr.readAsText(f);
    });
    b.appendChild(file);
    b.appendChild(h('div', { class: 'ai-hint', text: '备份包含设置、朗读状态、讲解缓存、对话历史与统计；默认不含书籍源文件。导入按 (scope,key) 覆盖，冲突以修改时间为准。' }));
  }

  function renderUsage(box) {
    if (!usageCache) return;
    var items = usageCache, today = fmtDate(), month = today.slice(0, 7);
    var sum = { calls: 0, pt: 0, ct: 0 };
    var byFeature = {};
    items.forEach(function (x) {
      if (String(x.day).indexOf(month) === 0) { sum.calls += x.calls || 0; sum.pt += x.promptTokens || 0; sum.ct += x.completionTokens || 0; }
      byFeature[x.feature] = (byFeature[x.feature] || 0) + (x.calls || 0);
    });
    var cost = (sum.pt / 1000) * cfg.pricePrompt + (sum.ct / 1000) * cfg.priceCompletion;
    box.innerHTML = '';
    box.appendChild(h('div', { class: 'ai-kv' }, [h('span', { text: '本月调用次数' }), h('span', { text: String(sum.calls), 'data-ai': 'usage-calls' })]));
    box.appendChild(h('div', { class: 'ai-kv' }, [h('span', { text: '本月 tokens（输入 / 输出）' }), h('span', { text: sum.pt + ' / ' + sum.ct })]));
    box.appendChild(h('div', { class: 'ai-kv' }, [h('span', { text: '预估成本' }), h('span', { text: '¥ ' + cost.toFixed(4) })]));
    Object.keys(byFeature).forEach(function (f) {
      box.appendChild(h('div', { class: 'ai-kv' }, [h('span', { text: '功能 · ' + f }), h('span', { text: byFeature[f] + ' 次' })]));
    });
    if (cfg.monthlyThreshold > 0 && cost >= cfg.monthlyThreshold * 0.8) {
      box.appendChild(h('div', { class: 'ai-msg assistant', text: '提醒：本月预估成本已达到阈值的 ' + Math.round(cost / cfg.monthlyThreshold * 100) + '%，请注意额度。' }));
    }
    var badge = document.querySelector('[data-ai="badge"]');
    if (badge) badge.textContent = sum.calls ? '本月 ' + sum.calls + ' 次调用' : '本地优先';
  }

  /* ==================== 10. 快捷键 / 无障碍 / 启动 ==================== */

  function comboOf(ev) {
    var c = [];
    if (ev.altKey) c.push('Alt');
    if (ev.ctrlKey) c.push('Ctrl');
    if (ev.shiftKey) c.push('Shift');
    if (ev.key && ['Alt', 'Control', 'Shift', 'Meta'].indexOf(ev.key) < 0) c.push(ev.key);
    return c.join('+');
  }
  function inEditable(target) {
    if (!target) return false;
    var tag = (target.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
  }
  function onHotkey(ev) {
    if (inEditable(ev.target)) return;
    var hk = store.get(S.HOTKEYS, 'main', null) || DEFAULT_HOTKEYS;
    var combo = comboOf(ev);
    var action = Object.keys(hk).find(function (a) { return hk[a] === combo; });
    if (!action) return;
    ev.preventDefault(); ev.stopPropagation();
    switch (action) {
      case 'playPause': if (!speech.active) startReading({ resume: true }); else speech.toggle(); break;
      case 'next': speech.next(); break;
      case 'prev': speech.prev(); break;
      case 'stop': speech.stop(); break;
      case 'explain': manualExplain(); break;
      case 'detail': cfg.chartDetail = cfg.chartDetail === 'brief' ? 'full' : 'brief'; saveConfig(); toast('讲解详略：' + cfg.chartDetail, 'info'); if (activeTab === 'chart') renderTab(); break;
      case 'subtitle': cfg.subtitle = !cfg.subtitle; saveConfig(); cfg.subtitle ? showSubtitle() : hideSubtitle(); break;
    }
  }

  function watchReader() {
    var tries = 0;
    var timer = setInterval(function () {
      var v = getView();
      if (v) {
        clearInterval(timer);
        iframeDocs(v).forEach(function (d) { bindSelection(d); bindHotkeys(d); });
        refreshVoices();
        setTimeout(function () { iframeDocs(getView()).forEach(function (d) { bindSelection(d); bindHotkeys(d); }); }, 1200);
        observePages();
      } else if (++tries > 120) clearInterval(timer);
    }, 500);
  }

  function observePages() {
    var last = '', ticks = 0;
    setInterval(function () {
      var v = getView();
      if (!v) return;
      iframeDocs(v).forEach(function (d) { bindSelection(d); bindHotkeys(d); ensureHighlightStyle(d); });
      var txt = pageText();
      if (!txt) return;
      var k = hash(txt.slice(0, 160));
      if (k === last) { if (++ticks % 20 === 0) pushIndex(); return; }
      last = k; ticks = 0;
      if (lastPageKey && lastPageKey !== k) {
        abortPrefix('pre:');                    // E-09：翻页取消未完成预取
        if (speech.active) speech.stop();       // 翻页后不继续读旧页
      }
      lastPageKey = k;
      pushIndex();                             // C-02：增量构建全文索引
      if (cfg.prefetch) prefetchCurrent();
    }, 1500);
  }

  function loadBookMeta() {
    try {
      bookId = new URLSearchParams(location.search).get('ids') || '';
    } catch (e) { bookId = ''; }
    if (!bookId) return;
    fetch('/api/library').then(function (r) { return r.json(); }).then(function (d) {
      var list = Array.isArray(d) ? d : ((d && d.items) || []);
      var b = list.find(function (x) { return x.hash === bookId || x.id === bookId; });
      if (b) bookMeta = { title: b.title || '', format: String(b.format || '').toUpperCase() };
    }).catch(function () { });
  }

  function boot() {
    injectCss();
    loadBookMeta();
    buildPanel();
    setSubtitle('', '');
    hideSubtitle();
    refreshVoices();
    try { window.speechSynthesis.addEventListener('voiceschanged', refreshVoices); } catch (e) { }
    document.addEventListener('keydown', onHotkey, true);
    document.addEventListener('mouseup', function () {
      var sel = window.getSelection ? String(window.getSelection()) : '';
      var txt = cleanText(sel);
      if (txt.length >= 2 && txt.length <= 300) showSelectionPopup(txt);
    });
    window.addEventListener('beforeunload', function () { flushAll(); try { window.speechSynthesis.cancel(); } catch (e) { } });
    window.addEventListener('pagehide', function () { flushAll(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushAll(); });
    // F-03：启动即清理过期的临时条目（7 天）
    fetch('/api/ai/store/prune', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope: 'pending', keep: 500 })
    }).catch(function () { });
    initStore();
    watchReader();
    toast('AI 伴读已就绪 · 离线朗读可直接使用', 'info', 2600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // 供 E2E / 诊断使用（不污染全局命名空间，仅挂一个只读句柄）
  window.__moonAi = {
    cfg: function () { return cfg; },
    store: store,
    speech: speech,
    startReading: startReading,
    capturePageImage: capturePageImage,
    pageText: pageText,
    anchorFor: anchorFor,
    explainPage: explainPage,
    aiChat: aiChat,
    renderTab: renderTab,
    version: 1
  };
})();
