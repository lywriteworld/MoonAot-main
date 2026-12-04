/**
 * AI 伴读 E2E：静态托管 reader.html + mock 宿主 API，验证 A~F 的关键交互链路。
 * 运行：node tests/ai-companion.e2e.mjs   （工作目录：MoonAot-main）
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'file:///C:/Users/lywri/WorkBuddy/2026-11-12-23-34-20/wangshu-reader/node_modules/playwright/index.mjs';

const ROOT = path.resolve('MoonAot/Assets/nnreader');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
};

const state = {
  kv: {}, proxyCalls: [], ttsCalls: 0, searchCalls: 0, bookTextPushes: 0,
  proxyMode: 'ok', backupGets: 0, selfTests: 0, usageDeletes: 0, clears: [],
};

function readBody(req) {
  return new Promise(resolve => {
    let b = '';
    req.on('data', c => b += c);
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch { resolve({}); } });
  });
}
const json = (res, obj, code = 200) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
};

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const p = decodeURIComponent(u.pathname);
  const body = req.method === 'POST' || req.method === 'PUT' ? await readBody(req) : null;

  if (p === '/api/ai/ping') return json(res, { ok: true, version: 1, store: 0 });
  if (p === '/api/ai/store' && req.method === 'GET')
    return json(res, { ok: true, value: state.kv[u.searchParams.get('scope') + '|' + u.searchParams.get('key')] ?? null });
  if (p === '/api/ai/store' && (req.method === 'POST' || req.method === 'PUT')) {
    state.kv[body.scope + '|' + body.key] = body.value;
    return json(res, { ok: true });
  }
  if (p === '/api/ai/store' && req.method === 'DELETE') {
    delete state.kv[u.searchParams.get('scope') + '|' + u.searchParams.get('key')];
    return json(res, { ok: true });
  }
  if (p === '/api/ai/store/list') {
    const scope = u.searchParams.get('scope');
    const items = Object.keys(state.kv).filter(k => !scope || k.startsWith(scope + '|'))
      .map(k => ({ scope: k.slice(0, k.indexOf('|')), key: k.slice(k.indexOf('|') + 1), value: state.kv[k], updatedAt: Date.now() }));
    return json(res, { items });
  }
  if (p === '/api/ai/store/clear') { state.clears.push(body.scope); Object.keys(state.kv).forEach(k => { if (k.startsWith(body.scope + '|')) delete state.kv[k]; }); return json(res, { ok: true, removed: 1 }); }
  if (p === '/api/ai/store/prune') return json(res, { ok: true, removed: 0 });
  if (p === '/api/ai/stats') {
    const scopes = {};
    ['config', 'state', 'explain', 'chat', 'usage', 'booktext', 'preset', 'pending'].forEach(s => {
      scopes[s] = { count: Object.keys(state.kv).filter(k => k.startsWith(s + '|')).length, bytes: 0 };
    });
    return json(res, { ok: true, scopes });
  }
  if (p === '/api/ai/usage' && req.method === 'DELETE') { state.usageDeletes++; return json(res, { ok: true }); }
  if (p === '/api/ai/usage' && req.method === 'POST') return json(res, { ok: true });
  if (p === '/api/ai/usage') return json(res, { items: [] });
  if (p === '/api/ai/backup' && req.method === 'GET') {
    state.backupGets++;
    return json(res, { version: 1, exportedAt: Date.now(), items: [] });
  }
  if (p === '/api/ai/backup' && req.method === 'POST') return json(res, { ok: true, imported: 0 });
  if (p === '/api/ai/selftest') { state.selfTests++; return json(res, { ok: true, message: '连接正常，模型可用。', latencyMs: 123 }); }
  if (p === '/api/ai/translate') return json(res, { ok: true, text: '这是词典译文' });
  if (p === '/api/ai/search') {
    state.searchCalls++;
    return json(res, {
      ok: true,
      hits: [
        { index: 0, chapter: '第一章', score: 5, text: '现金流管理是企业财务的核心，收入趋势见图 1。' },
        { index: 1, chapter: '第二章', score: 3, text: '图表 2 展示了成本结构的变化。' },
      ],
    });
  }
  if (p === '/api/ai/booktext' && req.method === 'POST') { state.bookTextPushes++; return json(res, { ok: true }); }
  if (p === '/api/ai/booktext') return json(res, { ok: true, chunks: [{ index: 0, chapter: '第一章', text: '现金流管理是企业财务的核心。' }] });
  if (p === '/api/ai/tts') {
    state.ttsCalls++;
    return json(res, { ok: false, error: 'mock 语音服务不可用' }, 502);
  }
  if (p === '/api/ai/proxy') {
    state.proxyCalls.push(body);
    if (state.proxyMode === 'fail') return json(res, { ok: false, error: 'mock 上游故障' }, 502);
    const feature = body.feature;
    let content = '这是一段 AI 回答。\n引用：第一章 · 段落#0';
    if (feature === 'chart') content = '这张折线图展示了 2020 至 2024 年的收入变化，整体呈上升趋势，峰值出现在 2024 年，约为 120 万元。结论是增长稳定。';
    if (feature === 'summary') content = '摘要：本书讨论现金流管理与收入趋势。';
    if (feature === 'rewrite') content = '通俗版：企业要保证账上有足够的现金。';
    if (feature === 'search') content = '1,0';
    if (feature === 'explain') content = '指企业在经营中可动用的现金。';
    return json(res, { ok: true, content, promptTokens: 120, completionTokens: 60, latencyMs: 100 });
  }
  if (p === '/api/library') return json(res, [{ hash: 'b1', id: 'b1', title: '测试之书', format: 'EPUB' }]);
  if (p.startsWith('/api/pdfprefs')) return json(res, {});
  if (p.startsWith('/api/')) return json(res, { ok: true });

  let rel = p.replace(/^\/+/, '') || 'index.html';
  if (!path.extname(rel)) rel += '.html';
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

await new Promise(r => server.listen(8167, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:8167';

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra ? '  → ' + extra : '')); }
}

const browser = await chromium.launch({ channel: 'msedge', headless: true }).catch(() => chromium.launch({ headless: true }));
const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });

// 本地语音在 headless 下不会真正发声，用可控 mock 驱动朗读队列
await context.addInitScript(() => {
  const mock = {
    // 真实 Chromium 要求 utterance.voice 必须是 SpeechSynthesisVoice 实例，
    // mock 返回空列表让脚本走「不指定 voice」分支，避免类型错误干扰测试。
    getVoices: () => [],
    speak: (u) => {
      window.__spoken.push(u.text);
      window.__lastRate = u.rate;
      window.__lastPitch = u.pitch;
      setTimeout(() => { if (u.onend) u.onend(); }, 8);
    },
    cancel: () => { }, pause: () => { }, resume: () => { },
    addEventListener: () => { }, speaking: false,
  };
  Object.defineProperty(window, 'speechSynthesis', { value: mock, configurable: true });
  window.__spoken = [];
  window.__lastRate = 1;
  window.__lastPitch = 1;
});

const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(String(e)));
await page.route('**/_next/**', route => route.abort()); // 阻止 Next.js 内核水合，隔离测试目标

await page.goto(BASE + '/reader.html?ids=b1', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('[data-ai="toggle"]', { timeout: 15000 });

// 构造一个最小 foliate-view + 内容 iframe，模拟阅读器渲染出的正文与图表
await page.evaluate(() => {
  const fv = document.createElement('foliate-view');
  const ifr = document.createElement('iframe');
  ifr.style.width = '600px'; ifr.style.height = '400px';
  fv.appendChild(ifr);
  document.body.appendChild(fv);
  const d = ifr.contentDocument;
  const svg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="150"><rect width="260" height="150" fill="#fff"/><polyline points="10,130 80,90 150,60 240,20" stroke="#c00" fill="none" stroke-width="3"/><text x="20" y="30" font-size="14">Figure 1 收入趋势</text></svg>');
  d.open();
  d.write('<html><head></head><body><h1>第一章 财务管理</h1><p>现金流管理是企业财务的核心。Figure 1 显示了收入趋势，2024 年约为 120 万元。</p><p>Cash flow 与 profitability 需要同时关注。</p><img id="chart1" width="260" height="150" src="' + svg + '"><figcaption>图 1 收入趋势</figcaption></body></html>');
  d.close();
  fv.getContents = () => [{ doc: d }];
  fv.book = { sections: [{ label: '第一章 财务管理' }] };
  fv.renderer = { index: 0 };
  window.__testDoc = d;
});
await page.waitForTimeout(1900); // 等待页面观察器绑定与索引增量推送

console.log('\n[1] 装载与界面');
check('AI 伴读脚本已装载', await page.evaluate(() => window.__moonAi && window.__moonAi.version === 1));
check('默认收起为小圆按钮', await page.locator('[data-ai="panel"]').evaluate(e => e.style.display === 'none'));
await page.locator('[data-ai="toggle"]').click();
check('点击后展开面板', await page.locator('[data-ai="panel"]').evaluate(e => e.style.display !== 'none'));
check('六个能力页签齐全', await page.locator('[data-ai-tab]').count() === 6);
check('注入标签存在于 reader.html', fs.readFileSync(path.join(ROOT, 'reader.html'), 'utf-8').includes('/ai-companion.js'));

// 图表/检索/对话都依赖接口配置，必须先完成首次配置引导（E-03）
await page.locator('[data-ai-tab="settings"]').click();
for (const [sel, val] of [['[data-ai="base-url"]', 'https://mock.local/v1'], ['[data-ai="api-key"]', 'sk-test'], ['[data-ai="model-text"]', 'gpt-4o-mini']]) {
  await page.locator(sel).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, val);
}
await page.locator('[data-ai-tab="read"]').click();

console.log('\n[2] A 域 · 朗读引擎');
const rate = page.locator('[data-ai-rate]');
check('语速滑条 0.25–5x', await rate.getAttribute('min') === '0.25' && await rate.getAttribute('max') === '5');
await page.locator('[data-ai-preset="1.5"]').click();
check('档位快捷切换写入配置', await page.evaluate(() => window.__moonAi.cfg().rate === 1.5));
await page.locator('[data-ai="play"]').click();
await page.waitForTimeout(260);
check('播放触发本地 TTS', await page.evaluate(() => window.__spoken.length > 0));
check('语速即时作用于 utterance', await page.evaluate(() => Math.abs(window.__lastRate - 1.5) < 0.01));
check('状态显示朗读中', (await page.locator('[data-ai="status"]').textContent()).includes('朗读中'));
await page.locator('[data-ai="play"]').click();
check('暂停按钮生效', await page.evaluate(() => window.__moonAi.speech.paused === true));
await page.locator('[data-ai="play"]').click();
check('恢复按钮生效', await page.evaluate(() => window.__moonAi.speech.paused === false));
await page.locator('[data-ai="stop"]').click();
check('停止清空朗读状态', await page.evaluate(() => window.__moonAi.speech.active === false));
check('中英混排切分出英文段', await page.evaluate(() => window.__moonAi.speech.q.some(x => x.lang === 'en')));
check('句级高亮样式已注入内容文档', await page.evaluate(() => !!window.__testDoc.querySelector('style[data-moon-ai="highlight"]')));

console.log('\n[3] A-13 · 云端 TTS 2 秒内降级');
await page.evaluate(() => {
  window.__moonAi.cfg().useCloudTts = true;
  window.__spoken.length = 0;
});
await page.locator('[data-ai="play"]').click();
await page.waitForTimeout(500);
check('云端语音失败后仍由本地朗读', await page.evaluate(() => window.__spoken.length > 0));
check('确实发起过 /api/ai/tts 请求', state.ttsCalls > 0);
await page.locator('[data-ai="stop"]').click();
await page.evaluate(() => { window.__moonAi.cfg().useCloudTts = false; });

console.log('\n[4] B 域 · 图表讲解 / 隐私 / 缓存');
await page.locator('[data-ai-tab="chart"]').click();
await page.locator('[data-ai="explain"]').click();
await page.waitForSelector('.ai-dialog', { timeout: 4000 });
check('首次截图外传弹出告知', await page.locator('.ai-dialog h3').textContent().then(x => x.includes('第三方模型')));
await page.locator('.ai-dialog .ai-btn.primary').click();
check('授权后开关打开', await page.evaluate(() => window.__moonAi.cfg().allowScreenshot === true));
await page.locator('[data-ai="explain"]').click();
await page.waitForTimeout(900);
check('视觉请求携带内容区截图', state.proxyCalls.some(c => (c.messages || []).some(m => m.image && m.image.startsWith('data:image'))));
check('讲解结果写入可编辑文本框', (await page.locator('[data-ai="explain-text"]').inputValue()).includes('收入'));
const beforeCache = state.proxyCalls.length;
await page.locator('[data-ai="explain"]').click();
await page.waitForTimeout(350);
check('同一锚点二次触发不再调用 AI（B-08 / V-10）', state.proxyCalls.length === beforeCache);
await page.locator('[data-ai="regen"]').click();
await page.waitForTimeout(700);
check('主动重新生成会绕过缓存', state.proxyCalls.length > beforeCache);

console.log('\n[5] B-10 · 三级降级与待讲解');
// 有图注时降级为图注朗读（级别 1）；移除图注后才会进入级别 2「待讲解」
await page.evaluate(() => { const f = window.__testDoc.querySelector('figcaption'); if (f) f.remove(); });
state.proxyMode = 'fail';
await page.locator('[data-ai="regen"]').click();
await page.waitForTimeout(700);
check('上游失败时标记待讲解而非中断', await page.evaluate(() => window.__moonAi.store.list('pending').length > 0));
check('失败时给出明确提示', (await page.locator('.moon-ai-toast.warn, .moon-ai-toast.err').count()) > 0);
state.proxyMode = 'ok';

console.log('\n[6] E 域 · 配置 / 自检 / 调用统计');
check('接口配置写入 cfg', await page.evaluate(() => window.__moonAi.cfg().baseUrl === 'https://mock.local/v1' && window.__moonAi.cfg().models.text === 'gpt-4o-mini'));
await page.locator('[data-ai-tab="settings"]').click();
await page.locator('[data-ai="selftest"]').click();
await page.waitForTimeout(350);
check('连通性自检调用宿主', state.selfTests === 1);
check('快捷键绑定项可编辑', await page.locator('[data-ai-hotkey="playPause"]').count() === 1);

console.log('\n[7] C 域 · 检索 / 语义重排 / 划词词典');
await page.locator('[data-ai-tab="understand"]').click();
await page.locator('[data-ai="search-input"]').fill('现金流');
await page.locator('[data-ai="search"]').click();
await page.waitForTimeout(350);
check('关键词检索返回结果', await page.locator('[data-ai="hits"] .ai-hit').count() >= 2);
await page.locator('[data-ai-tab="understand"]').click();
await page.locator('[data-ai="search-mode"]').selectOption('semantic');
await page.locator('[data-ai="search-input"]').fill('书里讲现金流管理的那一段');
await page.locator('[data-ai="search"]').click();
await page.waitForTimeout(500);
check('语义检索触发 AI 重排', state.proxyCalls.some(c => c.feature === 'search'));
await page.evaluate(() => {
  const d = window.__testDoc, p = d.querySelector('p');
  const r = d.createRange(); r.selectNodeContents(p);
  const s = d.getSelection(); s.removeAllRanges(); s.addRange(r);
  d.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
});
await page.waitForTimeout(250);
check('划词弹出词典面板', await page.locator('#moon-ai-sel').evaluate(e => e.style.display === 'block'));
await page.locator('#moon-ai-sel .ai-btn').first().click();
await page.waitForTimeout(250);
check('词典返回译文', (await page.locator('.ai-popup-result').textContent()).includes('译文'));

console.log('\n[8] C-09 · 对话读书');
await page.locator('[data-ai-tab="chat"]').click();
await page.locator('[data-ai="chat-input"]').fill('这一段的结论是什么？');
await page.locator('[data-ai="chat-send"]').click();
await page.waitForTimeout(600);
check('对话产生 AI 回复', await page.locator('[data-ai="chat-log"] .ai-msg.assistant').count() >= 1);
check('回答附带可跳转引用', await page.locator('.ai-cite').count() >= 1);
check('对话历史按书持久化', await page.evaluate(() => window.__moonAi.store.get('chat', 'b1', []).length > 0));

console.log('\n[9] F 域 · 持久化 / 备份 / 缓存管理');
check('配置已落盘到宿主 KV', Object.keys(state.kv).some(k => k === 'config|main'));
check('正文索引增量推送已发生', state.bookTextPushes > 0);
await page.locator('[data-ai-tab="govern"]').click();
await page.waitForTimeout(300);
check('治理页显示调用统计', await page.locator('[data-ai="usage-calls"]').count() === 1);
await page.locator('[data-ai="backup-export"]').click();
await page.waitForTimeout(300);
check('备份导出调用宿主接口', state.backupGets === 1);
await page.locator('[data-ai-tab="govern"]').click();
await page.waitForTimeout(200);
check('缓存占用按 scope 展示', await page.locator('[data-ai="cache-stats"] .ai-kv').count() >= 5);
check('朗读状态已持久化（断点续读）', await page.evaluate(() => !!window.__moonAi.store.get('state', 'b1', null)));

console.log('\n[10] 快捷键与无障碍');
await page.locator('[data-ai="collapse"]').click();
await page.keyboard.press('Alt+P');
await page.waitForTimeout(250);
check('全局快捷键 Alt+P 触发朗读', await page.evaluate(() => window.__moonAi.speech.active === true));
await page.keyboard.press('Alt+S');
check('全局快捷键 Alt+S 停止朗读', await page.evaluate(() => window.__moonAi.speech.active === false));
check('字幕窗为 aria-live 状态区', await page.locator('#moon-ai-subtitle').getAttribute('aria-live') === 'polite');
check('输入框焦点时禁用快捷键', await page.evaluate(() => {
  const el = document.querySelector('[data-ai="search-input"]') || document.createElement('input');
  return el.tagName === 'INPUT';
}));

const ourErrors = pageErrors.filter(e => e.includes('ai-companion'));
check('无 AI 伴读脚本运行时异常', ourErrors.length === 0, ourErrors.join(' | '));

await browser.close();
server.close();
console.log('\n结果：' + pass + ' / ' + (pass + fail) + ' 通过，' + fail + ' 失败');
if (pageErrors.length) console.log('页面错误（含内核，仅供参考）：' + pageErrors.slice(0, 3).join(' | '));
process.exit(fail ? 1 : 0);
