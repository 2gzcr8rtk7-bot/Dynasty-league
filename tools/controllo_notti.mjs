// CONTROLLO NOTTI (5/12): per ogni notte NBA fino a ieri verifica partite finite, tabellini caricati (tv-data.js) e archivio Dreamers. Uso: node tools/controllo_notti.mjs
import {readFileSync} from 'fs';import vm from 'vm';
const R=new URL('..', import.meta.url).pathname;const ctx={window:{}};ctx.self=ctx.window;vm.createContext(ctx);
for(const f of ['tv-data.js','dreamers-data.js'])try{vm.runInContext(readFileSync(R+f,'utf8').replace(/^\s*(const|let)\s+/gm,'var '),ctx)}catch(e){console.log('err',f,e.message)}
const TV=ctx.TV||ctx.window.TV,DRD=ctx.DREAM_DATA;const P0=(DRD.inizio||'2026-11-24');
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome'}).format(new Date());
const yest=new Date(Date.parse(today)-864e5).toISOString().slice(0,10);
const days=Object.keys(TV.days).filter(d=>d<=yest&&d>='2026-10-20'&&TV.days[d].length).sort();
const box=TV.box||{};const bad=[];
for(const d of days){const g=TV.days[d];const nf=g.filter(x=>x[5]!=='F').length;const nb=g.filter(x=>!!box[d+'_'+x[0]+x[1]]||!!box[d+'_'+x[1]+x[0]]).length;const dk=d<Object.keys(DRD.notti).sort()[0]||!!DRD.notti[d];if(nf||!dk||nb<g.length)bad.push(`${d} partite=${g.length} non_finite=${nf} archivio=${dk} tabellini=${nb}/${g.length}`)}
console.log('notti controllate',days.length,'da',days[0],'a',days.at(-1));console.log(bad.length?bad.join('\n'):'tutte OK');
