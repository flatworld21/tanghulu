// 由 build.js 从 src/game.js 生成，请勿直接修改
/* 糖葫芦分分乐 · 游戏主体（网页 / 微信小游戏 / CrazyGames 共用）
 * 不直接使用 DOM，所有平台差异通过 boot(PF) 传入的 PF 对象提供：
 *   canvas, createCanvas(), size()->{w,h,dpr,st,sb}, onResize(fn), load(k), save(k,v),
 *   audio(), vibrate(ms), share({title,text}), copy(text,ok), rewardedAd(kind,cb)|null,
 *   onHide(fn), raf(fn), now(), onTouch({start,move,end,cancel,cmd}), font, name, beta,
 *   desktop（可选，true 表示鼠标键盘设备；cmd('pause'|'undo'|'hint'|'restart') 由键盘触发）
 */
var TH = (function () {
//<core>
const CAP=4; // 每根签最多串 4 个果子
const FRUITS=[ // 果子是用代码画的（见 paintFruit），颜色和形状都要一眼分得清；e 只用在分享文字里
 {e:'🍓',n:'草莓',ne:'Strawberry',c:'#ff5d6c'},
 {e:'🍊',n:'橙子',ne:'Orange',c:'#ff9f3a'},
 {e:'🍇',n:'葡萄',ne:'Grape',c:'#a06bff'},
 {e:'🥝',n:'猕猴桃',ne:'Kiwi',c:'#8fce4a'},
 {e:'🫐',n:'蓝莓',ne:'Blueberry',c:'#5b84f0'},
 {e:'🍋',n:'柠檬',ne:'Lemon',c:'#ffe14a'},
 {e:'🍑',n:'桃子',ne:'Peach',c:'#ff9eb0'},
 {e:'🍉',n:'西瓜',ne:'Watermelon',c:'#3fae58'},
 {e:'',n:'火龙果',ne:'Dragon Fruit',c:'#ff4f9f'},
 {e:'🌰',n:'栗子',ne:'Chestnut',c:'#b5703a'},
 {e:'🍍',n:'菠萝圈',ne:'Pineapple Ring',c:'#f2c230'},
 {e:'🍒',n:'樱桃',ne:'Cherry',c:'#e0213f'}];
//<fruit>
// 在画布 g 的原点画第 t 种果子，R 是半径。不用表情符号：各手机上的表情长得不一样，而且好几种颜色太接近
function paintFruit(g,t,R){
  const P=Math.PI,T=P*2;
  g.save();g.scale(R,R);g.lineJoin='round';g.lineCap='round';
  const grad=(x,y,r,c0,c1)=>{const q=g.createRadialGradient(x-r*0.35,y-r*0.4,r*0.08,x,y,r*1.05);q.addColorStop(0,c0);q.addColorStop(1,c1);return q};
  const fs=(fill,ol,lw)=>{g.fillStyle=fill;g.fill();if(ol){g.lineWidth=lw||0.07;g.strokeStyle=ol;g.stroke()}};
  const el=(x,y,rx,ry,rot,fill)=>{g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(rx,ry);g.beginPath();g.arc(0,0,1,0,T);g.restore();g.fillStyle=fill;g.fill()};
  const ball=(x,y,r,c0,c1,ol)=>{g.beginPath();g.arc(x,y,r,0,T);fs(grad(x,y,r,c0,c1),ol)};
  const shine=(x,y,r)=>el(x,y,r,r*0.5,-0.7,'rgba(255,255,255,.6)');
  const leaf=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*0.5,-l*0.5,l,0);g.quadraticCurveTo(l*0.5,l*0.5,0,0);fs('#5cc24f','#2c7a34',0.05);g.restore()};
  // 左右对称的轮廓：pts 是右半边（起点 + 若干段贝塞尔曲线，起点终点都在中线上）
  const sym=(pts)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=6)g.bezierCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3],pts[i+4],pts[i+5]);
    for(let i=pts.length-6;i>=2;i-=6)g.bezierCurveTo(-pts[i+2],pts[i+3],-pts[i],pts[i+1],-pts[i-2],pts[i-1]);g.closePath()};
  switch(t){
  case 0:{ // 草莓：红色水滴形 + 黄籽 + 绿蒂
    sym([0,0.98,0.5,0.8,1,0.1,0.84,-0.4,0.7,-0.84,0.22,-0.8,0,-0.62]);fs(grad(0,0,1,'#ff7d88','#de1f3b'),'#9c1029');
    for(const d of [[-0.42,-0.22],[0.05,-0.3],[0.48,-0.18],[-0.22,0.12],[0.26,0.1],[-0.48,0.3],[0.02,0.46],[0.46,0.36],[-0.14,0.72]])el(d[0],d[1],0.055,0.09,0,'#ffe27a');
    leaf(0,-0.66,-P/2-1.15,0.55);leaf(0,-0.66,-P/2+1.15,0.55);leaf(0,-0.62,-P/2,0.42);shine(-0.42,-0.42,0.2);break}
  case 1:{ // 橙子：切开的橙片，放射状的瓣
    ball(0,0,0.95,'#ffb347','#f07800','#b85300');el(0,0,0.8,0.8,0,'#ffe9bf');el(0,0,0.72,0.72,0,'#ff9a26');
    g.strokeStyle='#ffe9bf';g.lineWidth=0.075;for(let i=0;i<8;i++){const a=i*T/8+0.2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*0.74,Math.sin(a)*0.74);g.stroke()}
    el(0,0,0.11,0.11,0,'#ffe9bf');shine(-0.36,-0.4,0.16);break}
  case 2:{ // 葡萄：三颗紫色的小球
    g.lineWidth=0.09;g.strokeStyle='#6b4a2a';g.beginPath();g.moveTo(0,-0.5);g.lineTo(0.08,-0.95);g.stroke();leaf(0.08,-0.86,-0.25,0.5);
    for(const d of [[-0.44,-0.2],[0.44,-0.2],[0,0.42]]){ball(d[0],d[1],0.53,'#cfa8ff','#6230c4','#3f1a8c');shine(d[0]-0.2,d[1]-0.22,0.12)}break}
  case 3:{ // 猕猴桃：绿色切片，白芯，一圈黑籽
    ball(0,0,0.95,'#b0824e','#8a5a2c','#5a3513');el(0,0,0.83,0.83,0,'#9ddb3f');el(0,0,0.6,0.6,0,'#b6e85a');el(0,0,0.27,0.22,0.3,'#f6f9da');
    for(let i=0;i<10;i++){const a=i*T/10;el(Math.cos(a)*0.45,Math.sin(a)*0.45,0.075,0.04,a,'#1d2a12')}shine(-0.4,-0.44,0.15);break}
  case 4:{ // 蓝莓：蓝色圆球，顶上一个小星冠
    ball(0,0,0.93,'#8fb6ff','#2a48c2','#182a82');
    g.beginPath();for(let i=0;i<10;i++){const a=-P/2+i*T/10,r=i%2?0.13:0.32;g.lineTo(0.12+Math.cos(a)*r,-0.2+Math.sin(a)*r)}g.closePath();fs('#16257a','#0f1a5c',0.05);
    shine(-0.46,-0.46,0.17);break}
  case 5:{ // 柠檬：黄色，两头尖
    g.rotate(-0.5);g.beginPath();g.moveTo(-1.04,0);g.bezierCurveTo(-0.84,-0.16,-0.62,-0.74,0,-0.74);g.bezierCurveTo(0.62,-0.74,0.84,-0.16,1.04,0);g.bezierCurveTo(0.84,0.16,0.62,0.74,0,0.74);g.bezierCurveTo(-0.62,0.74,-0.84,0.16,-1.04,0);g.closePath();
    fs(grad(0,0,1,'#fff68a','#f2c200'),'#a98200');for(const d of [[0.2,0.3],[0.45,0.05],[-0.1,0.42],[0.3,-0.3],[-0.4,0.25]])el(d[0],d[1],0.035,0.035,0,'rgba(190,140,0,.55)');
    shine(-0.2,-0.4,0.2);break}
  case 6:{ // 桃子：粉色，中间一道沟，一片叶子
    ball(0,0.04,0.92,'#ffe1e6','#ff7f9c','#cf4c72');g.lineWidth=0.07;g.strokeStyle='#d9587c';g.beginPath();g.moveTo(-0.05,-0.86);g.quadraticCurveTo(0.34,-0.2,0.02,0.6);g.stroke();
    leaf(0,-0.84,-0.55,0.6);shine(-0.46,-0.36,0.17);break}
  case 7:{ // 西瓜：深绿色圆球，黑绿条纹
    ball(0,0,0.94,'#74dc72','#1f9440','#0d5a26');g.save();g.beginPath();g.arc(0,0,0.9,0,T);g.clip();g.strokeStyle='#0c5a27';g.lineWidth=0.13;
    for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(k*0.2,-1);g.bezierCurveTo(k*0.62+0.1,-0.4,k*0.62-0.1,0.4,k*0.2,1);g.stroke()}g.restore();shine(-0.44,-0.46,0.17);break}
  case 8:{ // 火龙果：玫红皮，白果肉，黑籽
    ball(0,0,0.95,'#ff6ab0','#f01f86','#a30f58');el(0,0,0.76,0.76,0,'#fffafc');
    for(const d of [[-0.4,-0.3],[-0.05,-0.5],[0.36,-0.36],[-0.52,0.08],[-0.16,-0.1],[0.2,-0.02],[0.54,0.08],[-0.34,0.4],[0.02,0.3],[0.36,0.42],[0,0.6],[0.14,-0.28]])el(d[0],d[1],0.055,0.04,d[0]*3,'#22161c');break}
  case 9:{ // 栗子：棕色，尖顶，底下一块浅色
    const o=[0,-1,0.2,-0.72,0.96,-0.5,0.96,0.2,0.96,0.72,0.5,0.95,0,0.95];
    sym(o);fs(grad(0,0,1,'#cf8a4c','#63340f'),'#3a1c08');g.save();sym(o);g.clip();el(0,1.02,0.9,0.42,0,'#ecd0a0');g.restore();shine(-0.4,-0.32,0.17);break}
  case 10:{ // 菠萝圈：金黄色的圈，中间有洞
    g.beginPath();g.arc(0,0,0.95,0,T);g.arc(0,0,0.34,0,T,true);g.fillStyle=grad(0,0,1,'#ffe66b','#eda400');g.fill();
    g.strokeStyle='#c98a00';g.lineWidth=0.05;for(let i=0;i<12;i++){const a=i*T/12;g.beginPath();g.moveTo(Math.cos(a)*0.4,Math.sin(a)*0.4);g.lineTo(Math.cos(a)*0.9,Math.sin(a)*0.9);g.stroke()}
    g.strokeStyle='#a56c00';g.lineWidth=0.07;g.beginPath();g.arc(0,0,0.95,0,T);g.stroke();g.beginPath();g.arc(0,0,0.34,0,T);g.stroke();shine(-0.46,-0.5,0.14);break}
  default:{ // 樱桃：两颗小红球连着绿梗
    g.strokeStyle='#3f8f3a';g.lineWidth=0.09;g.beginPath();g.moveTo(-0.42,0.05);g.quadraticCurveTo(-0.3,-0.6,0.12,-0.92);g.quadraticCurveTo(0.3,-0.4,0.46,0);g.stroke();leaf(0.12,-0.9,0.35,0.52);
    ball(-0.44,0.42,0.5,'#ff7686','#b00020','#6e0013');shine(-0.62,0.22,0.11);ball(0.46,0.36,0.5,'#ff7686','#b00020','#6e0013');shine(0.28,0.16,0.11)}
  }
  g.restore();
}
//</fruit>
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* —— 规则（签 = 数组，下标 0 是最底下的果子，数字是果子种类）—— */
const topRun=s=>{let n=s.length;if(!n)return 0;const t=s[n-1];let r=1;while(r<n&&s[n-1-r]===t)r++;return r};
const uniform=s=>s.length>0&&topRun(s)===s.length;
const complete=s=>s.length===CAP&&uniform(s);
const canMove=(st,a,b)=>a!==b&&st[a].length>0&&st[b].length<CAP&&(st[b].length===0||st[b][st[b].length-1]===st[a][st[a].length-1]);
// 把 a 顶上连着的同种果子挪到 b（放不下的留在原地），返回挪了几个
function doMove(st,a,b){if(!canMove(st,a,b))return 0;const n=Math.min(topRun(st[a]),CAP-st[b].length);for(let i=0;i<n;i++)st[b].push(st[a].pop());return n}
const isDone=st=>st.every(s=>s.length===0||complete(s));
// 还有没有「有意义」的走法（整串同种挪到空签不算）
function hasMove(st){for(let a=0;a<st.length;a++){if(!st[a].length||complete(st[a]))continue;for(let b=0;b<st.length;b++){if(!canMove(st,a,b))continue;if(!st[b].length&&uniform(st[a]))continue;return true}}return false}

