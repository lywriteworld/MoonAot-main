/**
 * 批量删除 E2E：静态托管 shelf 前端，mock 书库 API，验证批量管理交互链路。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'file:///C:/Users/lywri/WorkBuddy/2026-11-12-23-34-20/wangshu-reader/node_modules/playwright/index.mjs';

const ROOT = path.resolve('MoonAot/bin/Release/net10.0/win-x64/publish/Assets/shelf');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const books = [
  { id: 'b1', hash: 'b1', title: '三体', author: '刘慈欣', format: 'EPUB', progress: 0.2, favorite: false, missing: false, hasCover: true, coverVersion: 1, addedAt: 1, lastReadAt: null, fileSize: 1000 },
  { id: 'b2', hash: 'b2', title: '百年孤独', author: '马尔克斯', format: 'PDF', progress: 0, favorite: true, missing: false, hasCover: false, coverVersion: 0, addedAt: 2, lastReadAt: null, fileSize: 2000 },
  { id: 'b3', hash: 'b3', title: '活着', author: '余华', format: 'TXT', progress: 0.8, favorite: false, missing: false, hasCover: false, coverVersion: 0, addedAt: 3, lastReadAt: null, fileSize: 500 },
];
let removedPayload = null;

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = decodeURIComponent(u.pathname);
  const json = (obj) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (p === '/api/library/remove-books' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => { removedPayload = JSON.parse(body); json({ ok: true, count: 2 }); });
    return;
  }
  if (p === '/api/library/page') {
    const offset = Number(u.searchParams.get('offset') || 0);
    const limit = Number(u.searchParams.get('limit') || 120);
    json({ total: books.length, offset, items: books.slice(offset, offset + limit) });
    return;
  }
  if (p === '/api/library/facets') { json({ total: 3, reading: 1, unread: 1, finished: 1, favorites: 1, authors: [], folders: [] }); return; }
  if (p === '/api/appsettings') { json({ sortMode: 'recent', sortDesc: true }); return; }
  if (p === '/api/library/recent') { json([]); return; }
  if (p === '/api/appinfo') { json({ version: 'x', bookCount: 3, isAot: true }); return; }
  if (p === '/api/defaultcover') { res.writeHead(404); res.end(); return; }
  if (p.startsWith('/cover/')) { res.writeHead(404); res.end(); return; }
  if (p.startsWith('/shelf/')) p = p.slice('/shelf/'.length);
  let rel = p.replace(/^\/+/, '') || 'index.html';
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(8159, '127.0.0.1', r));

const browser = await chromium.launch({ channel: 'msedge', headless: true }).catch(() => chromium.launch({ headless: true }));
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e).slice(0, 150)));
await page.goto('http://127.0.0.1:8159/', { waitUntil: 'load' });
await page.waitForTimeout(3500);

const results = [];
function check(name, ok) { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}`); }

// 1. 批量管理按钮存在
const batchBtn = page.locator('.icon-btn').filter({ has: page.locator('svg.lucide-list-checks-icon') }).first();
check('批量管理按钮存在', (await batchBtn.count()) > 0);

// 2. 点击进入批量模式
await batchBtn.click();
await page.waitForTimeout(400);
check('批量模式工具栏出现', (await page.locator('.batch-bar').count()) > 0);

// 3. 卡片处于选择模式
check('卡片进入选择模式', (await page.locator('.book-card.select-mode').count()) >= 3);

// 4. 点击两张卡片选中
const cards = page.locator('.book-card.select-mode');
await cards.nth(0).click();
await cards.nth(1).click();
await page.waitForTimeout(300);
const selText = await page.locator('.batch-info').innerText();
check('选中计数正确（已选 2 本）', /已选\s*2\s*本/.test(selText));

// 5. 勾选角标
check('选中卡片有勾选标记', (await page.locator('.sel-check.on').count()) === 2);

// 6. 删除流程：确认对话框 → 调 API
await page.locator('.batch-actions button', { hasText: '删除所选' }).click();
await page.waitForTimeout(500);
const confirmBtn = page.locator('.n-dialog__action button').filter({ hasText: '移除' }).first();
check('确认对话框出现', (await confirmBtn.count()) > 0);
await confirmBtn.click();
await page.waitForTimeout(1200);
check('批量删除 API 收到 2 个 id', removedPayload !== null && removedPayload.ids.length === 2);

// 7. 删除后退出批量模式
check('删除后退出批量模式', (await page.locator('.batch-bar').count()) === 0);

console.log(results.join('\n'));
console.log('pageerror:', errors.slice(0, 3).join('|') || 'none');
const pass = results.filter(r => r.startsWith('PASS')).length;
console.log(`\n结果：${pass}/${results.length} 通过`);
await page.screenshot({ path: 'tests/batch-delete-e2e.png' });
await browser.close();
server.close();
