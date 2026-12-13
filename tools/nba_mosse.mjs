// (13/12/2026, Francesco) CAMBI DI SQUADRA NBA: confronta la squadra NBA scritta nell'app (ROSTER e FA in index.html)
// con i roster ESPN di oggi. Chi è in un'altra squadra (scambio, firma, taglio) finisce in nba-mosse.js:
// l'app all'avvio gli cambia la squadra NBA (profilo, calendario, partite da giocare, Bleepers) e lo mostra in «Cambi di squadra NBA».
// La data e il testo vengono dalle transazioni ESPN; se non si trovano, vale il giorno in cui ce ne siamo accorti.
// Gira su GitHub (workflow nba-mosse) e si può lanciare a mano: node tools/nba_mosse.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const UA = { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: UA }); if (r.ok) return await r.json(); console.log("HTTP", r.status, url) }
    catch (e) { console.log("ERR", url, e.message) }
    await sleep(1500 * (i + 1));
  }
  return null;
}
const nz = n => String(n).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[.'’‘`-]/g, " ").replace(/\s+(jr|sr|ii|iii|iv)$/, "").replace(/\s+/g, " ").trim();
const AB = { NO: "NOP", NY: "NYK", SA: "SAS", GS: "GSW", UTAH: "UTA", WSH: "WAS", BRK: "BKN", PHO: "PHX", CHO: "CHA" };
const ab = t => AB[t] || t;
const oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });

/* ---------- squadre NBA dell'app (ROSTER + FA in index.html) ---------- */
const HTML = readFileSync("index.html", "utf8");
function lettera(nome, apre) {
  const i = HTML.indexOf(`const ${nome}=`); if (i < 0) throw new Error("manca " + nome);
  let j = HTML.indexOf(apre, i), d = 0, str = null;
  for (let k = j; k < HTML.length; k++) {
    const c = HTML[k];
    if (str) { if (c === "\\") { k++; continue } if (c === str) str = null; continue }
    if (c === '"' || c === "'" || c === "`") { str = c; continue }
    if (c === "/" && HTML[k + 1] === "*") { k = HTML.indexOf("*/", k) + 1; continue }
    if (c === "{" || c === "[") d++;
    else if (c === "}" || c === "]") { d--; if (!d) return Function("return " + HTML.slice(j, k + 1))() }
  }
  throw new Error("non chiuso " + nome);
}
const ROSTER = lettera("ROSTER", "{"), FA = lettera("FA", "[");
const APP = new Map(); // nome app → squadra NBA nell'app
for (const t in ROSTER) for (const p of ROSTER[t]) if (p[3]) APP.set(p[0], p[3]);
for (const f of FA) if (!APP.has(f[0])) APP.set(f[0], f[1] || "");
console.log("giocatori dell'app:", APP.size);

/* ---------- roster ESPN di oggi ---------- */
const TL = await get("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams");
const teams = (TL?.sports?.[0]?.leagues?.[0]?.teams || []).map(x => x.team);
if (teams.length < 30) { console.log("Lista squadre ESPN incompleta: non cambio niente"); process.exit(0) }
const ESPN = new Map(); let nRos = 0;
for (const t of teams) {
  const R = await get(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/${t.id}/roster`);
  if (!R?.athletes?.length) { console.log("Roster ESPN mancante:", t.abbreviation, "→ non cambio niente"); process.exit(0) }
  nRos++;
  for (const a of R.athletes) { const k = nz(a.fullName || a.displayName); (ESPN.get(k) || ESPN.set(k, []).get(k)).push(ab(t.abbreviation)) }
  await sleep(150);
}
console.log("roster ESPN:", nRos, "giocatori:", ESPN.size);

/* ---------- transazioni ESPN (data e testo dei movimenti) ---------- */
const TX = [];
for (let pg = 1; pg <= 12; pg++) {
  const J = await get(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/transactions?limit=100&page=${pg}`);
  if (!J?.transactions?.length) break;
  for (const x of J.transactions) TX.push({ d: String(x.date || "").slice(0, 10), t: ab(x.team?.abbreviation || ""), txt: x.description || "" });
  if (pg >= (J.pageCount || 1)) break;
}
TX.sort((a, b) => b.d.localeCompare(a.d));
console.log("transazioni ESPN:", TX.length);
/* il verbo che riguarda quel giocatore: l'ultimo prima del suo nome nel testo (un testo ESPN può avere più frasi) */
const VERBI = /\b(acquired|traded|signed|re-signed|waived|released|claimed|converted|assigned|recalled|exercised|declined|suspended|activated)\b/gi;
const verboDi = (txt, n) => { const T = nz(txt), i = T.indexOf(nz(n)); if (i < 0) return null; let v = null; for (const mm of T.slice(0, i).matchAll(VERBI)) v = mm[1].toLowerCase(); return v };
const parla = (x, n) => (" " + nz(x.txt) + " ").includes(" " + nz(n) + " ");
const txDi = (n, t) => TX.find(x => x.t === t && parla(x, n)) || TX.find(x => parla(x, n) && /acquired|traded/.test(verboDi(x.txt, n) || "")) || null;
const tipoDi = (x, n, a) => { const v = verboDi(x.txt, n) || ""; return /acquired|traded/.test(v) ? "scambio" : v === "claimed" ? "preso dai tagli" : /signed/.test(v) ? "firma" : /waived|released/.test(v) && !a ? "tagliato" : "movimento" };
const TAGLI_DA = "2026-10-01"; // i tagli contano da questa stagione: quelli più vecchi sono già free agent nell'app

/* ---------- confronto ---------- */
const OLD = existsSync("nba-mosse.js") ? (() => { try { return JSON.parse(readFileSync("nba-mosse.js", "utf8").replace(/^[\s\S]*?window\.NBA_MOSSE=/, "").replace(/;\s*$/, "")) } catch { return {} } })() : {};
const m = {};
for (const [n, da] of APP) {
  const E = ESPN.get(nz(n));
  let a = null, x = null;
  if (E) { if (E.length > 1) continue; /* due giocatori con lo stesso nome: non tocco */ if (E[0] !== da) { a = E[0]; x = txDi(n, a) } }
  else if (da) { /* non è in nessun roster: lo tolgo dalla squadra solo se ESPN dice che l'hanno tagliato */
    const w = TX.find(y => y.t === da && parla(y, n)); if (w && w.d >= TAGLI_DA && /waived|released/.test(verboDi(w.txt, n) || "")) { a = ""; x = w } }
  if (a == null) continue;
  const o = OLD.m?.[n];
  m[n] = { da: o && o.a === a ? o.da : da, a, d: x?.d || (o && o.a === a ? o.d : oggi()), tipo: x ? tipoDi(x, n, a) : (o && o.a === a ? o.tipo : "movimento"), txt: x?.txt || (o && o.a === a ? o.txt : "") };
}
const out = { upd: new Date().toISOString(), m };
writeFileSync("nba-mosse.js", "/* CAMBI DI SQUADRA NBA – generato da tools/nba_mosse.mjs (GitHub). Non modificare a mano. */\nwindow.NBA_MOSSE=" + JSON.stringify(out) + ";\n");
const L = Object.entries(m).sort((p, q) => q[1].d.localeCompare(p[1].d));
console.log("cambi di squadra:", L.length);
for (const [n, x] of L) console.log(` ${x.d} ${n}: ${x.da || "FA"} → ${x.a || "tagliato"} (${x.tipo})`);
