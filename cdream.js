/* COLLEGE DREAMERS (7/12/2026) – AREA SEGRETA DUCKS › College Dreamers.
   Dreamers originale (scontri diretti, rosa di 13, 10 titolari 4 G · 4 A · 2 C e 3 in tribuna, capitano ×1,5, dal 2° al 6° pieno, dal 7° al 10° metà, miglior PDK del turno)
   giocato con i prospetti del college: 4 squadre (Arizona Scorpions, Nevada Coyotes, Kentucky Stallions, Carolina Vipers). Prima di iniziare Francesco sceglie
   chi essere (CDL.io), le altre 3 le guidano i GM bot. Ogni squadra ha 2 maglie: casa (chiara) e trasferta (colore sociale).
   Turni (lunedì-domenica, date USA) dal 14/12/2026 al 14/3/2027 (Selection Sunday): il 1° turno è doppio (14-27/12, pausa di Natale), poi 11 settimane
   fino all'ultima giornata dei tornei di conference, prima della March Madness. 12 turni, 4 giri di andata e ritorno. Niente playoff: vince chi è primo.
   Dati: cdream-data.js (tools/cdream.mjs, ogni mattina da GitHub: giocatori + calendario college completo da ESPN). Nell app, a turno aperto,
   le partite di oggi e ieri si aggiornano dal vivo da ESPN (tabellini), poi le sostituisce il dato del mattino.
   (8/12) SALVATAGGI: più partite sul telefono (dl_cdr_saves + dl_cdr_<id>_io/_draft/_mosse); in ognuna squadra scelta, draft a crediti
   contro i bot (300 crediti, 13 giocatori: 5 G · 5 A · 3 C, 3 in tribuna), scambi e svincolati fatti da Francesco senza prompt. */
