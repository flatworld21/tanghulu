// 微信版平时不打进包的两样东西：复制内测数据。wxgame/game.js 里 BETA 是 true 时，build.js 才把它拷成 wxgame/js/extra.js；
// 自动体检（scripts/wx-smoke.js）直接用这一份，所以关着也一直有人跑。
/* ----- 剪贴板：后台隐私指引未声明「剪切板」时会失败，改为弹窗显示内容 ----- */
function copy(text, ok) {
  wx.setClipboardData({
    data: text,
    success: () => ok && ok(),
    fail: () => wx.showModal({ title: '请截图发给开发者', content: text.slice(0, 600), showCancel: false })
  });
}

module.exports = { copy };