/* —— 求解器：深度优先 + 查重。用来保证每一关有解，也用来给「提示」 —— */
function solve(start,maxNodes){
  const st=start.map(s=>s.slice()),seen=new Set(),path=[];let nodes=0;const lim=maxNodes||60000;
  const key=()=>st.map(s=>s.join(',')).sort().join('|');
  function moves(){
    const out=[];let emptyUsed;
    for(let a=0;a<st.length;a++){const A=st[a];if(!A.length||complete(A))continue;const run=topRun(A),uni=run===A.length;emptyUsed=false;
      for(let b=0;b<st.length;b++){if(!canMove(st,a,b))continue;const B=st[b];
        if(!B.length){if(uni||emptyUsed)continue;emptyUsed=true;out.push([a,b,run,1])}
        else{const room=CAP-B.length;if(room<run)out.push([a,b,room,0]); // 只能挪一部分：最后才试
          else out.push([a,b,run,uniform(B)?(B.length+run===CAP?4:3):2])}}}
    out.sort((x,y)=>y[3]-x[3]);return out;
  }
  function dfs(){
    if(isDone(st))return true;if(++nodes>lim)return false;
    const k=key();if(seen.has(k))return false;seen.add(k);
    for(const m of moves()){const a=m[0],b=m[1],n=m[2];
      for(let i=0;i<n;i++)st[b].push(st[a].pop());path.push([a,b]);
      if(dfs())return true;
      path.pop();for(let i=0;i<n;i++)st[a].push(st[b].pop());
      if(nodes>lim)return false}
    return false;
  }
  return dfs()?path:null;
}

/* —— 关卡：第 n 关有几种果子、是不是「盲盒关」（压在下面的果子先盖住） —— */
const STEPS=[[1,2],[2,3],[4,4],[7,5],[11,6],[17,7],[25,8],[35,9],[49,10],[65,11],[85,12]]; // [从第几关起, 果子种类数]
function levelSpec(n){
  let colors=2;for(const s of STEPS)if(n>=s[0])colors=s[1];
  const first=STEPS.some(s=>s[0]===n&&n>1); // 这一关第一次出现新果子
  return{n,colors,empty:n===1?1:2,hidden:n>=12&&n%4===0&&!first,first};
}
function dailySpec(dateNum){return{n:0,colors:7+dateNum%3,empty:2,hidden:dateNum%2===0,first:false,daily:true}}
// 按规格发牌：随机打乱，要求有解、开局没有现成的整串。v 是第几种摆法（见 LV_VAR）
function deal(spec,seed,v){
  const k0=(v||0)*200;
  for(let k=k0;k<k0+200;k++){
    const r=rng32(seed*977+k*7919+13),bag=[];
    for(let c=0;c<spec.colors;c++)for(let i=0;i<CAP;i++)bag.push(c);
    for(let i=bag.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=bag[i];bag[i]=bag[j];bag[j]=t}
    const st=[];for(let c=0;c<spec.colors;c++)st.push(bag.slice(c*CAP,c*CAP+CAP));
    for(let i=0;i<spec.empty;i++)st.push([]);
    if(st.some(complete))continue;
    if(spec.colors>2&&st.some(s=>s.length&&topRun(s)>=3))continue;
    const sol=solve(st,40000);
    if(sol)return{sticks:st,sol:sol.length,tries:k-k0+1};
  }
  return null;
}
// 同样多的果子，随便发的牌难度能差几十倍。所以每一关、每一天用哪种摆法（36 进制一位）由 scripts/tune-levels.js 用机器人离线挑好，一波松一波紧
const LV_VAR='000r3f01c1ggup5i73c0b9s14b16mc74lph741hc9f9a1nc0k563cclvbbgsde8s6b9in3x4qaon8wbfrly0k9rz1eswxv61zhpojop6p94qwudf728swqt0rhoi46se9jc5iiidb8jz7ucbh23tvcgrd91ywrsogeg6pph84o8jgpibab3n0dyvk6284kgxlzsm0etzxqalnz96rarw66afo3if9dubb2lmyldtr6bjh2epzt4dtorgli21xizmawdp4v0bdp1aalcg8awyuwti4nfqj5lgzp7bl3sji8xz';
const DAILY0=20815,DAILY_VAR='ew3t8a0e3g851r2b49oq620m0u7jkhm0x6e2g6agmwa001940346lppdbf08cqj5fn30kuc8h5dk6e57db6h7jnc8861utb288e31j05c9cbx9i1u877a35c5h5v7gg92n3n1jz4d0d720202pyt1f6ii2x76gl3rhi2008jh03q0iod675937lu36062ne3w28cxcj4577827jm67ok2mce550hgn411623q011gdc6ge2cf1o9i29g4f19b1486052f3law6vu46h64i8my53s6v40eh0313ri2908mo5e3mau43c44b4i2fctgdo31360c92hbdn83e0aebj65fs7535bd4hkg84zh16g06h0019d4fd90g8aa41d01671c5e9u47ie11qo35h46345zjbl408dr72a118f6z8ae2b7tl70d4183anhls21b7c7989429qko8gc8mx3271qc3j7hi42hf21lr2x6d8072369zqra3kyc0a3ox7f62pd35db0x1g8j4f0o9al82eci7a13krdo0cee31d6j51sy71pj5o3txf6pn5d63ki5i9039rqlk3fl5p32fk70eh84d021liudpbh52a222142e45t0mka3e0f1f7i5w50s02c31422a28431061493b2a0z5d5g83bw16dv5zz043w080y6711j2k7602g0qgciqg1f47ge3a270300d83k40l'; // DAILY0 = 2026-12-28（从 1970-01-01 数的天数），一天一位
const dayNo=dn=>Math.round(Date.UTC(Math.floor(dn/10000),Math.floor(dn/100)%100-1,dn%100)/864e5);
const varAt=(t,i)=>i>=0&&i<t.length?parseInt(t[i],36):0;
// 第 300 关以后没有挑过：借用第 201～300 关的摆法，换掉果子种类和签的顺序，看起来是新的一关
function genLevel(n){
  if(n<=300||LV_VAR.length<300)return deal(levelSpec(n),n,varAt(LV_VAR,n-1));
  const m=201+(n-201)%100,L=deal(levelSpec(m),m,varAt(LV_VAR,m-1));if(!L)return null;
  const r=rng32(n*7919+5),mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
  const p=mix(FRUITS.map((f,i)=>i)),full=mix(L.sticks.filter(s=>s.length).map(s=>s.map(t=>p[t])));
  return{sticks:full.concat(L.sticks.filter(s=>!s.length)),sol:L.sol,tries:L.tries};
}
const genDaily=dn=>deal(dailySpec(dn),dn,varAt(DAILY_VAR,dayNo(dn)-DAILY0));
//</core>

const VER='1.0';

function boot(PF){
/* ================= 基础 ================= */
const W=420;let H=747,S=1,OX=0,OY=0,SW=420,SH=747,DPR=1;
const cv=PF.canvas,ctx=cv.getContext('2d');
const FONT=PF.font||'sans-serif';
// 微信小游戏画布只认 normal/bold 字重
const F=(size,wt)=>((wt==='900'&&PF.name==='wx')?'bold':(wt||'bold'))+' '+Math.round(size*10)/10+'px '+FONT;
// 内测开关：true 显示「复制内测数据」和内测文案；正式提审前由各平台外壳传 beta:false
const BETA=PF.beta!==false,AD_WAIT=BETA?5:2;
function todayStr(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

/* ================= 存档 ================= */
const SKEY='thfl_save_v1';
let save={st:{first:'',days:[],wins:0,dailyWins:0,sec:0,ads:{},adSkip:0,props:{u:0,h:0,k:0},restarts:0,moves:0,stuck:0},
  lvl:0,coins:30,props:{u:10,h:3,k:2},daily:{d:'',done:false},mute:false,tut:false,skin:0,skins:[0]};
let FRESH=true; // 第一次打开（没有存档）
/* ================= 外观：用星星解锁，只换样子，不影响难度 ================= */
const SKINS=[ // bg 背景，ba 草靶子，st 竹签（平时、选中），gl 糖衣（左、中、右）和描边
  {zh:'红灯笼',en:'Red Lantern',bg:['#8a2438','#5a1628','#2a0a16'],ba:['#e6c27a','#a8773a'],st:['#e8c98a','#fff3c4'],gl:['255,205,110','255,170,60','255,140,40','255,236,180']},
  {zh:'竹林小摊',en:'Bamboo Grove',price:120,bg:['#2f6b4c','#1c4a38','#0b231c'],ba:['#c5d67c','#6f8c3a'],st:['#cfdc92','#fbffd8'],gl:['235,240,130','190,220,90','150,200,70','245,255,190']},
  {zh:'冰雪节',en:'Snow Festival',price:250,bg:['#3a74a8','#234a7c','#0f2348'],ba:['#eaf6ff','#8fb8da'],st:['#d5e6f2','#ffffff'],gl:['200,235,255','150,210,255','120,190,255','235,250,255']},
  {zh:'樱花祭',en:'Sakura Fair',price:400,bg:['#a4507c','#6c2f5e','#301434'],ba:['#ffd3e2','#d07a9c'],st:['#f3cfd6','#fff2f6'],gl:['255,195,220','255,150,195','255,120,175','255,225,238']},
  {zh:'星夜庙会',en:'Starry Fair',price:600,bg:['#4a3a8c','#2a2260','#100c2c'],ba:['#ffe08a','#c08a2c'],st:['#d8ccff','#ffffff'],gl:['215,190,255','255,215,130','170,140,255','255,240,190']}];
const skin=()=>SKINS[save.skin]||SKINS[0];
const SAVE_DEF=JSON.parse(JSON.stringify(save));
try{const s=JSON.parse(PF.load(SKEY)||'null');if(s){FRESH=false;const st=Object.assign({},save.st,s.st||{});save=Object.assign(save,s);save.st=st}}catch(e){}
// 存档可能被改坏或来自旧版本：对象 / 列表 / 数字类型不对的，换回默认值（防止开不了局）
(function fixSave(o,d){for(const k in d){const dv=d[k],v=o[k];if(Array.isArray(dv)){if(!Array.isArray(v))o[k]=JSON.parse(JSON.stringify(dv))}else if(dv&&typeof dv==='object'){if(!v||typeof v!=='object'||Array.isArray(v))o[k]=JSON.parse(JSON.stringify(dv));else fixSave(v,dv)}else if(typeof dv==='number'&&(typeof v!=='number'||!isFinite(v)))o[k]=dv}})(save,SAVE_DEF);
save.skins=save.skins.filter((v,i,a)=>typeof v==='number'&&v>=1&&v<SKINS.length&&v%1===0&&a.indexOf(v)===i);save.skins.unshift(0);if(save.skins.indexOf(save.skin)<0)save.skin=0;
if(save.gift&&(typeof save.gift!=='object'||typeof save.gift.d!=='string'||!(save.gift.n>=0)||save.gift.n!==Math.floor(save.gift.n)))save.gift=null;
function persist(){try{PF.save(SKEY,JSON.stringify(save))}catch(e){}}
const stat=()=>save.st;
function markDay(){const d=todayStr(),s=stat();if(!s.first)s.first=d;if(s.days.indexOf(d)<0){s.days.push(d);if(s.days.length>60)s.days.shift()}}
const PRICE={u:5,h:20,k:40};
/* ================= 语言：手机系统是中文就显示中文，否则英文；主页可手动切换 ================= */
let ZH=true;
function applyLang(){ZH=save.lang?save.lang==='zh':/^zh/i.test(String(PF.lang||'zh'));try{PF.onLang&&PF.onLang(ZH)}catch(e){}}
const tr=(zh,en)=>ZH?zh:en, fruitName=f=>ZH?f.n:f.ne;
applyLang();

/* ================= 音效（合成音，无需素材） ================= */
let AC=null,audioOK=true,acT=-1,acAt=0,acBad=0,acStk=0;
function ac(){
  if(!audioOK)return null;
  if(!AC){try{AC=PF.audio()}catch(e){AC=null}if(!AC||!AC.createOscillator){audioOK=false;return null}}
  if(AC.state==='closed'){acReset();return audioOK?ac():null}
  if(AC.state!=='running'){acT=-1;try{const p=AC.resume&&AC.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
  else{const c=AC.currentTime,n=PF.now();if(c!==acT){acT=c;acAt=n}else if(n-acAt>1500&&acStk<3){acStk++;acReset();acBad--;return ac()}} // 写着在播、时钟却不走：换一个
  return AC;
}
// 接电话、看广告、切后台以后声音通道可能坏掉：换一个新的再试，坏了 6 次才当这台机器放不了声音（以前坏一次就一直没声音）
function acReset(){const o=AC;AC=null;acT=-1;if(++acBad>5)audioOK=false;try{const p=o&&o.state!=='closed'&&o.close&&o.close();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function tone(f,d,type,vol,f2,delay){
  if(save.mute)return;const a=ac();if(!a)return;
  try{
    const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.2,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.03);
  }catch(e){acReset()}
}
const sClick=()=>tone(700,0.06,'triangle',0.1);
const sSel=()=>tone(540,0.08,'sine',0.16,720);
const sMove=n=>{for(let i=0;i<n;i++)tone(420+i*70,0.09,'triangle',0.15,300+i*70,i*0.05)};
const sBad=()=>tone(170,0.12,'square',0.06,120);
const sDone=()=>[659,784,1047].forEach((f,i)=>tone(f,0.18,'triangle',0.18,null,i*0.07));
const sWin=()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,0.25,'triangle',0.2,null,i*0.1));
function vib(ms){if(!save.mute)try{PF.vibrate(ms)}catch(e){}}

/* ================= 状态 ================= */
// sticks：每根签是果子对象的数组（下标 0 在最底下）。果子 {t 种类, h 是否盖住, fx/fy/at 飞行动画}
const GM={state:'menu',mode:'level',lvl:1,spec:null,sticks:[],start:null,sel:-1,hist:[],moves:0,t:0,usedU:0,usedH:0,extra:false,
  hint:null,tutHint:null,winT:0,end:null,ad:null,toast:null,nudge:{i:-1,t:0},doneT:{},paid:false,askT:0};

function layout(){
  const z=PF.size();SW=z.w;SH=z.h;DPR=z.dpr;
  const avail=Math.max(100,SH-z.st-z.sb);
  H=Math.max(747,Math.min(940,Math.round(W*avail/SW)));
  S=Math.min(SW/W,avail/H);KB=S<0.8?Math.min(1.3,0.8/S):1;OX=(SW-W*S)/2;OY=z.st+(avail-H*S)/2;
  const cw=Math.round(SW*DPR),ch=Math.round(SH*DPR);
  if(cv.width!==cw)cv.width=cw;if(cv.height!==ch)cv.height=ch;
}

/* ================= 贴图：emoji 按尺寸缓存 ================= */
const sprites={};
function emo(e,size){
  const k=e+'|'+size;if(sprites[k])return sprites[k];
  const q=2.5,P=Math.ceil(size*0.15),c=PF.createCanvas();c.width=c.height=Math.ceil((size+P*2)*q);
  const g=c.getContext('2d');g.scale(q,q);g.font=size+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';
  g.fillText(e,size/2+P,size/2+P+size*0.06);c.S=size+P*2;return sprites[k]=c;
}
// 果子贴图：size 和表情符号的字号是同一个口径（果子直径约 size×0.94）
function fruitSp(t,size){
  const k='f'+t+'|'+size;if(sprites[k])return sprites[k];
  const q=2.5,B=size*1.2,c=PF.createCanvas();c.width=c.height=Math.ceil(B*q);
  const g=c.getContext('2d');g.scale(q,q);g.translate(B/2,B/2);paintFruit(g,t,size*0.47);c.S=B;return sprites[k]=c;
}
function drawFruitIcon(t,x,y,size,rot){
  const base=size<=24?24:size<=44?44:size<=64?64:110,sp=fruitSp(t,base),w=sp.S*size/base;
  ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);ctx.drawImage(sp,-w/2,-w/2,w,w);ctx.restore();
}
function drawEmo(e,x,y,size,rot,alpha){
  const base=size<=24?24:size<=44?44:size<=64?64:110,sp=emo(e,base),w=sp.S*size/base;
  ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(alpha!=null)ctx.globalAlpha=alpha;
  ctx.drawImage(sp,-w/2,-w/2,w,w);ctx.restore();
}

/* ================= 特效 ================= */
let parts=[],texts=[],amb=[];
function burst(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(0.3+Math.random()*0.7);
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0,max:0.45+Math.random()*0.4,col,size:2+Math.random()*5,ring:false})}}
function ring(x,y,r,col){parts.push({x,y,vx:0,vy:0,life:0,max:0.4,col,size:r,ring:true})}
function floatText(x,y,str,size,col,big){if(big)texts=texts.filter(f=>!(f.big&&Math.abs(f.y-y)<24));texts.push({x,y,str,size,col,life:0,max:big?1.6:0.9,big:!!big})}
function initAmb(){amb=[];for(let i=0;i<16;i++)amb.push({x:Math.random()*W,y:Math.random()*940,r:14+Math.random()*30,v:6+Math.random()*12,ph:Math.random()*6,c:i%3})}
function toast(s){GM.toast={s:String(s),t:0}}

