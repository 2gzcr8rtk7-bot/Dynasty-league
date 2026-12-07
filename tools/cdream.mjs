// COLLEGE DREAMERS (7/12/2026) – dati del gioco College Dreamers (area segreta Ducks).
// Si lancia DOPO tools/tankathon.mjs e tools/college-espn.mjs (stesso workflow college.yml, ogni mattina).
// Prova a mano: node tools/cdream.mjs
// 1) GIOCATORI: i prospetti del college di college-data.js (primi 60 del big board di Tankathon, con le partite ESPN)
//    + i posti 61-75 del big board (solo college: per questi le partite si prendono qui da ESPN, con cache);
// 2) CALENDARIO: per ogni college dei giocatori, TUTTE le partite della stagione da ESPN (giocate e da giocare: data, ora, casa/fuori,
//    risultato), così l app sa già ogni notte di ogni turno, come Dreamers con il calendario NBA.
// Scrive cdream-data.js (CDD). Le partite finite non cambiano più: tabellini in tools/cdream-cache.json.
import { writeFileSync, readFileSync, existsSync } from "node:fs";
const API = "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball";
const WEB = "https://site.web.api.espn.com/apis/common/v3/sports/basketball/mens-college-basketball";
const OUT = new URL("../cdream-data.js", import.meta.url), CACHE = new URL("./cdream-cache.json", import.meta.url);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function J(url) {
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } }); if (r.ok) return await r.json(); if (r.status === 404) return null } catch (e) {}
    await sleep(1200 * (i + 1));
  }
  return null;
}
async function T(url) {
  for (let i = 0; i < 3; i++) { try { const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } }); if (r.ok) return await r.text() } catch (e) {} await sleep(1500 * (i + 1)) }
  return "";
}
const nz = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\b(jr|sr|ii|iii|iv)\b\.?/g, "").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
const num = v => { const x = parseFloat(String(v == null ? "" : v).replace("+", "")); return Number.isFinite(x) ? x : 0 };
const pair = v => { const m = String(v || "").split("-"); return [num(m[0]), num(m[1])] };
const ent = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const dET = iso => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/New_York" }).format(new Date(iso));

const D = new Function(readFileSync(new URL("../college-data.js", import.meta.url), "utf8") + ";return COLDRAFT")();
let C = { ids: {}, ev: {} };
try { if (existsSync(CACHE)) C = Object.assign(C, JSON.parse(readFileSync(CACHE, "utf8"))) } catch (e) {}
let OLD = null;
try { if (existsSync(OUT)) OLD = new Function(readFileSync(OUT, "utf8") + ";return CDD")() } catch (e) {}

