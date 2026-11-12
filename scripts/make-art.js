// 生成图标、微信分享图和 CrazyGames 封面：node scripts/make-art.js
// 用电脑上的 Chrome（后台不弹窗）在画布上画出来再存成 png，不需要任何美术素材。
//   web/icon-512.png、web/icon-192.png        图标
//   wxgame/images/share.png                   微信转发封面（5:4）
//   store/crazygames/cover-*.png              CrazyGames 封面（横 / 竖 / 方）
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
const PORT = 9400 + Math.floor(Math.random() * 400);
const JOBS = [
  { out: 'web/icon-512.png', w: 512, h: 512, kind: 'icon' },
  { out: 'web/icon-192.png', w: 192, h: 192, kind: 'icon' },
  { out: 'wxgame/images/share.png', w: 500, h: 400, kind: 'share' },
  { out: 'store/crazygames/cover-1920x1080.png', w: 1920, h: 1080, kind: 'cover' },
  { out: 'store/crazygames/cover-800x1200.png', w: 800, h: 1200, kind: 'cover' },
  { out: 'store/crazygames/cover-800x800.png', w: 800, h: 800, kind: 'cover' },
];
function findChrome() {
  const c = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  throw new Error('没找到 Chrome 或 Edge 浏览器');
}
const GAME_SRC = fs.readFileSync(path.join(ROOT, 'src/game.js'), 'utf8');
const FRUIT_SRC = GAME_SRC.slice(GAME_SRC.indexOf('//<fruit>'), GAME_SRC.indexOf('//</fruit>')); // 游戏里画果子的函数
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ======== 以下函数在浏览器页面里运行 ======== */
function paint(o) {
  const FONT = '"Segoe UI","Microsoft YaHei","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; const g = c.getContext('2d');
  const W = o.w, H = o.h, U = Math.min(W, H);
  // 背景：暖红色 + 灯笼光斑
  const bg = g.createRadialGradient(W / 2, H * 0.42, U * 0.05, W / 2, H / 2, Math.max(W, H) * 0.75);
  bg.addColorStop(0, '#c23a52'); bg.addColorStop(0.55, '#7a1f33'); bg.addColorStop(1, '#3a0f1c');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  let s = 12345; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = rnd() * H, r = U * (0.04 + rnd() * 0.1), col = ['255,190,90', '255,120,90', '255,220,150'][i % 3];
    const rg = g.createRadialGradient(x, y, 1, x, y, r); rg.addColorStop(0, 'rgba(' + col + ',.22)'); rg.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  // 一串裹了糖衣的糖葫芦：中心 (x,y)，果子直径 d，倾斜 rot
  function skewer(x, y, d, rot, fruits) {
    const n = fruits.length, len = n * d;
    g.save(); g.translate(x, y); g.rotate(rot);
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = d * 0.35; g.shadowOffsetY = d * 0.12;
    g.lineCap = 'round'; g.lineWidth = d * 0.12; g.strokeStyle = '#e8c98a'; g.beginPath(); g.moveTo(0, -len / 2 - d * 0.5); g.lineTo(0, len / 2 + d * 1.1); g.stroke();
    g.shadowColor = 'transparent';
        fruits.forEach((e, i) => { const cy = -len / 2 + d * (i + 0.5); g.save(); g.translate(0, cy + d * 0.05); g.rotate(-rot); paintFruit(g, e, d * 0.46); g.restore(); });
    rr(-d * 0.62, -len / 2 - d * 0.14, d * 1.24, len + d * 0.28, d * 0.62);
    const gl = g.createLinearGradient(-d * 0.62, 0, d * 0.62, 0); gl.addColorStop(0, 'rgba(255,205,110,.5)'); gl.addColorStop(0.5, 'rgba(255,170,60,.12)'); gl.addColorStop(1, 'rgba(255,140,40,.45)');
    g.fillStyle = gl; g.fill(); g.lineWidth = d * 0.05; g.strokeStyle = 'rgba(255,236,180,.9)'; g.stroke();
    g.lineWidth = d * 0.09; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-d * 0.4, -len / 2 + d * 0.5); g.lineTo(-d * 0.4, len / 2 - d * 0.9); g.stroke();
    g.restore();
  }
  function title(text, x, y, size, maxW) {
    g.save(); g.font = '900 ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = size * 0.22; g.strokeStyle = '#4a0f1e'; g.strokeText(text, x, y + size * 0.05, maxW);
    const tg = g.createLinearGradient(0, y - size / 2, 0, y + size / 2); tg.addColorStop(0, '#fff'); tg.addColorStop(0.6, '#ffe9a8'); tg.addColorStop(1, '#ffb347');
    g.fillStyle = tg; g.fillText(text, x, y, maxW); g.restore();
  }
  const SETS = [0, 1, 2, 3, 4].map(t => [t, t, t, t]); // 果子用游戏里同一个 paintFruit 来画
  if (o.kind === 'icon') {
    skewer(W * 0.5, H * 0.47, U * 0.2, 0.5, [0, 1, 2, 3]);
  } else if (o.kind === 'share') {
    title('糖葫芦分分乐', W / 2, H * 0.17, U * 0.17, W * 0.9);
    [-2, -1, 0, 1, 2].forEach((k, i) => skewer(W / 2 + k * W * 0.17, H * 0.62 + Math.abs(k) * H * 0.02, U * 0.125, k * 0.13, SETS[i]));
  } else {
    const wide = W > H * 1.3, tall = H > W * 1.3;
    if (wide) { title('Candy Skewers', W / 2, H * 0.2, H * 0.19, W * 0.9); [-2, -1, 0, 1, 2].forEach((k, i) => skewer(W / 2 + k * W * 0.13, H * 0.66 + Math.abs(k) * H * 0.02, H * 0.115, k * 0.14, SETS[i])); }
    else if (tall) { title('Candy', W / 2, H * 0.13, W * 0.24, W * 0.9); title('Skewers', W / 2, H * 0.29, W * 0.24, W * 0.9); [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => skewer(W / 2 + k * W * 0.22, H * 0.68 + Math.abs(k) * H * 0.015, W * 0.15, k * 0.12, SETS[i])); }
    else { title('Candy', W / 2, H * 0.15, W * 0.2, W * 0.9); title('Skewers', W / 2, H * 0.35, W * 0.2, W * 0.9); [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => skewer(W / 2 + k * W * 0.2, H * 0.72 + Math.abs(k) * H * 0.012, W * 0.105, k * 0.12, SETS[i])); }
  }
  return c.toDataURL('image/png').split(',')[1];
}

(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'make-art-'));
  const chrome = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let list;
    for (let i = 0; i < 100; i++) { try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (list.some(t => t.type === 'page')) break; } catch (e) { } await sleep(100); }
    const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('连接浏览器失败')); });
    let id = 0; const wait = new Map();
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } };
    const send = (method, params) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params: params || {} })); });
    for (const job of JOBS) {
      const r = await send('Runtime.evaluate', { expression: `(()=>{${FRUIT_SRC};return (${paint.toString()})(${JSON.stringify(job)})})()`, returnByValue: true });
      if (!r.result || !r.result.result || !r.result.result.value) throw new Error('画图失败：' + JSON.stringify(r).slice(0, 300));
      const file = path.join(ROOT, job.out); fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(r.result.result.value, 'base64'));
      console.log(job.out + '  ' + job.w + '×' + job.h + '  ' + (fs.statSync(file).size / 1024).toFixed(0) + 'KB');
    }
    ws.close();
  } finally {
    chrome.kill(); await sleep(400);
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { }
  }
})().catch(e => { console.error(e.message || e); process.exit(1); });
