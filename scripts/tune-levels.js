// 关卡难度：用「随手玩」的机器人量过关率，给每一关、每一天挑一种难度合适的摆法。
//   node scripts/tune-levels.js check 1 100        量现在的过关率（签上的果子多 = 关卡后面）
//   node scripts/tune-levels.js pick 1 60          给第 1～60 关挑摆法，打印一串 36 进制字符（填进 game.js 的 LV_VAR）
//   node scripts/tune-levels.js pickday 0 100      给 DAILY0 起的第 0～99 天挑（填进 DAILY_VAR）
// 改了 levelSpec / dailySpec / deal 以后要重挑。几段可以同时跑。
const C = require('../src/game.js').core;
const top = s => s[s.length - 1], uni = s => s.every(x => x === s[0]);
let rs = 1; const rnd = () => { rs = rs + 0x6D2B79F5 | 0; let t = Math.imul(rs ^ rs >>> 15, 1 | rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 随手玩的人：能合就合，不往后想，不悔棋；没有能走的就算这次没过
function play(st0) {
  const st = st0.map(s => s.slice()); let last = '';
  for (let k = 0; k < 400; k++) {
    if (C.isDone(st)) return true; let best = null, bv = -1;
    for (let a = 0; a < st.length; a++) for (let b = 0; b < st.length; b++) {
      if (!C.canMove(st, a, b)) continue; const A = st[a], B = st[b]; let run = 1; while (run < A.length && A[A.length - 1 - run] === top(A)) run++;
      if (run === A.length && (!B.length || A.length === C.CAP)) continue; if (last === b + ',' + a) continue;
      let s; if (B.length) { s = C.CAP - B.length >= run ? 6 : 1; if (uni(B)) s += 3; if (run === A.length) s += 3; }
      else { s = 2; const u = A[A.length - 1 - run]; if (u !== undefined && st.some((q, i) => i !== a && q.length && q.length < C.CAP && top(q) === u)) s += 2; }
      s += rnd() * 4; if (s > bv) { bv = s; best = [a, b]; }
    }
    if (!best) return false; last = best.join(','); C.doMove(st, best[0], best[1]);
  }
  return C.isDone(st);
}
const rate = (st, n) => { let w = 0; for (let i = 0; i < n; i++) if (play(st)) w++; return w / n; };
// 想要的过关率：5 关一波，越来越紧，第 5 关松一口气；第一次出现新果子、盲盒关松一些
function want(n) {
  const w = n <= 10 ? [.95, .95, .95, .9, .95] : n < 35 ? [.7, .6, .5, .4, .8] : n < 85 ? [.55, .45, .35, .27, .65] : [.45, .35, .3, .25, .5];
  const sp = C.levelSpec(n); let p = w[(n - 1) % 5]; if (sp.first) p = Math.max(p, .7); if (sp.hidden) p = Math.max(p, Math.min(.6, p + .1)); return p;
}
function pick(spec, seed, p) {
  const cs = [];
  for (let v = 0; v < 36; v++) {
    const L = C.deal(spec, seed, v); if (!L) continue; const r = rate(L.sticks, 60); cs.push([v, L, r]);
    if (Math.abs(r - p) < .05) { const q = rate(L.sticks, 400); if (Math.abs(q - p) < .05) return v; }
  }
  cs.sort((a, b) => Math.abs(a[2] - p) - Math.abs(b[2] - p));
  const t = cs.slice(0, 5).map(c => [c[0], rate(c[1].sticks, 400)]).sort((a, b) => Math.abs(a[1] - p) - Math.abs(b[1] - p));
  return t.length ? t[0][0] : 0;
}
const dnOf = i => { const d = new Date((C.DAILY0 + i) * 864e5); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
if (require.main === module) {
  const [mode, a, b] = [process.argv[2], +process.argv[3], +process.argv[4]]; let out = '';
  if (mode === 'pick') { for (let n = a; n <= b; n++) { rs = n * 31; out += n === 1 ? '0' : pick(C.levelSpec(n), n, want(n)).toString(36); } console.log(out); }
  else if (mode === 'pickday') { for (let i = a; i < b; i++) { rs = i * 37 + 5; const dn = dnOf(i), sp = C.dailySpec(dn); out += pick(sp, dn, sp.hidden ? .5 : .4).toString(36); } console.log(out); }
  else { // check：换一批随机数重新量，免得挑的时候碰巧
    const day = mode === 'checkday';
    for (let n = a; day ? n < b : n <= b; n++) { rs = n * 1009 + 777; const L = day ? C.genDaily(dnOf(n)) : C.genLevel(n); out += n + ':' + (L ? Math.round(rate(L.sticks, 300) * 100) : '无解') + '/' + (L ? Math.round(rate(L.sticks.concat([[]]), 100) * 100) : '-') + ' '; }
    console.log(out); }
}
module.exports = { play, rate, want };