/* ================= 棋盘位置 ================= */
const FS=46; // 相邻两个果子的间距
function geo(){
  const n=GM.sticks.length,rows=n<=7?1:2,per=rows===1?n:Math.ceil(n/2),sw=Math.min(64,(W-16)/per),rh=CAP*FS+64;
  const aT=96,aB=H-96,tot=rows*rh+(rows-1)*10;
  /* S：签子少的关把整块放大（最多 1.5 倍），不让它缩在屏幕中间；画的时候整块按 S 放大，B2S 把棋盘上的位置换成屏幕上的位置 */
  const y0=aT+Math.max(0,(aB-aT-tot)/2),S=Math.max(1,Math.min(1.5,(W-16)/(per*sw),(aB-aT-40)/tot));
  return{n,rows,per,sw,rh,y0,S,cy:y0+tot/2};
}
const B2S=(x,y,g)=>({x:W/2+(x-W/2)*g.S,y:g.cy+(y-g.cy)*g.S});
function stickXY(i,g){
  g=g||geo();const row=i<g.per?0:1,cnt=row===0?g.per:g.n-g.per,k=row===0?i:i-g.per;
  const yb=g.y0+row*(g.rh+10)+g.rh-34; // 最底下那个果子的中心
  return{x:W/2+(k-(cnt-1)/2)*g.sw,yb,top:yb-(CAP-1)*FS-24,row,cnt};
}
const ints=()=>GM.sticks.map(s=>s.map(f=>f.t));
// 顶上连着的同种、而且看得见的果子有几个（盲盒关里藏着的不算）
function visRun(s){let n=0;if(!s.length)return 0;const t=s[s.length-1].t;for(let k=s.length-1;k>=0&&!s[k].h&&s[k].t===t;k--)n++;return n}
const stickDone=i=>{const s=GM.sticks[i];return s.length===CAP&&s.every(f=>f.t===s[0].t)};
// 果子现在画在哪（含被选中时抬起、飞行中的位置）
function fruitPos(i,k,p,t){
  const s=GM.sticks[i],f=s[k];let x=p.x,y=p.yb-k*FS;
  if(GM.sel===i&&!GM.winT){const run=visRun(s);if(k>=s.length-run)y-=20+Math.sin(t*6)*3}
  if(f.at<1){const a=Math.max(0,f.at),e=1-(1-a)*(1-a);return{x:f.fx+(x-f.fx)*e,y:f.fy+(y-f.fy)*e-Math.sin(Math.PI*a)*(f.arc||0),a}}
  return{x,y,a:1};
}

/* ================= 流程 ================= */
function goMenu(){save.run=null;GM.state='menu';GM.end=null;GM.sel=-1;GM.hint=null;layout();parts=[];texts=[]}
function mkFruit(t,h){return{t,h:!!h,fx:0,fy:0,at:1,arc:0,enter:false}}
function build(src,hidden){ // 从整数关卡摆出果子，带「掉下来」的入场动画
  GM.sticks=src.map(s=>s.map((t,k)=>mkFruit(t,hidden&&k<s.length-1)));
  const g=geo();GM.sticks.forEach((s,i)=>{const p=stickXY(i,g);s.forEach((f,k)=>{f.fx=p.x;f.fy=p.yb-k*FS-260;f.at=-(i*0.035+k*0.05);f.arc=0;f.enter=true})});
}
function startGame(mode,lvl,chal){
  mode=mode==='daily'?'daily':'level';
  GM.mode=mode;GM.lvl=mode==='daily'?0:Math.max(1,lvl||save.lvl+1);GM.state='play';GM.end=null;
  GM.chal=mode==='level'&&chal?true:false;if(GM.chal)stat().chal=(stat().chal||0)+1;
  save.run=null;markDay();persist();
  GM.day=todayStr();const dn=parseInt(GM.day.replace(/-/g,''),10);
  let spec=mode==='daily'?dailySpec(dn):levelSpec(GM.lvl),L=mode==='daily'?genDaily(dn):genLevel(GM.lvl);
  while(!L&&spec.colors>2){spec=Object.assign({},spec,{colors:spec.colors-1});L=deal(spec,GM.lvl+7)} // 兜底：理论上用不到
  GM.spec=spec;GM.start=L.sticks.map(s=>s.slice());GM.extra=false;GM.paid=false;
  GM.usedU=0;GM.usedH=0;GM.moves=0;GM.t=0;
  resetBoard();parts=[];texts=[];
  const y=96+26;
  if(GM.chal){floatText(W/2,y,tr('好友挑战：好友过了这一关，你能过吗？','Friend challenge: they cleared it. Can you?'),ZH?21:16,'#ffe36e',true);if(save.lvl<1)floatText(W/2,y+34,tr('玩法：点一串，再点另一串，把同种果子挪到一起','Tap a skewer, then another, to move fruit'),ZH?17:14,'#fff',true)}
  else if(mode==='daily')floatText(W/2,y,tr('每日挑战：今天全世界同一题','Daily: same puzzle for everyone today'),ZH?22:18,'#ffe36e',true);
  else if(spec.first){const f=FRUITS[spec.colors-1];floatText(W/2,y,tr('新果子：'+f.n+'！','New fruit: '+f.ne+'!'),26,'#9bffcf',true)}
  else if(spec.hidden)floatText(W/2,y,tr('盲盒关：下面的果子先藏起来','Mystery level: lower fruits are hidden'),ZH?22:18,'#d9bfff',true);
}
function resetBoard(){
  const src=GM.start.map(s=>s.slice());if(GM.extra)src.push([]);
  build(src,GM.spec.hidden);GM.sel=-1;GM.hist=[];GM.hint=null;GM.winT=0;GM.doneT={};GM.nudge={i:-1,t:0};
  refreshTut();
}
/* 玩到一半的这一关：切后台时存下走过的每一步，被系统关掉后再打开照着重走一遍接着玩（停在暂停页）。过关 / 回主页 / 开新关时清掉；每日挑战过了当天作废 */
function saveRun(){
  if((GM.state!=='play'&&GM.state!=='pause')||GM.winT||!GM.start)return;
  save.run=GM.hist.length||GM.extra||GM.hint?{m:GM.mode,l:GM.lvl,ch:GM.chal?1:0,d:GM.day,x:GM.extra?1:0,h:GM.hist.map(h=>[h.a,h.b]),mv:GM.moves,t:GM.t,u:[GM.usedU,GM.usedH],hi:GM.hint?[GM.hint.a,GM.hint.b]:0}:null;
}
function resumeRun(r){
  const N=v=>typeof v==='number'&&isFinite(v)&&v>=0,I=v=>N(v)&&v===Math.floor(v);
  if(!r||typeof r!=='object'||(r.m!=='level'&&r.m!=='daily')||typeof r.d!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.d))return false;
  if(r.m==='level'&&!(I(r.l)&&r.l>=1&&r.l<=9999))return false;
  if(r.m==='daily'&&r.d!==todayStr())return false;
  if(!I(r.mv)||r.mv>1e6||!N(r.t)||r.t>1e6||!Array.isArray(r.h)||r.h.length>3000||!Array.isArray(r.u)||r.u.length!==2||!r.u.every(v=>I(v)&&v<1e4))return false;
  if(!r.h.every(m=>Array.isArray(m)&&m.length===2&&I(m[0])&&I(m[1])&&m[0]<40&&m[1]<40))return false;
  const lvl=r.m==='daily'?0:r.l,dn=parseInt(r.d.replace(/-/g,''),10);
  let spec=r.m==='daily'?dailySpec(dn):levelSpec(lvl),L=r.m==='daily'?genDaily(dn):genLevel(lvl);
  while(!L&&spec.colors>2){spec=Object.assign({},spec,{colors:spec.colors-1});L=deal(spec,lvl+7)}
  if(!L)return false;
  const st=save.st,keep=[st.moves,st.stuck];let ok=true;
  GM.mode=r.m;GM.lvl=lvl;GM.chal=r.m==='level'&&!!r.ch;GM.day=r.d;GM.end=null;GM.spec=spec;GM.start=L.sticks.map(s=>s.slice());GM.extra=!!r.x;GM.paid=false;GM.plan=null;
  const mu=save.mute;save.mute=true; /* 重走的时候不出声、不震动 */
  GM.state='play';resetBoard();
  for(const m of r.h){if(m[0]>=GM.sticks.length||m[1]>=GM.sticks.length||!move(m[0],m[1])||GM.winT){ok=false;break}}
  save.mute=mu;st.moves=keep[0];st.stuck=keep[1];GM.toast=null;parts=[];texts=[];
  if(!ok){GM.winT=0;GM.sticks=[];GM.hist=[];GM.state='menu';return false}
  for(const s of GM.sticks)for(const f of s){f.at=1;f.enter=false}GM.doneT={};
  GM.moves=r.mv;GM.t=r.t;GM.usedU=r.u[0];GM.usedH=r.u[1];GM.sel=-1;GM.hint=null;
  if(Array.isArray(r.hi)&&r.hi.length===2&&r.hi.every(v=>I(v)&&v<GM.sticks.length)&&canMove(ints(),r.hi[0],r.hi[1]))GM.hint={a:r.hi[0],b:r.hi[1]}; /* 花道具亮着的提示也接上 */
  GM.state='pause';if(GM.chal){chalSeen[GM.lvl]=1;if(pendChal&&pendChal.lvl===GM.lvl)pendChal=null}markDay();refreshTut();save.run=r;return true;
}
// 好友挑战：分享链接里的 c=L关卡号。只认合理范围内的整数
function parseChal(q){const m=q&&typeof q.c==='string'&&q.c.match(/^L(\d{1,4})$/);if(!m)return null;const lvl=+m[1];return lvl>=1&&lvl<=9999?{lvl}:null}
// 从好友的分享卡片进来、还没开始的挑战。微信切回前台时 onShow 可能再带一次同样的 query，开始过的不再提示
const chalSeen={};let pendChal=PF.query?parseChal(PF.query()):null;
if(PF.onQuery)PF.onQuery(q=>{const c=parseChal(q);if(c&&!chalSeen[c.lvl])pendChal=c});
// 重来要按两次：这一关玩了 30 秒以上，第一次只问一下（暂停里的按钮变成「再点一次：确定重来」），3 秒内再按才真的重来，防止老人家手滑丢掉一整关
function askRestart(){if(GM.askT>0||!(GM.t>=30)){GM.askT=0;return true}GM.askT=3;return false}
function restart(){if(GM.state!=='play'&&GM.state!=='pause')return;if(GM.winT)return;GM.state='play';stat().restarts++;GM.moves=0;GM.t=0;GM.usedU=0;GM.usedH=0;resetBoard();toast(tr('重新开始这一关','Level restarted'))}
function refreshTut(){GM.tutHint=null;if(!save.tut&&GM.mode==='level'&&GM.lvl===1){const s=solve(ints(),5000);if(s&&s.length)GM.tutHint={a:s[0][0],b:s[0][1]}}}

