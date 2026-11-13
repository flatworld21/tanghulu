# 糖葫芦分分乐

果子分类闯关的休闲小游戏：把混在一起的果子在竹签之间挪来挪去，让每串都是同一种，串成糖葫芦。一份代码，三个平台（网页 / 微信小游戏 / CrazyGames）。英文名暂定 Candy Skewers。

## 目录

| 路径 | 内容 |
|---|---|
| `src/game.js` | 游戏主体（规则、关卡生成、求解器、界面全部在这里，只改这个文件） |
| `web/` | 网页外壳模板、PWA 清单、离线缓存、图标、CrazyGames 平台适配 |
| `wxgame/` | 微信小游戏工程（`game.js` 是平台适配层，`js/th.js` 是构建生成的） |
| `build.js` | 把 `src/game.js` 分发到各平台 |
| `scripts/` | 自动体检、录预览视频、生成图标和封面 |
| `store/crazygames/` | CrazyGames 封面、文案、预览视频 |
| `store/wechat/` | 微信小游戏提审资料（每一栏怎么填、图标、截图） |

## 构建

```
node build.js
```

- 网页：推送到 GitHub 的 main 分支后自动部署到 GitHub Pages（`.github/workflows/pages.yml`：构建 → 两套体检 → 发布 `dist/web/`；体检不过不发布）。也可以手动把 `dist/web/` 里的全部文件传到任意静态托管。
- 微信小游戏：用微信开发者工具导入 `wxgame/` 目录（`project.config.json` 里的 `appid` 要换成这个游戏自己的）。
- CrazyGames：上传 `dist/candy-skewers-crazygames-<版本>.zip`。

## 玩法

- 每根签最多串 4 个果子。点一串拿起最上面连着的同种果子，再点另一串放下；只能放在同种果子上面或空签上。
- 所有签都是「空的」或「4 个同一种」就过关，做好的那串会裹上糖衣。
- 关卡无限：第 1 关 2 种果子，越往后越多，第 85 关起 12 种（`STEPS` 表）。每 4 关有一关「盲盒关」，压在下面的果子先盖住，露到最上面才翻开。
- 每日挑战：按日期出题，全世界同一题，每天第一次过关 🍬+30。
- 道具：悔棋、提示（求解器算出下一步）、加一根签（每关一次）。用完后可以花糖果买，糖果不够时看广告拿。

## 关卡是怎么来的

- 关卡不是手工做的：按关卡号当随机种子洗牌发牌，再用求解器（`solve`，深度优先 + 查重）验证有解，没解就换一副，所以**每一关保证能过**。
- 「提示」用的是同一个求解器，从当前局面现算；如果当前局面已经走死，会提示先悔棋或加签。
- 实测前 300 关全部有解，生成一关最慢不到 0.1 秒。

## 中英文

- 系统语言是中文就显示中文，否则英文；主页左上角可手动切换。网页版测试英文：地址后面加 `?lang=en`。
- 文字都在 `src/game.js` 里用 `tr('中文','English')` 写在一起；果子名字在 `FRUITS`。

## 微信小游戏 / CrazyGames

外壳和另外两个游戏（`D:\prj\sgame`、`D:\prj\kitchen`）是同一套，开关含义相同：

- `wxgame/game.js` 顶部：`AD_UNIT_ID`（激励视频广告位；留空时正式版的奖励直接发，按钮显示 🎁）、`BETA`（内测开关，现在是 `false`，即正式版）。提审资料在 `store/wechat/`。
- `web/portal-crazygames.js` 顶部：`BASIC_LAUNCH`（基础上线期奖励直接发、按钮显示 🎁；平台通知进入 Full Launch 后改 `false`）。
- CrazyGames 版新玩家第一次打开直接进第 1 关；存档跟着平台账号走（投稿时勾选 Progress Save）。

## 电脑上

- 宽屏时场地两边显示果子图鉴、玩法提示和本关数据。
- 键盘：Z 悔棋、H 提示、R 重来、Esc 或 P 暂停。

## 脚本

- `node scripts/wx-smoke.js`：自动体检。模拟微信环境随机乱点几万次（4 种屏幕 × 中英文），再按求解器把关卡打通、把过关页的按钮都点一遍。每次改完代码并 `node build.js` 后跑一下。
- `node scripts/cg-smoke.js`：CrazyGames 版体检。用假的浏览器和假的平台 SDK 运行 `dist/crazygames/index.html`，检查云存档和本机存档迁移、新玩家直接开玩、gameplayStart/Stop、基础上线期免广告、广告看完/出错、SDK 没加载或卡住时的退路，最后随机乱点。改了 `web/` 或 `src/` 后跑一下。
- `node scripts/record-preview.js`：自动录 CrazyGames 预览视频（机器人按求解器自动玩 18 秒）。
- `node scripts/make-art.js`：重新生成图标、微信分享图和 CrazyGames 封面（纯代码画的，不需要美术素材）。
