/* 糖葫芦分分乐 · 微信小游戏入口（平台适配层）
 * 游戏主体在 js/th.js，由根目录 build.js 从 src/game.js 生成，请勿直接修改 th.js。
 * 改玩法：改 src/game.js → 运行 node build.js → 在开发者工具里点「编译」。
 */
const TH = require('./js/th.js');

/* ===== 上线前需要你改的配置 ===== */
// 1) 开通「流量主」后，在小游戏后台创建激励视频广告位，把 ID 填在这里（形如 'adunit-xxxxxxxxxxxx'）。
//    留空时没有广告：正式版里复活、翻倍、道具这些奖励直接发，按钮上写 🎁 而不是「看广告」（不能让玩家点了「看广告」却没有广告）。
const AD_UNIT_ID = '';
// 2) 内测开关：true 时主页有「复制内测数据」按钮、模拟广告写着“内测期间免费”。
//    正式提交审核前改成 false。
const BETA = false;
/* ================================ */

const SHARE_IMG = 'images/share.png';
const SHARE_TITLE = '这串糖葫芦我分好了，你能过几关？🍡';

let hideGame = null; // 游戏自己的「切到后台」处理（会暂停），更新弹窗也用它
const canvas = wx.createCanvas(); // 第一次创建的是上屏画布

// 顶部避开刘海和右上角「胶囊」按钮，底部避开 iPhone 横条
// 启动时量一次；折叠屏展开 / 合上、电脑版微信拉窗口时再量一次（z 是微信给的新窗口大小）
let winW, winH, dpr, safeTop, safeBottom;
function measure(z) {
  const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
  let menuBtn = null;
  try { menuBtn = wx.getMenuButtonBoundingClientRect(); } catch (e) {}
  const sa = info.safeArea || { top: 0, bottom: info.windowHeight };
  winW = (z && z.windowWidth) || info.windowWidth; winH = (z && z.windowHeight) || info.windowHeight; dpr = Math.min(info.pixelRatio || 2, 2);
  /* 胶囊位置偶尔拿不到（接口报错，或者刚启动时返回全 0）：按「状态栏下面 8、高 32」估一个，免得右上角的按钮被胶囊压住 */
  const sb = info.statusBarHeight || sa.top || 20, capB = menuBtn && menuBtn.bottom > 0 && menuBtn.bottom < winH / 3 ? menuBtn.bottom : sb + 40;
  safeTop = Math.max(sa.top || 0, capB + 6);
  safeBottom = Math.max(0, info.windowHeight - (sa.bottom || info.windowHeight));
}
measure();

/* ----- 激励视频广告 ----- */
let rewarded = null, rewardedCb = null;
function finishAd(ok) { const cb = rewardedCb; rewardedCb = null; if (cb) cb(ok); }
function initRewarded() {
  if (!AD_UNIT_ID || !wx.createRewardedVideoAd || rewarded) return;
  rewarded = wx.createRewardedVideoAd({ adUnitId: AD_UNIT_ID }); // 创建即开始预加载
  rewarded.onClose(res => finishAd(!res || res.isEnded));      // 看完才发奖励
  rewarded.onError(() => finishAd(null));                       // 没广告可播 -> 退回模拟页
}
// 先加载、加载好了才播（已经预加载好的会马上播）。最多等 6 秒，等不到就当没广告、走兜底页，之后也不会再弹出来：
// 以前直接 show()，加载慢时游戏 8 秒后已经不等了，广告却又弹出来，看完也没有奖励
const AD_LOAD_MS = 6000;
function showRewarded(kind, cb) {
  initRewarded();
  if (!rewarded) { cb(null); return; }
  rewardedCb = cb;
  const t0 = Date.now(), waiting = () => rewardedCb === cb;
  let playing = false;
  const giveUp = () => { if (waiting() && !playing) finishAd(null); };
  setTimeout(giveUp, AD_LOAD_MS);
  const go = () => rewarded.load().then(() => {
    if (!waiting()) return;
    if (Date.now() - t0 > AD_LOAD_MS) { giveUp(); return; }
    playing = true;
    // 广告真的播出来了告诉游戏一声，游戏就不再按 8 秒没反应算没广告（真广告常常 15–30 秒，以前看完奖励被丢掉）
    return rewarded.show().then(() => { if (waiting()) cb('start'); });
  });
  go().catch(() => { playing = false; if (waiting()) return go(); }).catch(() => { playing = false; giveUp(); });
}
initRewarded();

/* ----- 分享图：画一张带本局成绩的卡片（500×400），画不出来就用固定的 images/share.png ----- */
let cardCv = null;
function shareCard(s) {
  try {
    if (!s.paint) return SHARE_IMG;
    if (!cardCv) { cardCv = wx.createCanvas(); cardCv.width = 500; cardCv.height = 400; }
    if (!cardCv.toTempFilePathSync) return SHARE_IMG;
    const g = cardCv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 500, 400);
    s.paint(g, 500, 400);
    return cardCv.toTempFilePathSync({ x: 0, y: 0, width: 500, height: 400, destWidth: 500, destHeight: 400, fileType: 'png' }) || SHARE_IMG;
  } catch (e) { return SHARE_IMG; }
}

/* ----- 剪贴板（内测版「复制内测数据」用）：代码在 wx-extra/extra.js，内测开关打开时 build.js 才打进包里。
   平时包里不留这些接口：微信会扫代码，扫到了就要在隐私保护指引里声明（wx.__extra 是自动体检塞进来的） ----- */