// 把 a 顶上的同种果子挪到 b。成功返回 true
function move(a,b){
  const st=ints();if(!canMove(st,a,b))return false;
  const g=geo(),t=PF.now()/1000,pa=stickXY(a,g),pb=stickXY(b,g),A=GM.sticks[a],B=GM.sticks[b];
  const n=Math.min(visRun(A),CAP-B.length),moved=[];
  for(let i=0;i<n;i++){const k=A.length-1,pos=fruitPos(a,k,pa,t),f=A.pop();f.fx=pos.x;f.fy=pos.y;f.at=-i*0.25;f.arc=34+Math.abs(pa.x-pb.x)*0.08+(pa.row!==pb.row?20:0);B.push(f);moved.push(f)}
  let rev=null;if(A.length&&A[A.length-1].h){rev=A[A.length-1];rev.h=false;const q=B2S(pa.x,pa.yb-(A.length-1)*FS,g);ring(q.x,q.y,26,'#d9bfff')}
  GM.hist.push({a,b,n,rev});if(GM.plan){const m0=GM.plan.m[0];if(m0&&m0[0]===a&&m0[1]===b&&n===Math.min(topRun(st[a]),CAP-st[b].length)){GM.plan.m.shift();GM.plan.k=JSON.stringify(ints())}else GM.plan=null}GM.moves++;stat().moves++;GM.hint=null;GM.sel=-1;sMove(n);vib(8);
  if(stickDone(b)){{const un=B.filter(f=>f.h);if(un.length){un.forEach(f=>f.h=false);GM.hist[GM.hist.length-1].un=un}} /* 盲盒关：串齐了就把还盖着的果子翻开，不留问号 */GM.doneT[b]=t;const c=FRUITS[B[0].t].c,q=B2S(pb.x,pb.yb-1.5*FS,g),y=q.y;burst(q.x,y,c,22,220);burst(q.x,y,'#ffe9a8',12,160);ring(q.x,y,60,'#ffe9a8');sDone();vib(25)}
  if(isDone(ints())){GM.winT=0.001;GM.sel=-1;happy()}
  else if(!hasMove(ints())){stat().stuck++;toast(tr('没有能走的了\n试试悔棋，或者加一根签','No moves left\nTry Undo or add a skewer'))}
  refreshTut();
  return true;
}
function undo(){
  const h=GM.hist.pop();if(!h)return false;const g=geo(),t=PF.now()/1000,pa=stickXY(h.a,g),pb=stickXY(h.b,g),A=GM.sticks[h.a],B=GM.sticks[h.b];
  if(h.rev)h.rev.h=true;if(h.un)h.un.forEach(f=>f.h=true);delete GM.doneT[h.b];
  const tmp=[];for(let i=0;i<h.n;i++){const k=B.length-1,pos=fruitPos(h.b,k,pb,t),f=B.pop();f.fx=pos.x;f.fy=pos.y;f.at=0;f.arc=30;tmp.push(f)}
  while(tmp.length)A.push(tmp.shift());
  GM.sel=-1;GM.hint=null;refreshTut();tone(360,0.1,'triangle',0.14,520);return true;
}
function tapStick(i){
  if(GM.state!=='play'||GM.winT)return;const s=GM.sticks[i];
  const bad=()=>{GM.nudge={i,t:0.25};sBad()};
  if(GM.sel<0){if(!s.length||stickDone(i)){bad();return}GM.sel=i;sSel();return}
  if(GM.sel===i){GM.sel=-1;sClick();return}
  if(move(GM.sel,i))return;
  // 放不下时，头几次说清楚原因（以前只是悄悄改成选中这一串，新玩家不知道为什么果子没过去）
  if(s.length&&!stickDone(i)&&(stat().badTip||0)<3){stat().badTip=(stat().badTip||0)+1;persist();bad();GM.sel=-1;
    toast(s.length>=CAP?tr('这串满了，一串最多 4 个','This skewer is full (4 max)'):tr('放不下：只能放在同种果子上面，或者空签上','Only on the same fruit or an empty skewer'));return}
  if(s.length&&!stickDone(i)){GM.sel=i;sSel()}else bad();
}
function finish(){
  GM.state='end';GM.sel=-1;GM.hint=null;
  const sp=GM.spec;let earn=0,first=false,title=tr('过关啦！','Level clear!');
  if(!GM.paid){GM.paid=true;stat().wins++;questBump('win',1);if(!GM.usedU&&!GM.usedH&&!GM.extra)questBump('clean',1);questBump('skewer',GM.sticks.filter(s=>s.length>=CAP).length);if(GM.mode==='daily'&&GM.day===todayStr())questBump('daily',1);
    if(GM.mode==='daily'){title=tr('挑战完成！','Challenge done!');stat().dailyWins++;const d=todayStr();if(GM.day===d&&!(save.daily.d===d&&save.daily.done)){save.daily={d,done:true};earn=30;first=true}else earn=5} /* 昨天开的题过了零点才打完：不算今天的 */
    else if(GM.chal){title=tr('挑战成功！','You did it too!');earn=5;stat().chalWin=(stat().chalWin||0)+1}
    else{first=GM.lvl>save.lvl;earn=first?10+(sp.hidden?5:0)+(GM.lvl%10===0?10:0):3;save.lvl=Math.max(save.lvl,GM.lvl);if(!save.tut)save.tut=true}
  }
  save.coins+=earn;save.run=null;persist();sWin();vib(60);
  for(let i=0;i<5;i++)burst(Math.random()*W,H*0.2+Math.random()*H*0.4,['#ffd166','#ff7b6b','#7ddf9a','#6fb8ff','#c59bff'][i],24,260);
  GM.end={title,earn,dbl:earn>0,moves:GM.moves,sec:Math.round(GM.t),next:GM.mode==='level'&&!GM.chal,first};
}
// 微信转发卡片上的图（5:4）：一排小图标 + 游戏名 + 本局成绩
function shareInfo(){const s=shareInfo0();if(!s.query&&!(GM.mode==='daily'&&GM.end)&&save.lvl>=2)s.query='c=L'+save.lvl;/* 主页分享也带上闯到的关 */try{const c=shareCardInfo();if(c)s.paint=(g,w,h)=>paintCard(g,w,h,c)}catch(e){}return s}
function paintCard(g,w,h,c){
  const tx=(s,x,y,sz,col)=>{g.font='bold '+sz+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(4,sz*0.16);g.strokeStyle='rgba(10,10,30,.75)';g.strokeText(s,x,y,w-40);g.fillStyle=col;g.fillText(s,x,y,w-40)};
  const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#b8334d');bg.addColorStop(1,'#3a0c1e');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.font='54px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';const em=Array.from(c.emo||'').filter(ch=>ch!=='\ufe0f');
  const n=Math.min(6,em.length);for(let i=0;i<n;i++)g.fillText(em[i],w/2+(i-(n-1)/2)*70,70);
  tx(c.name,w/2,146,38,'#ffd6e0');
  tx(c.line,w/2,204,28,'#fff');
  tx(c.big,w/2,270,c.big.length>8?48:64,'#ffe36e');
  tx(c.cta,w/2,345,28,'#fff');
}
function shareCardInfo(){
  const c={emo:'🍡🍓🍊🍇🍡',name:tr('糖葫芦分分乐','Candy Skewers')};
  if(GM.mode==='daily'&&GM.end)return Object.assign(c,{line:tr('今天的每日挑战我用了','Today\'s daily challenge in'),big:tr(GM.end.moves+' 步',GM.end.moves+' moves'),cta:tr('你能更少吗？','Can you beat it?')});
  const n=GM.end&&GM.mode==='level'?GM.lvl:save.lvl;if(n<1)return null;
  return Object.assign(c,{line:tr('我闯到了','I reached'),big:tr('第 '+n+' 关','Level '+n),cta:tr('你能过几关？','How far can you get?')});
}
function shareInfo0(){
  if(GM.end&&!GM.end.fail&&GM.mode==='level'){const L=GM.lvl,q='c=L'+L;
    if(!ZH)return{query:q,title:'I cleared level '+L+' in Candy Skewers. Can you?',text:'🍡 Candy Skewers\nI cleared level '+L+'. Open the link to play the same level!'};
    return{query:q,title:GM.chal?'好友挑战的第 '+L+' 关我也过了！你能过吗？':'我过了糖葫芦分分乐第 '+L+' 关，同一关你能过吗？',text:'🍡《糖葫芦分分乐》\n我过了第 '+L+' 关。点开链接，挑战同一关！'}}
  if(GM.mode==='daily'&&GM.end){const m=GM.end.moves;
    if(!ZH)return{title:'I solved today\'s Candy Skewers daily challenge in '+m+' moves. Can you beat it?',text:'🍡 Candy Skewers\nDaily challenge solved in '+m+' moves\nCan you beat it?'};
    return{title:'今天的糖葫芦每日挑战我用了 '+m+' 步，你能更少吗？',text:'🍡《糖葫芦分分乐》\n每日挑战用了 '+m+' 步\n你能更少吗？'}}
  const n=GM.end&&GM.mode==='level'?GM.lvl:save.lvl;
  if(n<1){const t=tr('来玩糖葫芦分分乐，把果子分到一根根签上！','Sort the fruits onto skewers in Candy Skewers!');return{title:t,text:'🍡 '+t}}
  const row=FRUITS.slice(0,levelSpec(Math.max(1,n)).colors).map(f=>f.e).join('');
  if(!ZH)return{title:'I cleared level '+n+' in Candy Skewers. How far can you get?',text:'🍡 Candy Skewers\nCleared level '+n+(GM.end?' in '+GM.end.moves+' moves':'')+'\n'+row+'\nHow far can you get?'};
  return{title:'我在糖葫芦分分乐闯到第 '+n+' 关，你能过几关？',text:'🍡《糖葫芦分分乐》\n闯到第 '+n+' 关'+(GM.end?'，这关用了 '+GM.end.moves+' 步':'')+'\n'+row+'\n你能过几关？'};
}

/* ================= 每日任务：每天 3 个（易 / 中 / 难，按日期挑，大家一样），完成马上发奖，三个全完成再送一份（和鲸喜泡泡、蓝莓叠叠消同一套） ================= */
// k：win 过关 / clean 不用悔棋、提示、加签过关 / skewer 串好糖葫芦（过关时按这一关的串数算，悔棋再串不会多算） / daily 每日挑战过关
const QPOOL=[
  [{k:'win',n:2,zh:'过 2 关',en:'Clear 2 levels'},{k:'skewer',n:8,zh:'串好 8 串糖葫芦',en:'Finish 8 skewers'}],
  [{k:'win',n:3,zh:'过 3 关',en:'Clear 3 levels'},{k:'clean',n:1,zh:'不用道具过 1 关',en:'1 clear with no items'},{k:'daily',n:1,zh:'完成今天的每日挑战',en:'Beat today\'s daily challenge'},{k:'skewer',n:18,zh:'串好 18 串糖葫芦',en:'Finish 18 skewers'}],
  [{k:'win',n:5,zh:'过 5 关',en:'Clear 5 levels'},{k:'clean',n:2,zh:'不用道具过 2 关',en:'2 clears with no items'},{k:'skewer',n:35,zh:'串好 35 串糖葫芦',en:'Finish 35 skewers'}]];
const QREW=[15,20,30],QBONUS=25;
function questList(){const n=parseInt(todayStr().replace(/-/g,''),10);
  const used={}; // 同一天的三个任务不挑同一种（以前会同时出「过 2 关」和「过 7 关」）
  return QPOOL.map((all,i)=>{let x=Math.imul(n^(i+1)*0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);x^=x>>>16;const pool=all.filter(m=>!used[m.k]),m=pool[(x>>>0)%pool.length];used[m.k]=1;return Object.assign({r:QREW[i]},m)})}
function questState(){const d=todayStr(),q=save.quest;
  if(!q||typeof q!=='object'||q.d!==d||!Array.isArray(q.p)||!Array.isArray(q.ok)||q.p.length!==3||q.ok.length!==3)save.quest={d,p:[0,0,0],ok:[0,0,0],b:0};
  return save.quest}