/* ---------- 1) giocatori ---------- */
const pool = [];
for (const r of D.p) {
  if (!r[15] || !r[14]) continue;/* lega estera (niente partite ESPN): fuori dal gioco */
  pool.push({ n: r[0], pos: r[1], sc: r[2], yr: r[3], age: r[4], rk: r[7], aid: String(r[14]), tid: String(r[15]), slug: r[11], g: (r[12] || []).filter(g => g.length >= 21) });
}
/* posti 61-75 del big board */
const TJ = await J(`${API}/teams?limit=1000`);
const TEAMS = ((TJ && TJ.sports && TJ.sports[0].leagues[0].teams) || []).map(x => x.team);
const ALIAS = { "miami": "Miami", "uconn": "UConn" };
const teamOf = sc => { const k = ALIAS[nz(sc)] || sc; return TEAMS.find(t => t.location === k) || TEAMS.find(t => nz(t.location) === nz(k)) || TEAMS.find(t => nz(t.displayName) === nz(k)) || null };
const html = await T("https://www.tankathon.com/big_board");
const extra = [];
for (const m of html.matchAll(/<div class="mock-row" data-pos="([^"]*)" data-year="([^"]*)">([\s\S]*?)(?=<div class="mock-row" |<\/div><\/div><\/div><div id|$)/g)) {
  const r = m[3], rk = +((r.match(/mock-row-pick-number">(\d+)/) || [])[1] || 0), slug = (r.match(/href="\/players\/([^"]+)"/) || [])[1];
  if (!rk || !slug || rk <= 60 || extra.some(x => x.slug === slug) || pool.some(x => x.slug === slug)) continue;
  const name = ent(((r.match(/mock-row-name">([^<]*)/) || [])[1] || "").trim());
  const sp = ((r.match(/mock-row-school-position">([^<]*)/) || [])[1] || "").split("|").map(x => x.trim());
  const ya = r.match(/year-age desktop"><div>([^<]*)<\/div><div>([^<]*)/) || [];
  extra.push({ rk, slug, n: name, pos: sp[0] || m[1], sc: ent(sp[1] || ""), yr: ya[1] || m[2], age: num(ya[2]) });
}
if (!extra.length && OLD) for (const p of OLD.pool) if (p[5] > 60 && !pool.some(x => x.slug === p[8])) extra.push({ rk: p[5], slug: p[8], n: p[0], pos: p[1], sc: p[2], yr: p[3], age: p[4] });/* Tankathon non risponde: si tengono quelli di ieri */
const ROST = {};
async function roster(tid) { if (!ROST[tid]) { const r = await J(`${API}/teams/${tid}/roster`); ROST[tid] = (r && r.athletes) || [] } return ROST[tid] }
function boxRow(S, aid) {
  const comp = S.header && S.header.competitions && S.header.competitions[0]; if (!comp) return null;
  for (const side of (S.boxscore && S.boxscore.players) || []) {
    const st = (side.statistics || [])[0] || {}, lab = (st.labels || st.names || []).map(x => String(x).toUpperCase()), ix = k => lab.indexOf(k);
    const p = (st.athletes || []).find(z => z.athlete && String(z.athlete.id) === String(aid)); if (!p) continue;
    if (p.didNotPlay || !p.stats || !p.stats.length) return "dnp";
    const g = k => ix(k) >= 0 ? p.stats[ix(k)] : 0, [fgm, fga] = pair(g("FG")), [tpm, tpa] = pair(g("3PT")), [ftm, fta] = pair(g("FT"));
    const me = comp.competitors.find(c => String(c.team.id) === String(side.team.id)), op = comp.competitors.find(c => c !== me) || {};
    const fin = comp.status && comp.status.type && comp.status.type.completed;
    return [dET(comp.date), (op.team || {}).location || (op.team || {}).displayName || "", fin ? (me && me.winner ? "W" : "L") : "", Math.round(num(g("MIN"))), fgm, fga, tpm, tpa, ftm, fta, num(g("REB")), num(g("AST")), num(g("BLK")), num(g("STL")), num(g("TO")), num(g("PF")), num(g("PTS")), num(g("OREB")), num(g("DREB")), p.starter ? 1 : 0, String(comp.id)];
  }
  return null;
}
for (const x of extra) {
  const Tm = teamOf(x.sc); if (!Tm) { console.log("fuori dal college:", x.n, x.sc); continue }
  let M = C.ids[x.slug];
  if (!M || M.t !== Tm.id) {
    const L = await roster(Tm.id), n = nz(x.n), sur = n.split(" ").slice(-1)[0];
    const a = L.find(y => nz(y.displayName) === n) || L.find(y => nz(y.fullName) === n) || L.find(y => nz(y.lastName) === sur && nz(y.firstName)[0] === n[0]);
    if (!a) { console.log("non trovato su ESPN:", x.n, x.sc); continue }
    M = C.ids[x.slug] = { a: String(a.id), t: String(Tm.id) };
  }
  const GL = await J(`${WEB}/athletes/${M.a}/gamelog`); await sleep(200);
  const ST = (GL && GL.seasonTypes) || [], stag = ((ST[0] || {}).displayName || "").split(" ")[0], evs = [];
  if (stag === "2026-27") for (const sea of ST) if (String(sea.displayName || "").startsWith(stag + " ")) for (const cat of sea.categories || []) for (const e of cat.events || []) if (!evs.includes(String(e.eventId))) evs.push(String(e.eventId));
  const rows = [];
  for (const id of evs) {
    let E = C.ev[id];
    if (!E || !E.fin || !(M.a in (E.r || {}))) {
      const S = await J(`${API}/summary?event=${id}`); await sleep(200); if (!S) continue;
      const comp = S.header && S.header.competitions && S.header.competitions[0];
      E = C.ev[id] = { fin: !!(comp && comp.status && comp.status.type && comp.status.type.completed), r: Object.assign({}, (E && E.r) || {}) };
      const b = boxRow(S, M.a); E.r[M.a] = b && b !== "dnp" ? b : 0;
    }
    if (E.fin && E.r[M.a]) rows.push(E.r[M.a]);
  }
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  pool.push({ n: x.n, pos: x.pos, sc: x.sc, yr: x.yr, age: x.age, rk: x.rk, aid: M.a, tid: M.t, slug: x.slug, g: rows });
}
/* ---------- 2) calendario completo di ogni college ---------- */
const TM = {}, G = {};
const addTeam = t => { if (!t || TM[t.id]) return; const lg = (t.logos && t.logos[0] && t.logos[0].href) || t.logo || ""; TM[t.id] = [t.location || t.shortDisplayName || t.displayName || "", t.abbreviation || "", t.nickname || t.name || "", t.color || "", t.alternateColor || "", lg.replace("https://a.espncdn.com/i/teamlogos/ncaa/500/", "")] };
const tids = [...new Set(pool.map(p => p.tid))];
for (const tid of tids) {
  const S = await J(`${API}/teams/${tid}/schedule`); await sleep(150);
  if (!S) { if (OLD) for (const [id, g] of Object.entries(OLD.G)) if (g[2] === tid || g[3] === tid) G[id] = g; continue }
  if (S.team) { TM[tid] = [S.team.location, S.team.abbreviation, S.team.name || "", S.team.color || "", S.team.alternateColor || "", (S.team.logo || "").replace("https://a.espncdn.com/i/teamlogos/ncaa/500/", "")] }
  for (const e of S.events || []) {
    const c = e.competitions && e.competitions[0]; if (!c) continue;
    const h = c.competitors.find(z => z.homeAway === "home"), a = c.competitors.find(z => z.homeAway === "away"); if (!h || !a) continue;
    addTeam(h.team); addTeam(a.team);
    const ty = c.status && c.status.type || {}, st = ty.completed ? "F" : ty.state === "in" ? "L" : /POSTPONED|CANCELED|CANCELLED/.test(ty.name || "") ? "P" : "S";
    const sc = z => z.score && z.score.displayValue != null ? +z.score.displayValue : (z.score && z.score.value != null ? +z.score.value : null);
    G[String(e.id)] = [dET(e.date), e.date, String(h.team.id), String(a.team.id), st, st === "F" || st === "L" ? sc(h) : null, st === "F" || st === "L" ? sc(a) : null, (e.seasonType && e.seasonType.type) || 2, e.timeValid === false ? 0 : 1, c.neutralSite ? 1 : 0];
  }
}
/* ---------- 3) tabellini mancanti (7/12): il gamelog ESPN dei primi 60 arriva in ritardo di giorni; per ogni partita FINITA del college
   di un giocatore senza la sua riga, la si prende dal box score della partita (una sola chiamata per partita, cache in C.ev) ---------- */
{ const S0 = "2026-11-01", byT = {}; for (const p of pool) (byT[p.tid] = byT[p.tid] || []).push(p);
  let nuove = 0;
  for (const [id, g] of Object.entries(G)) {
    if (g[4] !== "F" || g[0] < S0) continue;
    const P = [...(byT[g[2]] || []), ...(byT[g[3]] || [])].filter(p => !p.g.some(r => String(r[20]) === id)); if (!P.length) continue;
    let E = C.ev[id];
    if (!E || !E.fin || P.some(p => !(p.aid in (E.r || {})))) {
      const S = await J(`${API}/summary?event=${id}`); await sleep(150); if (!S) continue;
      const comp = S.header && S.header.competitions && S.header.competitions[0];
      E = C.ev[id] = { fin: !!(comp && comp.status && comp.status.type && comp.status.type.completed), r: Object.assign({}, (E && E.r) || {}) };
      for (const p of P) { const b = boxRow(S, p.aid); E.r[p.aid] = b && b !== "dnp" ? b : 0 }
    }
    if (!E.fin) continue;
    for (const p of P) { const r = E.r[p.aid]; if (r) { p.g.push(r); nuove++ } }
  }
  for (const p of pool) p.g.sort((a, b) => a[0].localeCompare(b[0]));
  console.log("tabellini recuperati dai box score:", nuove);
}
const CDD = {
  upd: new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short" }).format(new Date()),
  campi: "pool: [nome, ruolo Tankathon, college, anno, età al draft, posto big board, id atleta ESPN, id squadra ESPN, slug, partite [data USA, avversario, V/S, MIN, FGM, FGA, 3PM, 3PA, FTM, FTA, REB, AST, BLK, STL, TO, PF, PTS, OREB, DREB, titolare, id partita]]; T: {id: [luogo, sigla, soprannome, colore, colore 2, logo]}; G: {id partita: [data USA, ora UTC ISO, casa, ospite, stato S/L/F/P, punti casa, punti ospite, tipo stagione, orario valido, campo neutro]}",
  pool: pool.sort((a, b) => a.rk - b.rk).map(p => [p.n, p.pos, p.sc, p.yr, p.age, p.rk, p.aid, p.tid, p.slug, p.g]),
  T: TM, G
};
writeFileSync(OUT, "/* COLLEGE DREAMERS – generato da tools/cdream.mjs (giocatori + calendario college da Tankathon ed ESPN), non modificare a mano */\nconst CDD=" + JSON.stringify(CDD) + ";\n");
writeFileSync(CACHE, JSON.stringify(C));
console.log("giocatori:", CDD.pool.length, "(extra", extra.length + ")", "· college:", tids.length, "· partite in calendario:", Object.keys(G).length);