(function(){"use strict";
/* ============ DATI UFFICIALI (li aggiorna Claude) ============ */
/* (8/12) niente più rose ufficiali nel codice: ogni partita (salvataggio) vive sul telefono, con draft e mosse sue */
const CDL={io:null,rose:null,mosse:[]};
/* ============================================================ */
const ORD=["AZS","NVC","KYS","CAV"];let ME=null,BOT=ORD.slice();
function setIo(t){ME=ORD.includes(t)?t:null;BOT=ORD.filter(x=>x!==ME)}
const QUOTE={G:4,F:4,C:2}/* i 10 titolari */,DQ={G:5,F:5,C:3}/* la rosa: 13 giocatori, 3 in tribuna */,NROSA=13,BUDGET=300,FA_MAX=2,SOGLIA=1.15;
const TURNI=(()=>{const o=[];let s=Date.parse((window.CDR_T0||"2026-12-14")+"T00:00:00Z");/* CDR_T0 solo per le prove */for(let i=0;i<12;i++){const L=i===0?14:7/* 1° turno doppio: pausa di Natale */,a=new Date(s).toISOString().slice(0,10),b=new Date(s+(L-1)*864e5).toISOString().slice(0,10);o.push([a,b]);s+=L*864e5}return o})();
const NT=TURNI.length;
/* calendario scontri: 3 giornate che si ripetono (andata e ritorno a giri alterni) */
const GIRO=[[["AZS","NVC"],["KYS","CAV"]],[["KYS","AZS"],["CAV","NVC"]],[["AZS","CAV"],["NVC","KYS"]]];
const pairs=k=>{const g=GIRO[(k-1)%3],rit=Math.floor((k-1)/3)%2===1;return g.map(([a,b])=>rit?[b,a]:[a,b])};
const F='font-family="Barlow Condensed,Arial Narrow,Impact,sans-serif" font-weight="800" font-style="italic"';
const LOGOS={
AZS:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#2e1065"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs>
<rect x="12" y="8" width="176" height="184" rx="34" fill="#1e0b3a" stroke="url(#g)" stroke-width="7"/>
<rect x="25" y="21" width="150" height="158" rx="24" fill="url(#a)"/>
<g transform="translate(8,1) scale(.92)"><g stroke="#1e0b3a" stroke-width="5" stroke-linecap="round" fill="none"><path d="M86 84 L62 74 L54 62 M84 94 L58 92 L48 84 M86 104 L62 110 L54 122 M114 84 L138 74 L146 62 M116 94 L142 92 L152 84 M114 104 L138 110 L146 122"/></g>
<path d="M88 116 C76 122 66 124 58 120" stroke="#1e0b3a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M112 116 C124 122 134 124 142 120" stroke="#1e0b3a" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M60 120 C44 122 38 134 44 144 C48 136 54 134 60 136 C54 140 52 146 56 150 C66 146 70 132 60 120 Z" fill="url(#g)" stroke="#1e0b3a" stroke-width="3"/>
<path d="M140 120 C156 122 162 134 156 144 C152 136 146 134 140 136 C146 140 148 146 144 150 C134 146 130 132 140 120 Z" fill="url(#g)" stroke="#1e0b3a" stroke-width="3"/>
<path d="M100 74 C100 50 96 34 112 30 C130 26 138 44 130 56" stroke="#1e0b3a" stroke-width="17" fill="none" stroke-linecap="round"/>
<path d="M100 74 C100 50 96 34 112 30 C130 26 138 44 130 56" stroke="url(#g)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="9 2.5"/>
<path d="M124 54 L134 70 L138 52 Z" fill="#fef3c7" stroke="#1e0b3a" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="100" cy="80" rx="12" ry="8" fill="url(#g)" stroke="#1e0b3a" stroke-width="3"/>
<ellipse cx="100" cy="92" rx="15" ry="8" fill="url(#g)" stroke="#1e0b3a" stroke-width="3"/>
<ellipse cx="100" cy="104" rx="16" ry="8" fill="url(#g)" stroke="#1e0b3a" stroke-width="3"/>
<path d="M84 112 C84 104 116 104 116 112 C116 126 108 132 100 132 C92 132 84 126 84 112 Z" fill="url(#g)" stroke="#1e0b3a" stroke-width="3"/>
<circle cx="95" cy="124" r="2.6" fill="#1e0b3a"/><circle cx="105" cy="124" r="2.6" fill="#1e0b3a"/></g>
<rect x="22" y="146" width="156" height="34" rx="6" fill="#1e0b3a" stroke="url(#g)" stroke-width="3"/>
<text x="100" y="173" text-anchor="middle" ${F} font-size="27" fill="#fde68a" letter-spacing="1.2">SCORPIONS</text>
<text x="100" y="40" text-anchor="middle" ${F} font-size="12" fill="#fff" letter-spacing="3">ARIZONA</text></svg>`,
NVC:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#9a3412"/></linearGradient><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset="1" stop-color="#fbbf24"/></linearGradient></defs>
<path d="M100 8 L182 40 L182 112 C182 152 146 180 100 194 C54 180 18 152 18 112 L18 40 Z" fill="#0f172a" stroke="#fb923c" stroke-width="7"/>
<path d="M100 22 L168 48 L168 110 C168 143 139 166 100 179 C61 166 32 143 32 110 L32 48 Z" fill="url(#a)"/>
<circle cx="128" cy="70" r="30" fill="url(#m)"/><circle cx="140" cy="62" r="26" fill="#c2410c"/>
<path d="M58 132 L66 92 L74 74 L80 96 L92 86 L98 60 L108 88 L120 98 L136 104 L126 112 L112 112 L104 122 L118 140 L96 140 L86 126 L76 140 Z" fill="#0f172a"/>
<path d="M100 70 L103 82" stroke="#fbbf24" stroke-width="3"/><circle cx="104" cy="94" r="3.2" fill="#fbbf24"/>
<rect x="22" y="138" width="156" height="34" rx="6" fill="#0f172a" stroke="#fb923c" stroke-width="3"/>
<text x="100" y="165" text-anchor="middle" ${F} font-size="30" fill="#fff" letter-spacing="1.5">COYOTES</text>
<text x="100" y="36" text-anchor="middle" ${F} font-size="13" fill="#fde68a" letter-spacing="3">NEVADA</text></svg>`,
KYS:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs>
<circle cx="100" cy="96" r="88" fill="#0b1533" stroke="url(#g)" stroke-width="8"/><circle cx="100" cy="96" r="76" fill="url(#a)"/>
<path d="M62 150 C56 112 60 80 84 60 L92 38 L102 56 C126 58 146 74 148 98 L136 104 L120 92 L112 100 C118 116 122 132 118 150 Z" fill="#0b1533"/>
<path d="M86 50 L78 62 L84 66 L74 80 L80 84 L70 100 L76 104 L66 122" stroke="url(#g)" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M92 38 L88 52 L98 54 Z" fill="#0b1533"/>
<circle cx="124" cy="80" r="4" fill="#fde68a"/>
<path d="M60 168 a40 26 0 0 1 80 0" fill="none" stroke="url(#g)" stroke-width="10" stroke-linecap="round"/>
<rect x="20" y="146" width="160" height="34" rx="6" fill="#0b1533" stroke="url(#g)" stroke-width="3"/>
<text x="100" y="173" text-anchor="middle" ${F} font-size="29" fill="#fde68a" letter-spacing="1.2">STALLIONS</text>
<text x="100" y="34" text-anchor="middle" ${F} font-size="13" fill="#fff" letter-spacing="3">KENTUCKY</text></svg>`,
CAV:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#134e4a"/><stop offset="1" stop-color="#03130f"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86efac"/><stop offset="1" stop-color="#16a34a"/></linearGradient></defs>
<path d="M100 6 L186 54 L186 146 L100 194 L14 146 L14 54 Z" fill="#03130f" stroke="#4ade80" stroke-width="7"/>
<path d="M100 20 L172 60 L172 140 L100 180 L28 140 L28 60 Z" fill="url(#a)"/>
<path d="M132 46 C104 30 62 44 66 74 C70 104 134 92 136 120 C138 146 96 154 70 138" fill="none" stroke="#03130f" stroke-width="26" stroke-linecap="round"/>
<path d="M132 46 C104 30 62 44 66 74 C70 104 134 92 136 120 C138 146 96 154 70 138" fill="none" stroke="url(#s)" stroke-width="16" stroke-linecap="round"/>
<path d="M126 34 L150 44 L134 60 Z" fill="url(#s)" stroke="#03130f" stroke-width="3"/><circle cx="138" cy="44" r="3" fill="#03130f"/>
<path d="M142 56 L146 66 M148 52 L153 60" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
<rect x="24" y="150" width="152" height="32" rx="6" fill="#03130f" stroke="#4ade80" stroke-width="3"/>
<text x="100" y="176" text-anchor="middle" ${F} font-size="30" fill="#fff" letter-spacing="2">VIPERS</text>
<text x="100" y="36" text-anchor="middle" ${F} font-size="12" fill="#86efac" letter-spacing="3">CAROLINA</text></svg>`};
const TM={
 AZS:{name:"Arizona Scorpions",nick:"Scorpions",city:"Arizona",bg:"#6d28d9",fg:"#ffffff",trim:"#f59e0b",acc:"#fbbf24",gm:"Il giocatore d'azzardo",stile:"stelle e comprimari: svuota il portafoglio per i big e completa la rosa a pochi crediti, ama le guardie"},
 NVC:{name:"Nevada Coyotes",nick:"Coyotes",city:"Nevada",bg:"#c2410c",fg:"#ffffff",trim:"#0f172a",acc:"#fb923c",gm:"Il vecchio coach",stile:"ama i lunghi e i giocatori esperti (Junior e Senior)"},
 KYS:{name:"Kentucky Stallions",nick:"Stallions",city:"Kentucky",bg:"#1d4ed8",fg:"#ffffff",trim:"#facc15",acc:"#facc15",gm:"Lo scout",stile:"punta sui talenti del big board e sulle matricole"},
 CAV:{name:"Carolina Vipers",nick:"Vipers",city:"Carolina",bg:"#065f46",fg:"#ffffff",trim:"#4ade80",acc:"#4ade80",gm:"Il matematico",stile:"guarda solo i numeri, soprattutto la forma delle ultime partite"}};
/* 2 maglie per squadra: casa (chiara) e trasferta (colore sociale) */
const KIT={AZS:{C:{bg:"#faf5ff",fg:"#6d28d9",trim:"#f59e0b"},T:{bg:"#5b21b6",fg:"#fde68a",trim:"#1e0b3a"}},
 NVC:{C:{bg:"#fff7ed",fg:"#c2410c",trim:"#0f172a"},T:{bg:"#c2410c",fg:"#ffffff",trim:"#0f172a"}},
 KYS:{C:{bg:"#f8fafc",fg:"#1d4ed8",trim:"#facc15"},T:{bg:"#1d4ed8",fg:"#ffffff",trim:"#facc15"}},
 CAV:{C:{bg:"#f0fdf4",fg:"#065f46",trim:"#22c55e"},T:{bg:"#064e3b",fg:"#ffffff",trim:"#4ade80"}}};
const H=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const f1=v=>v==null?"—":pdkF(v);
const lvl=v=>v==null?"na":v>=40?"v":v>=30?"g":v>=20?"y":"r";
const ls=(k,v)=>{try{if(v===undefined){const x=localStorage.getItem(k);return x?JSON.parse(x):null}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
/* SALVATAGGI (8/12): più partite sul telefono; ognuna ha la sua squadra, il suo draft e le sue mosse (chiavi dl_cdr_<id>_io/_draft/_mosse) */
const LD_SAVES="dl_cdr_saves";let LD_IO="dl_cdr_x_io",LD_DRAFT="dl_cdr_x_draft",LD_MOSSE="dl_cdr_x_mosse",SAVE=null;
["dl_cdr_io","dl_cdr_draft","dl_cdr_mosse"].forEach(k=>{try{localStorage.removeItem(k)}catch(_){}});/* il vecchio draft unico è cancellato */
const SV=()=>{const x=ls(LD_SAVES);return x&&Array.isArray(x.list)?x:{cur:null,list:[]}};
const dAdd=(d,n)=>new Date(Date.parse(d+"T00:00:00Z")+n*864e5).toISOString().slice(0,10);
const dIt=d=>{const[y,m,g]=d.split("-");return +g+"/"+ +m};
const GG=["DOM","LUN","MAR","MER","GIO","VEN","SAB"],GGL=["domenica","lunedì","martedì","mercoledì","giovedì","venerdì","sabato"];
const wd=d=>new Date(d+"T00:00:00Z").getUTCDay();
const oggiUS=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/New_York"}).format(new Date());
const oraIt=iso=>{try{const t=new Date(iso),f=new Intl.DateTimeFormat("it-IT",{timeZone:"Europe/Rome",hour:"2-digit",minute:"2-digit"}).format(t),dr=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Rome"}).format(t),du=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/New_York"}).format(t);return f+(dr>du?" (+1)":"")}catch(e){return""}};
const ANNO={Freshman:"Fr",Sophomore:"So",Junior:"Jr",Senior:"Sr"};
const ROLE=p=>/C/.test(p)?"C":/^(PG|SG|SG\/PG|PG\/SG|SG\/SF)$/.test(p)?"G":"F";
const RN={G:"Guardia",F:"Ala",C:"Centro"},RS={G:"G",F:"A",C:"C"};
const num=n=>String([...n].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7)%99+1);
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
/* PDK Dunkest esatto (come tvPdk e tools/college-espn.mjs): riga ESPN [data, avv, V/S, MIN, FGM, FGA, 3PM, 3PA, FTM, FTA, REB, AST, BLK, STL, TO, PF, PTS, OREB, DREB, TIT, id] */
const pdkE=g=>{let v=g[16]+g[18]+1.25*g[17]+1.5*(g[11]+g[13]+g[12])-1.5*g[14]-(g[5]-g[4])-(g[9]-g[8])+(g[19]?1:0);const t=g[6];v+=t>=5?5:t>=3?t:0;const c=[g[16],g[10],g[11],g[13],g[12]].filter(x=>x>=10).length;v+=c>=4?50:c===3?10:c===2?5:0;if(g[2]==="W")v+=.05*Math.abs(v);return Math.round(v*100)/100};

/* ============ GIOCATORI, CALENDARIO, LIVE ============ */
const PL={},LIST=[],BYAID={};let GT={};/* GT[tid][data] = [id partita] */
const LIVE=ls("dl_cdr_live")||{};/* id partita → {st,hs,as,r:{aid:riga},t} */
function initData(){
  CDD.pool.forEach(p=>{const o={n:p[0],pos:p[1],r:ROLE(p[1]),sc:p[2],yr:p[3],an:ANNO[p[3]]||p[3],age:p[4],rk:p[5],aid:String(p[6]),tid:String(p[7]),slug:p[8],raw:p[9]};PL[o.n]=o;LIST.push(o);BYAID[o.aid]=o});
  GT={};for(const[id,g]of Object.entries(CDD.G))for(const t of[g[2],g[3]]){(GT[t]=GT[t]||{});(GT[t][g[0]]=GT[t][g[0]]||[]).push(id)}
  rebuild()}
let VC=null,RC={},WC={};
function rebuild(){VC=null;RC={};WC={};
  for(const o of LIST){const rows=o.raw.slice(),have=new Set(rows.map(r=>r[20]));
    for(const[id,L]of Object.entries(LIVE)){const r=L.r&&L.r[o.aid];if(r&&!have.has(id)){rows.push(r);have.add(id)}}
    rows.sort((a,b)=>a[0].localeCompare(b[0]));
    o.g=rows.map(r=>({d:r[0],opp:r[1],wl:r[2],min:r[3],fgm:r[4],fga:r[5],tpm:r[6],tpa:r[7],ftm:r[8],fta:r[9],reb:r[10],ast:r[11],blk:r[12],stl:r[13],to:r[14],pf:r[15],pts:r[16],oreb:r[17],dreb:r[18],tit:r[19],id:r[20],v:pdkE(r),lv:!!(LIVE[r[20]]&&LIVE[r[20]].st==="L")}));
    o.byId={};o.g.forEach(x=>o.byId[x.id]=x);
    o.avg=o.g.length?o.g.reduce((a,x)=>a+x.v,0)/o.g.length:null;o.best=o.g.length?Math.max(...o.g.map(x=>x.v)):null;o.last=o.g.length?o.g[o.g.length-1]:null}}
const gSt=id=>{const L=LIVE[id],g=CDD.G[id];if(g&&g[4]==="F")return"F";if(L&&L.st)return L.st;return g?g[4]:"S"};
const gSc=id=>{const L=LIVE[id],g=CDD.G[id];if(g&&g[4]==="F")return[g[5],g[6]];if(L&&L.hs!=null)return[L.hs,L.as];return[g&&g[5],g&&g[6]]};
const tName=id=>{const t=CDD.T[id];return t?t[0]:"?"};const tAb=id=>{const t=CDD.T[id];return t?(t[1]||t[0]):"?"};
const tLogo=id=>{const t=CDD.T[id];return t&&t[5]?"https://a.espncdn.com/i/teamlogos/ncaa/500/"+t[5]:""};
const gameOf=(tid,d)=>{const a=(GT[tid]||{})[d];return a&&a.length?a[0]:null};
/* media stagionale PDK fino a una data (per chi non ha partite nel turno per calendario) */
const avgTo=(o,d)=>{const L=o.g.filter(x=>x.d<=d);return L.length?L.reduce((a,x)=>a+x.v,0)/L.length:null};
/* VALORE DREAMERS = miglior partita attesa su 2 partite (esatto su tutte le coppie di partite della stagione) */
function emax(v,N){const s=v.slice().sort((a,b)=>a-b),n=s.length;if(!n)return 0;if(n<N)return s[n-1];const C=(a,b)=>{if(b<0||b>a)return 0;let r=1;for(let i=1;i<=b;i++)r=r*(a-b+i)/i;return r};let t=0;const den=C(n,N);for(let i=1;i<=n;i++)t+=s[i-1]*C(i-1,N-1)/den;return t}
function val(n){if(!VC){VC={};const rm={};["G","F","C"].forEach(r=>{const L=LIST.filter(o=>o.r===r&&o.g.length>=3).map(o=>emax(o.g.map(x=>x.v),2)).sort((a,b)=>b-a);rm[r]=L.length?L[Math.min(L.length-1,Math.floor(L.length*.6))]:15});
  LIST.forEach(o=>{const v=o.g.map(x=>x.v),k=v.length;let V=k?emax(v,2):0;if(k&&k<4)V=(k*V+(4-k)*rm[o.r]*.8)/4;if(!k)V=rm[o.r]*.5;VC[o.n]=Math.round(V*100)/100})}return VC[n]??0}
/* valutazione dei GM bot (carattere) */
function bval(b,n){const o=PL[n];if(!o)return 0;let v=val(n);
  if(b==="NVC"){v*=o.r==="C"?1.12:o.r==="F"?1.04:.94;if(o.an==="Jr"||o.an==="Sr")v*=1.06}
  else if(b==="KYS"){v*=1+Math.max(0,60-o.rk)/240;if(o.an==="Fr")v*=1.05}
  else if(b==="CAV"){const L=o.g.slice(-6).map(x=>x.v);if(L.length>=3){const f=emax(L,2);v=.55*v+.45*f}}
  else if(b==="AZS"){v*=o.rk<=12?1.16:o.rk<=25?1.06:o.rk>45?.92:1;if(o.r==="G")v*=1.04}
  return v}

/* ============ ROSE E MOSSE ============ */
function roseBase(){if(CDL.rose){const o={};ORD.forEach(t=>o[t]=(CDL.rose[t]||[]).map(x=>Array.isArray(x)?x[0]:x));return o}
  const D=ls(LD_DRAFT);if(D&&D.done){const o={};ORD.forEach(t=>o[t]=D.rose[t].map(x=>x[0]));return o}return null}
const ufficiali=()=>!!CDL.rose;
function mosse(){const loc=ls(LD_MOSSE)||[],ids=new Set(CDL.mosse.map(m=>m.id));return[...CDL.mosse,...loc.filter(m=>!ids.has(m.id))].sort((a,b)=>a.k-b.k||a.ts-b.ts)}
function curK(){const o=oggiUS();if(o<TURNI[0][0])return 1;for(let k=1;k<=NT;k++){const W=week(k);if(!W.closed)return k}return NT}
const preSeason=()=>oggiUS()<TURNI[0][0];
const effK=()=>preSeason()?1:Math.min(NT+1,curK()+1);
/* rosa di ogni squadra per il turno k: base del draft + mosse (scambi, svincolati) valide dal loro turno + mosse automatiche dei bot */
let AUTO=[];
function roseAt(k){if(RC[k])return RC[k];const B=roseBase();if(!B)return null;
  let R={};ORD.forEach(t=>R[t]=B[t].slice());const M=mosse();AUTO=[];
  for(let j=1;j<=k;j++){
    M.filter(m=>m.k===j).forEach(m=>applica(R,m));
    if(j>=3&&week(j-1).closed&&week(j-2).closed)BOT.forEach(b=>{/* bot: chi non gioca da due turni con il suo college in campo (infortunio, fuori rotazione) viene sostituito dal miglior svincolato del ruolo */
      const own=new Set(ORD.flatMap(t=>R[t]));R[b].slice().forEach(n=>{const o=PL[n];if(!o)return;let gt=0,pl=0;for(const q of[j-1,j-2]){const W=week(q);for(let d=W.start;d<=W.end;d=dAdd(d,1)){const id=gameOf(o.tid,d);if(id&&gSt(id)==="F"){gt++;if(o.byId[id])pl++}}}
        if(gt>=3&&pl===0){const fa=LIST.filter(x=>x.r===o.r&&!own.has(x.n)&&x.g.length).sort((x,y)=>bval(b,y.n)-bval(b,x.n))[0];if(fa){const m={id:"auto-"+j+"-"+b+"-"+n,k:j,tipo:"fa",t:b,out:[n],in:[fa.n],auto:1};applica(R,m);AUTO.push(m);own.add(fa.n);own.delete(n)}}})})}
  RC[k]=R;return R}
function applica(R,m){if(m.tipo==="fa"){const L=R[m.t];m.out.forEach(n=>{const i=L.indexOf(n);if(i>=0)L.splice(i,1)});m.in.forEach(n=>L.push(n))}
  else if(m.tipo==="tr"){const A=R[m.a],B=R[m.b];m.da.forEach(n=>{const i=A.indexOf(n);if(i>=0){A.splice(i,1);B.push(n)}});m.ricevi.forEach(n=>{const i=B.indexOf(n);if(i>=0){B.splice(i,1);A.push(n)}})}}
const ownerAt=(n,k)=>{const R=roseAt(k);if(!R)return null;for(const t of ORD)if(R[t].includes(n))return t;return null};

/* ============ MOTORE (come Dreamers) ============ */
function week(k){if(WC[k])return WC[k];const[s,e]=TURNI[k-1],len=Math.round((Date.parse(e)-Date.parse(s))/864e5)+1,acc={},o=oggiUS();let nights=0,allF=true,anyF=false;
  const tids=new Set(LIST.map(x=>x.tid));
  for(let i=0;i<len;i++){const d=dAdd(s,i);let any=false;for(const t of tids){const id=gameOf(t,d);if(!id)continue;any=true;const st=gSt(id);if(st==="F"||st==="L")anyF=true;if(st!=="F"&&st!=="P")allF=false}if(any&&d<=o)nights++}
  LIST.forEach(p=>{for(const x of p.g){if(x.d<s||x.d>e)continue;const a=acc[p.n]||(acc[p.n]={s:0,g:0,b:null});a.s+=x.v;a.g++;a.b=a.b==null?x.v:Math.max(a.b,x.v)}});
  const closed=o>e&&allF,started=o>=s&&(anyF||o>s);
  return WC[k]={acc,nights,len,closed,started,start:s,end:e}}
function sett(n,W){const o=PL[n],out=[];if(!o)return out;for(let i=0;i<W.len;i++){const d=dAdd(W.start,i),id=gameOf(o.tid,d);if(!id){out.push(null);continue}const g=CDD.G[id],casa=g[2]===o.tid,opp=casa?g[3]:g[2],x=o.byId[id],st=gSt(id);
  out.push({d,id,opp:(casa?"":"@")+tAb(opp),oppN:tName(opp),v:x?x.v:null,fin:st==="F"||(x&&st!=="L"),lv:st==="L",ng:st==="F"&&!x,ora:oraIt(g[1]),st})}return out}
function squadra(k,t,W){W=W||week(k);const R=roseAt(k);const F0=R?R[t]:[];
  const pool=F0.map((n,i)=>{const o=PL[n]||{r:"G",g:[]};const a=W.acc[n];let e=a?a.b:null,cal=false;if(e==null&&o.tid){let has=false;for(let d=W.start;d<=W.end;d=dAdd(d,1))if(gameOf(o.tid,d)&&gSt(gameOf(o.tid,d))!=="P")has=true;if(!has){const m=avgTo(o,W.end);if(m!=null){e=m;cal=true}}}return{n,i,r:o.r,e,a,cal,ts:0}});
  const PRE=!W.started&&!W.closed;
  const key=x=>x.e==null?-1e9:x.e,med=x=>x.e==null?((PL[x.n]&&PL[x.n].avg)??-99):0,ord=(p,q)=>key(q)-key(p)||med(q)-med(p)||p.i-q.i;
  let sel=[];for(const r of["G","F","C"]){const l=pool.filter(x=>x.r===r).sort(ord);sel.push(...l.slice(0,QUOTE[r]))}
  sel.sort(ord);let A=sel.slice(0,5),B=sel.slice(5);
  for(const r of["C","F","G"]){if(A.some(x=>x.r===r))continue;const up=B.find(x=>x.r===r);if(!up)continue;const cnt=x=>A.filter(y=>y.r===x.r).length,down=[...A].reverse().find(x=>cnt(x)>1);if(!down)continue;A=A.filter(x=>x!==down).concat(up).sort(ord);B=B.filter(x=>x!==up).concat(down).sort(ord)}
  const top=[...A,...B],inT=new Set(top),trib=pool.filter(x=>!inT.has(x)&&x.e!=null),wait=pool.filter(x=>!inT.has(x)&&x.e==null);
  top.forEach((x,i)=>{x.m=i===0?1.5:i>=6?.5:1;x.cap=i===0;x.half=x.m===.5;x.f=x.e!=null?x.e*x.m:(W.closed?0:null)});
  const played=top.filter(x=>x.e!=null).length,score=played||W.closed?top.reduce((a,x)=>a+(x.f||0),0):null;
  return{t,slots:top,top,trib,wait,score,played,pre:PRE}}
function classifica(){const S={};ORD.forEach(t=>S[t]={t,w:0,l:0,pf:0,pa:0,n:0,f:[]});if(!roseBase())return ORD.map(t=>({...S[t],avg:null}));
  for(let k=1;k<=NT;k++){const W=week(k);if(!W.closed)continue;pairs(k).forEach(([a,b])=>{const A=squadra(k,a,W).score,B=squadra(k,b,W).score;S[a].pf+=A;S[a].pa+=B;S[b].pf+=B;S[b].pa+=A;S[a].n++;S[b].n++;if(A>=B){S[a].w++;S[b].l++;S[a].f.push("V");S[b].f.push("P")}else{S[b].w++;S[a].l++;S[b].f.push("V");S[a].f.push("P")}})}
  return Object.values(S).map(x=>({...x,avg:x.n?x.pf/x.n:null})).sort((x,y)=>y.w-x.w||(y.avg??-1)-(x.avg??-1))}
/* proiezione: chi deve ancora giocare vale il suo valore Dreamers (miglior partita attesa) */
function proiez(k,t,W){const R=roseAt(k);if(!R)return null;const A={...W.acc};R[t].forEach(n=>{const s=sett(n,W);if(!s.some(x=>x&&!x.fin&&x.st!=="P"))return;const v=val(n);if(A[n]){if(v>(A[n].b??0))A[n]={...A[n],b:v}}else A[n]={s:v,g:1,b:v}});return squadra(k,t,{...W,acc:A,closed:true}).score}

/* ============ GRAFICA: loghi, maglie ============ */
const LURL={};ORD.forEach(t=>LURL[t]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(LOGOS[t]));
const logoUrl=t=>LURL[t]||"";
const badgeT=t=>`<span class="badge logo" role="img" aria-label="${TM[t].nick}" style="background-image:url(&quot;${logoUrl(t)}&quot;)"></span>`;
const lg=(t,z)=>`<span class="drlg ${z||""}" style="--tc:${TM[t].bg}">${badgeT(t)}</span>`;
const tf=t=>{try{return drTfH(TM[t].bg)}catch(e){return"#fff"}};
function maglia(t,n,v){return maglia0(t,num(n),v)}
/* in casa la maglia chiara, in trasferta quella colorata (turno k) */
const kitK=(t,k)=>pairs(k||CDV.k||curK()).some(p=>p[1]===t)?"T":"C";
let JK=0;
function maglia0(t,n,v){const c=TM[t]?Object.assign({nick:TM[t].nick},KIT[t][v==="T"?"T":"C"]):{bg:"#334155",fg:"#fff",trim:"#94a3b8",nick:"Free agent"},k="cdj"+(JK++),word=(c.nick||"").toUpperCase(),L=word.length,wfs=L<=6?17:L<=9?15:13,wlen=Math.min(74,Math.round(L*wfs*.62)),fs=n.length>1?38:44;
  const body="M38 6 C42 27 78 27 82 6 L98 12 C97 34 104 46 114 50 L112 126 Q60 137 8 126 L6 50 C16 46 23 34 22 12 Z",ol="#0a0f1f";
  return `<svg viewBox="0 0 120 146" aria-hidden="true"><defs><linearGradient id="${k}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".22" stop-color="#000" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity=".18"/><stop offset=".78" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient><linearGradient id="${k}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><linearGradient id="${k}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient><pattern id="${k}m" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill="#000" fill-opacity=".16"/></pattern><clipPath id="${k}c"><path d="${body}"/></clipPath><filter id="${k}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="${k}d" x="-20%" y="-10%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <ellipse cx="60" cy="136" rx="46" ry="5" fill="#000" opacity=".55" filter="url(#${k}d)"/><path d="${body}" fill="${c.bg}"/>
  <g clip-path="url(#${k}c)"><path d="M0 118 L120 118 L120 124 L0 124Z" fill="${c.trim}" opacity=".85"/><rect width="120" height="146" fill="url(#${k}m)"/><path d="M30 40 C36 70 34 100 40 132" stroke="#000" stroke-opacity=".25" stroke-width="5" fill="none" filter="url(#${k}b)"/><path d="M90 40 C84 72 88 100 82 132" stroke="#000" stroke-opacity=".2" stroke-width="5" fill="none" filter="url(#${k}b)"/><rect width="120" height="146" fill="url(#${k}s)"/><rect width="120" height="146" fill="url(#${k}v)"/></g>
  <path d="M38 6 C42 27 78 27 82 6" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/><path d="M39 6 C43 25 77 25 81 6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
  <path d="M22 12 C23 34 16 46 6 50 M98 12 C97 34 104 46 114 50" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/><path d="M22 12 C23 34 16 46 6 50 M98 12 C97 34 104 46 114 50" fill="none" stroke="url(#${k}n)" stroke-width="6" stroke-linecap="round"/>
  <g font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-style="italic"><text x="60" y="60" text-anchor="middle" font-style="normal" font-size="${wfs}" letter-spacing=".6" fill="${c.fg}" stroke="${c.trim}" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round" textLength="${wlen}" lengthAdjust="spacingAndGlyphs">${word}</text>
  <text x="61.5" y="106.5" font-size="${fs}" text-anchor="middle" fill="#000" fill-opacity=".45" filter="url(#${k}b)">${n}</text><text x="60" y="104" font-size="${fs}" text-anchor="middle" fill="${c.fg}" stroke="${ol}" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round">${n}</text><text x="60" y="104" font-size="${fs}" text-anchor="middle" fill="url(#${k}n)">${n}</text></g></svg>`}
async function magliaImg(t,p){let sv=maglia0(t,num(p.n),kitK(t));
  sv=sv.replace(/<text[^>]*filter="[^"]*"[^>]*>[^<]*<\/text>/g,"").replace(/stroke-width="3\.6"/g,'stroke-width="1.8"').replace(/stroke-width="3\.2"/g,'stroke-width="1.6"');if(!/xmlns=/.test(sv))sv=sv.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');
  return ldImg("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(sv))}
const logoImg=t=>ldImg(logoUrl(t));

/* ============ VISUALE CAMPO (stessa di Dreamers: codice di campoScontro con i dati del College) ============ */
const CAMPO=(function(drWeek,drTeam,TEAMS,ROSTER,drSettimana,dmJer,shLogo,ruoloDi,tvNm){
function rrp(x,X,Y,W,H,tl,tr,br,bl){x.beginPath();x.moveTo(X+tl,Y);x.lineTo(X+W-tr,Y);x.arcTo(X+W,Y,X+W,Y+tr,tr);x.lineTo(X+W,Y+H-br);x.arcTo(X+W,Y+H,X+W-br,Y+H,br);x.lineTo(X+bl,Y+H);x.arcTo(X,Y+H,X,Y+H-bl,bl);x.lineTo(X,Y+tl);x.arcTo(X,Y,X+tl,Y,tl);x.closePath();}
async function campoDraw(cv,k,a,b,dream){
  const x=cv.getContext('2d'),W0=1080,H0=2050;cv.width=W0;cv.height=H0;x.clearRect(0,0,W0,H0);/* pagina piu compatta (niente intestazioni squadra) */
  const W=drWeek(k),A=drTeam(k,a,W),B=drTeam(k,b,W),CA=TEAMS[a],CB=TEAMS[b];
  const ACC={DUC:'#a3e635',EAG:'#facc15'};
  const accentOf=t=>ACC[t]||(TEAMS[t].trim&&TEAMS[t].trim!=='#111111'?TEAMS[t].trim:TEAMS[t].bg);
  const homeAcc=accentOf(a),awayAcc=accentOf(b);
  const valOf=e=>e==null?'—':(typeof pdkF==='function'?pdkF(e):String(Math.round(e*10)/10).replace('.',','));
  /* lucchetto solo se il giocatore è «finito»: tutte le sue partite del turno concluse e nessuna live (punteggio ormai definitivo) */
  const finito=n=>{try{const gi=drSettimana(n,W).filter(Boolean);return gi.length>0&&gi.every(y=>y.fin)&&!gi.some(y=>y.lv);}catch(e){return false;}};
  /* usa la categorizzazione vera della app (top 10 + tribuna/attesa di drTeam): esclude chi e' fuori per trade speciali */
  function roster(team,T){const numById={};(ROSTER[team]||[]).forEach(r=>numById[r[0]]=r[1]);
    const anyNum=n=>{if(numById[n]!=null)return numById[n];for(const t in ROSTER){const f=(ROSTER[t]||[]).find(r=>r[0]===n);if(f)return f[1];}return'';};
    const seen=new Set(),out=[],key=s=>(typeof tvNm==='function'?tvNm(s):s),push=q=>{const kk=key(q.n);if(seen.has(kk))return;seen.add(kk);out.push({n:q.n,num:anyNum(q.n),e:q.e,r:q.r||(typeof ruoloDi==='function'?ruoloDi(q.n):''),cap:!!q.cap,m:q.m,f:q.f,half:!!q.half});};
    (T.top||[]).forEach(push);(T.trib||[]).forEach(push);(T.wait||[]).forEach(push);
    return out;}
  const RA=roster(a,A),RB=roster(b,B);
  // sfondo
  if(dream){const g=x.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#09071c');g.addColorStop(.5,'#0f0a26');g.addColorStop(1,'#09071c');x.fillStyle=g;x.fillRect(0,0,W0,H0);
    for(let i=0;i<260;i++){const sx=Math.random()*W0,sy=Math.random()*H0,r=Math.random()*1.7+.3;x.globalAlpha=Math.random()*.7+.15;x.fillStyle=Math.random()<.14?'#c084fc':'#fff';x.beginPath();x.arc(sx,sy,r,0,7);x.fill();}x.globalAlpha=1;}
  else{const g=x.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#0b0e15');g.addColorStop(1,'#141926');x.fillStyle=g;x.fillRect(0,0,W0,H0);}
  async function jersey(team,pl,px,py,jw){const im=await dmJer(team,pl).catch(()=>null),jh=jw*77/64;
    if(im){x.drawImage(im,px-jw/2,py-jh/2,jw,jh);}/* niente ombra canvas: la maglia ha gia la sua ombreggiatura, come ovunque nell'app */
    else{const C=TEAMS[team];x.fillStyle=C.bg;shRR(x,px-jw/2,py-jh/2,jw,jh,8);x.fill();x.fillStyle=C.fg;x.font=SH_F(800,jw*.46,1);x.textAlign='center';x.textBaseline='middle';x.fillText(String(pl.num||''),px,py);}
    return jh;}
  function pcdCol(lvl){return{v:['#a78bfa','#7c3aed','#fff'],g:['#4ade80','#16a34a','#fff'],y:['#fcd34d','#f5b400','#111'],r:['#f87171','#dc2626','#fff'],na:['#2b313d','#20252f','#9aa3b2']}[lvl]||['#2b313d','#20252f','#9aa3b2'];}
  const roleLvl=e=>typeof pdkLvl==='function'?pdkLvl(e):(e==null?'na':e>=40?'v':e>=30?'g':e>=20?'y':'r');
  function lockIco(cxp,cyp,s,col){x.save();x.strokeStyle=col;x.lineWidth=Math.max(1.3,s*.16);x.beginPath();x.arc(cxp,cyp-s*.14,s*.26,Math.PI*1.08,Math.PI*1.92);x.stroke();x.fillStyle=col;shRR(x,cxp-s*.34,cyp-s*.02,s*.68,s*.5,s*.14);x.fill();x.restore();}
  /* etichetta ruolo-squadra (capitano ×1,5 / 6° uomo pieno / riserva ½) sopra la capsula */
  function pill(px,yBot,txt,bg0,bg1,fg,fs){x.save();x.font=SH_F(900,fs,1);const tw=x.measureText(txt).width,padX=fs*.62,h=fs+10,w=tw+padX*2,xl=px-w/2,yt=yBot-h;const g=x.createLinearGradient(0,yt,0,yt+h);g.addColorStop(0,bg0);g.addColorStop(1,bg1);shRR(x,xl,yt,w,h,h/2);x.fillStyle=g;x.fill();x.lineWidth=1.3;x.strokeStyle='rgba(0,0,0,.28)';x.stroke();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,px,yt+h/2+.5);x.restore();}
  function slotPill(px,yBot,slot,fs){if(slot==='cap')pill(px,yBot,'C ×1,5','#fde68a','#f5b400','#1a1203',fs);else if(slot==='six')pill(px,yBot,'6° PIENO','#6ee7b7','#10b981','#06281d',fs);else if(slot==='half')pill(px,yBot,'½','#fbcfe8','#ec4899','#3b0a24',fs);}
  function uniNameFs(names,w,target){let fs=target;while(fs>8){x.font=SH_F(800,fs,1);const br=(fs+16)*.3,avail=w-4*br-20;let ok=true;for(const n of names){if(x.measureText((n||'').toUpperCase()).width>avail){ok=false;break;}}if(ok)break;fs-=1;}return fs;}
  function cardHt(nameFs,pdkFs){return (nameFs+16)+(pdkFs+18);}
  function plate(px,py,name,eVal,role,w,acc,opt){opt=opt||{};
    const nameFs=opt.nameFs,pdkFs=opt.pdkFs,nh=nameFs+16,ph=pdkFs+18,pxl=px-w/2,R=nh*.4;
    const col=pcdCol(roleLvl(eVal)),py2=py+nh,g=x.createLinearGradient(0,py2,0,py2+ph);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);
    rrp(x,pxl,py2,w,ph,0,0,R,R);x.fillStyle=g;x.fill();x.lineWidth=1.3;x.strokeStyle='rgba(255,255,255,.22)';x.stroke();
    if(opt.lock&&eVal!=null)lockIco(pxl+ph*.5,py2+ph*.52,ph*.4,col[2]);
    x.fillStyle=col[2];x.font=SH_F(900,pdkFs,1);x.textAlign='center';x.textBaseline='middle';x.fillText(valOf(eVal),px,py2+ph*.54);
    rrp(x,pxl,py,w,nh,R,R,0,0);x.fillStyle='#0b0d12';x.fill();
    const rc={G:'#ef4444',F:'#60a5fa',A:'#60a5fa',C:'#fbbf24'}[role]||'#60a5fa',br=nh*.3,by=py+nh/2;
    x.fillStyle='#fff';x.font=SH_F(800,nameFs,1);x.textAlign='center';x.textBaseline='middle';x.fillText((name||'').toUpperCase(),px,by+.5);/* nome dimensione FISSA, uguale per tutti */
    const bx=pxl+br+8;x.beginPath();x.arc(bx,by,br,0,7);x.fillStyle=rc;x.fill();
    x.fillStyle='#0b0d12';x.font=SH_F(900,br*1.2,1);x.textAlign='center';x.fillText(({G:'G',F:'A',A:'A',C:'C'}[role]||'·'),bx,by+.5);
    x.fillStyle=acc;x.fillRect(pxl+4,py+nh-2.5,w-8,2.5);
    if(opt.slot)slotPill(px,py-3,opt.slot,opt.slotFs||Math.max(15,nameFs*.72));}
  const M=16,top=310,bot=H0-310,cw=W0-2*M,ch=bot-top,cx=W0/2,cyMid=(top+bot)/2;
  x.save();shRR(x,M,top,cw,ch,24);x.clip();
  if(dream){const gg=x.createLinearGradient(0,top,0,bot);gg.addColorStop(0,CA.bg);gg.addColorStop(.5,'#0c0a20');gg.addColorStop(1,CB.bg);x.globalAlpha=.5;x.fillStyle=gg;x.fillRect(M,top,cw,ch);x.globalAlpha=1;}
  else{const g=x.createLinearGradient(0,top,0,bot);g.addColorStop(0,'#c58a4e');g.addColorStop(.5,'#e4b67a');g.addColorStop(1,'#c58a4e');x.fillStyle=g;x.fillRect(M,top,cw,ch);
    x.strokeStyle='rgba(90,50,15,.12)';x.lineWidth=2;x.beginPath();for(let px=M+26;px<M+cw;px+=26){x.moveTo(px,top);x.lineTo(px,bot);}x.stroke();
    const sh=x.createLinearGradient(0,top,0,bot);sh.addColorStop(0,'rgba(255,255,255,.13)');sh.addColorStop(.5,'rgba(255,255,255,.02)');sh.addColorStop(1,'rgba(255,255,255,.13)');x.fillStyle=sh;x.fillRect(M,top,cw,ch);}
  x.restore();
  x.save();x.shadowColor=homeAcc;x.shadowBlur=22;x.strokeStyle=homeAcc;x.lineWidth=12;shRR(x,M,top,cw,ch,24);x.stroke();x.shadowBlur=0;x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3;shRR(x,M+9,top+9,cw-18,ch-18,16);x.stroke();x.restore();
  const LC=dream?'#a3e635':'rgba(255,255,255,.9)';x.strokeStyle=LC;x.lineWidth=4;x.lineJoin='round';if(dream){x.shadowColor='#a3e635';x.shadowBlur=10;}
  x.beginPath();x.moveTo(M+9,cyMid);x.lineTo(M+cw-9,cyMid);x.stroke();
  x.beginPath();x.arc(cx,cyMid,70,0,7);x.stroke();
  const keyW=250,keyH=250;
  for(const end of['N','S']){const baseY=end==='N'?top+9:bot-9,dir=end==='N'?1:-1;
    x.strokeRect(cx-keyW/2,end==='N'?baseY:baseY-keyH,keyW,keyH);
    x.beginPath();x.arc(cx,baseY+dir*keyH,keyW*.4,0,7);x.stroke();/* lunetta del tiro libero: resta */
    const R3=cw*.42,ay=baseY+dir*140;x.beginPath();x.moveTo(cx-R3,baseY);x.lineTo(cx-R3,ay);x.arc(cx,ay,R3,Math.PI,0,dir>0);x.lineTo(cx+R3,baseY);x.stroke();}
    /* tolto solo il cerchietto dell'area vicino al canestro (quello sotto il collo del centro) */
  x.shadowBlur=0;
  const SLOT=[[.5,0],[.13,1],[.87,1],[.34,2],[.66,2]],jwC=118,wP=215,TUCK=18;/* maglie +23%; ali (riga centrale) aperte verso i 3 punti; capsule larghe (B): nome 28 / PDK 35 */
  const courtNames=[...RA.slice(0,5),...RB.slice(0,5)].map(p=>drSur(p.n)||p.n);
  const NFS=uniNameFs(courtNames,wP,28),PFS=35;/* nome: dimensione UNICA per tutti */
  const jh0=jwC*77/64,cardH=cardHt(NFS,PFS),foot=(jh0/2-TUCK)+cardH;
  function rowY(end){const R0=18,R2=40;/* centro (1ª) staccato dal fondocampo; 3ª riga staccata dal centrocampo; ali (F) ferme */if(end==='N'){const C=top+jh0/2+14,G=cyMid-8-foot,F=(C+G)/2;return[C+R0,F,G-R2];}const C=bot-jh0/2-12-cardH,G=cyMid+8+jh0/2,F=(C+G)/2;return[C-R0,F,G+R2];}
  async function onCourt(team,list,end,acc){const st=list.slice(0,5).sort((p,q)=>({C:0,F:1,G:2}[p.r]??3)-({C:0,F:1,G:2}[q.r]??3));
    /* specchiato: il CENTRO verso il PROPRIO canestro; caselline SEMPRE sotto la maglia */
    const RY=rowY(end);
    /* ali (slot 1 e 2) spostate verso gli angoli del tiro da 3 (versione B); guardie (slot 3 e 4) in posizione originale */
    const WG={dy:150,dx:.012};
    for(let i=0;i<st.length;i++){let px=M+50+SLOT[i][0]*(cw-100),py=RY[SLOT[i][1]];
      if(i===1||i===2){const dir=end==='N'?-1:1;py=RY[1]+dir*WG.dy;const outer=i===1?-1:1;px=M+50+(SLOT[i][0]+outer*WG.dx)*(cw-100);}
      const jh=await jersey(team,st[i],px,py,jwC);
      const vv=st[i].f!=null?st[i].f:st[i].e;
      plate(px,py+jh/2-TUCK,drSur(st[i].n)||st[i].n,vv,st[i].r,wP,acc,{lock:finito(st[i].n),nameFs:NFS,pdkFs:PFS,slot:st[i].cap?'cap':null});}}
  await onCourt(a,RA,'N',homeAcc);await onCourt(b,RB,'S',awayAcc);
  function zoneLabel(txt,px,py,acc,fill){x.font=SH_F(800,22,1);const tw=x.measureText(txt).width,pw=tw+34,ph=34;shRR(x,px,py,pw,ph,ph/2);x.fillStyle=fill;x.fill();x.fillStyle=acc;x.textAlign='left';x.textBaseline='middle';x.fillText(txt,px+17,py+ph/2+1);}
  function chair(px,seatY,w,col){x.fillStyle=col;shRR(x,px-w*.42,seatY-w*.62,w*.84,w*.5,6);x.fill();shRR(x,px-w*.5,seatY,w,w*.26,5);x.fillStyle=col;x.fill();x.fillStyle='rgba(0,0,0,.25)';shRR(x,px-w*.5,seatY+w*.18,w,w*.08,4);x.fill();x.strokeStyle=col;x.lineWidth=4;x.beginPath();x.moveTo(px-w*.4,seatY+w*.26);x.lineTo(px-w*.4,seatY+w*.5);x.moveTo(px+w*.4,seatY+w*.26);x.lineTo(px+w*.4,seatY+w*.5);x.stroke();}
  const BJW=89,BFS0=25,BPFS0=28,BSC=1.1;/* panchina: maglie e capsule (nome+PDK) +10%; sedie invariate */
  async function benchZone(team,list,yTop,acc){const bench=list.slice(5,10);if(!bench.length)return;
    const n=bench.length,cwB=cw+40,startX=cx-cwB/2,slot=cwB/n,jw=BJW*BSC,chairW=BJW*1.5,bw=jw*1.6,jh=jw*77/64;
    const BFS=uniNameFs(bench.map(p=>drSur(p.n)||p.n),bw,BFS0*BSC),BPFS=BPFS0*BSC;
    for(let i=0;i<n;i++){const px=startX+slot*i+slot/2,seatY=yTop+BJW*.78;chair(px,seatY,chairW,acc);
      const jy=seatY-jw*.08;await jersey(team,bench[i],px,jy,jw);
      const bp=bench[i],bslot=bp.m==null?null:(bp.half?'half':'six'),bv=bp.f!=null?bp.f:bp.e;
      plate(px,jy+jh/2-jw*.14,drSur(bp.n)||bp.n,bv,bp.r,bw,acc,{lock:false,nameFs:BFS,pdkFs:BPFS,slot:bslot,slotFs:Math.max(14,BFS*.7)});}}
  /* TRIBUNA senza maglie: solo NOME + PDK (piu grandi, banda piu bassa) */
  async function tribunaZone(team,list,yTop,acc){const trib=list.slice(10);if(!trib.length)return;const TH=78;
    const bg=dream?'rgba(20,16,44,.7)':'rgba(20,24,34,.88)';shRR(x,M,yTop,cw,TH,16);x.fillStyle=bg;x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();
    const x0=M+12,aw=cw-24,n=Math.min(trib.length,8),slot=aw/n;/* (tribuna) niente scritta TRIBUNA: nomi centrati su tutta la banda */
    let TFS=23;{const names=trib.slice(0,n).map(p=>(drSur(p.n)||p.n).toUpperCase());while(TFS>10){x.font=SH_F(800,TFS,1);let ok=true;for(const nm of names)if(x.measureText(nm).width>slot-10){ok=false;break;}if(ok)break;TFS-=1;}}
    for(let i=0;i<n;i++){const px=x0+slot*i+slot/2;
      x.fillStyle=dream?'#eef2f8':'#e6edf6';x.font=SH_F(800,TFS,1);x.textAlign='center';x.textBaseline='middle';
      x.fillText((drSur(trib[i].n)||trib[i].n).toUpperCase(),px,yTop+27);
      const col=pcdCol(roleLvl(trib[i].e)),pw=Math.min(slot-14,74),ph=26,py2=yTop+42,pxl=px-pw/2;
      const g=x.createLinearGradient(0,py2,0,py2+ph);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);
      rrp(x,pxl,py2,pw,ph,ph/2,ph/2,ph/2,ph/2);x.fillStyle=g;x.fill();
      x.fillStyle=col[2];x.font=SH_F(900,16,1);x.fillText(valOf(trib[i].e),px,py2+ph*.56);}}
  async function header(team,T,cyH,acc){const C=TEAMS[team],lg=await shLogo(team).catch(()=>null);
    x.textAlign='center';x.textBaseline='middle';
    if(lg){const z=80,r=Math.min(z/lg.width,z/lg.height);x.drawImage(lg,cx-300-lg.width*r/2,cyH-lg.height*r/2,lg.width*r,lg.height*r);}
    x.fillStyle=acc;x.font=SH_F(800,44,1);x.letterSpacing='2px';x.fillText((C.city+' '+C.nick).toUpperCase(),cx+10,cyH);x.letterSpacing='0px';
    if(T.score!=null){x.fillStyle='#fff';x.font=SH_F(900,40,1);x.fillText(valOf(T.score),cx+400,cyH);}}
  const bjh=BJW*BSC*77/64,bcardH=(BFS0*BSC+16)+(BPFS0*BSC+18),blkDown=BJW*.56+bjh/2+bcardH,benchHY=top-4-blkDown,benchAY=bot+4+BJW*.15;
  /* niente intestazioni squadra sul campo (nome+punteggio sono nella barra dell'overlay): pagina piu corta, tribune ai bordi */
  await tribunaZone(a,RA,4,homeAcc);await benchZone(a,RA,benchHY,homeAcc);
  await benchZone(b,RB,benchAY,awayAcc);await tribunaZone(b,RB,benchAY+blkDown+8,awayAcc);
}
const campoScontro=async function(k,a,b){
  var old=document.getElementById('cscov');if(old)old.remove();
  var dream=true;/* in questo campo: sempre modalità notte */
  /* nome squadre + punteggio nella barra fissa (tolti dal campo) */
  var _sa,_sb;try{var _W=drWeek(k);_sa=drTeam(k,a,_W).score;_sb=drTeam(k,b,_W).score;}catch(e){}
  var _fmt=function(v){return v==null?'—':(typeof pdkF==='function'?pdkF(v):String(v));};
  var _acc=function(t){return t==='DUC'?'#a3e635':(t==='EAG'?'#facc15':((TEAMS[t].trim&&TEAMS[t].trim!=='#111111')?TEAMS[t].trim:'#e5e7eb'));};
  var _wa=(_sa!=null&&_sb!=null&&_sa>_sb),_wb=(_sa!=null&&_sb!=null&&_sb>_sa);
  var _blk=function(t,s,win,mir){var acc=_acc(t);var nk='<b style="font-family:var(--display),system-ui;font-style:italic;font-weight:800;font-size:12.5px;letter-spacing:.04em;color:'+acc+'">'+TEAMS[t].nick.toUpperCase()+'</b>';var sc='<b style="font-family:var(--display),system-ui;font-style:italic;font-weight:800;font-size:21px;line-height:1;color:'+(win?'#fff':'rgba(233,238,246,.66)')+(win?';text-shadow:0 0 16px '+acc:'')+'">'+_fmt(s)+'</b>';return '<span style="display:inline-flex;align-items:baseline;gap:6px">'+(mir?sc+nk:nk+sc)+'</span>';};
  var _title=_blk(a,_sa,_wa,false)+'<span style="color:#5b6472;font-family:var(--display),system-ui;font-style:italic;font-weight:800;font-size:16px;margin:0 3px">·</span>'+_blk(b,_sb,_wb,true);
  var ov=document.createElement('div');ov.id='cscov';
  ov.style.cssText='position:fixed;inset:0;z-index:100000;background:#07060f;overflow:auto;-webkit-overflow-scrolling:touch';
  ov.innerHTML='<div style="position:sticky;top:0;display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 8px calc(12px + env(safe-area-inset-left,0px));background:linear-gradient(180deg,rgba(9,7,26,.97),rgba(7,6,15,.92));backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:2;border-bottom:1px solid rgba(163,230,53,.15)">'
    +'<button id="cscx" style="flex:none;background:rgba(255,255,255,.07);color:#dce3ec;border:1px solid rgba(255,255,255,.12);border-radius:9px;padding:6px 11px;font:700 13px system-ui;cursor:pointer">‹ Chiudi</button>'
    +'<span style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:center;gap:8px;white-space:nowrap;overflow:hidden">'+_title+'</span>'
    +'</div>'
    +'<div style="padding:4px calc(3px + env(safe-area-inset-right,0px)) calc(40px + env(safe-area-inset-bottom,0px)) calc(3px + env(safe-area-inset-left,0px))"><p id="cscld" style="color:#8b93a7;text-align:center;font:600 15px system-ui;margin:26px">Preparo la visuale…</p>'
    +'<canvas id="csccv" style="width:100%;max-width:640px;margin:0 auto;display:none;border-radius:12px"></canvas></div>';
  document.body.appendChild(ov);
  var cv=ov.querySelector('#csccv'),ld=ov.querySelector('#cscld');
  /* chiusura: tasto, gesto «indietro» del telefono, ed Esc */
  var closed=false;
  function close(){if(closed)return;closed=true;try{window.removeEventListener('popstate',onPop);}catch(_){}document.removeEventListener('keydown',onKey);ov.remove();}
  function onPop(){close();}
  function onKey(e){if(e.key==='Escape')goBack();}
  function goBack(){try{if(history.state&&history.state.csc){history.back();return;}}catch(_){}close();}
  try{history.pushState({csc:1},'');window.addEventListener('popstate',onPop);}catch(_){}
  document.addEventListener('keydown',onKey);
  async function go(){ld.style.display='block';cv.style.display='none';try{await campoDraw(cv,k,a,b,dream);cv.style.display='block';}catch(e){console.error(e);ld.textContent='Errore nel disegno.';}finally{if(cv.style.display==='block')ld.style.display='none';}}
  await go();
  ov.querySelector('#cscx').onclick=goBack;
};
return campoScontro})(k=>week(k),(k,t,W)=>squadra(k,t,W),new Proxy({},{get:(o,t)=>TM[t]}),new Proxy({},{get:(o,t)=>{const R=roseAt(CDV.k||curK());return R&&R[t]?R[t].map(n=>[n,num(n),PL[n]?PL[n].r:""]):undefined},ownKeys:()=>ORD,getOwnPropertyDescriptor:()=>({enumerable:true,configurable:true})}),(n,W)=>sett(n,W),magliaImg,logoImg,n=>PL[n]?PL[n].r:"",s=>s);

/* ============ STATO E VISTE ============ */
const CDV=window.CDV={tab:"home",k:null,open:null,pl:null,f:{st:"T",r:"T",an:"T",q:"",sort:"v"},tvd:null,tr:{b:BOT[0],dai:[],ricevi:[]},msg:null,fa:null,stat:""};
/* barra in alto come quella dell'app (in fila, scorrevole); C-Dreamers = la sezione Dreamers del college, con le sue sotto-schede */
const NAVB=[["home","Home"],["cdr","C-Dreamers"],["tv","College TV"],["stat","Statistiche"],["merc","Mercato"],["draft","Draft"],["salvi","Salvataggi"]];
const SUBT={turno:"Turno",cal:"Calendario",cla:"Classifica"};
const NSEL=()=>CDV.pl||CDV.open||CDV.sq?(CDV.open?"cdr":""):SUBT[CDV.tab]?"cdr":CDV.tab;
function vista(){try{document.body.classList.add("dreamfs");document.documentElement.classList.add("dreamfs")}catch(e){}liveKick();if(SUBT[CDV.tab])CDV.sub=CDV.tab;
  setTimeout(()=>{try{const n=document.querySelector(".cdnav"),b=n&&n.querySelector('[aria-pressed="true"]');if(b)n.scrollLeft=Math.max(0,b.offsetLeft-(n.clientWidth-b.offsetWidth)/2)}catch(e){}},0);
  const DTH=typeof CNT!=="undefined"&&CNT?0:(typeof DR!=="undefined"?DR.th:0);
  let body="";try{body=CDV.tab==="salvi"||!SAVE&&CDV.tab!=="reg"?vSalvi():(!ME||CDV.scelta)&&CDV.tab!=="reg"?vScelta():CDV.pl?vPlayer(CDV.pl):CDV.sq&&roseBase()?vSquadra(CDV.sq):CDV.open?vDuel():({home:vHome,turno:vTurno,cal:vCal,cla:vCla,gioc:()=>(CDV.stat="pl",CDV.tab="stat",vStat()),tv:vTV,stat:vStat,merc:vMerc,draft:vDraft,reg:vReg}[CDV.tab]||vHome)()}catch(e){console.error(e);body=`<div class="cempty">Errore: ${H(e.message)}</div>`}
  return`<div class="drroom cdroom"${DTH?` data-th="${DR_BASE_TH[DTH]}"`:""}${DTH>5?` data-col="1"`:""}><button class="drexit" data-cd="exit">‹ Area segreta Ducks</button>
  <div class="cdnav" role="tablist">${NAVB.map(([k,l])=>`<button role="tab" data-cd="tab" data-k="${k==="cdr"?(CDV.sub||"turno"):k}" aria-pressed="${NSEL()===k}"><span>${l}</span></button>`).join("")}</div>
  ${!CDV.pl&&!CDV.open&&!CDV.sq&&SUBT[CDV.tab]?`<div class="drhd"><span class="drlogo">C-DREAMERS</span><small>College Dreamers · stagione 2026/27</small></div><div class="drtabs cdsub">${Object.entries(SUBT).map(([k,l])=>`<button data-cd="tab" data-k="${k}" aria-pressed="${CDV.tab===k}">${l}</button>`).join("")}</div>`:""}
  ${CDV.msg?`<div class="cdmsg ${CDV.msg.ok?"ok":"ko"}">${CDV.msg.t}</div>`:""}${SAVE&&CDV.tab==="home"&&!CDV.pl&&!CDV.open&&!CDV.sq&&ME&&!CDV.scelta?`<button class="cdsvbar" data-cd="tab" data-k="salvi"><span>💾</span><b>${H(SAVE.nome)}</b><em>Cambia partita ›</em></button>`:""}${body}
  <div class="drfoot"><button class="drrul drrulb" data-cd="tab" data-k="reg">📜 Regolamento</button></div>
  <p class="note cdnote">Dati college di ESPN (${H(CDD.upd)}): giocatori dal big board di Tankathon (Draft 2027), calendario completo di ogni college. ${liveNote()}</p></div>`}
function vSalvi(){const x=SV();
  return`${HDR("Salvataggi",`<em>${x.list.length} ${x.list.length===1?"partita":"partite"}</em>`)}
  <p class="note cdsvn">Ogni salvataggio è una partita a sé, salvata su questo telefono: scegli la squadra, fai il draft a crediti contro i 3 GM bot e il campionato va avanti da solo con i risultati veri del college. Scambi e svincolati li fai tu, subito.</p>
  <div class="cdsvl">${x.list.slice().reverse().map(y=>{const D=ls(`dl_cdr_${y.id}_draft`),io=ls(`dl_cdr_${y.id}_io`),M=(ls(`dl_cdr_${y.id}_mosse`)||[]).length,on=SAVE&&SAVE.id===y.id;
    const st=!ORD.includes(io)?"Squadra da scegliere":!D?"Draft da fare":D.done?`Campionato in corso${M?` · ${M} ${M===1?"mossa":"mosse"}`:""}`:`Draft in corso · ${ORD.reduce((a,t)=>a+D.rose[t].length,0)}/${NROSA*4} giocatori`;
    return`<div class="cdsv${on?" on":""}" style="--tc:${ORD.includes(io)?TM[io].bg:"#475569"}">${ORD.includes(io)?lg(io):`<span class="cdsvq">?</span>`}<div class="cdsvi"><b>${H(y.nome)}</b><small>${ORD.includes(io)?TM[io].name+" · ":""}${st}</small><small>creata il ${new Date(y.ts).toLocaleDateString("it-IT")}</small></div>
      <div class="cdsvb">${on?`<button data-cd="tab" data-k="home">✔ In gioco</button>`:`<button data-cd="svgo" data-id="${y.id}">Gioca ›</button>`}<button class="alt" data-cd="svren" data-id="${y.id}">Rinomina</button><button class="alt del" data-cd="svdel" data-id="${y.id}">Elimina</button></div></div>`}).join("")||`<div class="cempty">Nessun salvataggio: crea una partita per iniziare.</div>`}</div>
  <button class="cdbtn" data-cd="svnew">＋ Nuova partita</button>`}
function liveNote(){const n=Object.values(LIVE).filter(x=>x.st==="L").length;return n?`<b>Live</b>: ${n} ${n===1?"partita":"partite"} in corso, PDK provvisori da ESPN.`:""}
const nomeB=n=>{const p=String(n).split(" ");return p.length>1?p[0][0]+". "+p.slice(1).join(" "):n};
function card(k,a,b,W){const A=squadra(k,a,W),B=squadra(k,b,W),wa=W.closed&&A.score>=B.score,wb=W.closed&&B.score>A.score;
  const sc=(T,O)=>T.score==null||O.score==null?"":W.closed?(T.score>=O.score?"sgold":"slost"):W.started&&T.score!==O.score?(T.score>O.score?"slead":"strail"):"";
  const row=(T,w,O)=>`<div class="drr tint ${w?"w":""} ${sc(T,O)}" style="--tc:${TM[T.t].bg};--tf:${tf(T.t)}">${lg(T.t)}<span class="drn"><b>${TM[T.t].name}</b><small>${W.closed?(T.played<10?`${T.played}/10 · ${10-T.played} a zero`:"10/10"):T.played+"/10 titolari finora"}</small></span><em>${f1(T.score)}</em></div>`;
  return`<button class="drm" data-cd="open" data-k="${k}" data-a="${a}" data-b="${b}">${row(A,wa,B)}${row(B,wb,A)}<span class="drst ${W.closed?"":"live"}"></span></button>`}
const nn=W=>{const f=dIt(W.start)+" – "+dIt(W.end);return W.closed?`${f} · turno chiuso`:W.started?`${f} · ${W.nights} su ${W.len} notti`:`${f} · da giocare`};
function needRose(){return`<div class="cdcta"><b>Le rose non ci sono ancora</b><span>Prima si fa il Draft a crediti: tu e i 3 GM bot, ${BUDGET} crediti a testa, ${NROSA} giocatori (5 guardie, 5 ali, 3 centri). Poi il campionato parte da solo dal ${dIt(TURNI[0][0])}.</span><button data-cd="tab" data-k="draft">Vai al Draft ›</button></div>`}
/* ============ HOME (uguale alla Home dell'app: loghi in cima, banner Sfide con infermeria, casella a 3 pagine) ============ */
const kOf=d=>{const i=TURNI.findIndex(t=>t[0]<=d&&d<=t[1]);return i>=0?i+1:curK()};
/* infortunati del college: chi ha saltato le ultime partite finite del suo college (2 o più = OUT, l'ultima = DUBBIO) */
function infermeria(k){const R=roseAt(k),o0=oggiUS(),by={};if(!R)return by;
  ORD.forEach(t=>{by[t]=[];R[t].forEach(n=>{const o=PL[n];if(!o||!GT[o.tid])return;const ds=Object.keys(GT[o.tid]).filter(d=>d<=o0).sort().reverse();let miss=0,last=null;
    for(const d of ds){const id=gameOf(o.tid,d);if(gSt(id)!=="F")continue;if(o.byId[id])break;miss++;if(!last)last=d;if(miss>=5)break}
    if(miss)by[t].push({n,miss,st:miss>=2?"out":"q",sc:o.sc,last})})});return by}
const bxRow=(n,x)=>[n,x.tit?1:0,String(x.min),x.pts,0,0,x.reb,x.ast,x.stl,x.blk,x.to,0,x.fgm,x.fga,x.tpm,x.tpa,x.ftm,x.fta];
const pdkBx=v=>typeof pdkB==="function"?pdkB(v,v==null?null:f1(v)):`<span class="pdkx ${lvl(v)}"><b>${f1(v)}</b></span>`;
/* notti con giocatori delle 4 rose (per il navigatore della casella) */
function notti(){const R=roseAt(curK());if(!R)return[];const s=new Set();ORD.forEach(t=>R[t].forEach(n=>{const o=PL[n];if(o&&GT[o.tid])Object.keys(GT[o.tid]).forEach(d=>s.add(d))}));return[...s].sort()}
function nottePres(D){const o=oggiUS();const lv=D.filter(d=>d<=o).reverse().find(d=>{let any=false;LIST.forEach(x=>{const id=gameOf(x.tid,d);if(id&&(gSt(id)==="F"||gSt(id)==="L"))any=true});return any});return lv||D[0]}
function hRighe(d){const k=kOf(d),R=roseAt(k),out=[];if(!R)return out;
  ORD.forEach(t=>R[t].forEach(n=>{const o=PL[n];if(!o)return;const id=gameOf(o.tid,d);if(!id)return;const g=CDD.G[id],casa=g[2]===o.tid,opp=(casa?"vs ":"@ ")+tName(casa?g[3]:g[2]),x=o.byId[id],st=gSt(id);
    out.push({n,t,o,id,opp,x,st,p:x?x.v:null,lv:st==="L",ora:oraIt(g[1])})}));
  return out.sort((a,b)=>(b.lv-a.lv)||((b.p??-99)-(a.p??-99))||a.ora.localeCompare(b.ora))}
function hNotte(){const D=notti();if(!D.length)return`<p class="hmvu">Nessuna partita in calendario.</p>`;if(!CDV.hd||!D.includes(CDV.hd))CDV.hd=nottePres(D);const d=CDV.hd,i=D.indexOf(d);
  let L=hRighe(d);const owns=[...new Set(L.map(x=>x.t))];if(CDV.hso&&!owns.includes(CDV.hso))CDV.hso=null;if(CDV.hso)L=L.filter(x=>x.t===CDV.hso);
  const live=L.some(x=>x.lv),fut=L.length&&L.every(x=>x.st==="S");
  const nav=`<div class="hmh hmnv"><button type="button" class="hmar" data-cd="hd" data-d="-1" ${i<=0?"disabled":""} aria-label="Notte precedente">‹</button><span class="hmnt"><b>NOTTE DEL ${d.slice(8,10)}/${d.slice(5,7)}</b>${live?' <em class="hmtg">LIVE</em>':""}</span><button type="button" class="hmar" data-cd="hd" data-d="1" ${i>=D.length-1?"disabled":""} aria-label="Notte successiva">›</button></div>`;
  const head=`<div class="hmh"><span><button type="button" class="hso${CDV.hso?" on":""}" data-cd="hso">${CDV.hso?TM[CDV.hso].nick.toUpperCase():"TUTTE LE SQUADRE"}</button></span><span><button type="button" class="hso${CDV.hso?"":" on"}" data-cd="hsoall">${L.length} ${L.length===1?"GIOCATORE":"GIOCATORI"}</button></span></div>`;
  const row=x=>{const own=`<i class="hmo">${badgeT(x.t)}</i>`,nm=`<span class="plk" data-cd="pl" data-n="${H(x.n)}">${H(x.n)}</span>`;
    if(x.x){const mn=Math.round(+x.x.min||0),mc=mn>=30?" mg":mn<=20?" mr":"",bx=typeof snBoxR==="function"?snBoxR(bxRow(x.n,x.x)).replace(/<em class="bxt">.*?<\/em>/,""):"";
      return`<div class="hmp lvx" data-cd="pl" data-n="${H(x.n)}" role="link" tabindex="0"><div class="lvh">${x.lv?'<i class="hmd"></i>':""}${own}${nm}${pdkBx(x.p)}</div><small class="lvs">${H(x.opp)} · ${x.lv?`<b class="hmc">${H((LIVE[x.id]&&LIVE[x.id].clk)||"Live")}</b>`:"Finale"} · <span class="mnb${mc}">${mn} min</span></small>${bx}</div>`}
    const sub=x.st==="S"?`${H(x.opp)} · 🕐 ${x.ora}`:x.st==="P"?`${H(x.opp)} · rinviata`:x.st==="L"?`${H(x.opp)} · <b class="hmc">Live</b> · non ancora in campo`:`${H(x.opp)} · Finale · non ha giocato`;
    return`<div class="hmp" data-cd="pl" data-n="${H(x.n)}" role="link" tabindex="0"><span class="hmn">${own}${nm}<small>${sub}</small></span>${x.st==="S"?`<span class="hmv"><small>MEDIA</small>${pdkBx(x.o.avg)}</span>`:pdkBx(null)}</div>`};
  return`${nav}${head}<div class="hmscroll">${L.length?L.map(row).join(""):`<p class="hmvu">Nessun giocatore delle 4 rose in campo questa notte.</p>`}</div>${fut?"":""}`}
function hTurno(){let k=CDV.hk||curK();k=Math.max(1,Math.min(NT,k));const W=week(k),stt=W.closed?"FINALE":W.started?"LIVE":"DA GIOCARE";
  const head=`<div class="hmh hmnv"><button type="button" class="hmar" data-cd="hk" data-d="-1" ${k<=1?"disabled":""} aria-label="Turno precedente">‹</button><span class="hmnt"><b>TURNO ${k}</b><small>${nn(W)}</small></span><button type="button" class="hmar" data-cd="hk" data-d="1" ${k>=NT?"disabled":""} aria-label="Turno successivo">›</button></div>`;
  const rows=pairs(k).map(([a,b])=>{const A=squadra(k,a,W),B=squadra(k,b,W),has=W.started&&A.score!=null&&B.score!=null,la=has&&A.score>B.score,lb=has&&B.score>A.score,d=has?Math.abs(A.score-B.score):null;
    return`<div class="hmp hmrs" data-cd="open" data-k="${k}" data-a="${a}" data-b="${b}" role="link" tabindex="0"><span class="hmtm"><i class="hmrl">${badgeT(a)}</i><small>${TM[a].nick}</small></span><span class="hmsc">${d!=null?`<small class="hmsd">scarto ${f1(d)}</small>`:""}<b class="${la?"w":lb?"l":""}">${has?f1(A.score):"–"}</b><em>–</em><b class="${lb?"w":la?"l":""}">${has?f1(B.score):"–"}</b><small class="hmact">${stt==="LIVE"?'<span class="hmlv">LIVE</span>':stt==="FINALE"?"finale":"dal "+dIt(W.start)}</small></span><span class="hmtm"><i class="hmrl">${badgeT(b)}</i><small>${TM[b].nick}</small></span></div>`}).join("");
  return`${head}<div class="hmscroll">${rows}</div>`}
function hCla(){const st=classifica(),ld=st[0]?st[0].w:0;
  const rows=st.map((x,i)=>`<div class="hmp hmcl" data-cd="team" data-t="${x.t}" role="link" tabindex="0"><span class="hmps">${i+1}</span><i class="hmrl">${badgeT(x.t)}</i><span class="hmn">${TM[x.t].nick}${x.t===ME?" · tu":""}<small>${!x.n?"stagione da iniziare":i===0?(x.n>=NT?"🏆 campione":"in testa"):`a ${ld-x.w} ${ld-x.w===1?"vittoria":"vittorie"} dalla vetta`}</small></span><span class="hmwl"><b>${x.w}</b><b class="l">${x.l}</b><b class="a">${x.avg==null?"—":f1(x.avg)}</b></span></div>`).join("");
  return`<div class="hmh"><span>CLASSIFICA COLLEGE DREAMERS</span><span>V · P · MEDIA</span></div><div class="hmscroll">${rows}</div>`}
function hSfide(){const k=curK(),W=week(k),P=pairs(k).slice(),st=classifica(),RK={};st.forEach((x,i)=>RK[x.t]=i);
  P.forEach((x,i)=>{if(RK[x[1]]<RK[x[0]])P[i]=[x[1],x[0]]});P.sort((x,y)=>Math.min(RK[x[0]],RK[x[1]])-Math.min(RK[y[0]],RK[y[1]]));
  const lv=!W.closed&&W.started&&Object.values(LIVE).some(x=>x.st==="L"),fin=W.closed;
  const cells=P.map(([a,b])=>{const A=squadra(k,a,W),B=squadra(k,b,W),has=W.started,wa=has&&A.score>B.score,wb=has&&B.score>A.score;let pw=50;
    if(W.closed)pw=A.score>B.score?100:A.score<B.score?0:50;else{const pa=proiez(k,a,W),pb=proiez(k,b,W);if(pa!=null&&pb!=null){const left=Math.max(.15,1-W.nights/W.len);pw=Math.round(100/(1+Math.exp(-(pa-pb)/(40*left+8))))}}
    const bar=W.started?`<span class="hsxpw"><s style="width:${pw}%;background:${TM[a].bg}">${pw>=25?`<b>${pw}%</b>`:""}</s><s style="width:${100-pw}%;background:${TM[b].bg}">${100-pw>=25?`<b>${100-pw}%</b>`:""}</s></span>`:`<span class="hsxt">DA GIOCARE</span>`;
    return`<button class="hsxc${a===ME||b===ME?" me":""}" data-cd="open" data-k="${k}" data-a="${pairs(k).find(p=>p.includes(a))[0]}" data-b="${pairs(k).find(p=>p.includes(a))[1]}" aria-label="${TM[a].nick} contro ${TM[b].nick}"><span class="hsxr${wa?" w":""}"><span class="hsxl">${badgeT(a)}</span><em>${has?f1(A.score):"–"}</em></span><span class="hsxr${wb?" w":""}"><span class="hsxl">${badgeT(b)}</span><em>${has?f1(B.score):"–"}</em></span>${bar}</button>`}).join("");
  const by=infermeria(k),op=CDV.ij&&by[CDV.ij]&&by[CDV.ij].length?CDV.ij:null;
  const chip=t=>{const L=by[t]||[],o=L.filter(x=>x.st==="out").length,n=L.length;return`<button type="button" class="ijb${op===t?" on":""}${n?"":" z"}" data-cd="ij" data-t="${t}" aria-label="Infortunati ${TM[t].nick}: ${n}"><i class="ijamb">🚑</i><span class="${o?"o":n?"q":"zz"}">${n}</span></button>`};
  const dd=op?`<div class="ijd"><div class="h"><img src="${logoUrl(op)}" alt="">${TM[op].nick.toUpperCase()} · ${by[op].length} ${by[op].length===1?"INFORTUNATO":"INFORTUNATI"}</div>${by[op].slice().sort((a,b)=>b.miss-a.miss).map(x=>`<div class="ijp" data-cd="pl" data-n="${H(x.n)}" role="link">${H(x.n)}<span class="s ${x.st==="out"?"o":"q"}">${x.st==="out"?"OUT":"DUB"}</span><small>${H(x.sc)} · ${x.miss>=5?"fuori da 5+ partite":x.miss===1?"ha saltato l'ultima partita":`ha saltato le ultime ${x.miss} partite`}</small></div>`).join("")}</div>`:"";
  return`<div class="hsxh"><span>College Dreamers · Turno ${k} · ${W.started?`${W.nights}/${W.len} notti`:`dal ${dIt(W.start)}`}</span>${fin?`<span class="hsxfin">Finale</span>`:""}</div><div class="ijw"><div class="ijr">${P.map(pr=>`<span class="ijpair">${pr.map(chip).join("")}</span>`).join("")}</div>${dd}</div><div class="hsxg">${cells}</div>`}
function hCerca(q){q=String(q||"").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");if(q.length<2)return"";const R=roseAt(curK()),own=n=>R?ORD.find(t=>R[t].includes(n)):null;
  const L=LIST.filter(o=>o.n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").includes(q)||String(o.sc).toLowerCase().includes(q)).slice(0,8);
  return L.length?`<div class="cdlist">${L.map(o=>{const t=own(o.n);return`<button class="cdrow" data-cd="pl" data-n="${H(o.n)}"><span class="cdj">${maglia(t||"FA",o.n)}</span><span class="cdnm"><b>${H(o.n)}</b><small>${RS[o.r]} · ${H(o.sc)} · ${o.an}</small><small class="cdow">${t?`${lg(t,"s")} ${TM[t].nick}`:'<i class="cdfa">FREE AGENT</i>'}</small></span><span class="pdkx ${lvl(val(o.n))}"><b>${f1(val(o.n))}</b></span></button>`}).join("")}</div>`:`<div class="cempty">Nessun giocatore trovato.</div>`}
function vHome(){if(!roseBase())return needRose()+vHomeInfo();
  const st=classifica(),pg=CDV.hpg||0,PGN=["Risultati","Turno","Classifica"],live=Object.values(LIVE).some(x=>x.st==="L");let body="";try{body=[hNotte,hTurno,hCla][pg]()}catch(e){console.error(e);body=`<p class="hmvu">Non disponibile.</p>`}
  const news=[...mosse(),...AUTO].sort((a,b)=>(b.ts||0)-(a.ts||0)||b.k-a.k).slice(0,5);
  return`${ufficiali()?"":`<div class="cdmsg">Rose provvisorie (salvate sul telefono). Per renderle ufficiali manda a Claude il prompt del Draft.</div>`}
  <div class="hbar cdhbar"><label class="hsrch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><input class="cdhq" type="search" placeholder="Cerca giocatore o college" autocomplete="off" aria-label="Cerca giocatore" value="${H(CDV.hq||"")}"></label><button class="tvgo" data-cd="tab" data-k="tv" aria-label="Apri College TV"><i class="tvdot"></i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2.5" fill="currentColor"/><path d="M16.5 10.2l5-3v9.6l-5-3z" fill="currentColor"/></svg></button><button class="hdrm" data-cd="tab" data-k="turno" aria-label="Apri il turno"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.4C12.53 7.93 15.14 11.71 22 12C15.14 12.29 12.53 16.07 12 22.6C11.47 16.07 8.86 12.29 2 12C8.86 11.71 11.47 7.93 12 1.4Z" fill="currentColor"/></svg></button></div><div class="hres cdhres"${CDV.hq&&CDV.hq.length>=2?"":" hidden"}>${hCerca(CDV.hq)}</div>
  <div class="hn6 top cdhn" style="--tc:${TM[ME].bg}"><div class="hmrail">${st.map(x=>`<button class="hrl" data-cd="team" data-t="${x.t}" style="--tc:${TM[x.t].bg}" aria-label="${TM[x.t].name} ${x.w}-${x.l}">${badgeT(x.t)}<small>${x.w}-${x.l}</small></button>`).join("")}</div>
  <div class="hmmain"><div class="hmqrow hsxf">${hSfide()}</div>
  <div class="hmcard m all hmmulti${live&&pg===0?" live":""}"><div class="hmtabs" role="tablist">${PGN.map((n,i)=>`<button type="button" class="hmtab${i===pg?" on":""}" data-cd="hpg" data-k="${i}" role="tab" aria-selected="${i===pg}">${n}</button>`).join("")}</div><div class="hmcar"><div class="hmtrk"><div class="hmslot">${body}</div></div></div></div>
  <div class="hmcard s"><div class="hmh"><span>MERCATO · ULTIME MOSSE</span><span></span></div>${news.length?`<div class="cdnews">${news.map(mossaTxt).join("")}</div>`:`<p class="hmvu">Ancora nessuno scambio o svincolato.</p>`}</div></div></div>`}
/* ============ PAGINA SQUADRA (come la pagina squadra dell'app: banner, tabellone del turno, visuale campo SOLO della squadra, panchina) ============ */
function vSquadra(t){const c=TM[t],st=classifica(),pos=st.findIndex(x=>x.t===t),me=st[pos],kc=curK();let k=CDV.sqk||kc;k=Math.max(1,Math.min(NT,k));
  const W=week(k),T=squadra(k,t,W),p=pairs(k).find(x=>x.includes(t)),o=p[0]===t?p[1]:p[0],O=squadra(k,o,W),kit=CDV.sqkit||(p[1]===t?"T":"C");/* tasto maglia: casa (chiara) o trasferta (colorata); di base quella del turno */
  const lum=h=>{const n=parseInt(h.slice(1),16);return(0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255},shade=(h,q)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(v*(1-q)).toString(16).padStart(2,"0");return"#"+f(n>>16)+f(n>>8&255)+f(n&255)};
  /* tabellone a 7 segmenti (come drTabellone) */
  const has=typeof segD==="function",num=v=>{const txt=v==null?"---,-":f1(v),[ip,dp]=txt.split(",");return has?[...ip.padStart(3," ")].map(segD).join("")+`<span class="sgdot"></span>`+segD(dp||"-"):txt};
  const live=!W.closed&&W.started&&Object.values(LIVE).some(x=>x.st==="L"),stt=W.closed?"fin":live?"live":W.started?"run":"wait";
  const lead=W.started&&T.score!==O.score?(T.score>O.score?"a":"b"):"",sc=lum(c.bg)>=.33?c.bg:`color-mix(in srgb,${c.bg} 62%,#fff)`;
  const gioc=tt=>{const S=squadra(k,tt,W);let done=0,tot=0;S.top.forEach(x=>{if(!x)return;sett(x.n,W).forEach(y=>{if(!y||y.st==="P")return;tot++;if(y.fin)done++})});return`<span class="lbmg"><i>${done}/${tot}</i><b>${S.played}/10</b></span>`};
  const arr=d=>`<button class="lbma" type="button" data-cd="sqk" data-d="${d}" aria-label="${d<0?"Turno precedente":"Turno successivo"}"${(d<0?k<=1:k>=NT)?" disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d<0?"M15 5l-7 7 7 7":"M9 5l7 7-7 7"}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const tab=`<h2 class="lbmh"><span></span><span class="lbmw">${arr(-1)}<span class="lbm ${stt}" style="--sc:${sc}" data-cd="open" data-k="${k}" data-a="${p[0]}" data-b="${p[1]}" role="button" tabindex="0"><span class="lbml">${badgeT(t)}</span>${gioc(t)}<span class="lbmn${lead==="b"?" dim":""}">${num(W.started?T.score:null)}</span><span class="lbmx"></span><span class="lbmn${lead==="a"?" dim":""}">${num(W.started?O.score:null)}</span>${gioc(o)}<span class="lbml">${badgeT(o)}</span></span>${arr(1)}</span><button type="button" class="cdkbtn" data-cd="sqkit" aria-label="Cambia maglia: ora ${kit==="T"?"trasferta":"casa"}"><span class="cdkbj">${maglia0(t,"",kit)}</span><small>${kit==="T"?"Trasf.":"Casa"}</small></button></h2>
    <p class="lbmcap${k===kc&&!W.closed?" lbmnt":""}">Turno ${k} · ${nn(W)}${k!==kc?` · <button type="button" data-cd="sqk0">torna al turno attuale ›</button>`:W.started&&!W.closed?` · notte <b>${Math.min(W.len,W.nights+(live?0:1))}/${W.len}</b>`:""}</p>`;
  /* cartellino + notti del turno (barrette come in Dreamers: N1 da giocare, PDK giocato, NG) */
  const DC=(typeof DLS!=="undefined"&&DLS)||{},col=v=>({v:DC.pV,g:DC.pG,y:DC.pY,r:DC.pR})[lvl(v)]||null;
  const pcd=(x,cl)=>{if(!x)return`<span class="pcd na"><b>Posto vuoto</b></span>`;const G=sett(x.n,W).map((y,i)=>y?{...y,nt:i+1}:null).filter(Boolean);
    const big=cl==="cap"||cl==="half"?x.f:x.e,fin=G.length&&G.every(y=>y.fin)&&!G.some(y=>y.lv);
    const h=x.e==null?`<span class="pcd na"><b>${x.cal?"Media":G.length?"In attesa":"Nessuna partita"}</b></span>`:`<span class="pcd ${lvl(x.e)}${cl==="cap"?" cap":""}${fin?" lk":""}"><b>${f1(big)}</b></span>`;
    if(!G.length)return h;return`<span class="gw">${h}<span class="gd gbar">${G.map(y=>{const cc=y.v!=null?col(y.v):null;return`<i class="${y.lv?"lv":y.fin?(y.v!=null?"ok":"ng"):""}"${cc&&(y.fin||y.lv)?` style="--gc:${cc}"`:""}>${(y.lv||y.fin)&&y.v!=null?f1(y.v):y.fin&&!y.lv?"NG":y.st==="P"?"RINV":"N"+y.nt}</i>`}).join("")}</span></span>`};
  const sur=n=>typeof drSur==="function"?drSur(n):n.split(" ").slice(1).join(" ")||n;
  const gioca=(x,cl)=>{if(!x)return`<span class="pj"></span><span class="pnm">—</span>${pcd(null)}`;const r=(PL[x.n]||{}).r||"F";return`<span class="pj">${maglia(t,x.n,kit)}${cl==="cap"?'<i class="pjc" title="Capitano ×1,5">C</i>':""}</span><span class="pnm ${r}"><i>${RS[r]}</i><b class="pn">${H(sur(x.n))}</b></span>${pcd(x,cl)}`};
  /* campo */
  const apron=shade(c.bg,.18),atxt="#fff",astk=shade(c.bg,.55),aL=Math.max(c.city.length,c.nick.length),afs=Math.min(7.2,(35-(aL-1)*.5)/(aL*.49)),TX=11,ay=(8+afs*.43).toFixed(2);
  const court=`<svg class="cbg" viewBox="0 0 100 128.8" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cdwood" x1="0" x2="1"><stop offset="0" stop-color="#b9793f"/><stop offset=".5" stop-color="#dba567"/><stop offset="1" stop-color="#b9793f"/></linearGradient><radialGradient id="cdshine" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
    <rect width="100" height="128.8" fill="${apron}"/><g transform="translate(0,9.785) scale(1,1.0358)"><rect x="3" y="6" width="94" height="106" fill="url(#cdwood)"/><rect x="3" y="6" width="94" height="106" fill="url(#cdshine)"/><rect x="34" y="6" width="32" height="38" fill="${c.bg}" fill-opacity=".38"/>
    <g fill="none" stroke="#fff" stroke-opacity=".92" stroke-width=".6"><path d="M3 6H97M3.3 6V112M96.7 6V112M3 111.7H97"/><rect x="34" y="6" width="32" height="38"/><path d="M39 44A11 11 0 0 0 61 44"/><path d="M39 44A11 11 0 0 1 61 44" stroke-dasharray="1.6 1.3"/><path d="M7 6V20A43 43 0 0 0 93 20V6"/><circle cx="50" cy="112" r="11"/></g></g>
    <g font-family="CourtBlock,Impact,Arial Narrow,sans-serif" font-size="${afs.toFixed(2)}" letter-spacing=".5" fill="${atxt}" stroke="${astk}" stroke-width=".45" stroke-linejoin="round" paint-order="stroke"><text x="${(50-TX).toFixed(2)}" y="${ay}" text-anchor="end">${c.city.toUpperCase()}</text><text x="${(50+TX).toFixed(2)}" y="${ay}" text-anchor="start">${c.nick.toUpperCase()}</text></g>
    <image href="${logoUrl(t)}" x="40.5" y=".3" width="19" height="15.4" preserveAspectRatio="xMidYMid meet"/></svg>`;
  const q=T.top.slice(0,5).filter(Boolean),ROWY={C:27.6,F:55.8,G:83.2},XS={C:[33,67],G:[33,67],F:[21,79]},XN={1:[50],3:[18,50,82],4:[11,37,63,89],5:[9,29,50,71,91]},KS=n=>n<=3?1:n===4?.7:.55,FILA={C:[],F:[],G:[]};
  q.forEach(x=>FILA[(PL[x.n]||{}).r||"F"].push(x));const P_={};["G","F","C"].forEach(r=>{const l=FILA[r],n=l.length;l.forEach((x,i)=>P_[x.n]=[n===2?XS[r][i]:XN[n]?XN[n][i]:(i+1)/(n+1)*100,ROWY[r],KS(n)])});
  const onC=q.map(x=>`<button class="cpl dr" data-cd="pl" data-n="${H(x.n)}" style="left:${P_[x.n][0]}%;top:${P_[x.n][1]}%;--k:${P_[x.n][2]}">${gioca(x,x===T.top[0]?"cap":"full")}</button>`).join("");
  const card=(x,cl)=>x?`<button class="dpc ${cl}" data-cd="pl" data-n="${H(x.n)}">${gioca(x,cl)}</button>`:`<div class="dpc ${cl}">${gioca(null,cl)}</div>`;
  const panca=`<div class="dpan"><div class="dpsix"><h5 aria-label="6° uomo"><small>100% PDK</small></h5>${card(T.top[5],"six")}</div><div class="dphalf"><h5 aria-label="Panchina"><small>50% PDK</small></h5><div class="dpg">${[6,7,8,9].map(i=>card(T.top[i],"half")).join("")}</div></div></div>`+((tl=>tl.length?`<div class="dpan dptr"><div class="dphalf"><h5 aria-label="Tribuna"><small>Tribuna · non conta</small></h5><div class="dpg">${tl.map(x=>card(x,"trib")).join("")}</div></div></div>`:"")([...T.trib,...T.wait]));
  /* rosa con i crediti del draft */
  const cr={};try{const src=CDL.rose||((ls(LD_DRAFT)||{}).rose)||{};(src[t]||[]).forEach(x=>{if(Array.isArray(x))cr[x[0]]=x[1]})}catch(e){}
  const R=roseAt(k)[t].slice().sort((a,b)=>["G","F","C"].indexOf(PL[a].r)-["G","F","C"].indexOf(PL[b].r)||val(b)-val(a)),spesi=R.reduce((s,n)=>s+(cr[n]||0),0);
  const head=`<div class="teamhead" style="background:linear-gradient(115deg,${c.bg} 0%,color-mix(in srgb,${c.bg} 70%,#000) 100%);color:#fff;border-bottom:4px solid ${c.trim}"><img class="hlogo" src="${logoUrl(t)}" alt=""><div><h3>${c.nick}</h3><p>${c.city}</p></div><div class="hstats"><div class="rec">${me.w}-${me.l}<small>RECORD</small></div></div></div>`;
  const info=`<div class="cdsqi" style="--tc:${c.bg}"><div><small>Posizione</small><b>${me.n?pos+1+"°":"—"}</b></div><div><small>Media</small><b>${me.avg==null?"—":f1(me.avg)}</b></div><div><small>Crediti draft</small><b>${spesi||"—"}<i>/${BUDGET}</i></b></div><div class="g"><small>${t===ME?"GM":"GM bot"}</small><b>${t===ME?"Tu":H(c.gm)}</b></div></div>`;
  return`<button class="gback" data-cd="sqx">‹ Indietro</button>${head}${info}${tab}
  <div class="court" style="--tc:${c.bg};border-color:${shade(c.bg,.45)};border-left:0;border-right:0">${court}${onC}</div>${panca}
  <h4 class="drplh">Rosa · ${R.length} giocatori<span></span></h4><div class="cdlist cdsqr">${R.map(n=>{const o=PL[n];return`<button class="cdrow" data-cd="pl" data-n="${H(n)}"><span class="cdj">${maglia(t,n)}</span><span class="cdnm"><b>${H(n)}</b><small>${RN[o.r]} · ${H(o.sc)} · ${o.an}${cr[n]?` · ${cr[n]} cr`:""}</small></span><span class="pdkx ${lvl(val(n))}"><b>${f1(val(n))}</b></span><span class="cdv">${f1(o.avg)}<small>${o.g.length} p.</small></span></button>`}).join("")}</div>`}
/* ============ SCELTA DELLA SQUADRA (prima del draft) ============ */
const puoiCambiare=()=>!CDL.rose&&!CDL.io&&(()=>{const D=DS||ls(LD_DRAFT);return!D||ORD.every(t=>!D.rose[t].length)})();
const kitBox=t=>`<div class="cdkit"><span><span class="cdkj">${maglia0(t,"10","C")}</span><small>Casa</small></span><span><span class="cdkj">${maglia0(t,"23","T")}</span><small>Trasferta</small></span></div>`;
function vScelta(){const ok=puoiCambiare();return`<div class="cdcta"><b>${ME?"Cambia squadra":"Chi vuoi essere?"}</b><span>Scegli la tua squadra: le altre 3 le guidano i GM bot, ognuno col suo carattere. ${ok?"Puoi cambiare idea finché nel draft non è stato assegnato nessun giocatore.":"Il draft è già iniziato: per cambiare squadra ricomincialo da capo."}</span>${ME?`<button data-cd="ionull">‹ Resto i ${TM[ME].nick}</button>`:""}</div>
  <div class="cdsq">${ORD.map(t=>`<div class="cdsqc${t===ME?" me":""}" style="--tc:${TM[t].bg}"><div class="cdsqh">${lg(t)}<div><b>${TM[t].name}</b><small>Se la guida un bot · <i>${TM[t].gm}</i>: ${TM[t].stile}.</small></div></div>${kitBox(t)}<button data-cd="io" data-t="${t}" ${ok?"":"disabled"}>${t===ME?"✔ Sei tu":"Gioca con i "+TM[t].nick+" ›"}</button></div>`).join("")}</div>`}
function vHomeInfo(){return`<div class="cdinfo">${ME?`<div class="cdbot me">${lg(ME)}<div><b>Tu sei i ${TM[ME].name}</b><small>${kitBox(ME)}</small></div>${puoiCambiare()?`<button class="cdbtn alt" data-cd="iocambia">Cambia squadra</button>`:""}</div>`:""}${BOT.map(t=>`<div class="cdbot">${lg(t)}<div><b>${TM[t].name}</b><small>GM bot · ${TM[t].gm}: ${TM[t].stile}. Accetta uno scambio solo se ci guadagna almeno il 15%.</small>${kitBox(t)}</div></div>`).join("")}</div>`}
function mossaTxt(m){if(m.tipo==="fa")return`<div class="cdnw">${lg(m.t,"s")}<span><b>${TM[m.t].nick}</b> ${m.auto?"(bot) ":""}tagliano ${m.out.map(H).join(", ")} e firmano ${m.in.map(H).join(", ")} <small>· dal turno ${m.k}</small></span></div>`;
  return`<div class="cdnw">${lg(m.a,"s")}<span><b>Scambio ${TM[m.a].nick}–${TM[m.b].nick}</b>: ai ${TM[m.b].nick} ${m.da.map(H).join(", ")}, ai ${TM[m.a].nick} ${m.ricevi.map(H).join(", ")} <small>· dal turno ${m.k}</small></span></div>`}
function vTurno(){if(!roseBase())return needRose();if(CDV.k==null)CDV.k=curK();const k=CDV.k,W=week(k);
  return`<div class="drnav"><button data-cd="wk" data-d="-1" ${k<=1?"disabled":""}>‹</button><div><b>Turno ${k}</b><small>${nn(W)}</small></div><button data-cd="wk" data-d="1" ${k>=NT?"disabled":""}>›</button></div><div class="drms">${pairs(k).map(([a,b])=>card(k,a,b,W)).join("")}</div>
  <p class="note">Ogni settimana gioca tutta la rosa: i 10 giocatori ordinati per miglior PDK del turno (4 guardie, 4 ali, 2 centri; almeno un centro, un'ala e una guardia tra i 5 in campo). Il migliore è capitano ×1,5, dal 2° al 6° punteggio pieno, dal 7° al 10° metà.</p>`}
function vDuel(){const[k,a,b]=CDV.open,W=week(k),A=squadra(k,a,W),B=squadra(k,b,W);CDV.k=k;
  const pa=W.closed?null:proiez(k,a,W),pb=W.closed?null:proiez(k,b,W);let pw=50;if(W.closed)pw=A.score>B.score?100:A.score<B.score?0:50;else if(pa!=null&&pb!=null){const left=Math.max(.15,1-W.nights/W.len);pw=Math.round(100/(1+Math.exp(-(pa-pb)/(40*left+8))))}
  const cardP=(x,t,slot)=>{if(!x)return`<div class="du du-vuoto"><span>Posto vuoto</span><b>${W.closed?"0,0":""}</b></div>`;const o=PL[x.n]||{r:"",sc:""},S=sett(x.n,W),gi=S.filter(Boolean),fatte=gi.filter(y=>y.fin).length;
    const wk=S.map(y=>{if(!y)return"";const gg=(window.dxNotte&&window.dxNotte(y.d,W))||GG[wd(y.d)];/* (17/12) N1, N2… come in Dreamers: caselle più strette */if(y.v!=null)return`<span class="duw dug ${lvl(y.v)}${y.lv?" lv":""}" title="${H(y.opp)}"><i>${gg}</i><b>${f1(y.v)}</b></span>`;if(y.st==="P")return`<span class="duw dun0" title="${H(y.opp)} · rinviata"><i>${gg}</i><b>RINV</b></span>`;if(y.fin||y.ng)return`<span class="duw dun0" title="${H(y.opp)} · non ha giocato"><i>${gg}</i><b>NG</b></span>`;return`<span class="duw duu${y.lv?" lv":""}" title="${H(y.oppN)} · ${y.ora}"><i>${gg}</i><b>${H(y.opp)}</b></span>`}).join("");
    const dfin=gi.length>0&&fatte===gi.length&&!gi.some(y=>y.lv),cp=x.cal?"media":x.e==null?(W.closed?"NG":"attesa"):"";
    return`<div class="du ${slot} ru-${o.r||"x"}${dfin?" fin":""}" data-rn="${RN[o.r]||""}"><div class="duh"><div class="dul"><span class="duj" data-cd="pl" data-n="${H(x.n)}" role="link" style="cursor:pointer">${maglia(t,x.n,t===b?"T":"C")}</span><span class="dufl"></span></div><div class="dur"><div class="dun"><b title="${H(x.n)}">${H(typeof duNm==="function"?duNm(x.n):nomeB(x.n))}</b><small>${RS[o.r]||""} · ${H(o.sc)}</small></div>
      <div class="dus"><span style="color:#fff!important;-webkit-text-fill-color:#fff!important" class="pdkx ${slot==="cap"&&x.f!=null?"dugold":x.e==null?"na":lvl(x.e)} dubig"><b>${(slot==="cap"||slot==="half")&&x.f!=null?f1(x.f):x.e==null?"—":f1(x.e)}</b>${cp?`<i>${cp}</i>`:""}</span></div></div></div>
      <div class="duwk">${wk||`<span class="duw none"><i>${x.cal?"punteggio medio":"nessuna partita"}</i></span>`}</div><div class="duf">${fatte}/${gi.length} partite giocate</div></div>`};
  const sez=[["cap","Capitano ×1,5",0,1],["full","Punteggio pieno",1,6],["half","Panchina · ½",6,10]];let r1="",r2="";
  for(const[cl,lab,i0,i1]of sez){let h="";for(let i=i0;i<i1;i++){const x=A.top[i],y=B.top[i];if(!x&&!y)continue;h+=`<div class="durow">${cardP(x,a,cl)}<span class="duslot ${cl}">${cl==="cap"?"C":cl==="half"?"½":i+1}</span>${cardP(y,b,cl)}</div>`}if(h){const z=`<div class="dusec ${cl}">${lab}</div>${h}`;if(cl==="half")r2+=z;else r1+=z}}
  const TA=[...A.trib,...A.wait],TB=[...B.trib,...B.wait];let r3="";for(let i=0;i<Math.max(TA.length,TB.length);i++)r3+=`<div class="durow">${TA[i]?cardP(TA[i],a,"trib"):"<div></div>"}<span class="duslot trib">T</span>${TB[i]?cardP(TB[i],b,"trib"):"<div></div>"}</div>`;
  const zona=(h,z,t)=>h?`<section class="duz z-${z}"><div class="duzt"${z==="campo"?` data-cd="campo" role="button" style="cursor:pointer" title="Apri la visuale campo"`:""}><span>${t}</span></div>${h}</section>`:"";
  const ld=A.score!=null&&B.score!=null&&A.score!==B.score?(A.score>B.score?a:b):null;
  const tm=(t,T,pj,r)=>`<div class="dut${r?" r":""}${ld===t?" lead":""}"><span class="dulg">${lg(t)}</span><div><b>${f1(T.score)}</b><small>${pj!=null?`proiez. ${f1(pj)}`:`${T.played}/10 titolari`}</small></div></div>`;
  const nv=d=>{const k2=k+d;return k2>=1&&k2<=NT};
  return`<div class="dutop"><button class="gback" data-cd="close">‹ Turno ${k}</button><button class="shbtn dunav first" data-cd="duk" data-d="-1"${nv(-1)?"":" disabled"}>‹</button><button class="shbtn dunav" data-cd="duk" data-d="1"${nv(1)?"":" disabled"}>›</button><button class="shbtn cdcampo" data-cd="campo" title="Visuale campo">🏀</button></div>
  <div class="dustrip">${pairs(k).map(([x,y])=>{const sx=squadra(k,x,W).score,sy=squadra(k,y,W).score,l=sx!=null&&sy!=null&&sx!==sy?(sx>sy?x:y):null;return`<button class="dumini${x===a&&y===b?" on":""}" data-cd="open" data-k="${k}" data-a="${x}" data-b="${y}"><span class="${l===x?"w":""}">${lg(x)}<b>${f1(sx)}</b></span><span class="${l===y?"w":""}">${lg(y)}<b>${f1(sy)}</b></span></button>`}).join("")}</div>
  <div class="duhd">${tm(a,A,pa,0)}<span class="duvs">VS</span>${tm(b,B,pb,1)}<div class="dunm"><span>${TM[a].nick}</span><span>${TM[b].nick}</span></div><div class="dubar"><i style="width:${pw}%"></i></div><div class="dupct"><span>${pw}% ${W.closed?"":"vittoria"}</span><span>${100-pw}%</span></div></div>
  ${zona(r1,"campo","In campo")}${zona(r2,"panch","Panchina")}${zona(r3,"trib","Tribuna · non conta")}
  <p class="note">Le caselle sono le notti del turno (date USA, partite della notte italiana): colorata = partita giocata con il suo PDK; tratteggiata = da giocare (avversario, @ = in trasferta); NG = non ha giocato; RINV = rinviata. Chi non ha partite nel turno per calendario vale la sua media PDK. Tocca «In campo» o 🏀 per la visuale campo.</p>`}
function vCal(){if(!roseBase())return needRose();const ck=curK();
  return`<div class="drcals">${TURNI.map((t,i)=>{const k=i+1,w=week(k);return`<button class="drcal ${k===ck?"cur":""}" data-cd="go" data-k="${k}"><span class="drck"><b>${k}</b><small>${Math.round((Date.parse(t[1])-Date.parse(t[0]))/864e5)+1} notti<span class="drcd">${dIt(t[0])}<i></i>${dIt(t[1])}</span></small></span><span class="drcp">${pairs(k).map(([a,b])=>{const A=w.closed?squadra(k,a,w).score:null,B=w.closed?squadra(k,b,w).score:null;return`<i class="drcm"><span class="h tint ${w.closed&&A>=B?"w":""}" style="--tc:${TM[a].bg}">${lg(a,"s")}<b>${TM[a].name}</b></span><em>${w.closed?`${f1(A)}–${f1(B)}`:"vs"}</em><span class="a tint ${w.closed&&B>A?"w":""}" style="--tc:${TM[b].bg}"><b>${TM[b].name}</b>${lg(b,"s")}</span></i>`}).join("")}</span></button>`}).join("")}</div>
  <p class="note">12 turni (lunedì–domenica, notti USA) dal ${dIt(TURNI[0][0])} al ${dIt(TURNI[NT-1][1])}: il 1° è doppio (pausa di Natale), poi uno a settimana fino al Selection Sunday. Si gioca tutta la regular season del college, tornei di conference compresi; la March Madness no (non ci vanno tutti, è come i playoff NBA). 4 giri: ognuno affronta ogni avversario 4 volte, 2 in casa e 2 fuori.</p>`}
function vCla(){const st=classifica(),ld=st[0]?st[0].w:0,fine=week(NT).closed;
  return`<h4 class="drplh" style="margin-top:0">Classifica<span></span></h4><div class="drcla">${st.map((x,i)=>{const f=x.f.slice(-5);return`<div class="drcr tint ${i<1?"lead":""}" style="--tc:${TM[x.t].bg};--tf:${tf(x.t)};cursor:pointer" data-cd="team" data-t="${x.t}" role="button"><span class="drpos">${i+1}</span>${lg(x.t,"l")}<div class="drci"><b>${TM[x.t].name}</b><small>${x.n?`${x.n} turni giocati · ${f1(x.pf)} fatti`:"nessun turno giocato"}</small><span class="drfm">${f.length?f.map(r=>`<i class="${r}">${r}</i>`).join(""):'<em>forma —</em>'}</span></div><div class="drcwl"><b>${x.w}<small>V</small></b><b class="l">${x.l}<small>P</small></b><b class="avg">${x.avg==null?"—":f1(x.avg)}<small>MEDIA</small></b>${i>0&&ld>x.w?`<em>−${ld-x.w} V</em>`:""}</div></div>`}).join("")}</div>
  ${fine?`<div class="cdcta win"><b>🏆 Campione: ${TM[st[0].t].name}</b><span>Primo in classifica alla fine della stagione regolare.</span></div>`:""}
  <p class="note">Vittoria = punteggio di turno più alto (a parità vince chi gioca in casa, il primo nome). A parità di vittorie è davanti chi ha la media punti più alta. Niente playoff: vince il titolo chi è primo dopo il 12° turno.</p>`}

/* ---------- giocatori ---------- */
function vGioc(){const k=roseBase()?Math.min(NT,effK()):1,f=CDV.f,R=roseAt(k);
  const own=n=>{if(!R)return null;for(const t of ORD)if(R[t].includes(n))return t;return null};
  let L=LIST.slice();if(f.st==="L")L=L.filter(o=>!own(o.n));else if(f.st!=="T")L=L.filter(o=>own(o.n)===f.st);if(f.r!=="T")L=L.filter(o=>o.r===f.r);if(f.an!=="T")L=L.filter(o=>o.an===f.an);if(f.q){const q=f.q.toLowerCase();L=L.filter(o=>(o.n+" "+o.sc).toLowerCase().includes(q))}
  const S={v:o=>-val(o.n),m:o=>-(o.avg??-99),b:o=>-(o.best??-99),u:o=>-(o.last?o.last.v:-99),k:o=>o.rk,g:o=>-o.g.length}[f.sort]||(o=>-val(o.n));L.sort((a,b)=>S(a)-S(b));
  const sel=(id,cur,opts)=>`<label class="cdsel"><select data-cdf="${id}">${opts.map(([v,l])=>`<option value="${v}"${cur===v?" selected":""}>${l}</option>`).join("")}</select></label>`;
  return`<div class="cdfil">${sel("st",f.st,[["T","Tutti"],["L","Liberi (free agent)"],...ORD.map(t=>[t,TM[t].name])])}${sel("r",f.r,[["T","Tutti i ruoli"],["G","Guardie"],["F","Ali"],["C","Centri"]])}${sel("an",f.an,[["T","Tutti gli anni"],["Fr","Freshman"],["So","Sophomore"],["Jr","Junior"],["Sr","Senior"]])}${sel("sort",f.sort,[["v","Valore Dreamers"],["m","Media PDK"],["b","Miglior partita"],["u","Ultima partita"],["g","Partite giocate"],["k","Big board"]])}
  <input class="cdq" data-cdf="q" type="search" placeholder="Cerca giocatore o college" value="${H(f.q)}"></div>
  <div class="cdlist"><div class="cdlh"><span>Giocatore</span><span>VAL</span><span>MEDIA</span><span>ULT</span></div>${L.map(o=>{const t=own(o.n);return`<button class="cdrow" data-cd="pl" data-n="${H(o.n)}"><span class="cdj">${maglia(t||"FA",o.n)}</span><span class="cdnm"><b>${H(o.n)}</b><small>${RS[o.r]} · ${H(o.sc)} · ${o.an} · #${o.rk} board</small><small class="cdow">${t?`${lg(t,"s")} ${TM[t].nick}`:'<i class="cdfa">FREE AGENT</i>'}</small></span><span class="pdkx ${lvl(val(o.n))}"><b>${f1(val(o.n))}</b></span><span class="cdv">${f1(o.avg)}<small>${o.g.length} p.</small></span><span class="cdv">${o.last?f1(o.last.v):"—"}<small>${o.last?dIt(o.last.d):""}</small></span></button>`}).join("")||`<div class="cempty">Nessun giocatore con questi filtri.</div>`}</div>
  <p class="note">VAL = valore Dreamers: la miglior partita attesa su 2 partite (un turno college = di solito 2 partite), calcolata su tutta la stagione. MEDIA = PDK medio a partita. Tocca un giocatore per partite, calendario e mercato.</p>`}
function vPlayer(n){const o=PL[n];if(!o)return`<button class="gback" data-cd="plx">‹ Indietro</button><div class="cempty">Giocatore non trovato.</div>`;
  const R=roseBase()?roseAt(Math.min(NT,effK())):null;let t=null;if(R)for(const x of ORD)if(R[x].includes(n))t=x;
  const nx=[];for(let i=0;i<21&&nx.length<6;i++){const d=dAdd(oggiUS(),i),id=gameOf(o.tid,d);if(id&&gSt(id)!=="F"){const g=CDD.G[id],casa=g[2]===o.tid;nx.push(`<div class="cdgl"><span>${GG[wd(d)]} ${dIt(d)}</span><b>${casa?"vs":"@"} ${H(tName(casa?g[3]:g[2]))}</b><em>${gSt(id)==="L"?"LIVE":oraIt(g[1])}</em></div>`)}}
  let az="";if(R){if(!t)az=`<button class="cdbtn" data-cd="firma" data-n="${H(n)}">✍️ Firma (svincolato)</button>`;else if(t!==ME)az=`<button class="cdbtn" data-cd="trwith" data-n="${H(n)}" data-t="${t}">🔁 Proponi uno scambio ai ${TM[t].nick}</button>`}
  return`<button class="gback" data-cd="plx">‹ Indietro</button>
  <div class="cdph" style="--tc:${t?TM[t].bg:"#334155"}"><span class="cdj big">${maglia(t||"FA",n)}</span><div><b>${H(n)}</b><small>${RN[o.r]} (${H(o.pos)}) · ${H(o.sc)} · ${H(o.yr)} · ${o.age} anni al draft</small><small>Big board Tankathon: <b>#${o.rk}</b> · ${t?`${lg(t,"s")} ${TM[t].name}`:"<i class=\"cdfa\">FREE AGENT</i>"}</small></div></div>
  <div class="cdkpi"><div><b>${f1(val(n))}</b><small>Valore DR</small></div><div><b>${f1(o.avg)}</b><small>Media PDK</small></div><div><b>${f1(o.best)}</b><small>Migliore</small></div><div><b>${o.g.length}</b><small>Partite</small></div></div>
  ${az}${CDV.fa&&CDV.fa.n===n?vFirma(n):""}
  <h4 class="drplh">Prossime partite<span></span></h4>${nx.join("")||`<div class="cempty">Nessuna partita in calendario nelle prossime 3 settimane.</div>`}
  <h4 class="drplh">Partite della stagione<span></span></h4><div class="cdlog"><div class="cdlgh"><span>Data</span><span>Avv.</span><span>MIN</span><span>PT</span><span>RB</span><span>AS</span><span>PDK</span></div>${o.g.slice().reverse().map(x=>`<div class="cdlgr"><span>${dIt(x.d)}</span><span>${x.wl?x.wl==="W"?"V ":"S ":""}${H(x.opp)}</span><span>${x.min}</span><span>${x.pts}</span><span>${x.reb}</span><span>${x.ast}</span><span class="pdkx ${lvl(x.v)}"><b>${f1(x.v)}</b>${x.lv?"<i>live</i>":""}</span></div>`).join("")||`<div class="cempty">Nessuna partita giocata.</div>`}</div>`}
function vFirma(n){const o=PL[n],R=roseAt(Math.min(NT,effK()))[ME],L=R.filter(x=>PL[x]&&PL[x].r===o.r);const k=effK(),usate=mosse().filter(m=>m.tipo==="fa"&&m.t===ME&&m.k===k).length;
  if(k>NT)return`<div class="cdmsg ko">Stagione finita: niente più svincolati.</div>`;
  if(usate>=FA_MAX)return`<div class="cdmsg ko">Hai già fatto ${FA_MAX} firme valide dal turno ${k}: è il massimo per turno.</div>`;
  return`<div class="cdfa-box"><b>Chi tagli per far posto a ${H(n)}? (stesso ruolo: ${RN[o.r]})</b>${L.map(x=>`<button class="cdnr" data-cd="taglia" data-n="${H(n)}" data-out="${H(x)}"><span>${H(x)}</span><small>VAL ${f1(val(x))} · media ${f1(PL[x].avg)} · ${PL[x].g.length} p.</small><em>taglia</em></button>`).join("")}<button class="cdnr cdnx" data-cd="firmax"><span>Annulla</span></button><small>Lui: VAL ${f1(val(n))} · media ${f1(o.avg)} · ${o.g.length} p. · Vale dal turno ${k}${preSeason()?" (primo turno)":" (il turno in corso resta con la rosa di prima)"} · massimo ${FA_MAX} firme per turno.</small></div>`}

/* ---------- College TV ---------- */
function vTV(){const o=oggiUS();if(!CDV.tvd)CDV.tvd=o;const d=CDV.tvd,tids=new Set(LIST.map(x=>x.tid)),ids=new Set();tids.forEach(t=>{const id=gameOf(t,d);if(id)ids.add(id)});
  const R=roseBase()?roseAt(Math.max(1,Math.min(NT,curK()))):null,own=n=>{if(!R)return null;for(const t of ORD)if(R[t].includes(n))return t;return null};
  const G=[...ids].map(id=>({id,g:CDD.G[id]})).sort((a,b)=>a.g[1].localeCompare(b.g[1]));
  const box=id=>{const L=[];LIST.forEach(o=>{const x=o.byId[id];if(x)L.push([o,x]);else if(gSt(id)!=="S"&&(CDD.G[id][2]===o.tid||CDD.G[id][3]===o.tid))L.push([o,null])});return L.sort((a,b)=>(b[1]?b[1].v:-99)-(a[1]?a[1].v:-99))};
  return`<div class="drnav"><button data-cd="tvd" data-d="-1">‹</button><div><b>${GGL[wd(d)]} ${dIt(d)}</b><small>${d===o?"stanotte":d<o?"notte passata":"in programma"} · ${G.length} partite con i nostri giocatori</small></div><button data-cd="tvd" data-d="1">›</button></div>
  ${G.length?G.map(({id,g})=>{const st=gSt(id),[hs,as]=gSc(id),hw=st==="F"&&hs>as,aw=st==="F"&&as>hs,L=box(id);return`<div class="cdgame ${st==="L"?"lv":""}"><div class="cdgh"><span class="cdtm ${aw?"w":""}"><img src="${tLogo(g[3])}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><b>${H(tName(g[3]))}</b><em>${as??""}</em></span><span class="cdst">${st==="F"?"Finale":st==="L"?"LIVE":st==="P"?"Rinviata":oraIt(g[1])}</span><span class="cdtm ${hw?"w":""}"><em>${hs??""}</em><b>${H(tName(g[2]))}</b><img src="${tLogo(g[2])}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"></span></div>
    ${L.length?`<div class="cdbx">${L.map(([o,x])=>{const t=own(o.n);return`<button class="cdbr${t===ME?" me":""}" data-cd="pl" data-n="${H(o.n)}"><span class="cdbn">${t?lg(t,"s"):'<i class="cdfa">FA</i>'}<b>${H(o.n)}</b></span>${x?`<span class="cdbs">${x.min}' · ${x.pts} pt · ${x.reb} rb · ${x.ast} as${x.stl?` · ${x.stl} rc`:""}${x.blk?` · ${x.blk} st`:""}</span><span class="pdkx ${lvl(x.v)}"><b>${f1(x.v)}</b></span>`:`<span class="cdbs">${st==="S"?"":"non ha giocato"}</span><span class="pdkx na"><b>${st==="S"?"—":"NG"}</b></span>`}</button>`}).join("")}</div>`:`<div class="cdbx"><small class="cdbe">${LIST.filter(o=>o.tid===g[2]||o.tid===g[3]).map(o=>H(o.n)).join(", ")}</small></div>`}</div>`}).join(""):`<div class="cempty">Nessuna partita dei nostri giocatori in questa notte.</div>`}
  <p class="note">Orari italiani. Dal vivo i punteggi arrivano da ESPN ogni minuto circa (PDK provvisori), la mattina dopo li sostituisce il dato ufficiale.</p>`}

/* ---------- statistiche ---------- */
/* ============ STATISTICHE (come la sezione Statistiche dell'app: Giocatori, Squadre, Statistiche notte) ============ */
const HDR=(t,sub)=>`<h2><span class="t"><span>${t}</span></span>${sub||""}</h2>`;
const wedgeT=t=>`<span class="wedge" style="--tc:${TM[t].bg}">${badgeT(t)}</span>`;
const fShort=n=>{const p=String(n).trim().split(/\s+/);return p.length<2?n:p[0][0]+"."+p.slice(1).join(" ")};
const trendP=o=>{const v=o.g.map(x=>x.v);if(v.length<5)return null;const l4=v.slice(-4).reduce((a,b)=>a+b,0)/4,pr=v.slice(0,-4),pm=pr.reduce((a,b)=>a+b,0)/pr.length;return pm?(l4/pm-1)*100:null};
const effC=e=>e==null?'<span class="ev na">—</span>':`<span class="ev ${e<.8?"r":e<=1.1?"y":"g"}"><i></i>${(Math.round(e*100)/100).toLocaleString("it-IT",{minimumFractionDigits:2})}</span>`;
function ownerOf(){const R=roseBase()?roseAt(Math.max(1,Math.min(NT,curK()))):null;return n=>{if(!R)return null;for(const t of ORD)if(R[t].includes(n))return t;return null}}
function vStat(){const s=CDV.stat;if(s==="pl")return stGioc();if(s==="sq")return stSqPick();if(s==="sqt")return stSquadra(CDV.stt||ME);
  return`<button class="effbig pl" data-cd="stat" data-k="pl"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Giocatori</span><i>›</i></button>
  <button class="effbig sq" data-cd="stat" data-k="sq"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v5.5c0 4.6-3.2 8-8 9.5-4.8-1.5-8-4.9-8-9.5V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Squadre</span><i>›</i></button>
  <div class="snemb">${stNotte()}</div>`}
/* statistiche della notte: i giocatori delle 4 rose scesi in campo, dal PDK più alto */
function stNotte(){const o=oggiUS(),N=notti().filter(d=>d<=o&&hRighe(d).some(x=>x.x));if(!N.length)return`${HDR("Statistiche notte")}<p class="note">Nessuna partita registrata.</p>`;
  if(!CDV.snd||!N.includes(CDV.snd))CDV.snd=N[N.length-1];const d=CDV.snd,i=N.indexOf(d),m=CDV.snm||"pdk",E=m==="eff",B=m==="box";
  const L=hRighe(d).filter(x=>x.x).map(x=>({...x,e:+x.x.min?x.x.v/ +x.x.min:0})),vv=x=>E?x.e:x.p;L.sort((a,b)=>vv(b)-vv(a));
  const cl=v=>E?(v<.8?"pr":v<=1.1?"py":v<1.5?"pg":"pv"):(v<20?"pr":v<30?"py":v<40?"pg":"pv"),fv=v=>E?(Math.round(v*100)/100).toLocaleString("it-IT",{minimumFractionDigits:2}):f1(v);
  const MM=["","gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],tot=L.reduce((a,x)=>a+vv(x),0);
  const rows=L.map((x,k)=>{const mn=Math.round(+x.x.min||0),mc=mn>=30?" mg":mn<=20?" mr":"";const bx=B&&typeof snBoxR==="function"?snBoxR(bxRow(x.n,x.x)):"";
    return`<div class="snrow${B?" bxm":""}" data-cd="pl" data-n="${H(x.n)}" role="link">${wedgeT(x.t)}<div class="sninfo"><b><i>${k+1}</i>${H(x.n)}</b><small>${H(x.opp)} · <span class="mnb${mc}">${mn} min</span>${B?"":` · ${x.x.pts} pt ${x.x.reb} rb ${x.x.ast} as`}${x.lv?' · <b class="hmc">LIVE</b>':""}</small>${bx}</div><span class="snp ${cl(vv(x))}">${fv(vv(x))}</span></div>`}).join("");
  return`${HDR("Statistiche notte",`<em>${L.length} giocatori</em>`)}
  <div class="sndate"><button data-cd="snd" data-d="-1" aria-label="Notte precedente"${i<=0?" disabled":""}>‹</button><div><b>Notte del ${+d.slice(8)} ${MM[+d.slice(5,7)]}</b><small>data USA · media ${L.length?fv(tot/L.length):"—"} ${E?"eff.":"PDK"}</small></div><button data-cd="snd" data-d="1" aria-label="Notte successiva"${i>=N.length-1?" disabled":""}>›</button></div>
  <div class="snsw"><button data-cd="snm" data-k="pdk" aria-pressed="${!E&&!B}">PDK</button><button data-cd="snm" data-k="eff" aria-pressed="${E}">Eff.</button><button data-cd="snm" data-k="box" aria-pressed="${B}">Box</button></div>
  <div class="snlist">${rows||'<p class="note">Nessun giocatore delle 4 rose in campo.</p>'}</div>
  <p class="note">${E?"Efficienza della notte (PDK ÷ minuti)":B?"Box score della notte, classifica per PDK":"PDK della notte"} di tutti i giocatori delle 4 squadre scesi in campo, dal più alto. Colori: ${E?"rosso sotto 0,80, giallo 0,80-1,10, verde oltre 1,10, viola da 1,50":"rosso sotto 20, giallo 20-29,99, verde 30-39,99, viola da 40"}.</p>`}
/* Giocatori: come la pagina Giocatori dell'app (ricerca, Periodo, Filtri, Ultime notti, tabella PG/MIN/PDK/EFF/CRESC.), adattata al college. Dai free agent si firma subito. */
const F0=()=>({src:"",an:"",cr:0,min:0,mav:1,r:"GFC",eta:0,sc:"",dt:""});
function stNotti(){const o=oggiUS(),S=new Set();LIST.forEach(p=>p.g.forEach(x=>{if(x.d<=o)S.add(x.d)}));return[...S].sort()}
function stNotLab(v,NI){const N=NI.length;if(v>=N)return`tutta la stagione · ${N} notti`;const d=NI[N-v];return`${v===1?"ultima notte":"ultime "+v+" notti"} · dal ${+d.slice(8)}/${+d.slice(5,7)}`}
function stGioc(){if(!CDV.F)CDV.F=F0();const F=CDV.F,q=(CDV.f.q||"").toLowerCase(),own=ownerOf(),BX=!!CDV.fbx,sr=CDV.srt||{k:"pdk",d:-1};
  const kE=Math.min(NT,effK()),RE=roseBase()&&effK()<=NT?roseAt(kE):null,libero=n=>RE&&!ORD.some(t=>RE[t].includes(n));
  const NI=stNotti(),N=NI.length,v=Math.max(1,Math.min(N,CDV.fnot||N)),d0=N?NI[N-v]:"",full=v>=N;
  const AN=[["Fr","Freshman","1° anno"],["So","Sophomore","2° anno"],["Jr","Junior","3° anno"],["Sr","Senior","4° anno"]];
  let L=LIST.slice();
  if(F.src==="sq")L=L.filter(o=>own(o.n));else if(F.src==="fa")L=L.filter(o=>!own(o.n));
  if(F.r!=="GFC")L=L.filter(o=>F.r.includes(o.r));if(F.an)L=L.filter(o=>F.an.split(",").includes(o.an));
  if(F.eta)L=L.filter(o=>o.age!=null&&o.age<F.eta);if(F.sc)L=L.filter(o=>o.sc===F.sc);if(F.dt)L=L.filter(o=>own(o.n)===F.dt);
  if(q)L=L.filter(o=>(o.n+" "+o.sc).toLowerCase().includes(q));
  const S=o=>{let g=o.g.filter(x=>x.d>=d0);if(F.min&&!F.mav)g=g.filter(x=>(+x.min||0)>=F.min);const n=g.length;if(!n)return null;const mn=g.reduce((a,x)=>a+(+x.min||0),0),pk=g.reduce((a,x)=>a+x.v,0),sum=k=>g.reduce((a,x)=>a+(+x[k]||0),0)/n;
    let cr=null;if(full)cr=trendP(o);else if(n>=2&&o.g.length>=4&&o.avg>0)cr=(pk/n/o.avg-1)*100;
    return{pg:n,min:mn/n,pdk:pk/n,eff:mn?pk/mn:null,cr,pt:sum("pts"),rb:sum("reb"),as:sum("ast"),st:sum("stl"),bl:sum("blk"),tp:sum("tpm")}};
  let D=L.map(o=>({o,s:S(o)})).filter(x=>x.s);if(F.min&&F.mav)D=D.filter(x=>x.s.min>=F.min);if(F.cr)D=D.filter(x=>x.s.cr>0);
  D.sort((a,b)=>((a.s[sr.k]??-1e9)-(b.s[sr.k]??-1e9))*sr.d||b.s.pdk-a.s.pdk);
  const n1=x=>(Math.round(x*10)/10).toLocaleString("it-IT",{minimumFractionDigits:1});
  const cols=BX?[["pg","PG"],["pt","PT"],["rb","RB"],["as","AS"],["st","ST"],["bl","BL"],["tp","3P"],["pdk","PDK"]]:[["pg","PG"],["min","Min"],["pdk","PDK"],["eff","Eff."],["cr","Cresc."]];
  const cell=(k,s)=>k==="pdk"?`<td class="fapdk">${pdkBx(s.pdk)}</td>`:k==="eff"?`<td>${effC(s.eff)}</td>`:k==="cr"?`<td class="fagr ${s.cr==null?"":s.cr>=0?"up":"dn"}">${s.cr==null?"—":(s.cr>=0?"▲ +":"▼ −")+Math.abs(Math.round(s.cr))+"%"}</td>`:k==="pg"?`<td>${s.pg}</td>`:`<td>${n1(s[k])}</td>`;
  const rows=D.map(({o,s},i)=>{const t=own(o.n),lib=libero(o.n),aperto=CDV.fa&&CDV.fa.n===o.n;
    return`<tr class="farow${aperto?" cdfaon":""}" data-cd="pl" data-n="${H(o.n)}"><td class="fark">${i+1}</td><td class="fanm"><b>${H(fShort(o.n))}</b><small>${t?`<span class="cdtl">${badgeT(t)}</span>${TM[t].nick}`:'<i class="cdfa">FA</i>'} · ${RS[o.r]} · ${o.an} · ${H(o.sc)}</small>${lib?`<button class="cdfab" data-cd="firma" data-n="${H(o.n)}" aria-expanded="${!!aperto}">✍️ Firma</button>`:""}</td>${cols.map(([k])=>cell(k,s)).join("")}</tr>${aperto?`<tr class="cdfatr"><td colspan="${cols.length+2}">${vFirma(o.n)}</td></tr>`:""}`}).join("");
  const ch=(k,val,lab,on)=>`<button class="fach" data-cd="ff" data-k="${k}" data-v="${val}" aria-pressed="${on}">${on?"✓ ":""}${lab}</button>`;
  const fN=(F.src?1:0)+(F.an?1:0)+(F.cr?1:0)+(F.min?1:0)+(F.r!=="GFC"?1:0)+(F.eta?1:0)+(F.sc?1:0)+(F.dt?1:0),anS=F.an?F.an.split(","):[];
  const SCL=[...new Set(LIST.map(o=>o.sc))].sort(),cal=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const pf=d=>d?`${+d.slice(8)}/${+d.slice(5,7)}`:"—";
  return`<button class="gback" data-cd="stat" data-k="">‹ Statistiche</button>${HDR("Giocatori",`<em>${D.length} giocatori</em>`)}
  <div class="faqrow"><input class="vtq cdq" type="search" placeholder="🔍 Cerca giocatore o college" autocomplete="off" aria-label="Cerca giocatore" value="${H(CDV.f.q||"")}"><button class="csgo" data-cd="ff" data-k="src" data-v="${F.src==="fa"?"":"fa"}" aria-pressed="${F.src==="fa"}">${F.src==="fa"?"✓ ":""}Free agent</button></div>
  <div class="fabar"><button class="perbtn" data-cd="fnot0"><span>Periodo</span><b>${cal}${pf(d0)} → ${pf(NI[N-1])}</b></button><button class="fafil${fN?" on":""}" data-cd="fopen" aria-expanded="${!!CDV.fopen}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Filtri${fN?` <i>${fN}</i>`:""}</button></div>
  ${N?`<div class="fanot"><span>Ultime notti</span><input type="range" min="1" max="${N}" step="1" value="${v}" data-cfr="not" aria-label="Ultime notti da considerare" style="--gv:${Math.round((v-1)/Math.max(1,N-1)*100)}%"><b id="cdnotv">${stNotLab(v,NI)}</b></div>`:""}
  ${CDV.fopen?`<div class="fapan"><div class="fapl">Origine</div><div class="fapr">${[["","Tutti"],["sq","Solo nelle rose"],["fa","Solo free agent"]].map(([x,l])=>ch("src",x,l,F.src===x)).join("")}</div>
  <div class="fapl">Anno di college</div><div class="fapr">${AN.map(([x,l,a])=>ch("an",x,`${l} (${a.replace(" anno","")})`,anS.includes(x))).join("")}</div>
  <div class="fapl">Crescita</div><div class="fapr">${ch("cr","1",full?"Solo in crescita (ultime 4 partite)":"Solo in crescita nel periodo scelto",!!F.cr)}</div>
  <div class="fapl">Minutaggio minimo</div><div class="fapr famin"><input type="range" min="0" max="40" step="1" value="${F.min}" data-cfr="min" aria-label="Minuti minimi per partita"><b id="cdminv">${F.min?`almeno ${F.min} min${F.mav?" di media":""}`:"tutte le partite"}</b></div><div class="fapr">${ch("mav","1","Conta la media minuti del periodo (non le singole partite)",!!F.mav)}</div>
  <div class="fapl">Ruoli</div><div class="fapr">${[["G","Guardie"],["F","Ali"],["C","Centri"]].map(([x,l])=>ch("r",x,l,F.r.includes(x))).join("")}</div>
  <div class="fapl">Età</div><div class="fapr"><label class="grsel faetasel"><select data-cfs="eta" aria-label="Età"><option value="0">Tutte le età</option>${[19,20,21,22,23].map(x=>`<option value="${x}"${F.eta===x?" selected":""}>Sotto i ${x} anni</option>`).join("")}</select></label></div>
  <div class="fapl">Squadra</div><div class="fapr two"><label class="grsel"><span>College</span><select data-cfs="sc"><option value="">Tutti</option>${SCL.map(x=>`<option value="${H(x)}"${x===F.sc?" selected":""}>${H(x)}</option>`).join("")}</select></label><label class="grsel"><span>Squadra C-Dreamers</span><select data-cfs="dt"><option value="">Tutte</option>${ORD.map(t=>`<option value="${t}"${t===F.dt?" selected":""}>${TM[t].nick}</option>`).join("")}</select></label></div>
  <button class="fareset" data-cd="freset">Azzera i filtri</button></div>`:""}
  <div class="fbxrow"><span class="fbxt"><button data-cd="fbx" data-k="1" aria-pressed="${BX}">Box</button><button data-cd="fbx" data-k="0" aria-pressed="${!BX}">PDK</button></span>${BX?'<span class="fbxm">Stats medie a partita</span>':""}</div>
  <div class="tbl-wrap"><table class="fatbl${BX?" fabxt":""}"><thead><tr><th>#</th><th>Giocatore</th>${cols.map(([k,l])=>`<th class="fasrt${sr.k===k?" on":""}" data-cd="srt" data-k="${k}" role="button">${l}${sr.k===k?(sr.d<0?" ▼":" ▲"):""}</th>`).join("")}</tr></thead><tbody>${rows||`<tr><td colspan="${cols.length+2}" class="note">Nessun giocatore con questi filtri.</td></tr>`}</tbody></table></div>
  <p class="note">Medie a partita del periodo scelto (college, stagione 2026/27). <b>Cresc.</b> = con tutta la stagione: media delle ultime 4 partite rispetto alle precedenti; con un periodo più corto: PDK medio del periodo rispetto al PDK medio di tutta la stagione. Età = anni al draft. <b>✍️ Firma</b> sui free agent: scegli chi tagliare dello stesso ruolo e la firma è subito fatta (max ${FA_MAX} per turno). Tocca un'intestazione per ordinare, un giocatore per la sua scheda.</p>`}
function stSqPick(){return`<button class="gback" data-cd="stat" data-k="">‹ Statistiche</button>${HDR("Squadre",`<em>scegli una squadra</em>`)}<div class="sqpklist">${ORD.map(t=>{const c=TM[t];return`<div class="sqpk" data-cd="stt" data-t="${t}" role="button" tabindex="0"><span class="sqpkw" style="--tc:${c.bg}">${badgeT(t)}</span><span class="sqpkn"><b>${c.nick}</b><small>${c.city}</small></span><i>›</i></div>`}).join("")}</div><div style="height:22px"></div>`}
function stSquadra(t){if(!roseBase())return needRose();const c=TM[t],kc=curK();let k=CDV.stk||kc;k=Math.max(1,Math.min(NT,k));const W=week(k),R=roseAt(k)[t],tc=`style="--tc:${c.bg}"`;
  const pj=proiez(k,t,W),st=classifica().find(x=>x.t===t);let ng=0;R.forEach(n=>sett(n,W).forEach(y=>{if(y&&y.st!=="P")ng++}));
  const inj=(infermeria(kc)[t]||[]).length;let sn=0,sp=0;R.forEach(n=>{const o=PL[n];if(!o)return;const v=o.g.map(x=>x.v);if(v.length>=5){sn+=v.slice(-4).reduce((a,b)=>a+b,0)/4;const pr=v.slice(0,-4);sp+=pr.reduce((a,b)=>a+b,0)/pr.length}});const tp=sp?(sn/sp-1)*100:null,tcl=tp==null?"":tp>=1?"up":tp<=-1?"dn":"";
  let rec=null;for(let j=1;j<=NT;j++){const Wj=week(j);if(!Wj.closed)continue;const v=squadra(j,t,Wj).score,p=pairs(j).find(x=>x.includes(t)),o=p[0]===t?p[1]:p[0];if(!rec||v>rec.v)rec={v,j,o}}
  const hero=`<div class="pvh pvv4" ${tc}><div class="pvt"><div class="pvn"><span class="pvbx ${st.n&&pj!=null&&pj>=st.pf/st.n?"up":"dn"}"><b>${pj==null?"—":Math.round(W.closed?squadra(k,t,W).score:pj)}</b><i></i></span></div><div class="pvx"><small>${W.closed?"Punteggio":"Previsione"} · turno ${k}</small><p class="pvs">${W.closed?"turno chiuso":`<strong>${ng}</strong> partite college nel turno`} · conta la migliore di ogni giocatore</p></div></div></div>`;
  const k3=`<div class="esqk esqk3" ${tc}><div class="${inj?"bad":""}"><small>Infortunati</small><b>${inj}</b><em>${inj?"saltano le partite":"tutti disponibili"}</em></div><div><small>Partite turno</small><b>${ng}</b><em>T${k} · ${dIt(W.start)}–${dIt(W.end)}</em></div><div class="${tcl}"><small>Trend squadra</small><b>${tp==null?"—":(tp>=1?"▲ +":tp<=-1?"▼ −":"= ")+(Math.round(Math.abs(tp)*10)/10).toLocaleString("it-IT")+"%"}</b><em>ultime 4 partite</em></div></div>`;
  const k2=`<div class="esqk esqk2" ${tc}><div><small>Media a turno</small><b>${st.n?f1(st.pf/st.n):"—"}</b><em>${st.n} turni C-Dreamers</em></div><div><small>Record a turno</small><b><span class="rcbx">${rec?f1(rec.v):"—"}</span></b><em>${rec?`turno ${rec.j} · vs ${TM[rec.o].nick}`:"nessun turno chiuso"}</em></div></div>`;
  const ps=R.slice().sort((a,b)=>((PL[b]||{}).avg??-99)-((PL[a]||{}).avg??-99)),G={};ps.forEach(n=>G[n]=sett(n,W).filter(y=>y&&y.st!=="P"));const nmax=Math.max(1,...ps.map(n=>G[n].length));
  const rows=ps.map(n=>`<tr class="plink" data-cd="pl" data-n="${H(n)}"><td class="pnm">${H(n)} <span class="plgo">›</span><small>${H(PL[n].sc)}</small></td>${Array.from({length:nmax},(_,i)=>{const y=G[n][i];return`<td class="gcell">${y?(y.v!=null?`<span class="gv ${lvl(y.v)}${y.lv?" gvlive":""}">${f1(y.v)}</span>`:`<span class="gv na">${y.fin?"NG":"—"}</span>`)+`<small class="gd">${H(y.opp)}</small>`:""}</td>`}).join("")}</tr>`).join("");
  return`<button class="gback esqback" data-cd="stat" data-k="sq">‹ Squadre</button><div class="chips">${ORD.map(x=>`<button class="chip" data-cd="stt" data-t="${x}" aria-pressed="${x===t}">${badgeT(x)}${TM[x].nick}</button>`).join("")}</div>
  <div class="esqhead" style="background:linear-gradient(115deg,${c.bg} 0%,color-mix(in srgb,${c.bg} 60%,#000) 100%);color:#fff;border-bottom:4px solid ${c.trim}">${badgeT(t)}<div class="esqt"><small>${c.name}</small><h3>${c.nick}</h3></div></div>
  <div class="esqs v4">${hero}${k3}${k2}</div>
  <div class="drnav"><button data-cd="stk" data-d="-1" ${k<=1?"disabled":""}>‹</button><div><b>Turno ${k}</b><small>${nn(W)}</small></div><button data-cd="stk" data-d="1" ${k>=NT?"disabled":""}>›</button></div>
  <div class="tbl-wrap esqwrap"><table class="ptbl esqtbl esqg"><thead><tr><th>Giocatore</th>${Array.from({length:nmax},(_,i)=>`<th class="gcol"><b>${i+1}ª</b></th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
  <p class="note">Ogni colonna è una partita del giocatore nel turno; sotto ogni valore l'avversario (NG = non ha giocato, — = da giocare). Giocatori in ordine di PDK medio.</p>`}

/* ---------- mercato: scambi con i bot + svincolati ---------- */
function vMerc(){if(!roseBase())return needRose();if(!BOT.includes(CDV.tr.b))CDV.tr={b:BOT[0],dai:[],ricevi:[]};const k=effK();if(k>NT)return`<div class="cempty">Stagione finita: mercato chiuso.</div>`;
  const R=roseAt(k),T=CDV.tr,b=T.b,my=R[ME],his=R[b];T.dai=T.dai.filter(n=>my.includes(n));T.ricevi=T.ricevi.filter(n=>his.includes(n));
  const cnt=L=>{const c={G:0,F:0,C:0};L.forEach(n=>c[PL[n].r]++);return c},cd=cnt(T.dai),cr=cnt(T.ricevi),ok=T.dai.length>0&&T.dai.length===T.ricevi.length&&["G","F","C"].every(r=>cd[r]===cr[r]);
  const vin=T.ricevi.reduce((a,n)=>a+bval(b,n),0),vout=T.dai.reduce((a,n)=>a+bval(b,n),0),gain=vin&&vout?vout/vin-1:null;/* per il bot: riceve i miei (dai), cede i suoi (ricevi) */
  const lst=(L,sel,w)=>L.slice().sort((x,y)=>"GFC".indexOf(PL[x].r)-"GFC".indexOf(PL[y].r)||val(y)-val(x)).map(n=>`<button class="cdpick${sel.includes(n)?" on":""}" data-cd="trp" data-w="${w}" data-n="${H(n)}"><span>${RS[PL[n].r]}</span><b>${H(n)}</b><em>${f1(val(n))}</em></button>`).join("");
  const loc=(ls(LD_MOSSE)||[]).filter(m=>!CDL.mosse.some(x=>x.id===m.id));
  return`<h4 class="drplh" style="margin-top:0">Proponi uno scambio<span></span></h4>
  <div class="cdbots">${BOT.map(t=>`<button data-cd="trb" data-t="${t}" aria-pressed="${t===b}">${lg(t,"s")}${TM[t].nick}</button>`).join("")}</div>
  <p class="note cdgm">${TM[b].gm} dei ${TM[b].nick}: ${TM[b].stile}. Accetta solo se, con il suo metro, riceve almeno il 15% in più di quello che cede. Stesso numero di giocatori per ruolo dalle due parti (le rose restano 4 G · 4 A · 2 C).</p>
  <div class="cdtr"><div><h5>Dai (${TM[ME].nick})</h5>${lst(my,T.dai,"d")}</div><div><h5>Ricevi (${TM[b].nick})</h5>${lst(his,T.ricevi,"r")}</div></div>
  <div class="cdtrv">${T.dai.length||T.ricevi.length?(ok?`Per i ${TM[b].nick}: ricevono <b>${f1(vout)}</b>, cedono <b>${f1(vin)}</b> → <b class="${gain>=SOGLIA-1?"pos":"neg"}">${gain>=0?"+":""}${Math.round(gain*100)}%</b> (serve almeno +15%)`:"Scegli lo stesso numero di giocatori per ruolo da tutte e due le parti."):"Tocca i giocatori da dare e da ricevere."}</div>
  <button class="cdbtn" data-cd="trgo"${ok?"":" disabled"}>Proponi lo scambio ai ${TM[b].nick}</button>
  <h4 class="drplh">Svincolati<span></span></h4><p class="note">In Statistiche › Giocatori (filtro Free agent) o dalla scheda di un free agent tocchi «✍️ Firma» e scegli chi tagliare dello stesso ruolo: la firma è fatta subito, senza bisogno di nessuno. Massimo ${FA_MAX} firme per turno; valgono dal turno ${k}. Anche i bot firmano svincolati: quando un loro giocatore resta fermo per due turni con il college in campo.</p>
  <button class="cdbtn alt" data-cd="falist">Classifica free agent ›</button>

  <h4 class="drplh">Tutte le mosse<span></span></h4>${(()=>{roseAt(NT);const all=[...mosse(),...AUTO].sort((a,b)=>b.k-a.k);return all.length?`<div class="cdnews">${all.map(mossaTxt).join("")}</div>`:`<div class="cempty">Nessuna mossa.</div>`})()}`}

/* ---------- draft a crediti ---------- */
function prezzi(){if(prezzi.c)return prezzi.c;const P={},top=[];["G","F","C"].forEach(r=>{const L=LIST.filter(o=>o.r===r).sort((a,b)=>val(b.n)-val(a.n)),q=DQ[r]*4,rep=L[q]?val(L[q].n):0;L.forEach((o,i)=>{const w=Math.pow(Math.max(.5,val(o.n)-rep+4),1.6);P[o.n]={w,top:i<q}})});
  const W=Object.values(P).filter(x=>x.top).reduce((a,x)=>a+x.w,0)||1;Object.entries(P).forEach(([n,x])=>P[n]=Math.max(1,Math.round(x.top?1+(BUDGET*4-NROSA*4)*x.w/W:1+x.w/W*40)));return prezzi.c=P}
function dNuovo(){return{seed:Math.floor(Math.random()*1e9),bud:Object.fromEntries(ORD.map(t=>[t,BUDGET])),rose:Object.fromEntries(ORD.map(t=>[t,[]])),ni:0,cur:null,log:[],done:false,usa:false,io:ME}}
let DS=null;const dSave=()=>ls(LD_DRAFT,DS);
function usaSalvo(id){const x=SV();SAVE=x.list.find(y=>y.id===id)||null;x.cur=SAVE?SAVE.id:null;ls(LD_SAVES,x);const k=SAVE?SAVE.id:"x";LD_IO=`dl_cdr_${k}_io`;LD_DRAFT=`dl_cdr_${k}_draft`;LD_MOSSE=`dl_cdr_${k}_mosse`;
  setIo(ls(LD_IO));DS=null;RC={};WC={};AUTO=[];if(typeof CDV!=="undefined")Object.assign(CDV,{k:null,open:null,pl:null,sq:null,fa:null,scelta:false,hk:null,stk:null,sqk:null,tr:{b:BOT[0],dai:[],ricevi:[]}})}
function svNuovo(){const x=SV();let i=x.list.length+1;while(x.list.some(y=>y.nome==="Partita "+i))i++;const id="s"+Date.now().toString(36);x.list.push({id,nome:"Partita "+i,ts:Date.now()});ls(LD_SAVES,x);usaSalvo(id);return id}
usaSalvo(SV().cur);
const dPres=()=>new Set(ORD.flatMap(t=>DS.rose[t].map(x=>x[0])));
const dNeed=(t,r)=>DS.rose[t].filter(x=>PL[x[0]].r===r).length<DQ[r];
const dSlots=t=>NROSA-DS.rose[t].length;
const dCap=t=>DS.bud[t]-(dSlots(t)-1);
function dMax(t,n){if(!dNeed(t,PL[n].r)||dSlots(t)<=0)return 0;const per=(DS.bud[t]-dSlots(t))/dSlots(t)+1,q=Math.min(3,Math.max(.55,per/20)),fs=q>1?q:Math.sqrt(q);/* chi ha tanti crediti per posto rilancia di più: a fine draft i bot non restano con crediti inutili */const pv=bval(t,n)/Math.max(1,val(n));
  return Math.min(dCap(t),Math.max(1,Math.round(prezzi()[n]*pv*(.88+.24*hash(DS.seed+t+n))*fs)))}
function dWar(){const c=DS.cur;const L=BOT.map(t=>[t,dMax(t,c.n)]).filter(([t,m])=>m>c.p||t===c.lead).sort((a,b)=>b[1]-a[1]);if(!L.length)return;
  const[tt,tm]=L[0],second=L.length>1?L[1][1]:0;if(tt===c.lead&&second<=c.p)return;if(tt!==c.lead&&tm<=c.p)return;
  const np=tt===c.lead?Math.min(tm,second+1):Math.min(tm,Math.max(second,c.p)+1);if(np<=c.p&&tt!==c.lead)return;
  const who=[...new Set([...(c.lead!==tt&&c.lead!==ME?[c.lead]:[]),...L.slice(0,3).map(x=>x[0])])].filter(t=>t!==tt);const steps=[];let p=c.p,i=0;
  while(who.length&&p<np-1&&steps.length<4){p=Math.min(np-1,p+1+Math.floor(hash(DS.seed+"s"+p+c.n)*3));steps.push([who[i%who.length],p]);i++}
  steps.push([tt,np]);c.p=Math.max(c.p,np);c.lead=tt;c.steps=steps}
function dNext(){/* chiamata successiva */if(ORD.every(t=>dSlots(t)<=0)){DS.done=true;DS.cur=null;return}
  let g=0;while(dSlots(ORD[DS.ni%4])<=0&&g<5){DS.ni++;g++}const t=ORD[DS.ni%4];DS.ni++;
  if(t===ME){DS.cur={chiama:ME};return}
  const pres=dPres(),av=LIST.filter(o=>!pres.has(o.n)&&o.g.length&&dNeed(t,o.r));const pick=av.sort((a,b)=>prezzi()[b.n]*(.8+.4*hash(DS.seed+t+b.n+DS.ni))-prezzi()[a.n]*(.8+.4*hash(DS.seed+t+a.n+DS.ni)))[0];
  if(!pick){if((DS._g=(DS._g||0)+1)>8){DS.done=true;DS.cur=null;return}return dNext()}DS._g=0;DS.cur={n:pick.n,p:1,lead:t,da:t,steps:[[t,1]]};dWar();dAuto()}
function dAuto(){/* se io non posso più offrire per quel giocatore, si assegna da solo */const c=DS.cur;if(!c||!c.n)return;if(c.lead!==ME&&(!dNeed(ME,PL[c.n].r)||dCap(ME)<=c.p||dSlots(ME)<=0)){dAss();dNext()}}
function dSnap(){const z=JSON.parse(JSON.stringify({bud:DS.bud,rose:DS.rose,ni:DS.ni,cur:DS.cur,log:DS.log}));DS.hist=(DS.hist||[]).concat([z]).slice(-20)}
function dAss(){const c=DS.cur;if(!c||!c.n)return;if(!dNeed(c.lead,PL[c.n].r)||dSlots(c.lead)<=0){DS.cur=null;return}/* mai oltre la quota del ruolo (5 G, 5 A, 3 C) */dSnap();DS.rose[c.lead].push([c.n,c.p]);DS.bud[c.lead]-=c.p;DS.log.push([c.n,c.lead,c.p]);DS.cur=null}
function vDraft(){DS=DS||ls(LD_DRAFT);if(DS&&!DS.done&&!DS.cur){dNext();dSave()}
  if(!DS)return`<div class="cdcta"><b>Draft a crediti</b><span>${BUDGET} crediti a testa, ${NROSA} giocatori per squadra: 5 guardie, 5 ali, 3 centri (ogni turno giocano i 10 migliori 4-4-2, gli altri 3 vanno in tribuna, come in Dreamers). A turno ogni squadra chiama un giocatore e parte l'asta: i bot rilanciano da soli fino al loro prezzo massimo (segreto, deciso dal valore Dreamers, dal loro carattere e dai crediti che restano). Tu rilanci con i tasti o lasci.</span><span class="cdtu">${lg(ME,"s")} Giochi con i <b>${TM[ME].name}</b> <button class="cdbtn alt" data-cd="iocambia">Cambia squadra</button></span><button data-cd="dstart">Inizia il draft ›</button></div>${prezziTab()}`;
  if(DS.done)return`<div class="cdcta win"><b>Draft finito!</b><span>Le rose sono già in gioco in questo salvataggio (${H(SAVE?SAVE.nome:"")}): il campionato va avanti da solo con i risultati veri del college. Scambi e svincolati li fai tu dal Mercato e dalle Statistiche.</span><button data-cd="tab" data-k="home">Vai alla Home ›</button></div>${roseTab(DS.rose,DS.bud)}<button class="cdbtn alt" data-cd="dreset">Rifai il draft da capo</button>`;
  const c=DS.cur;let top="";
  if(c&&c.chiama===ME){const pres=dPres(),f=CDV.f,av=LIST.filter(o=>!pres.has(o.n)&&o.g.length&&dNeed(ME,o.r)&&(f.r==="T"||o.r===f.r)).sort((a,b)=>prezzi()[b.n]-prezzi()[a.n]);
    top=`<div class="cdauc"><b>Tocca a te chiamare un giocatore</b><small>Scegli chi mettere all'asta (si parte da 1 credito). Ruoli che ti mancano: ${["G","F","C"].map(r=>`${RN[r]} ${DQ[r]-DS.rose[ME].filter(x=>PL[x[0]].r===r).length}`).join(" · ")}</small></div>
    <div class="cdfil">${`<label class="cdsel"><select data-cdf="r">${[["T","Tutti i ruoli"],["G","Guardie"],["F","Ali"],["C","Centri"]].map(([v,l])=>`<option value="${v}"${f.r===v?" selected":""}>${l}</option>`).join("")}</select></label>`}</div>
    <div class="cdlist">${av.map(o=>`<button class="cdrow" data-cd="dcall" data-n="${H(o.n)}"><span class="cdj">${maglia("FA",o.n)}</span><span class="cdnm"><b>${H(o.n)}</b><small>${RS[o.r]} · ${H(o.sc)} · ${o.an} · media ${f1(o.avg)}</small></span><span class="pdkx ${lvl(val(o.n))}"><b>${f1(val(o.n))}</b></span><span class="cdv">~${prezzi()[o.n]}<small>cr</small></span></button>`).join("")}</div>`}
  else if(c&&c.n){const o=PL[c.n],can=c.lead!==ME&&dNeed(ME,o.r)&&dCap(ME)>c.p&&dSlots(ME)>0,mx=dCap(ME);
    top=`<div class="cdauc live"><small>All'asta · chiamato dai ${TM[c.da].nick}</small><div class="cdauch"><span class="cdj big">${maglia("FA",c.n)}</span><div><b>${H(c.n)}</b><small>${RN[o.r]} · ${H(o.sc)} · ${o.an} · media ${f1(o.avg)} · VAL ${f1(val(c.n))} · stima ~${prezzi()[c.n]} cr</small></div></div>
    <div class="cdsteps">${(c.steps||[]).map(([t,p])=>`<span>${lg(t,"s")}${TM[t].nick} <b>${p}</b></span>`).join("")}</div>
    <div class="cdlead">${lg(c.lead)}<b>${c.p} crediti</b><small>offerta più alta: ${TM[c.lead].name}</small></div>
    ${c.lead===ME?`<div class="cdbids"><button data-cd="dok">Aggiudicato a te per ${c.p} ✔</button></div><small class="cdhint">Nessun bot rilancia oltre ${c.p}.</small>`:can?`<div class="cdbids">${[1,2,5,10].filter(x=>c.p+x<=mx).map(x=>`<button data-cd="dbid" data-v="${c.p+x}">${c.p+x}<small>+${x}</small></button>`).join("")}<input type="number" class="cdin" id="cdbidv" min="${c.p+1}" max="${mx}" placeholder="${c.p+1}–${mx}"><button data-cd="dbidv">Offri</button></div><button class="cdbtn alt" data-cd="dpass">Lascio ai ${TM[c.lead].nick} per ${c.p}</button>`:`<button class="cdbtn" data-cd="dpass">Avanti (non puoi offrire)</button>`}</div>`}
  const ult=DS.log.slice(-4).reverse();
  return`${top}${ult.length?`<div class="cdnews">${ult.map(([n,t,p])=>`<div class="cdnw">${lg(t,"s")}<span><b>${H(n)}</b> ai ${TM[t].nick} per <b>${p}</b></span></div>`).join("")}</div>`:""}
  ${roseTab(DS.rose,DS.bud)}<div class="cdrow2"><button class="cdbtn alt" data-cd="dfill">Completa in automatico</button><button class="cdbtn alt" data-cd="dundo">Annulla l'ultima</button><button class="cdbtn alt" data-cd="dreset">Ricomincia</button></div>`}
function roseTab(R,B){return`<div class="cdrose">${ORD.map(t=>{const L=R[t]||[];return`<div class="cdrs" style="--tc:${TM[t].bg}"><div class="cdrsh">${lg(t,"s")}<b>${TM[t].nick}</b>${B?`<em>${B[t]} cr · ${NROSA-L.length} posti</em>`:""}</div>${["G","F","C"].map(r=>`<div class="cdrsr"><i>${RS[r]}</i>${L.filter(x=>PL[x[0]]&&PL[x[0]].r===r).map(x=>`<span>${H(nomeB(x[0]))}${x[1]!=null?` <b>${x[1]}</b>`:""}</span>`).join("")}</div>`).join("")}</div>`}).join("")}</div>`}
function prezziTab(){const P=prezzi();const L=LIST.filter(o=>o.g.length).sort((a,b)=>P[b.n]-P[a.n]).slice(0,24);return`<h4 class="drplh">I più cari (stima di mercato)<span></span></h4><div class="cdnews">${L.map(o=>`<div class="cdnw"><span><b>${H(o.n)}</b> ${RS[o.r]} · ${H(o.sc)} · VAL ${f1(val(o.n))}</span><em>~${P[o.n]} cr</em></div>`).join("")}</div>`}
function vReg(){return`<div class="drrs cdreg"><h4>College Dreamers · regolamento</h4>
<p><b>Squadre</b>: Arizona Scorpions, Nevada Coyotes, Kentucky Stallions, Carolina Vipers. Prima di iniziare scegli chi essere${ME?` (tu sei i <b>${TM[ME].name}</b>)`:""}: le altre 3 le guidano i GM bot, ognuno col suo carattere. Ogni squadra ha 2 maglie: chiara in casa, colorata in trasferta. Ogni rosa ha 13 giocatori del college: 5 guardie, 5 ali, 3 centri (ruoli presi dal big board: PG, SG e SG/SF guardie; SF, PF e SF/PF ali; C e PF/C centri).</p>
<p><b>Draft a crediti</b>: ${BUDGET} crediti a testa. A turno si chiama un giocatore e parte l'asta da 1 credito; i bot rilanciano fino al loro prezzo massimo segreto. Ogni squadra può prendere al massimo 5 guardie, 5 ali e 3 centri. Finito il draft le rose sono subito in gioco.</p>
<p><b>Salvataggi</b>: puoi avere più partite sul telefono (scheda Salvataggi), ognuna con la sua squadra, il suo draft e le sue mosse. Il campionato va avanti da solo con i risultati veri del college; non serve mandare niente a nessuno.</p>
<p><b>Turni</b>: 12, dal lunedì alla domenica (notti USA), dal ${dIt(TURNI[0][0])} al ${dIt(TURNI[NT-1][1])}: il 1° dura due settimane (pausa di Natale), gli altri una. Si gioca fino all'ultima giornata dei tornei di conference, prima della March Madness. Ogni turno 2 scontri diretti; ognuno affronta ogni avversario 4 volte.</p>
<p><b>Punteggio</b> (come Dreamers): ogni giocatore vale il suo MIGLIOR PDK del turno (formula Dunkest). La rosa si ordina per punteggio rispettando i ruoli: il migliore è capitano ×1,5, dal 2° al 6° punteggio pieno, dal 7° al 10° metà; tra i 5 in campo almeno un centro, un'ala e una guardia. Chi non ha partite nel turno perché il suo college non gioca vale la sua media PDK; chi ha partite ma non gioca vale 0. Gli altri 3 della rosa vanno in <b>tribuna</b> e non contano. Punteggio squadra = somma dei 10.</p>
<p><b>Classifica</b>: vittoria a chi fa di più (a parità vince chi gioca in casa). A parità di vittorie conta la media punti. <b>Niente playoff</b>: campione chi è primo dopo il 12° turno.</p>
<p><b>Mercato</b>: scambi con i bot con lo stesso numero di giocatori per ruolo; il bot accetta solo con almeno +15% di guadagno secondo il suo metro (ogni GM ha il suo carattere). Svincolati: fino a ${FA_MAX} firme per turno, tagliando un giocatore dello stesso ruolo. Le mosse le fai tu e sono subito fatte; valgono dal turno successivo (prima dell'inizio, dal 1° turno). I bot firmano da soli un sostituto quando un loro giocatore resta fermo due turni con il college in campo.</p></div>`}

/* ============ LIVE DA ESPN (partite di oggi e ieri ancora aperte nei dati) ============ */
let LT=0,LBUSY=false,LTIMER=null;
function liveKick(){if(LTIMER)return;LTIMER=setInterval(()=>{if(cur!=="cdream"){clearInterval(LTIMER);LTIMER=null;return}liveRun()},60000);liveRun()}
async function liveRun(){if(LBUSY||Date.now()-LT<55000)return;LBUSY=true;LT=Date.now();let ch=false;
  try{const o=oggiUS(),ds=[dAdd(o,-1),o],now=Date.now(),tids=new Set(LIST.map(x=>x.tid)),ids=new Set();
    ds.forEach(d=>tids.forEach(t=>{const id=gameOf(t,d);if(id&&CDD.G[id][4]!=="F"&&Date.parse(CDD.G[id][1])<now&&!(LIVE[id]&&LIVE[id].st==="F"))ids.add(id)}));
    for(const id of ids){try{const r=await fetch("https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/summary?event="+id);if(!r.ok)continue;const S=await r.json(),c=S.header&&S.header.competitions&&S.header.competitions[0];if(!c)continue;
      const ty=c.status&&c.status.type||{},st=ty.completed?"F":ty.state==="in"?"L":"S",h=c.competitors.find(z=>z.homeAway==="home"),a=c.competitors.find(z=>z.homeAway==="away");
      const L={st,hs:h&&h.score!=null?+h.score:null,as:a&&a.score!=null?+a.score:null,r:{},t:Date.now()};
      for(const side of(S.boxscore&&S.boxscore.players)||[]){const s0=(side.statistics||[])[0]||{},lab=(s0.labels||s0.names||[]).map(x=>String(x).toUpperCase()),ix=k=>lab.indexOf(k),me=c.competitors.find(z=>String(z.team.id)===String(side.team.id)),op=c.competitors.find(z=>z!==me)||{};
        for(const p of s0.athletes||[]){const o=p.athlete&&BYAID[String(p.athlete.id)];if(!o||p.didNotPlay||!p.stats||!p.stats.length)continue;const g=k=>ix(k)>=0?p.stats[ix(k)]:0,n=v=>{const x=parseFloat(String(v==null?"":v).replace("+",""));return isFinite(x)?x:0},pr=v=>{const m=String(v||"").split("-");return[n(m[0]),n(m[1])]};const[fgm,fga]=pr(g("FG")),[tpm,tpa]=pr(g("3PT")),[ftm,fta]=pr(g("FT"));
          L.r[o.aid]=[CDD.G[id][0],(op.team||{}).location||"",st==="F"?(me&&me.winner?"W":"L"):"",Math.round(n(g("MIN"))),fgm,fga,tpm,tpa,ftm,fta,n(g("REB")),n(g("AST")),n(g("BLK")),n(g("STL")),n(g("TO")),n(g("PF")),n(g("PTS")),n(g("OREB")),n(g("DREB")),p.starter?1:0,String(id)]}}
      LIVE[id]=L;ch=true}catch(e){}}
    for(const id of Object.keys(LIVE))if((CDD.G[id]&&CDD.G[id][4]==="F")||Date.now()-LIVE[id].t>3*864e5){delete LIVE[id];ch=true}/* arrivato il dato del mattino: il live non serve più */
    if(ch){ls("dl_cdr_live",LIVE);rebuild();if(cur==="cdream"&&!document.querySelector(".cdroom input:focus,.cdroom select:focus")){const y=scrollY;render();scrollTo(0,y)}}}finally{LBUSY=false}}

/* ============ AZIONI ============ */
function copia(t){try{navigator.clipboard.writeText(t);CDV.msg={ok:1,t:"Copiato negli appunti."}}catch(e){CDV.msg={ok:0,t:"Copia non riuscita: tieni premuto sul testo per copiarlo."}}}
function salvaMossa(m){const L=ls(LD_MOSSE)||[];m.id=m.id||("m"+Date.now().toString(36));m.ts=Date.now();L.push(m);ls(LD_MOSSE,L);RC={}}
document.addEventListener("change",e=>{if(cur!=="cdream")return;const fs=e.target.closest("[data-cfs]"),fr=e.target.closest("[data-cfr]");if(fs||fr){if(!CDV.F)CDV.F=F0();if(fs)CDV.F[fs.dataset.cfs]=fs.dataset.cfs==="eta"?+fs.value:fs.value;else if(fr.dataset.cfr==="not")CDV.fnot=+fr.value;else CDV.F.min=+fr.value;CDV.fa=null;const y=scrollY;render();scrollTo(0,y);return}const s=e.target.closest("[data-cdf]");if(!s)return;CDV.f[s.dataset.cdf]=s.value;const y=scrollY;render();scrollTo(0,y)});
document.addEventListener("input",e=>{if(cur!=="cdream")return;const fr=e.target.closest("[data-cfr]");if(fr){const v=+fr.value;if(fr.dataset.cfr==="not"){const NI=stNotti(),l=document.getElementById("cdnotv");fr.style.setProperty("--gv",Math.round((v-1)/Math.max(1,NI.length-1)*100)+"%");if(l)l.textContent=stNotLab(v,NI)}else{const l=document.getElementById("cdminv");if(l)l.textContent=v?`almeno ${v} min${CDV.F&&CDV.F.mav?" di media":""}`:"tutte le partite"}return}const hq=e.target.closest("input.cdhq");if(hq){CDV.hq=hq.value;const b=document.querySelector(".cdhres");if(b){const h=hCerca(hq.value);b.hidden=!h;b.innerHTML=h}return}const s=e.target.closest("input.cdq");if(!s)return;CDV.f.q=s.value;clearTimeout(s._t);s._t=setTimeout(()=>{const y=scrollY;render();scrollTo(0,y);const q=document.querySelector("input.cdq");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}},350)});
document.addEventListener("click",e=>{if(cur!=="cdream")return;const b=e.target.closest("[data-cd]");if(!b)return;const d=b.dataset,a=d.cd;let top=true;CDV.msg=null;
  if(a==="exit"){cur="sala";CDV.pl=null;CDV.open=null;try{document.body.classList.remove("dreamfs");document.documentElement.classList.remove("dreamfs")}catch(_){}render();scrollTo(0,0);return}
  if(a==="tab"){if(d.k==="stat"&&CDV.tab==="stat")CDV.stat="";CDV.tab=d.k;CDV.open=null;CDV.pl=null;CDV.fa=null;CDV.scelta=false;CDV.sq=null}
  else if(a==="hpg"){CDV.hpg=+d.k;top=false}
  else if(a==="hd"){const D=notti(),i=D.indexOf(CDV.hd)+ +d.d;if(D[i])CDV.hd=D[i];top=false}
  else if(a==="hk"){CDV.hk=Math.max(1,Math.min(NT,(CDV.hk||curK())+ +d.d));top=false}
  else if(a==="hso"){const R=hRighe(CDV.hd||oggiUS()),own=ORD.filter(t=>R.some(x=>x.t===t));if(!own.length)return;const i=own.indexOf(CDV.hso);CDV.hso=own[(i+1)%own.length];top=false}
  else if(a==="hsoall"){CDV.hso=null;top=false}
  else if(a==="ij"){CDV.ij=CDV.ij===d.t?null:d.t;top=false}
  else if(a==="team"){CDV.sq=d.t;CDV.sqkit=null;CDV.sqk=null;CDV.pl=null;CDV.open=null}
  else if(a==="sqx"){CDV.sq=null;CDV.sqkit=null}
  else if(a==="sqkit"){const k=Math.max(1,Math.min(NT,CDV.sqk||curK())),p=pairs(k).find(x=>x.includes(CDV.sq)),cur=CDV.sqkit||(p&&p[1]===CDV.sq?"T":"C");CDV.sqkit=cur==="T"?"C":"T";top=false}
  else if(a==="sqk"){CDV.sqk=Math.max(1,Math.min(NT,(CDV.sqk||curK())+ +d.d));top=false}
  else if(a==="sqk0"){CDV.sqk=null;top=false}
  else if(a==="io"){if(!puoiCambiare())return;if(!SAVE)svNuovo();ls(LD_IO,d.t);setIo(d.t);CDV.scelta=false;CDV.tr={b:BOT[0],dai:[],ricevi:[]};DS=DS||ls(LD_DRAFT);if(DS){DS=null;try{localStorage.removeItem(LD_DRAFT)}catch(_){}}RC={};CDV.msg={ok:1,t:`Sei i <b>${TM[d.t].name}</b>! Ora il Draft a crediti contro i 3 GM bot.`};CDV.tab="draft"}
  else if(a==="iocambia"){CDV.scelta=true}
  else if(a==="svnew"){svNuovo();CDV.tab="home";CDV.scelta=true;CDV.msg={ok:1,t:`Nuova partita creata: <b>${H(SAVE.nome)}</b>. Scegli la tua squadra.`}}
  else if(a==="svgo"){usaSalvo(d.id);CDV.tab="home";if(SAVE)CDV.msg={ok:1,t:`Stai giocando: <b>${H(SAVE.nome)}</b>.`}}
  else if(a==="svren"){const x=SV(),y=x.list.find(z=>z.id===d.id);if(!y)return;const n=prompt("Nome del salvataggio",y.nome);if(!n||!n.trim())return;y.nome=n.trim().slice(0,40);ls(LD_SAVES,x);if(SAVE&&SAVE.id===y.id)SAVE.nome=y.nome;top=false}
  else if(a==="svdel"){const x=SV(),y=x.list.find(z=>z.id===d.id);if(!y||!confirm(`Eliminare «${y.nome}»? Squadra, draft e mosse di questa partita si cancellano per sempre.`))return;["io","draft","mosse"].forEach(k=>{try{localStorage.removeItem(`dl_cdr_${y.id}_${k}`)}catch(_){}});x.list=x.list.filter(z=>z.id!==y.id);if(x.cur===y.id)x.cur=null;ls(LD_SAVES,x);if(SAVE&&SAVE.id===y.id)usaSalvo(null);CDV.tab="salvi";top=false}
  else if(a==="ionull"){CDV.scelta=false}
  else if(a==="wk"){CDV.k=Math.max(1,Math.min(NT,(CDV.k||curK())+ +d.d));top=false}
  else if(a==="go"){CDV.k=+d.k;CDV.tab="turno"}
  else if(a==="open"){CDV.open=[+d.k,d.a,d.b];CDV.pl=null;CDV.sq=null}
  else if(a==="close"){CDV.open=null;CDV.tab="turno"}
  else if(a==="duk"){const[k,x,y]=CDV.open,k2=k+ +d.d;if(k2<1||k2>NT)return;const p=pairs(k2).find(p=>p.includes(CDV.open[1]));CDV.open=[k2,p[0],p[1]]}
  else if(a==="campo"){if(CDV.open){const[k,x,y]=CDV.open;CDV.k=k;CAMPO(k,x,y)}return}
  else if(a==="pl"){CDV.pl=d.n;CDV.fa=null}
  else if(a==="plx"){CDV.pl=null;CDV.fa=null}
  else if(a==="tvd"){CDV.tvd=dAdd(CDV.tvd||oggiUS(),+d.d);top=false}
  else if(a==="stat"){CDV.stat=d.k}
  else if(a==="stt"){CDV.stat="sqt";CDV.stt=d.t;CDV.stk=null}
  else if(a==="stk"){CDV.stk=Math.max(1,Math.min(NT,(CDV.stk||curK())+ +d.d));top=false}
  else if(a==="snd"){const o=oggiUS(),N=notti().filter(x=>x<=o&&hRighe(x).some(y=>y.x)),i=N.indexOf(CDV.snd)+ +d.d;if(N[i])CDV.snd=N[i];top=false}
  else if(a==="snm"){CDV.snm=d.k;top=false}
  else if(a==="fbx"){CDV.fbx=d.k==="1";top=false}
  else if(a==="srt"){const sr=CDV.srt||{k:"pdk",d:-1};CDV.srt=sr.k===d.k?{k:d.k,d:-sr.d}:{k:d.k,d:-1};top=false}
  else if(a==="ff"){if(!CDV.F)CDV.F=F0();const F=CDV.F,k=d.k,v=d.v;CDV.fa=null;if(k==="src")F.src=v;else if(k==="cr")F.cr=F.cr?0:1;else if(k==="mav")F.mav=F.mav?0:1;else if(k==="r"){let r=F.r.includes(v)?F.r.replace(v,""):F.r+v;F.r="GFC".split("").filter(x=>r.includes(x)).join("")||"GFC"}else if(k==="an"){const A=F.an?F.an.split(","):[],i=A.indexOf(v);if(i>=0)A.splice(i,1);else A.push(v);F.an=A.join(",")}top=false}
  else if(a==="fopen"){CDV.fopen=!CDV.fopen;top=false}
  else if(a==="freset"){CDV.F=F0();CDV.fnot=null;CDV.f.q="";CDV.fa=null;top=false}
  else if(a==="fnot0"){CDV.fnot=null;top=false}
  else if(a==="firma"){CDV.fa=CDV.fa&&CDV.fa.n===d.n&&CDV.tab==="stat"?null:{n:d.n};top=false}
  else if(a==="firmax"){CDV.fa=null;top=false}
  else if(a==="taglia"){const k=effK();if(k>NT||!PL[d.n]||!PL[d.out])return;const R=roseAt(Math.min(NT,k));if(ORD.some(t=>R[t].includes(d.n))||!R[ME].includes(d.out)||PL[d.out].r!==PL[d.n].r||mosse().filter(m=>m.tipo==="fa"&&m.t===ME&&m.k===k).length>=FA_MAX)return;salvaMossa({k,tipo:"fa",t:ME,out:[d.out],in:[d.n]});CDV.fa=null;CDV.msg={ok:1,t:`✅ Fatto! Firmato <b>${H(d.n)}</b>, tagliato ${H(d.out)}. È già nella tua rosa ${preSeason()?"dal primo turno":`dal turno ${k} (il turno in corso resta con la rosa di prima)`}.`}}
  else if(a==="trwith"){CDV.tr={b:d.t,dai:[],ricevi:[d.n]};CDV.pl=null;CDV.tab="merc"}
  else if(a==="falist"){CDV.tab="stat";CDV.stat="pl";if(!CDV.F)CDV.F=F0();CDV.F.src="fa";CDV.fa=null}
  else if(a==="trb"){CDV.tr={b:d.t,dai:[],ricevi:[]};top=false}
  else if(a==="trp"){const L=d.w==="d"?CDV.tr.dai:CDV.tr.ricevi,i=L.indexOf(d.n);if(i>=0)L.splice(i,1);else L.push(d.n);top=false}
  else if(a==="trgo"){const T=CDV.tr,b2=T.b,vin=T.ricevi.reduce((s,n)=>s+bval(b2,n),0),vout=T.dai.reduce((s,n)=>s+bval(b2,n),0);
    if(vout>=vin*SOGLIA){const k=effK();salvaMossa({k,tipo:"tr",a:ME,b:b2,da:T.dai.slice(),ricevi:T.ricevi.slice()});CDV.msg={ok:1,t:`✅ I ${TM[b2].nick} accettano! Scambio fatto: vale dal turno ${k}${preSeason()?"":" (il turno in corso resta con le rose di prima)"}.`};CDV.tr={b:b2,dai:[],ricevi:[]}}
    else{const need=Math.ceil((vin*SOGLIA-vout)*10)/10;CDV.msg={ok:0,t:`❌ I ${TM[b2].nick} rifiutano: per loro lo scambio vale ${vin?Math.round((vout/vin-1)*100):0}%, vogliono almeno +15% (mancano circa ${pdkF(need)} punti di valore).`}}top=false}
  else if(a==="dstart"){if(!ME)return;DS=dNuovo();dNext();dSave()}
  else if(a==="dreset"){if(!confirm("Ricominciare il draft da capo? Si cancellano anche le mosse di questo salvataggio."))return;DS=null;try{localStorage.removeItem(LD_DRAFT);localStorage.removeItem(LD_MOSSE)}catch(_){}RC={};WC={}}
  else if(a==="dcall"){if(!DS||!DS.cur||DS.cur.chiama!==ME||!PL[d.n]||!dNeed(ME,PL[d.n].r)||dSlots(ME)<=0)return;DS.cur={n:d.n,p:1,lead:ME,da:ME,steps:[[ME,1]]};dWar();dSave();top=false}
  else if(a==="dbid"||a==="dbidv"){const v=a==="dbid"?+d.v:+(document.getElementById("cdbidv")||{}).value;const c=DS.cur;if(!c||!c.n||!dNeed(ME,PL[c.n].r)||dSlots(ME)<=0||!v||v<=c.p||v>dCap(ME))return;c.p=v;c.lead=ME;c.steps=[[ME,v]];dWar();dSave();top=false}
  else if(a==="dok"||a==="dpass"){dAss();dNext();dSave();top=false}
  else if(a==="dfill"){if(!confirm("Completo io il draft: per te il computer prende i migliori giocatori che ti mancano, offrendo fino al prezzo di stima. Vuoi?"))return;let g=0;
    const myMax=n=>{const per=(DS.bud[ME]-dSlots(ME))/Math.max(1,dSlots(ME))+1;return Math.min(dCap(ME),Math.max(1,Math.round(prezzi()[n]*Math.sqrt(Math.min(1.9,Math.max(.55,per/20))))))};
    while(!DS.done&&g<500){g++;const c=DS.cur;if(!c){dNext();continue}
      if(c.chiama===ME){const pres=dPres(),o=LIST.filter(x=>!pres.has(x.n)&&x.g.length&&dNeed(ME,x.r)).sort((x,y)=>val(y.n)-val(x.n))[0];if(!o){DS.done=true;break}DS.cur={n:o.n,p:1,lead:ME,da:ME,steps:[]};dWar();continue}
      let h=0;while(c.lead!==ME&&dNeed(ME,PL[c.n].r)&&dSlots(ME)>0&&myMax(c.n)>c.p&&h<60){h++;c.p=c.p+1;c.lead=ME;dWar()}
      dAss();dNext()}dSave()}
  else if(a==="dundo"){const H0=DS.hist||[];if(!H0.length)return;const z=H0.pop();Object.assign(DS,z,{hist:H0,done:false});dSave();top=false}
  else return;
  e.preventDefault();const y=scrollY;render();scrollTo(0,top?0:y)});

/* ============ AVVIO ============ */
try{if(!document.getElementById("cdcss")){const st=document.createElement("style");st.id="cdcss";st.textContent='.cdroom h2.lbmh{grid-template-columns:minmax(0,1fr) max-content minmax(0,1fr)!important}.cdroom h2.lbmh>.lbmw{width:auto!important;max-width:none;flex:none!important;margin:0!important;justify-self:center}.cdroom h2.lbmh>span:first-child:empty{display:block;min-width:0}.cdroom h2.lbmh>.cdkbtn{justify-self:end;display:flex;flex-direction:column;align-items:center;gap:1px;padding:3px 6px 4px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#141b36;color:#c4b5fd;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent}.cdroom .cdkbtn .cdkbj{display:block;width:28px;height:30px}.cdroom .cdkbtn .cdkbj svg{width:100%;height:100%;display:block}.cdroom .cdkbtn small{font-size:9px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;line-height:1}.cdroom .cdkbtn:active{transform:scale(.93)}.cdroom .cdsvbar{display:flex;align-items:center;gap:8px;width:100%;margin:0 0 10px;padding:9px 12px;border-radius:12px;border:1px solid rgba(167,139,250,.35);background:linear-gradient(100deg,rgba(124,58,237,.22),rgba(124,58,237,.06));color:inherit;font-family:inherit;cursor:pointer;text-align:left}.cdroom .cdsvbar b{flex:1;font-size:14px;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cdroom .cdsvbar em{font-style:normal;font-size:12px;font-weight:700;color:#c4b5fd}.cdroom .cdsvl{display:flex;flex-direction:column;gap:10px;margin:10px 0 14px}.cdroom .cdsv{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center;padding:12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-left:5px solid var(--tc)}.cdroom .cdsv.on{background:color-mix(in srgb,var(--tc) 18%,transparent);border-color:color-mix(in srgb,var(--tc) 60%,transparent)}.cdroom .cdsvi{min-width:0;display:flex;flex-direction:column;gap:2px}.cdroom .cdsvi b{font-size:16px;font-weight:800}.cdroom .cdsvi small{font-size:12px;opacity:.75}.cdroom .cdsvq{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#475569;color:#fff;font-weight:900;font-size:20px}.cdroom .cdsvb{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}.cdroom .cdsvb button{flex:1;min-width:80px;padding:8px 10px;border-radius:10px;border:0;background:#7c3aed;color:#fff;font-family:inherit;font-weight:800;font-size:13px;cursor:pointer}.cdroom .cdsvb button.alt{background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(255,255,255,.15)}.cdroom .cdsvb button.del{color:#fca5a5}.cdroom .dpan.dptr{display:block;opacity:.85;margin-top:8px}.cdroom .dpan.dptr .dphalf{width:100%;max-width:none}.cdroom .dpan.dptr .dpg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cdroom .duz.z-trib .du{opacity:.75}.cdroom .fanm .cdfab{display:inline-flex;align-items:center;gap:3px;margin-top:4px;padding:3px 9px;border-radius:999px;border:0;background:#16a34a;color:#fff;font-family:inherit;font-weight:800;font-size:10.5px;line-height:1.2;letter-spacing:.02em;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.2)}.cdroom .fanm .cdfab[aria-expanded=true]{background:#475569}.cdroom tr.cdfaon td{background:color-mix(in srgb,#16a34a 10%,transparent)}.cdroom tr.cdfatr td{padding:6px 4px 10px;white-space:normal;text-align:left}.cdroom tr.cdfatr .cdfa-box{margin:0}.cdroom .cdnr.cdnx{justify-content:center;opacity:.8}.cdroom .faqrow .csgo[aria-pressed=true]{background:#16a34a;color:#fff;border-color:#16a34a}.cdtl .badge{width:16px!important;height:16px!important;display:inline-block;vertical-align:-3px;margin-right:3px}\n.cdroom .cdsrch{margin:0 0 10px}\n.cdroom .cdsrch input{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:12px;border:1px solid rgba(196,181,253,.3);background:rgba(15,8,40,.6);color:#fff;font-size:15px}\n.cdroom .farow{cursor:pointer}\n.cdroom .snrow{cursor:pointer}\n.cdroom .chip .badge{width:20px;height:20px;display:inline-block}\n.cdroom .esqhead .badge{width:64px;height:64px;display:inline-block}\n.cdnav{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;margin:4px -16px 14px;padding:8px 16px;position:sticky;top:0;z-index:6;background:rgba(10,6,30,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}\n.cdnav::-webkit-scrollbar{display:none}\n.cdnav button{flex:0 0 auto;background:rgba(30,20,70,.65);border:1px solid rgba(196,181,253,.25);color:#e9ddff;font-family:var(--display,Barlow Condensed,sans-serif);font-style:italic;font-weight:800;font-size:14px;letter-spacing:.03em;text-transform:uppercase;padding:9px 12px;cursor:pointer;transform:skewX(-14deg);white-space:nowrap}\n.cdnav button>span{display:inline-block;transform:skewX(14deg)}\n.cdnav button[aria-pressed=true]{background:linear-gradient(180deg,#a855f7,#6d28d9);color:#fff;border-color:transparent;box-shadow:0 4px 14px rgba(168,85,247,.5)}\n.cdroom .drtabs.cdsub{grid-template-columns:repeat(3,1fr)}\n.cdsqi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;margin:10px 0 14px;border-radius:14px;overflow:hidden;border:1px solid color-mix(in srgb,var(--tc) 55%,transparent);background:color-mix(in srgb,var(--tc) 45%,transparent)}\n.cdsqi>div{background:rgba(10,14,30,.86);padding:9px 6px;text-align:center;display:flex;flex-direction:column;gap:2px;min-width:0}\n.cdsqi small{font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}\n.cdsqi b{font:800 italic 19px var(--display,Barlow Condensed,sans-serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.cdsqi b i{font-size:12px;opacity:.6}\n.cdsqi .g b{font-size:13px;white-space:normal;line-height:1.1}\n.cdsqr .cdnm{text-align:left}\n.cdroom .cpl{cursor:pointer}\n.cdroom .cdhn.top .hmrail{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important}\n.cdroom .cdhn .hrl small{font-size:12px!important}\n.cdroom .cdhn .hsxg{grid-template-columns:repeat(2,1fr)!important}\n.cdroom .cdhn .ijr{grid-template-columns:repeat(2,minmax(0,1fr))!important}\n.cdroom .cdhn .hsxl .badge{width:44px!important;height:44px!important}\n.cdroom .cdhbar{margin:4px 0 12px}\n.cdroom .cdhres{margin:-4px 0 12px}\n.cdroom .ijp{cursor:pointer}\n.cdsq{display:grid;gap:12px;margin:12px 0}\n.cdsqc{border-radius:16px;padding:12px;background:linear-gradient(140deg,color-mix(in srgb,var(--tc) 55%,transparent),var(--cdb) 75%);border:1px solid var(--cdl)}\n.cdsqc.me{box-shadow:0 0 0 2px #facc15 inset}\n.cdsqh{display:flex;gap:10px;align-items:center}\n.cdsqh .drlg{flex:none}\n.cdsqh b{font-size:17px;display:block}\n.cdsqh small{display:block;opacity:.85;font-size:12px;line-height:1.35;margin-top:2px}\n.cdkit{display:flex;justify-content:center;gap:26px;margin:10px 0 8px}\n.cdkit>span{display:flex;flex-direction:column;align-items:center;gap:2px}\n.cdkj{display:block;width:64px;height:78px}\n.cdkj svg{width:100%;height:100%;display:block}\n.cdkit small{font-size:10px!important;opacity:.75;text-transform:uppercase;letter-spacing:.1em}\n.cdsqc>button{width:100%;padding:11px;border-radius:12px;border:0;background:#facc15;color:#111;font-weight:800;font-size:15px}\n.cdsqc.me>button{background:rgba(255,255,255,.14);color:#fff}\n.cdsqc>button:disabled{opacity:.45}\n.cdbot.me{box-shadow:0 0 0 2px #facc15 inset}\n.cdbot .cdkit{justify-content:flex-start;gap:14px;margin:6px 0 0}\n.cdbot .cdkj{width:44px;height:54px}\n.cdtu{display:flex!important;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}\n.cdtu .cdbtn{margin:0!important;padding:5px 10px!important;font-size:12px!important}\n.cdroom{--cdl:rgba(196,181,253,.18);--cdb:rgba(12,8,32,.72);color:#eef2f8}\n.cdroom .cdtabs{grid-template-columns:repeat(3,1fr)!important}.cdroom .cdsub{grid-template-columns:repeat(3,1fr)!important;margin-top:2px}\n.cdmsg{margin:8px 0 12px;padding:10px 12px;border-radius:12px;background:rgba(250,204,21,.12);border:1px solid rgba(250,204,21,.35);font-size:13.5px;line-height:1.35}.cdmsg.ok{background:rgba(74,222,128,.12);border-color:rgba(74,222,128,.4)}.cdmsg.ko{background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.4)}\n.cdcta{display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:16px;margin:6px 0 14px;background:linear-gradient(135deg,rgba(124,58,237,.35),rgba(12,8,32,.8));border:1px solid rgba(196,181,253,.35)}.cdcta.win{background:linear-gradient(135deg,rgba(245,180,0,.3),rgba(12,8,32,.85));border-color:rgba(253,230,138,.5)}\n.cdcta b{font:800 italic 20px var(--display,system-ui);letter-spacing:.02em}.cdcta span{font-size:13.5px;line-height:1.4;opacity:.9}.cdcta button,.cdbtn{border:0;border-radius:12px;padding:11px 14px;font:800 italic 15px var(--display,system-ui);letter-spacing:.03em;color:#fff;background:linear-gradient(180deg,#f43f5e,#be123c);cursor:pointer;text-transform:uppercase}\n.cdbtn{display:block;width:100%;margin:10px 0}.cdbtn.alt{background:rgba(255,255,255,.08);border:1px solid var(--cdl);font-size:13px}.cdbtn[disabled]{opacity:.4}\n.cdrow2{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cdrow2 .cdbtn{margin:8px 0;padding:10px 6px;font-size:11.5px}\n.cdnav{grid-template-columns:1fr!important}\n.cdnight{margin:0 0 10px;padding:8px 10px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl)}.cdnight>b{display:block;font:800 italic 13px var(--display,system-ui);text-transform:uppercase;letter-spacing:.05em;color:#c4b5fd;margin-bottom:4px}\n.cdnr{display:flex;align-items:center;gap:8px;width:100%;padding:7px 4px;border:0;border-top:1px solid rgba(255,255,255,.06);background:none;color:#eef2f8;text-align:left;cursor:pointer;font-size:13.5px}.cdnr:first-of-type{border-top:0}.cdnr span{flex:1;min-width:0;font-weight:700}.cdnr small{opacity:.75;font-size:12px}.cdnr em{font-style:normal;font-weight:800;color:#fcd34d;min-width:52px;text-align:right}\n.cdnews{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}.cdnw{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl);font-size:13px;line-height:1.35}.cdnw span{flex:1}.cdnw em{font-style:normal;font-weight:800;color:#fcd34d}.cdnw small{opacity:.7}\n.cdinfo{display:flex;flex-direction:column;gap:8px;margin:14px 0}.cdbot{display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;background:var(--cdb);border:1px solid var(--cdl)}.cdbot .drlg{width:46px;height:46px;flex:none}.cdbot .badge{width:46px!important;height:46px!important}.cdbot b{display:block;font:800 italic 16px var(--display,system-ui)}.cdbot small{font-size:12.5px;opacity:.85;line-height:1.35}\n.cdroom .drlg.s{width:20px!important;height:20px!important;flex:0 0 20px!important;display:inline-block!important;vertical-align:middle;grid-row:auto!important}.cdow{display:flex!important;align-items:center;gap:4px}.cdroom .drlg.s .badge{width:20px!important;height:20px!important}\n.cdfil{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}.cdsel select,.cdq,.cdin{width:100%;padding:9px 10px;border-radius:10px;border:1px solid var(--cdl);background:#120c2c;color:#fff;font:600 13px system-ui}.cdq{grid-column:1/-1}\n.cdlist{display:flex;flex-direction:column;gap:5px}.cdlh{display:grid;grid-template-columns:1fr 58px 52px 46px;gap:6px;padding:0 8px;font:800 10.5px system-ui;letter-spacing:.06em;opacity:.6}\n.cdrow{display:grid;grid-template-columns:34px 1fr 58px 52px 46px;align-items:center;gap:6px;width:100%;padding:6px 8px;border-radius:12px;border:1px solid var(--cdl);background:var(--cdb);color:#eef2f8;text-align:left;cursor:pointer}\n.cdrow .cdrk{font:800 italic 16px var(--display,system-ui);text-align:center;opacity:.8}\n.cdj{display:block;width:34px;height:42px}.cdj svg{width:100%;height:100%}.cdj.big{width:70px;height:86px;flex:none}\n.cdnm{min-width:0}.cdnm b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cdnm small{display:block;font-size:11.5px;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cdow{opacity:1!important;font-weight:700}\n.cdfa{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.06em;padding:1px 5px;border-radius:6px;background:rgba(74,222,128,.18);color:#86efac}\n.cdv{font-weight:800;font-size:14px;text-align:center}.cdv small{display:block;font-size:10.5px;opacity:.6;font-weight:600}\n.cdroom .pdkx{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:48px;padding:4px 6px;border-radius:10px;font-weight:800}.cdroom .pdkx i{font-style:normal;font-size:9.5px;opacity:.8}\n.cdph{display:flex;gap:12px;align-items:center;padding:12px;border-radius:16px;margin:8px 0;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 55%,transparent),rgba(12,8,32,.85));border:1px solid var(--cdl)}.cdph>div>b{display:block;font:800 italic 22px var(--display,system-ui)}.cdph small b{font:inherit;font-weight:800}.cdph small .drlg{display:inline-block;vertical-align:middle}.cdph small{display:block;font-size:12.5px;opacity:.9;margin-top:2px}\n.cdkpi{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.cdkpi div{padding:9px 4px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl);text-align:center}.cdkpi b{display:block;font:800 italic 20px var(--display,system-ui)}.cdkpi small{font-size:10.5px;opacity:.7}\n.cdgl{display:grid;grid-template-columns:78px 1fr auto;gap:8px;padding:7px 10px;border-bottom:1px solid rgba(255,255,255,.06);font-size:13.5px}.cdgl em{font-style:normal;color:#fcd34d;font-weight:800}\n.cdlog{border-radius:12px;overflow:hidden;border:1px solid var(--cdl)}.cdlgh,.cdlgr{display:grid;grid-template-columns:44px 1fr 30px 30px 30px 30px 58px;gap:4px;align-items:center;padding:6px 8px;font-size:12.5px}.cdlgh{font-weight:800;font-size:10.5px;opacity:.6;background:rgba(255,255,255,.04)}.cdlgr{border-top:1px solid rgba(255,255,255,.06)}.cdlgr span:nth-child(2){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.cdfa-box{display:flex;flex-direction:column;gap:2px;padding:10px;border-radius:12px;background:rgba(74,222,128,.08);border:1px solid rgba(74,222,128,.35);margin:6px 0}.cdfa-box>small{opacity:.75;font-size:11.5px;margin-top:4px}\n.cdgame{margin:0 0 10px;border-radius:14px;background:var(--cdb);border:1px solid var(--cdl);overflow:hidden}.cdgame.lv{border-color:rgba(248,113,113,.6)}\n.cdgh{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;padding:9px 10px;background:rgba(255,255,255,.04)}.cdtm{display:flex;align-items:center;gap:6px;min-width:0}.cdtm:last-child{justify-content:flex-end;text-align:right}.cdtm img{width:26px;height:26px;object-fit:contain;flex:none}.cdtm b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85}.cdtm em{font:800 italic 19px var(--display,system-ui);font-style:normal;opacity:.75}.cdtm.w b,.cdtm.w em{opacity:1;color:#fff}\n.cdst{font:800 11.5px system-ui;padding:3px 8px;border-radius:8px;background:rgba(255,255,255,.08);white-space:nowrap}.cdgame.lv .cdst{background:#dc2626}\n.cdbx{padding:4px 8px 8px}.cdbe{opacity:.65;font-size:12px}.cdbr{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto;column-gap:8px;width:100%;padding:6px 4px;border:0;border-top:1px solid rgba(255,255,255,.06);background:none;color:#eef2f8;text-align:left;cursor:pointer}.cdbr.me{background:rgba(163,230,53,.07)}.cdbn{display:flex;align-items:center;gap:6px;font-size:13.5px}.cdbs{grid-row:2;font-size:11.5px;opacity:.75}.cdbr .pdkx{grid-row:1/3;grid-column:2}\n.cdsq{padding:10px;border-radius:14px;margin-bottom:10px;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 40%,transparent),rgba(12,8,32,.85));border:1px solid var(--cdl)}.cdsqh{display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center}.cdsqh .drlg{grid-row:1/3}.cdsqh b{font:800 italic 16px var(--display,system-ui)}.cdsqh small{font-size:12px;opacity:.8}\n.cdbars{display:flex;align-items:flex-end;gap:4px;height:70px;margin:10px 0 16px}.cdbars i{flex:1;background:linear-gradient(180deg,#fcd34d,#f59e0b);border-radius:4px 4px 0 0;position:relative;min-height:3px}.cdbars em{position:absolute;bottom:-15px;left:0;right:0;text-align:center;font-style:normal;font-size:9.5px;opacity:.7}.cdcap{font-size:12px;opacity:.85}\n.cdbots{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px}.cdbots button{display:flex;align-items:center;justify-content:center;gap:5px;padding:9px 4px;border-radius:12px;border:1px solid var(--cdl);background:var(--cdb);color:#fff;font:800 italic 14px var(--display,system-ui)}.cdbots button[aria-pressed="true"]{background:linear-gradient(180deg,#f43f5e,#be123c)}\n.cdtr{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cdtr h5{margin:4px 0 6px;font:800 italic 13px var(--display,system-ui);text-transform:uppercase;letter-spacing:.05em;color:#c4b5fd}\n.cdpick{display:grid;grid-template-columns:18px 1fr auto;gap:4px;align-items:center;width:100%;margin-bottom:4px;padding:7px 6px;border-radius:10px;border:1px solid var(--cdl);background:var(--cdb);color:#eef2f8;font-size:12px;text-align:left;cursor:pointer}.cdpick span{opacity:.6;font-weight:800}.cdpick b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cdpick em{font-style:normal;font-weight:800;color:#fcd34d}.cdpick.on{background:rgba(244,63,94,.28);border-color:#f43f5e}\n.cdtrv{margin:10px 0 0;padding:10px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl);font-size:13px;line-height:1.4}.cdtrv .pos{color:#4ade80}.cdtrv .neg{color:#f87171}\n.cdauc{padding:12px;border-radius:16px;margin:6px 0 10px;background:var(--cdb);border:1px solid var(--cdl)}.cdauc>b{display:block;font:800 italic 18px var(--display,system-ui)}.cdauc>small{display:block;font-size:12.5px;opacity:.8;margin-top:3px}.cdauc.live{border-color:#f43f5e;background:linear-gradient(160deg,rgba(244,63,94,.22),rgba(12,8,32,.9))}\n.cdauch{display:flex;gap:10px;align-items:center;margin:8px 0}.cdauch b{display:block;font:800 italic 21px var(--display,system-ui)}.cdauch small{font-size:12px;opacity:.85}\n.cdsteps{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.cdsteps span{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:8px;background:rgba(255,255,255,.07);font-size:12px}.cdsteps b{color:#fcd34d}\n.cdlead{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;padding:10px;border-radius:12px;background:rgba(0,0,0,.25);margin:8px 0}.cdlead .drlg{grid-row:1/3}.cdlead b{font:800 italic 26px var(--display,system-ui);color:#fcd34d}.cdlead small{font-size:12px;opacity:.85}\n.cdbids{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.cdbids button{flex:1;min-width:58px;padding:9px 4px;border:0;border-radius:11px;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;font:800 italic 18px var(--display,system-ui)}.cdbids button small{display:block;font-size:10px;opacity:.85}.cdbids .cdin{flex:2;min-width:110px}.cdhint{display:block;opacity:.7;font-size:12px;margin-top:4px}\n.cdrose{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}.cdrs{padding:8px;border-radius:12px;background:linear-gradient(160deg,color-mix(in srgb,var(--tc) 35%,transparent),rgba(12,8,32,.9));border:1px solid var(--cdl);font-size:11.5px}.cdrsh{display:flex;align-items:center;gap:5px;margin-bottom:4px}.cdrsh b{font:800 italic 14px var(--display,system-ui);flex:1}.cdrsh em{font-style:normal;font-size:10.5px;opacity:.85}\n.cdrsr{display:flex;flex-wrap:wrap;gap:3px;align-items:center;margin:2px 0}.cdrsr i{font-style:normal;font-weight:800;opacity:.55;width:12px}.cdrsr span{padding:1px 5px;border-radius:6px;background:rgba(255,255,255,.08)}.cdrsr span b{color:#fcd34d}\n.cdprompt{width:100%;min-height:90px;margin:6px 0;border-radius:10px;background:#0b0820;color:#c4b5fd;border:1px solid var(--cdl);font:12px ui-monospace,monospace;padding:8px}\n.cdgm{margin:2px 0 8px!important}.cdreg p{font-size:13.5px;line-height:1.45}.cdmini .drcr{padding-top:6px;padding-bottom:6px}.cdnote{margin-top:10px}';document.head.appendChild(st)}}catch(e){}
initData();
VIEWS.cdream=vista;window.CDREAM={week,squadra,classifica,roseAt,val,bval,prezzi,PL,LIST,TURNI,pairs,LIVE,rebuild,CDL};
if(cur==="cdream")render();
})();