function questDone(){const q=questState();return q.ok.filter(Boolean).length}
function questBump(kind,v){
  const L=questList(),q=questState();let got=false;
  L.forEach((m,i)=>{if(m.k!==kind||q.ok[i])return;q.p[i]=(+q.p[i]||0)+v;
    if(q.p[i]>=m.n){q.ok[i]=1;q.p[i]=m.n;save.coins+=m.r;got=true;stat().quests=(stat().quests||0)+1;
      floatText(W/2,96,tr('✅ 任务完成：','✅ Mission done: ')+tr(m.zh,m.en),ZH?19:16,'#9bffcf',true);toast(tr('每日任务 🍬+'+m.r,'Daily mission 🍬+'+m.r))}});
  if(got&&!q.b&&q.ok.every(Boolean)){q.b=1;save.coins+=QBONUS;toast(tr('今天 3 个任务全完成！再送 🍬'+QBONUS,'All 3 missions done! Bonus 🍬'+QBONUS))}
  if(got){tone(660,0.12,'triangle',0.15,990);tone(990,0.2,'triangle',0.15,1320,0.1);persist()} // 进度本身随每 15 秒和结算时的存档一起存
}
// 结算页上的一行：今天做完几个、离完成最近的那个还差多少（玩家过关后多半直接点下一关，不回主页就想不起还有任务）
function questLine(){
  const L=questList(),q=questState(),n=questDone();if(n>=3)return tr('📋 今日任务 3/3 全完成 ✅','📋 Missions 3/3 all done ✅');
  let b=-1,br=-1;L.forEach((m,i)=>{if(q.ok[i])return;const r=(+q.p[i]||0)/m.n;if(r>br){br=r;b=i}});
  const m=L[b],p=Math.max(0,Math.min(m.n,+q.p[b]||0));
  return tr('📋 今日任务 ','📋 Missions ')+n+'/3 · '+tr(m.zh,m.en)+(m.n>1?' '+p+'/'+m.n:'')}
function drawQuests(){
  dim(0.6);
  const L=questList(),q=questState(),cw=Math.min(360,W-24),rh=80,ch=72+L.length*rh+58+66,x=(W-cw)/2,y=(H-ch)/2;
  card(x,y,cw,ch);label(tr('每日任务','Daily Missions'),W/2,y+40,30,'#fff','900');
  L.forEach((m,i)=>{const ry=y+72+i*rh,done=!!q.ok[i],p=Math.min(m.n,+q.p[i]||0);
    ctx.save();rr(x+14,ry,cw-28,rh-10,14);ctx.fillStyle=done?'rgba(80,200,140,.22)':'rgba(255,255,255,.08)';ctx.fill();ctx.restore();
    label(tr(m.zh,m.en),x+28,ry+20,15,'#fff','bold','left',cw-130);
    label(done?'✅':'🍬'+m.r,x+cw-28,ry+20,15,done?'#9bffcf':'#ffe36e','bold','right');
    const bw=cw-56,bx=x+28,by=ry+40;ctx.save();rr(bx,by,bw,10,5);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();
    if(p>0){rr(bx,by,Math.max(10,bw*p/m.n),10,5);ctx.fillStyle=done?'#5ee09a':'#4fc3ff';ctx.fill()}ctx.restore();
    if(!done&&m.n>1)label(p+' / '+m.n,bx+bw,by+20,11,'rgba(255,255,255,.75)','normal','right')});
  const fy=y+72+L.length*rh+8;
  label(q.b?tr('全部完成，额外 🍬'+QBONUS+' 已到账 🎉','All done, bonus 🍬'+QBONUS+' received 🎉'):tr('三个全完成再送 🍬'+QBONUS,'Finish all 3 for a 🍬'+QBONUS+' bonus'),W/2,fy+8,15,q.b?'#9bffcf':'#ffe36e','bold',null,cw-30);
  label(tr('每天 0 点换新任务 · 完成后糖果自动到账','New missions every day · candy is added automatically'),W/2,fy+34,12,'rgba(255,255,255,.7)','normal',null,cw-30);
  button('qBack',(W-250)/2,y+ch-62,250,44,tr('返回','Back'),{ghost:true,size:16,fn:()=>{GM.state='menu'}});
}

function canBuySkin(){return SKINS.some((k,i)=>save.skins.indexOf(i)<0&&save.coins>=k.price)}
function pickSkin(i){
  const k=SKINS[i];if(!k)return;
  if(save.skins.indexOf(i)<0){
    if(save.coins<k.price){toast(tr('糖果不够，还差 🍬'+(k.price-save.coins),'Not enough candy: need 🍬'+(k.price-save.coins)+' more'));sBad();return}
    save.coins-=k.price;save.skins.push(i);stat().skinBuys=(stat().skinBuys||0)+1;sWin();happy();vib(40);
    for(let j=0;j<3;j++)burst(W/2+(j-1)*90,H*0.3,['#ffd166','#ff7b6b','#6fb8ff'][j],18,200);
    toast(tr('解锁了「'+k.zh+'」！','Unlocked '+k.en+'!'));
  }
  save.skin=i;persist();
}
function drawSkins(){
  dim(0.6);const rh=78,ch=96+SKINS.length*rh+64,x=(W-350)/2,y=Math.max(8,(H-ch)/2);
  card(x,y,350,ch);label(tr('换摊子','Stands'),W/2,y+36,26,'#fff','900');
  label(tr('只换样子，不影响难度 · 现在有 🍬 ','Looks only · You have 🍬 ')+save.coins,W/2,y+70,14,'#fff3c4','normal',null,320);
  SKINS.forEach((k,i)=>{
    const ry=y+96+i*rh,own=save.skins.indexOf(i)>=0,on=save.skin===i,px=x+28,py=ry+10;
    rr(x+14,ry,322,rh-10,16);ctx.fillStyle=on?'rgba(255,255,255,.2)':'rgba(0,0,0,.18)';ctx.fill();
    if(on){ctx.lineWidth=2;ctx.strokeStyle='#ffe36e';ctx.stroke()}
    ctx.save();{const g=ctx.createLinearGradient(0,py-4,0,py+52);k.bg.forEach((c,j)=>g.addColorStop(j/2,c));rr(px-4,py-4,80,56,7);ctx.fillStyle=g;ctx.fill();rr(px+2,py+42,68,7,3);const b=ctx.createLinearGradient(0,py+42,0,py+49);b.addColorStop(0,k.ba[0]);b.addColorStop(1,k.ba[1]);ctx.fillStyle=b;ctx.fill();ctx.lineCap='round';ctx.lineWidth=2.5;ctx.strokeStyle=k.st[0];for(const sx of [px+20,px+52]){ctx.beginPath();ctx.moveTo(sx,py+1);ctx.lineTo(sx,py+43);ctx.stroke()}for(let j=0;j<2;j++){drawFruitIcon(0,px+20,py+15+j*17,16);drawFruitIcon(j,px+52,py+15+j*17,16)}rr(px+9,py+4,22,37,11);ctx.fillStyle='rgba('+k.gl[1]+',.3)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba('+k.gl[3]+',.9)';ctx.stroke()};ctx.restore();
    label(ZH?k.zh:k.en,x+116,ry+(rh-10)/2,18,'#fff',null,'left',96);
    const bx=x+218,by=ry+(rh-10)/2-20;
    if(on)label(tr('使用中 ✓','In use ✓'),bx+54,by+20,15,'#ffe36e');
    else button('sk'+i,bx,by,108,40,own?tr('使用','Use'):'🍬 '+k.price,{style:own?'blue':save.coins>=k.price?'orange':'lock',size:17,fn:()=>pickSkin(i)});
  });
  button('skClose',(W-200)/2,y+ch-56,200,42,tr('返回','Back'),{ghost:true,size:16,fn:()=>{GM.state='menu'}});
}

/* ================= 每日礼包：连续来的天数越多给得越多（第 7 天封顶），断一天从头算 ================= */
const GIFT=[20,30,40,50,60,80,120];
function dayDiff(a,b){return Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5)}
function giftInfo(){const g=save.gift||{d:'',n:0},t=todayStr(),claimed=g.d===t,n=claimed?g.n:(g.d&&dayDiff(g.d,t)===1?g.n:0);
  return{claimed,day:n+1,amt:GIFT[Math.min(n,GIFT.length-1)]}} // 已领时 amt/day 指明天的
function claimGift(){const i=giftInfo();if(i.claimed)return;save.gift={d:todayStr(),n:i.day};save.coins+=i.amt;stat().gifts=(stat().gifts||0)+1;persist();
  tone(660,0.12,'triangle',0.15,990);tone(990,0.2,'triangle',0.15,1320,0.1);
  toast(tr('每日礼包 🍬+'+i.amt+'！连续第 '+i.day+' 天，明天更多','Daily gift 🍬+'+i.amt+'! Day '+i.day+' streak, more tomorrow'))}

/* ================= 道具：u 悔棋 / h 提示 / k 加一根签 ================= */
/* 提示照着一条算好的路线一步步给：以前每次都重新算、只取第一步，个别关会让玩家把同一串果子来回挪，白扣提示。玩家没照着走（或悔棋、加签）才重算 */
function nextHint(){const st=ints(),k=JSON.stringify(st);const c=GM.plan&&GM.plan.k===k&&GM.plan.m.length?GM.plan.m:null,f=solve(st,80000),m=f&&f.length&&(!c||f.length<c.length)?f.slice():c; /* 重新算出更短的路线才换，剩下的步数只减不增，不会打转 */if(!m){GM.plan=null;return null}GM.plan={k,m};return m[0]}
function useProp(p){
  if(GM.state!=='play'||GM.winT)return;
  if(p==='h'&&GM.hint)return; /* 提示还亮着，再点不重复扣 */
  if(p==='u'&&!GM.hist.length){toast(tr('还没有可以悔的棋','Nothing to undo yet'));return}
  if(p==='k'&&GM.extra){toast(tr('每关只能加一根签','Only one extra skewer per level'));return}
  let sol=null;
  if(p==='h'){sol=nextHint();sol=sol?[sol]:null;if(!sol||!sol.length){toast(tr('这样走下去过不了关\n先悔棋，或者加一根签','This position can\'t be solved\nUndo first, or add a skewer'));return}}
  if(save.props[p]<=0){
    if(save.coins<PRICE[p]){if(FREE){toast(tr('糖果不够啦（过关和每日礼包都会送）','Not enough candy (earn it by clearing levels)'));return}showAd('prop',()=>{save.props[p]++;persist();toast(tr('获得 1 个道具，再点一次使用','Got 1 item, tap again to use it'))});return}
    save.coins-=PRICE[p];save.props[p]++;toast(tr('花费 🍬'+PRICE[p]+' 购买成功','Bought for 🍬'+PRICE[p]));
  }
  save.props[p]--;stat().props[p]++;
  if(p==='u'){undo();GM.usedU++}
  else if(p==='h'){GM.hint={a:sol[0][0],b:sol[0][1]};GM.sel=-1;GM.usedH++;tone(880,0.15,'sine',0.14,1320)}
  else{GM.extra=true;GM.sticks.push([]);GM.hint=null;const g=geo(),q0=stickXY(GM.sticks.length-1,g),q=B2S(q0.x,q0.yb-1.5*FS,g);ring(q.x,q.y,70,'#ffe9a8');tone(300,0.3,'sine',0.18,600);toast(tr('多了一根空签！','One more empty skewer!'))}
  persist();
}

// 平台暂时不能放广告时（PF.freeRewards，如 CrazyGames 基础上线期）：奖励直接发，按钮上不写「看广告」
const FREE=!!PF.freeRewards;
function adLab(s){if(!FREE)return s;s=s.replace(/^📺 (看广告 · |看广告|Watch ad · |Watch ad: )/,'');return '🎁 '+s.charAt(0).toUpperCase()+s.slice(1)}
/* ================= 激励广告 ================= */
// 平台有真实广告时调用 PF.rewardedAd；没有（或拉取失败）时显示模拟广告页
function showAd(kind,cb){
  if(FREE){stat().ads[kind+'_free']=(stat().ads[kind+'_free']||0)+1;persist();if(cb)cb();return}
  saveRun(); /* 真广告常常 15–30 秒，看的时候切后台被系统关掉，这一局也还在 */ GM.ad={kind,cb,prev:GM.state,t:0,sim:false};GM.state='ad';
  stat().ads[kind+'_show']=(stat().ads[kind+'_show']||0)+1;persist();
  if(PF.rewardedAd){
    // 回调：true 看完 / false 没看完 / null 平台没广告→模拟广告页 / 'noad' 平台拉不到广告且不允许发奖励
    try{const me=GM.ad;PF.rewardedAd(kind,ok=>{if(GM.ad!==me)return;if(ok==='start')GM.ad.on=1;else if(ok===null)GM.ad.sim=true;else if(ok==='noad')closeAd(false,true);else closeAd(ok)});return}catch(e){}
  }
  GM.ad.sim=true;
}
function happy(){try{PF.happy&&PF.happy()}catch(e){}}
function closeAd(ok,noad){
  const a=GM.ad;if(!a)return;GM.ad=null;GM.state=a.prev;
  if(ok)stat().ads[a.kind]=(stat().ads[a.kind]||0)+1;else stat().adSkip++;persist();
  if(noad){toast(tr('暂时没有广告，请稍后再试','No ad available right now, try again later'));return}
  if(ok&&a.cb)a.cb();else if(!ok)toast(BETA||a.sim?tr('已取消，没有领取奖励','Cancelled, no reward'):tr('没看完广告，不能领取奖励哦','Watch the full ad to get the reward'));
}

