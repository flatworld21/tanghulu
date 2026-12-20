// 构建脚本：node build.js
// 把 src/game.js 分发到三个平台：
//   dist/web/        网页版（上传到 GitHub Pages 等静态托管）
//   wxgame/js/th.js  微信小游戏（用微信开发者工具打开 wxgame 目录）
//   android/app/src/main/assets/  安卓 App 内置网页
const fs = require('fs');
const path = require('path');
const R = (...p) => path.join(__dirname, ...p);
const game = fs.readFileSync(R('src/game.js'), 'utf8');
const ver = (game.match(/const VER='([^']+)'/) || [])[1] || 'dev';
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);

function copy(from, to) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }
function write(to, s) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, s); }

// 网页
const tpl = fs.readFileSync(R('web/index.template.html'), 'utf8');
if (!tpl.includes('/*__GAME__*/')) throw new Error('模板缺少 /*__GAME__*/ 占位符');
const html = tpl.replace('/*__GAME__*/', () => game);
write(R('dist/web/index.html'), html);
for (const f of ['manifest.json', 'icon-192.png', 'icon-512.png']) copy(R('web', f), R('dist/web', f));
write(R('dist/web/sw.js'), fs.readFileSync(R('web/sw.js'), 'utf8').replace(/const CACHE='[^']*'/, `const CACHE='thfl-${ver}-${stamp}'`));

// CrazyGames 海外网页平台版：dist/crazygames/（上传时用同目录生成的 zip）
{
  const portal = fs.readFileSync(R('web/portal-crazygames.js'), 'utf8');
  const cg = html
    .replace('<!--__PORTAL__-->', () => '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n<script>\n' + portal + '</script>')
    .replace(/<link rel="manifest"[^>]*>\s*/, '');
  if (cg === html) throw new Error('模板缺少 <!--__PORTAL__--> 占位符');
  fs.rmSync(R('dist/crazygames'), { recursive: true, force: true });
  write(R('dist/crazygames/index.html'), cg);
  copy(R('web/icon-192.png'), R('dist/crazygames/icon-192.png'));
  const zip = R('dist', 'candy-skewers-crazygames-' + ver + '.zip');
  try {
    if (fs.existsSync(zip)) fs.rmSync(zip);
    require('child_process').execFileSync('powershell', ['-NoProfile', '-Command',
      "Compress-Archive -Path '" + R('dist/crazygames/*') + "' -DestinationPath '" + zip + "'"], { stdio: 'ignore' });
  } catch (e) { console.log('（zip 打包失败，可手动压缩 dist/crazygames 文件夹）'); }
}

// 微信小游戏
write(R('wxgame/js/th.js'), '// 由 build.js 从 src/game.js 生成，请勿直接修改\n' + game);

// 安卓 App
if (fs.existsSync(R('android'))) {
  write(R('android/app/src/main/assets/index.html'), html);
}
// 剪贴板、好友排行榜的接口：内测或排行榜开关打开才打进微信包（说明见 wx-extra/extra.js）
{
  const f = R('wxgame/game.js'), s = fs.readFileSync(f, 'utf8'), on = /const (BETA|RANK) = true/.test(s), to = R('wxgame/js/extra.js');
  const s2 = s.replace(/const EXTRA = .*?; \/\//, () => `const EXTRA = ${on ? "require('./js/extra.js')" : 'wx.__extra || {}'}; //`);
  if (!/const EXTRA = /.test(s)) throw new Error('wxgame/game.js 里找不到 EXTRA 那一行');
  if (s2 !== s) fs.writeFileSync(f, s2);
  if (on) fs.copyFileSync(R('wx-extra/extra.js'), to); else fs.rmSync(to, { force: true });
}
console.log(`构建完成 v${ver} (${stamp})  网页 ${(html.length / 1024).toFixed(0)}KB`);