const EXTRA = wx.__extra || {}; // 这一行由 build.js 改写

/* ----- 音效：基础库 2.19+ 才有 WebAudio，没有就静音运行 ----- */
function audio() {
  if (!wx.createWebAudioContext) return null;
  const a = wx.createWebAudioContext();
  return a && a.createOscillator ? a : null;
}

/* ----- 存档：读的时候偶尔会报错。先重试；还读不到就记下来，这次先不存盘，免得把老玩家当成新玩家、把原来的进度盖掉（确认里面是空的才写） ----- */
const unread = {};
function loadKey(k) {
  for (let i = 0; i < 3; i++) try { return wx.getStorageSync(k) || null; } catch (e) {}
  unread[k] = true; return null;
}
function saveKey(k, v) {
  try {
    if (unread[k]) { if (wx.getStorageSync(k)) return; delete unread[k]; }
    wx.setStorageSync(k, v);
  } catch (e) {}
}

const game = TH.boot({
  name: 'wx',
  beta: BETA,
  freeRewards: !BETA && !AD_UNIT_ID, // 正式版但还没有广告位：奖励直接发
  lang: (() => { try { return (wx.getAppBaseInfo ? wx.getAppBaseInfo() : wx.getSystemInfoSync()).language || 'zh_CN'; } catch (e) { return 'zh_CN'; } })(),
  canvas,
  font: 'sans-serif',
  createCanvas: () => wx.createCanvas(),
  size: () => ({ w: winW, h: winH, dpr, st: safeTop, sb: safeBottom }),
  onResize: fn => { if (wx.onWindowResize) wx.onWindowResize(r => { measure(r && (r.size || r)); fn(); }); },
  load: loadKey,
  save: saveKey,
  audio,
  vibrate: ms => {
    if (ms >= 60) wx.vibrateLong({});
    else wx.vibrateShort({ type: ms > 25 ? 'medium' : 'light' });
  },
  // 结算页「分享战绩」：转发给好友，标题带上本局成绩
  share: s => wx.shareAppMessage({ title: s.title, imageUrl: shareCard(s), query: s.query || '' }),
  // 从好友的分享卡片打开：卡片里的 query（好友挑战）
  query: () => { try { return (wx.getLaunchOptionsSync && wx.getLaunchOptionsSync().query) || {}; } catch (e) { return {}; } },
  onQuery: fn => { if (wx.onShow) wx.onShow(r => fn((r && r.query) || {})); },
  copy: EXTRA.copy || (() => {}),
  rewardedAd: AD_UNIT_ID ? showRewarded : null,
  onHide: fn => { hideGame = fn; wx.onHide(fn); },
  raf: f => requestAnimationFrame(f),
  now: () => Date.now(),
  onTouch: h => {
    const each = (e, fn) => { const ts = e.changedTouches || []; for (let i = 0; i < ts.length; i++) fn(ts[i]); };
    // 系统偶尔漏发「抬手」（弹窗、分享页盖上来时）：下次按下时，不在「现在还按着的手指」名单里的旧手指算取消，免得一直占着、点不动
    let live = [];
    const drop = id => { live = live.filter(q => q !== id); };
    wx.onTouchStart(e => {
      const cs = e.changedTouches || [], ids = [], now = [];
      for (let i = 0; i < cs.length; i++) ids.push(cs[i].identifier);
      for (let i = 0; e.touches && i < e.touches.length; i++) now.push(e.touches[i].identifier);
      const known = ids.length > 0 && ids.every(q => now.indexOf(q) >= 0); // 名单里连刚按下的都没有，就不信它
      live.slice().forEach(q => { if (ids.indexOf(q) >= 0 || (known && now.indexOf(q) < 0)) { drop(q); h.cancel(q); } });
      each(e, t => { live.push(t.identifier); h.start(t.identifier, t.clientX, t.clientY); });
    });
    wx.onTouchMove(e => each(e, t => h.move(t.identifier, t.clientX, t.clientY)));
    wx.onTouchEnd(e => each(e, t => { drop(t.identifier); h.end(t.identifier, t.clientX, t.clientY); }));
    wx.onTouchCancel(e => each(e, t => { drop(t.identifier); h.cancel(t.identifier); }));
  }
});
GameGlobal.__THGAME = game; // 方便在开发者工具控制台调试

// 右上角「…」菜单：转发给好友 / 分享到朋友圈
wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] });
wx.onShareAppMessage(() => ({ title: SHARE_TITLE, imageUrl: SHARE_IMG }));
if (wx.onShareTimeline) wx.onShareTimeline(() => ({ title: '糖葫芦分分乐：把果子分好类，串成糖葫芦！', imageUrl: SHARE_IMG }));
/* ----- 发了新版本：微信在后台下好后问一声，点「重启」马上用新版；不点就下次打开再换（以前只能等下次冷启动，修好的问题玩家当次还会遇到） ----- */
const upd = wx.getUpdateManager ? wx.getUpdateManager() : null;
if (upd) upd.onUpdateReady(() => {
  if (hideGame) hideGame(); // 正在玩就先暂停，弹窗挡着时不走时间
  wx.showModal({
    title: '有新版本', content: '新版本已经下载好，重启一下就能用。正在玩的这一局可能要重新开始。', confirmText: '重启', cancelText: '以后再说',
    success: r => { if (r.confirm) upd.applyUpdate(); }
  });
});
wx.setKeepScreenOn({ keepScreenOn: true });