/* ================= 内测数据 ================= */
function feedbackText(){
  const s=stat(),a=s.ads,f=k=>(a[k]||0)+'/'+(a[k+'_show']||0);
  return ['【糖葫芦分分乐 内测数据 '+VER+' '+(PF.name||'')+'】',
    '首次游玩 '+(s.first||'-')+' · 共玩 '+s.days.length+' 天（'+s.days.slice(-7).join(' ')+'）',
    '闯到第 '+save.lvl+' 关 · 过关 '+s.wins+' 次（每日挑战 '+s.dailyWins+'）· 好友挑战 '+(s.chal||0)+' 次（过 '+(s.chalWin||0)+'）· 重开 '+s.restarts+' · 走死 '+s.stuck,
    '总时长 '+Math.round(s.sec/60)+' 分钟 · 总步数 '+s.moves,
    '看广告(看完/打开)：翻倍 '+f('double')+' · 道具 '+f('prop')+' · 中途放弃 '+s.adSkip,
    '道具使用 悔棋'+s.props.u+' 提示'+s.props.h+' 加签'+s.props.k+' · 每日任务完成 '+(s.quests||0)+' · 剩余糖果 '+save.coins+' · 外观 '+save.skins.length+'/'+SKINS.length+'（用 '+skin().zh+'）· 语言 '+(ZH?'中文':'英文')].join('\n');
}

/* ================= 画布界面组件 ================= */
let UI=[],press=null;
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.arc(x+w-r,y+r,r,-Math.PI/2,0);
  ctx.lineTo(x+w,y+h-r);ctx.arc(x+w-r,y+h-r,r,0,Math.PI/2);ctx.lineTo(x+r,y+h);ctx.arc(x+r,y+h-r,r,Math.PI/2,Math.PI);
  ctx.lineTo(x,y+r);ctx.arc(x+r,y+r,r,Math.PI,Math.PI*1.5);ctx.closePath()}
// 小窗口（电脑网页里的小画面）时把小号文字放大一些，保证看得清；KB 在 layout() 里算，手机上恒为 1
let KB=1;
const TS=z=>KB>1?z*(1+(KB-1)*Math.max(0,Math.min(1,(22-z)/8))):z;
function label(s,x,y,size,col,wt,align,maxW){ctx.font=F(TS(size),wt);ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.fillStyle=col||'#fff';
  if(KB>1&&!maxW){const av=align==='left'?W-x-6:align==='right'?x-6:2*Math.min(x,W-x)-8;if(av>20&&ctx.measureText(s).width>av)maxW=av} // 放大后不能伸出画面
  if(maxW)ctx.fillText(s,x,y,maxW);else ctx.fillText(s,x,y)}
function txt(s,x,y,size,col,alpha){
  ctx.save();ctx.globalAlpha=alpha==null?1:Math.max(0,alpha);ctx.font=F(TS(size));
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size*0.18);ctx.strokeStyle='rgba(50,8,20,.85)';
  const mw=W-16;ctx.strokeText(s,x,y,mw);ctx.fillStyle=col;ctx.fillText(s,x,y,mw);ctx.restore();
}
const STY={orange:['#ffb347','#ff7a3d','#b3471a'],blue:['#5fd3ff','#2a8fe6','#145a9c'],green:['#8ee88a','#35b56a','#1b7a40'],pink:['#ff9cc2','#f0558f','#a82a5c'],
  prop:['#a8384c','#7a2233','#4a121f'],lock:['#6b5560','#54424b','#382a31']};
function button(id,x,y,w,h,text,o){
  o=o||{};const pr=press&&press.b.id===id&&press.inside,r=o.r!=null?o.r:h/2;
  ctx.save();
  if(o.ghost){
    if(pr)ctx.translate(0,2);
    rr(x,y,w,h,r);ctx.fillStyle=pr?'rgba(255,255,255,.26)':'rgba(255,255,255,.16)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.42)';ctx.stroke();
  }else{
    const c=STY[o.style||'orange'],d=pr?4:0;
    rr(x,y+5,w,h,r);ctx.fillStyle=c[2];ctx.fill();
    const g=ctx.createLinearGradient(0,y+d,0,y+d+h);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);
    rr(x,y+d,w,h,r);ctx.fillStyle=g;ctx.fill();
    if(o.border){ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.stroke()}
    ctx.translate(0,d);
  }
  const cx=x+w/2,cy=y+h/2,fs=o.size||20;
  if(o.icon){ctx.font=F(21,'normal');ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(o.icon,cx,cy-10);label(text,cx,cy+14,14,'#fff',null,null,w-8)}
  else if(o.sub){label(text,cx,cy-8,fs,'#fff',null,null,w-16);label(o.sub,cx,cy+14,11.5,'rgba(255,255,255,.92)','normal',null,w-16)}
  else label(text,cx,cy+1,fs,o.color||'#fff',null,null,w-14);
  if(o.badge){ctx.font=F(12);const bw=Math.max(24,ctx.measureText(o.badge.t).width+12);
    rr(x+w-bw+7,y-9,bw,24,12);ctx.fillStyle=o.badge.c;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
    label(o.badge.t,x+w-bw/2+7,y+3,12,o.badge.tc||'#fff')}
  ctx.restore();
  UI.push({id,x,y,w,h,fn:o.fn});
}
function card(x,y,w,h){
  ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';rr(x,y+10,w,h,26);ctx.fill();
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#9a3044');g.addColorStop(1,'#561726');
  rr(x,y,w,h,26);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,225,190,.45)';ctx.stroke();ctx.restore();
}
function dim(a){ctx.fillStyle='rgba(30,6,12,'+a+')';ctx.fillRect(-OX/S,-OY/S,SW/S,SH/S)}

/* ================= 场景绘制 ================= */
function drawBg(t){
  const x0=-OX/S,y0=-OY/S,w0=SW/S,h0=SH/S;
  const g=ctx.createLinearGradient(0,y0,0,y0+h0);const K=skin();g.addColorStop(0,K.bg[0]);g.addColorStop(0.5,K.bg[1]);g.addColorStop(1,K.bg[2]);
  ctx.fillStyle=g;ctx.fillRect(x0,y0,w0,h0);
  // 灯笼一样的暖色光斑
  const cols=['255,190,90','255,120,90','255,220,150'];
  for(const a of amb){if(a.y>H+40)continue;const x=a.x+Math.sin(t*0.5+a.ph)*10,al=0.07+0.04*Math.sin(t*1.1+a.ph);
    const rg=ctx.createRadialGradient(x,a.y,1,x,a.y,a.r);rg.addColorStop(0,'rgba('+cols[a.c]+','+(al*2.2)+')');rg.addColorStop(1,'rgba('+cols[a.c]+',0)');
    ctx.fillStyle=rg;ctx.beginPath();ctx.arc(x,a.y,a.r,0,Math.PI*2);ctx.fill()}
}
// 裹糖衣：整串做好后罩一层亮晶晶的糖壳
function glaze(x,yb,k,t){
  const y=yb-(CAP-1)*FS-25,h=(CAP-1)*FS+50;
  ctx.save();ctx.globalAlpha=k;rr(x-25,y,50,h,25);
  const g=ctx.createLinearGradient(x-25,0,x+25,0);const G=skin().gl;g.addColorStop(0,'rgba('+G[0]+',.5)');g.addColorStop(0.5,'rgba('+G[1]+',.16)');g.addColorStop(1,'rgba('+G[2]+',.45)');
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba('+G[3]+',.9)';ctx.stroke();
  ctx.lineCap='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.moveTo(x-15,y+26);ctx.lineTo(x-15,y+h-40);ctx.stroke();
  const sx=x+12+Math.sin(t*2+x)*3,sy=y+30+((t*30+x*3)%(h-60)),ss=3+2*Math.sin(t*5+x);
  ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.moveTo(sx,sy-ss*2);ctx.lineTo(sx+ss*0.5,sy-ss*0.5);ctx.lineTo(sx+ss*2,sy);ctx.lineTo(sx+ss*0.5,sy+ss*0.5);ctx.lineTo(sx,sy+ss*2);ctx.lineTo(sx-ss*0.5,sy+ss*0.5);ctx.lineTo(sx-ss*2,sy);ctx.lineTo(sx-ss*0.5,sy-ss*0.5);ctx.closePath();ctx.fill();
  ctx.restore();
}
function drawBoard(t){
  const g=geo(),fz=Math.min(40,g.sw-10),flying=[];
  ctx.save();ctx.translate(W/2,g.cy);ctx.scale(g.S,g.S);ctx.translate(-W/2,-g.cy);
  // 草靶子（底座）
  for(let r=0;r<g.rows;r++){const cnt=r===0?g.per:g.n-g.per,p=stickXY(r===0?0:g.per,g),w=cnt*g.sw+10,y=p.yb+30;
    ctx.save();rr(W/2-w/2,y+4,w,16,8);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fill();
    const bg=ctx.createLinearGradient(0,y,0,y+16);bg.addColorStop(0,skin().ba[0]);bg.addColorStop(1,skin().ba[1]);rr(W/2-w/2,y,w,16,8);ctx.fillStyle=bg;ctx.fill();ctx.restore()}
  for(let i=0;i<g.n;i++){
    const p=stickXY(i,g),s=GM.sticks[i],done=stickDone(i);
    let nx=0;if(GM.nudge.i===i&&GM.nudge.t>0)nx=Math.sin(GM.nudge.t*50)*5*(GM.nudge.t/0.25);
    const x=p.x+nx;
    // 竹签
    ctx.save();ctx.lineCap='round';ctx.lineWidth=5;ctx.strokeStyle=skin().st[GM.sel===i?1:0];ctx.beginPath();ctx.moveTo(x,p.top);ctx.lineTo(x,p.yb+34);ctx.stroke();
    ctx.lineWidth=1.5;ctx.strokeStyle='rgba(120,80,30,.5)';ctx.beginPath();ctx.moveTo(x+1.5,p.top+3);ctx.lineTo(x+1.5,p.yb+32);ctx.stroke();ctx.restore();
    if(GM.hint&&(GM.hint.a===i||GM.hint.b===i)){const k=0.5+0.5*Math.sin(t*7);ctx.save();rr(x-g.sw/2+3,p.top-10,g.sw-6,p.yb+30-p.top+10,16);
      ctx.lineWidth=3;ctx.strokeStyle='rgba(255,227,110,'+(0.45+0.5*k)+')';ctx.stroke();ctx.fillStyle='rgba(255,227,110,'+(0.06+0.08*k)+')';ctx.fill();ctx.restore();
      txt(GM.hint.a===i?tr('从这','From'):tr('到这','To'),x,p.top-22-k*4,13,'#ffe36e')}
    for(let k=0;k<s.length;k++){const f=s[k];if(f.at<0&&f.enter)continue;f.enter=false;const q=fruitPos(i,k,p,t);if(f.at<1){flying.push([f,q]);continue}drawFruit(f,q.x+nx,q.y,fz)}
    if(done){const dt=GM.doneT[i]?t-GM.doneT[i]:1;glaze(x,p.yb,Math.max(0,Math.min(1,dt/0.35)),t)}
  }
  for(const fq of flying)drawFruit(fq[0],fq[1].x,fq[1].y,fz*(1+0.12*Math.sin(Math.PI*fq[1].a)));
  ctx.restore();
  // 新手引导：手指指着该点的那一串
  if(GM.tutHint&&GM.state==='play'&&!GM.winT){
    const i=GM.sel===GM.tutHint.a?GM.tutHint.b:GM.tutHint.a,p=stickXY(i,g),k=(t*1.2)%1;
    txt(GM.sel<0?tr('点一下这串，拿起最上面的果子','Tap this skewer to pick up the top fruit'):tr('再点这串，把果子放过去','Now tap here to drop it'),W/2,Math.max(84,B2S(0,g.y0,g).y-4),ZH?19:16,'#fff');
    txt(tr('每串都是同一种果子就过关','Make every skewer one kind of fruit'),W/2,Math.max(84,B2S(0,g.y0,g).y-4)+24,14,'#ffe36e');
    {const q=B2S(p.x+6,p.yb+56,g);drawEmo('👆',q.x,q.y+6+Math.sin(k*Math.PI)*10,40)}
  }
}
function drawFruit(f,x,y,z){
  if(f.h){ctx.save();ctx.beginPath();ctx.arc(x,y,z*0.46,0,Math.PI*2);const g=ctx.createRadialGradient(x-5,y-6,2,x,y,z*0.46);g.addColorStop(0,'#8a6a78');g.addColorStop(1,'#4a2c3a');ctx.fillStyle=g;ctx.fill();
    ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.3)';ctx.stroke();ctx.restore();label('?',x,y+1,18,'rgba(255,255,255,.75)');return}
  drawFruitIcon(f.t,x,y,z);
}
// 电脑宽屏：两侧空白处画出边界、果子图鉴（左）和玩法 / 本关数据（右）。手机竖屏两侧没有空位，不显示
function sidePanel(x,y,w,h,title){ctx.save();rr(x,y,w,h,18);ctx.fillStyle='rgba(50,10,22,.6)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,225,190,.28)';ctx.stroke();ctx.restore();
  label(title,x+w/2,y+23,15,'#ffe36e',null,null,w-20)}
function mmss(s){s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function drawSides(){
  const MG=OX/S,y0=-OY/S,h0=SH/S;if(MG<60)return;
  ctx.fillStyle='rgba(30,6,12,.45)';ctx.fillRect(-MG,y0,MG,h0);ctx.fillRect(W,y0,MG,h0);
  ctx.fillStyle='rgba(255,225,190,.3)';ctx.fillRect(-3,y0,3,h0);ctx.fillRect(W,y0,3,h0);
  if(MG<215)return;
  const pw=184,py=86,ph=H-92-py,rh=(ph-46)/FRUITS.length,have=levelSpec(Math.max(GM.lvl,save.lvl+1)).colors;
  let x=-pw-24;
  sidePanel(x,py,pw,ph,tr('果子图鉴 ','Fruits ')+have+'/'+FRUITS.length);
  FRUITS.forEach((f,i)=>{const cy=py+42+rh*(i+0.5),known=i<have;
    if(known)drawFruitIcon(i,x+34,cy,Math.min(30,rh-8));else{ctx.beginPath();ctx.arc(x+34,cy,12,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();label('?',x+34,cy+1,13,'rgba(255,255,255,.4)')}
    label(known?fruitName(f):'? ? ?',x+62,cy+1,13,known?'#fff':'rgba(255,255,255,.45)',known?null:'normal','left',pw-72)});
  x=W+24;
  const tips=[tr('点一串拿起，再点另一串放下','Tap a skewer, then tap another'),tr('只能放在同种果子上或空签上','Drop only on the same fruit or empty'),tr('每串都是同一种就过关','One kind per skewer wins')];
  if(PF.desktop)tips.push(tr('Z 悔棋 · H 提示 · R 重来','Z undo · H hint · R restart'),tr('Esc / P：暂停','Esc / P: pause'));
  const tg=Math.round(26*KB),th=46+tips.length*tg+8;
  sidePanel(x,py,pw,th,tr('玩法','How to play'));
  tips.forEach((s,i)=>label(s,x+14,py+54+i*tg,12.5,'#fff','normal','left',pw-28));
  const rows=[[tr('步数','Moves'),String(GM.moves)],[tr('用时','Time'),mmss(GM.t)],[tr('悔棋','Undos'),String(GM.usedU)],[tr('糖果','Candy'),'🍬 '+save.coins]];
  const sy=py+th+14,sh=46+rows.length*30+8;
  sidePanel(x,sy,pw,sh,GM.mode==='daily'?tr('每日挑战','Daily Challenge'):tr('第 '+GM.lvl+' 关','Level '+GM.lvl));
  rows.forEach((r,i)=>{const cy=sy+56+i*30;label(r[0],x+14,cy,12.5,'rgba(255,255,255,.8)','normal','left',pw/2-10);label(r[1],x+pw-14,cy,13.5,'#fff',null,'right',pw/2-10)});
}
function drawFx(){
  for(const p of parts){const k=p.life/p.max;ctx.globalAlpha=Math.max(0,1-k);
    if(p.ring){ctx.beginPath();ctx.arc(p.x,p.y,p.size*(0.4+k*0.8),0,Math.PI*2);ctx.lineWidth=5*(1-k)+1;ctx.strokeStyle=p.col;ctx.stroke()}
    else{ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-k*0.6),0,Math.PI*2);ctx.fillStyle=p.col;ctx.fill()}}
  ctx.globalAlpha=1;
  for(const f of texts){const k=f.life/f.max;
    if(f.big){const s=k<0.12?0.4+k/0.12*0.75:k<0.2?1.15-(k-0.12)*1.9:1;txt(f.str,f.x,f.y-k*10,f.size*s,f.col,k>0.8?(1-k)*5:1)}
    else txt(f.str,f.x,f.y-k*46,f.size,f.col,1-k*k)}
}
function drawHud(){
  button('pause',12,14,42,42,'⏸',{ghost:true,size:17,fn:pause});
  const sp=GM.spec;
  txt(GM.mode==='daily'?tr('每日挑战','Daily Challenge'):GM.chal?tr('好友挑战 · 第 '+GM.lvl+' 关','Challenge · Lv '+GM.lvl):tr('第 '+GM.lvl+' 关','Level '+GM.lvl),W/2,30,GM.chal?22:26,'#fff');
  txt((sp.hidden?tr('盲盒关 · ','Mystery · '):'')+tr(GM.moves+' 步',GM.moves+' moves'),W/2,59,15,'#ffe9c4');
  const s='🍬 '+save.coins;ctx.font=F(15);const sw=Math.max(64,ctx.measureText(s).width+26);
  ctx.save();rr(W-12-sw,16,sw,36,18);ctx.fillStyle='rgba(50,10,22,.55)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.25)';ctx.stroke();ctx.restore();
  label(s,W-12-sw/2,35,15,'#fff');
}
function drawProps(){
  const g=ctx.createLinearGradient(0,H-80,0,H);g.addColorStop(0,'rgba(20,4,10,0)');g.addColorStop(0.45,'rgba(20,4,10,.8)');
  ctx.fillStyle=g;ctx.fillRect(-OX/S,H-80,SW/S,80+OY/S+SH/S);
  const L=[['u','↩️',tr('悔棋','Undo')],['h','💡',tr('提示','Hint')],['k','➕',tr('加一根签','+Skewer')]],bw=84,gap=12,n=4,x0=(W-(bw*n+gap*(n-1)))/2;
  L.forEach((it,i)=>{const p=it[0],c=save.props[p];
    const badge=c>0?{t:String(c),c:'#ff5d6c'}:save.coins>=PRICE[p]?{t:'🍬'+PRICE[p],c:'#ffb02e',tc:'#5a3200'}:{t:FREE?'🍬'+PRICE[p]:'📺',c:FREE?'#9aa7b5':'#ffb02e'};
    button('prop'+p,x0+i*(bw+gap),H-68,bw,52,it[2],{icon:it[1],r:16,style:p==='k'&&GM.extra?'lock':'prop',border:true,badge:p==='k'&&GM.extra?null:badge,fn:()=>useProp(p)});
  });
  button('propR',x0+3*(bw+gap),H-68,bw,52,tr('重来','Restart'),{icon:'🔄',r:16,style:'prop',border:true,fn:()=>{if(askRestart())restart();else toast(tr('再点一次：确定重来','Tap again to restart'))}});
}
// 主页上那串晃来晃去的糖葫芦
function menuSkewer(x,y,t){
  ctx.save();ctx.translate(x,y);ctx.rotate(-0.5+Math.sin(t*1.8)*0.06);
  ctx.lineCap='round';ctx.lineWidth=6;ctx.strokeStyle='#e8c98a';ctx.beginPath();ctx.moveTo(0,-112);ctx.lineTo(0,96);ctx.stroke();
  for(let i=0;i<4;i++){const cy=-84+i*40;drawFruitIcon(i,0,cy,44,0.5)}
  rr(-27,-110,54,176,27);const g=ctx.createLinearGradient(-27,0,27,0);g.addColorStop(0,'rgba(255,205,110,.45)');g.addColorStop(0.5,'rgba(255,170,60,.1)');g.addColorStop(1,'rgba(255,140,40,.4)');
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,236,180,.85)';ctx.stroke();
  ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.moveTo(-16,-84);ctx.lineTo(-16,30);ctx.stroke();
  ctx.restore();
}
function drawMenu(t){
  const top=Math.max(10,(H-640)/2);
  menuSkewer(W/2,top+150,t);
  const title=tr('糖葫芦分分乐','Candy Skewers');
  ctx.save();ctx.font=F(ZH?50:46,'900');ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='rgba(40,5,15,.75)';ctx.fillText(title,W/2,top+294+4,W-24);
  const tg=ctx.createLinearGradient(0,top+270,0,top+320);tg.addColorStop(0,'#fff');tg.addColorStop(0.55,'#ffe9a8');tg.addColorStop(1,'#ffb347');
  ctx.fillStyle=tg;ctx.fillText(title,W/2,top+294,W-24);ctx.restore();
  label(tr('挪一挪 · 分分类 · 串成糖葫芦！','Sort the fruit · Make candy skewers!'),W/2,top+336,15,'#fff');
  button('mLang',12,14,64,34,ZH?'EN':'中文',{ghost:true,size:14,fn:()=>{save.lang=ZH?'en':'zh';persist();applyLang()}});
  {const gi=giftInfo();if(!gi.claimed)button('mGift',W-124,14,112,34,'🎁 🍬+'+gi.amt,{style:'green',size:15,fn:claimGift});
    else label(tr('明天礼包 🍬+','Tomorrow 🍬+')+gi.amt,W-14,31,12,'rgba(255,255,255,.75)','normal','right')}
  button('mSkin',12,56,112,34,'🎨 '+tr('摊子','Stands'),{style:'blue',size:ZH?15:13,badge:canBuySkin()?{t:'!',c:'#ff4d6d'}:null,fn:()=>{GM.state='skin'}});
  {const n=questDone();button('mQuest',W-124,56,112,34,'📋 '+tr('任务 ','Missions ')+n+'/3',{style:n>=3?'green':'blue',size:ZH?15:13,fn:()=>{GM.state='quests'}})}
  label('🍬 '+save.coins,W/2,31,15,'#ffe9c4');
  const bx=(W-260)/2,nl=save.lvl+1,sp=levelSpec(nl);
  if(pendChal){const c=pendChal;button('mPlay',bx,top+364,260,62,tr('🏆 好友挑战 · 第 '+c.lvl+' 关','🏆 Friend challenge · Lv '+c.lvl),{size:21,sub:tr('好友过了这一关，你能过吗？','They cleared it. Can you?'),fn:()=>{pendChal=null;chalSeen[c.lvl]=1;startGame('level',c.lvl,true)}})}
  else button('mPlay',bx,top+364,260,62,tr('开始 · 第 '+nl+' 关','Play · Level '+nl),{size:22,sub:sp.first?tr('有新果子！','A new fruit appears!'):sp.hidden?tr('盲盒关','Mystery level'):tr(sp.colors+' 种果子',sp.colors+' kinds of fruit'),fn:()=>startGame('level',nl)});
  const dd=save.daily.d===todayStr()&&save.daily.done;
  button('mDaily',bx,top+440,260,56,tr('每日挑战','Daily Challenge'),{style:'blue',sub:dd?tr('今天已完成 ✓ 明天再来','Done today ✓ Back tomorrow'):tr('全世界同一题 · 过关 🍬+30','Same puzzle for all · 🍬+30'),fn:()=>startGame('daily')});
  const dy=top+516,have=sp.colors;ctx.save();rr(W/2-196,dy,392,46,18);ctx.fillStyle='rgba(50,10,22,.55)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.2)';ctx.stroke();ctx.restore();
  FRUITS.forEach((f,i)=>{const x=W/2-170.5+i*31;
    if(i<have)drawFruitIcon(i,x,dy+23,22);
    else{ctx.beginPath();ctx.arc(x,dy+23,11,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();label('?',x,dy+24,12,'rgba(255,255,255,.4)')}});
  label(tr('果子图鉴 ','Fruits ')+have+'/'+FRUITS.length+tr(' · 关卡越往后果子越多',' · more fruit in later levels'),W/2,dy+64,12,'rgba(255,255,255,.8)','normal');
  if(BETA)button('mFeedback',(W-200)/2,dy+84,200,40,tr('📋 复制内测数据','📋 Copy beta data'),{ghost:true,size:15,fn:()=>{PF.copy(feedbackText(),()=>toast(tr('已复制！请粘贴发给开发者，谢谢 🙏','Copied! Please paste it to the developer. Thanks 🙏')))}});
  label(VER+(BETA?tr(' 内测版',' beta'):''),W-12,H-12,11,'rgba(255,255,255,.5)','normal','right');
}
function drawPause(){
  dim(0.6);const ch=330,y=(H-ch)/2,x=(W-330)/2,bx=(W-250)/2;
  card(x,y,330,ch);label(tr('暂停','Paused'),W/2,y+40,30,'#fff','900');
  button('pResume',bx,y+72,250,52,tr('继续游戏','Resume'),{fn:resume});
  const ask=GM.askT>0;
  button('pRestart',bx,y+136,250,52,ask?tr('再点一次：确定重来','Tap again to restart'):tr('重来这一关','Restart level'),{style:ask?'pink':'blue',fn:()=>{if(askRestart())restart()}});
  button('pMute',bx,y+202,250,42,save.mute?tr('🔇 音效：关','🔇 Sound: off'):tr('🔊 音效：开','🔊 Sound: on'),{ghost:true,size:16,fn:()=>{save.mute=!save.mute;persist()}});
  const askH=GM.askH>0; // 回主页要按两次时，第一次按了变成粉色
  button('pHome',bx,y+256,250,42,askH?tr('再点一次：不保存，回主页','Tap again: leave without saving'):tr('返回主页','Main menu'),askH?{style:'pink',size:16,fn:leaveHome}:{ghost:true,size:16,fn:leaveHome});
}
function drawEnd(){
  const E=GM.end;dim(0.6);
  const btns=[];
  if(E.next)btns.push(['eNext',tr('下一关 ▶','Next level ▶'),{fn:()=>startGame('level',GM.lvl+1)}]);
  else if(GM.chal&&!E.fail)btns.push(['eNext',tr('回到我的关卡 · 第 '+(save.lvl+1)+' 关 ▶','My levels · Lv '+(save.lvl+1)+' ▶'),{fn:()=>startGame('level',save.lvl+1)}]);
  if(E.dbl)btns.push(['eDouble',adLab(tr('📺 看广告 · 糖果翻倍（+'+E.earn+'）','📺 Watch ad · 2× candy (+'+E.earn+')')),{ghost:true,size:15,fn:()=>showAd('double',()=>{save.coins+=E.earn;E.earn*=2;E.dbl=false;persist();toast(tr('获得 🍬'+E.earn/2+'！','Got 🍬'+E.earn/2+'!'))})}]);
  btns.push(['eShare',GM.mode==='level'?tr('📣 发给好友挑战这一关','📣 Challenge a friend'):tr('📣 分享战绩','📣 Share result'),{ghost:true,size:16,fn:()=>{const s=shareInfo();PF.share(s,()=>toast(tr('战绩已复制，快去发给好友吧！','Copied! Send it to your friends!')))}}]);
  btns.push(['eHome',tr('返回主页','Main menu'),{ghost:true,size:16,fn:goMenu}]);
  let bh=0;btns.forEach(b=>bh+=(b[2].ghost?42:52)+10);
  const head=204,ch=head+bh+12,x=(W-330)/2,y=Math.max(8,(H-ch)/2);
  card(x,y,330,ch);let cy=y+40;
  label(E.title,W/2,cy,30,'#fff','900');cy+=32;
  label(GM.mode==='daily'?tr('每日挑战','Daily Challenge'):GM.chal?tr('好友挑战 · 第 '+GM.lvl+' 关（不影响你的进度）','Friend challenge · Lv '+GM.lvl+' (your progress is kept)'):tr('第 '+GM.lvl+' 关','Level '+GM.lvl),W/2,cy,14,'rgba(255,255,255,.85)','normal');cy+=26;
  const cols=[[String(E.moves),tr('步数','Moves')],[mmss(E.sec),tr('用时','Time')],['+'+E.earn,tr('🍬 糖果','🍬 Candy')]];
  cols.forEach((c,i)=>{const cx=x+55+i*110;label(c[0],cx,cy+12,24,'#fff');label(c[1],cx,cy+40,13,'rgba(255,255,255,.9)','normal')});
  cy+=70;
  label(questLine(),W/2,cy+4,13,'#ffe9a8','normal','center',302);cy+=26;
  btns.forEach(b=>{const h=b[2].ghost?42:52;button(b[0],(W-250)/2,cy,250,h,b[1],b[2]);cy+=h+10});
}
function drawAd(){
  const a=GM.ad;ctx.fillStyle='rgba(0,0,0,.88)';ctx.fillRect(-OX/S,-OY/S,SW/S,SH/S);
  if(!a.sim){if(a.t>8&&!a.on){closeAd(false,true);return}label(tr('广告加载中…','Loading ad…'),W/2,H/2,16,'rgba(255,255,255,.8)','normal');return}
  const left=Math.max(0,AD_WAIT-a.t),cy=H*0.36;
  label(BETA?tr('— 广告位 —','— Ad slot —'):tr('— 福利 —','— Bonus —'),W/2,cy-90,13,'rgba(255,255,255,.6)','normal');
  ctx.beginPath();ctx.arc(W/2,cy,52,0,Math.PI*2);ctx.lineWidth=6;ctx.strokeStyle='rgba(255,255,255,.25)';ctx.stroke();
  ctx.beginPath();ctx.arc(W/2,cy,52,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,a.t/AD_WAIT));ctx.strokeStyle='#ffb347';ctx.stroke();
  label(left>0?String(Math.ceil(left)):'✓',W/2,cy+2,44,'#fff','900');
  if(BETA){
    label(tr('内测期间免费','Free during beta'),W/2,cy+88,16,'#fff');
    label(tr('正式版这里会播放约 15 秒的视频广告','The full game shows a ~15s video ad here'),W/2,cy+116,14,'rgba(255,255,255,.85)','normal');
    label(tr('看完即可领取奖励','Watch it to claim the reward'),W/2,cy+138,14,'rgba(255,255,255,.85)','normal');
  }else label(tr('本次免费领取奖励','This reward is free'),W/2,cy+100,16,'#fff'); // 正式版：真广告暂时拉不到时的兜底
  ctx.save();if(left>0)ctx.globalAlpha=0.4;
  button('adOk',(W-250)/2,cy+176,250,52,tr('领取奖励','Claim reward'),{fn:()=>{if(GM.ad&&GM.ad.t>=AD_WAIT)closeAd(true)}});ctx.restore();
  button('adNo',(W-160)/2,cy+244,160,42,tr('不要了','No thanks'),{ghost:true,size:16,fn:()=>closeAd(false)});
}
function drawToast(dt){
  const T=GM.toast;if(!T)return;T.t+=dt;if(T.t>2.2){GM.toast=null;return}
  const lines=T.s.split('\n'),a=T.t<0.2?T.t/0.2:T.t>1.9?(2.2-T.t)/0.3:1;
  ctx.font=F(15,'normal');let mw=0;lines.forEach(l=>mw=Math.max(mw,ctx.measureText(l).width));
  const w=Math.min(396,mw+36),h=lines.length*22+18,y=H-150-h;
  ctx.save();ctx.globalAlpha=a;rr((W-w)/2,y,w,h,18);ctx.fillStyle='rgba(0,0,0,.8)';ctx.fill();
  lines.forEach((l,i)=>label(l,W/2,y+20+i*22,15,'#fff','normal',null,w-20));ctx.restore();
}

/* ================= 暂停 / 返回 ================= */
// 暂停里的「返回主页」、安卓返回键：这个游戏回主页不保存这一关，玩了 30 秒以上第一次只问一下（按钮变成粉色的「再点一次：不保存，回主页」），3 秒内再按才真的回去，防止手滑丢掉一整局
function askHome(){if(GM.askH>0||!(GM.t>=30)){GM.askH=0;return true}GM.askH=3;GM.askT=0;return false}
function leaveHome(){if(askHome())goMenu()}
function pause(){GM.askH=0;GM.askT=0;if(GM.state!=='play'||GM.winT)return;GM.state='pause';GM.sel=-1}
function resume(){GM.askH=0;GM.askT=0;if(GM.state==='pause')GM.state='play'}
function back(){ // 安卓返回键：返回 true 表示已处理
  if(GM.state==='ad'){closeAd(false);return true}
  if(GM.state==='play'){pause();return true}
  if(GM.state==='pause'){leaveHome();return true}
  if(GM.state==='end'||GM.state==='quests'||GM.state==='skin'){goMenu();return true}
  return false;
}

/* ================= 输入 ================= */
const toL=(x,y)=>({x:(x-OX)/S,y:(y-OY)/S});
const inR=(b,p)=>p.x>=b.x-4&&p.x<=b.x+b.w+4&&p.y>=b.y-4&&p.y<=b.y+b.h+8;
let touchId=null;
function hitUI(p){for(let i=UI.length-1;i>=0;i--)if(inR(UI[i],p))return UI[i];return null}
function hitStick(p){const g=geo();p={x:W/2+(p.x-W/2)/g.S,y:g.cy+(p.y-g.cy)/g.S};for(let i=0;i<g.n;i++){const q=stickXY(i,g);if(Math.abs(p.x-q.x)<=g.sw/2&&p.y>=q.top-34&&p.y<=q.yb+48)return i}return -1}
PF.onTouch({
  start(id,x,y){
    ac();/* 新手指直接接管：手掌搭着、两个拇指轮流点、漏了抬手都能接着玩 */touchId=id;press=null;
    const p=toL(x,y),b=hitUI(p);
    if(b){press={b,inside:true};return}
    if(GM.state!=='play')return;
    const i=hitStick(p);if(i>=0)tapStick(i);else if(GM.sel>=0){GM.sel=-1;sClick()}
  },
  move(id,x,y){if(id!==touchId)return;if(press)press.inside=inR(press.b,toL(x,y))},
  end(id,x,y){
    if(id!==touchId)return;touchId=null;const p=toL(x,y);
    if(press){const b=press.b;press=null;if(inR(b,p)&&b.fn){sClick();b.fn()}}
  },
  cancel(id){if(id!==touchId)return;touchId=null;press=null},
  cmd(k){ // 键盘
    if(k==='pause'){if(GM.state==='play')pause();else if(GM.state==='pause')resume()}
    else if(k==='undo')useProp('u');else if(k==='hint')useProp('h');else if(k==='restart'&&GM.state==='play'){if(askRestart())restart();else toast(tr('再按一次 R 确定重来','Press R again to restart'))}
  }
});

/* ================= 主循环 ================= */
let last=0;
function update(dt){
  for(const a of amb){a.y-=a.v*dt;if(a.y<-50){a.y=H+50;a.x=Math.random()*W}}
  for(const p of parts){p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;p.vx*=0.97;p.vy*=0.97}
  parts=parts.filter(p=>p.life<p.max);if(parts.length>400)parts.splice(0,parts.length-400);
  for(const f of texts)f.life+=dt;texts=texts.filter(f=>f.life<f.max);
  if(GM.state==='ad'&&GM.ad)GM.ad.t+=dt;
  if(GM.nudge.t>0)GM.nudge.t-=dt;
  if(GM.askT>0)GM.askT-=dt;if(GM.askH>0)GM.askH-=dt;
  for(const s of GM.sticks)for(const f of s)if(f.at<1)f.at=Math.min(1,f.at+dt/0.22);
  if(GM.state==='play'){
    const s0=stat().sec;stat().sec+=dt;if(Math.floor(s0/15)!==Math.floor(stat().sec/15)){saveRun();persist()}
    if(GM.winT){GM.winT+=dt;if(GM.winT>0.95)finish()}else GM.t+=dt;
  }
}
function draw(t,dt){
  UI=[];
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#3a1420';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(DPR*S,0,0,DPR*S,DPR*OX,DPR*OY);
  drawBg(t);
  const st=GM.state,inGame=st==='play'||st==='pause'||st==='end'||(st==='ad'&&GM.ad&&GM.ad.prev!=='menu');
  if(inGame){drawBoard(t);drawFx();drawSides();drawHud();if(st!=='end'&&!(st==='ad'&&GM.ad.prev==='end'))drawProps()}
  if(st==='menu'){drawMenu(t);drawFx()}
  else if(st==='quests'){drawMenu(t);UI=[];drawQuests()}
  else if(st==='skin'){drawMenu(t);UI=[];drawSkins()}
  else if(st==='pause'){UI=[];drawPause()}
  else if(st==='end'){drawEnd();drawFx()}
  else if(st==='ad'){if(GM.ad.prev==='end')drawEnd();UI=[];drawAd()}
  drawToast(dt);
}
function frame(){
  PF.raf(frame);
  const t=PF.now()/1000;const dt=Math.min(0.05,Math.max(0,t-last)||0);last=t;
  try{update(dt);draw(t,dt)}catch(e){if(!frame.err){frame.err=1;console.error(e)}}
}

/* ================= 启动 ================= */
layout();initAmb();{const run0=save.run;goMenu();if(run0&&!resumeRun(run0))goMenu()}
// 平台要求新玩家直接进入游戏（PF.directPlay）：第一次打开跳过主页，直接开第 1 关
if(PF.directPlay&&FRESH&&GM.state==='menu')startGame('level',1);
if(PF.onResize)PF.onResize(layout);
if(PF.onHide)PF.onHide(()=>{touchId=null;press=null;if(GM.state==='play'&&GM.winT)finish(); /* 过关动画那不到 1 秒里切走：先结算，免得被系统关掉后白过 */pause();saveRun();persist()});
PF.raf(frame);
// 自动化测试 / 录视频用：按求解器走一步（走死了就重来）
function botMove(){if(GM.state!=='play'||GM.winT)return null;const s=nextHint();if(!s){restart();return null}return s}
function botStep(){const m=botMove();if(!m)return false;GM.sel=-1;tapStick(m[0]);tapStick(m[1]);return true}
return {back,pause,
  state:()=>GM.state, // 给平台外壳判断是否在游戏中
  // 以下仅供自动化测试
  dbg:{SKINS,pickSkin,questList,questState,questBump,questDone,chal:()=>pendChal,GM,startGame,finish,useProp,showAd,closeAd,feedbackText,goMenu,shareInfo,botMove,botStep,restart,
    stickCenter:i=>{const g=geo(),p=stickXY(i,g);return B2S(p.x,p.yb-FS*1.5,g)},
    getSave:()=>save,ui:()=>UI,tick:dt=>{update(dt||0.016);draw(PF.now()/1000,dt||0.016)},toScreen:(x,y)=>({x:x*S+OX,y:y*S+OY}),layout:()=>({H,S,OX,OY,SW,SH})}};
}

return {boot,VER,core:{CAP,FRUITS,paintFruit,levelSpec,dailySpec,deal,genLevel,genDaily,dayNo,LV_VAR,DAILY_VAR,DAILY0,solve,canMove,doMove,isDone,hasMove}};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TH;
