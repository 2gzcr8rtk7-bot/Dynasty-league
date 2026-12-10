// Lega Bot con più persone vere: applica i prompt "DA UFFICIALIZZARE" e pubblica la lega ufficiale.
//   node tools/legabot_uff.mjs <file.txt>     (il file contiene uno o più prompt incollati così come arrivano)
// - prompt "PUBBLICA QUESTA LEGA PER TUTTI": salva lo stato in legabot/<codice>.json
// - prompt "DA UFFICIALIZZARE": li applica in ordine di data/ora (vale il primo), con il motore vero dell'app, e riscrive legabot/<codice>.json
// Poi: aumentare CACHE in sw.js non serve (è solo un file dati), basta commit + push di legabot/.
import {createRequire} from 'module';import {createServer} from 'http';import {readFile,writeFile,mkdir} from 'fs/promises';import {existsSync} from 'fs';import {extname,join,normalize,dirname} from 'path';import {fileURLToPath} from 'url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
let chromium;try{({chromium}=await import('playwright'))}catch(e){({chromium}=createRequire('/opt/node-tools/')('playwright'))}
const txt=await readFile(process.argv[2],'utf8');
// ogni prompt: riga "… codice <seed> …" e riga "Dati: {json}"
// (10/12/2026) anche il prompt unico "N MOSSE INSIEME": ogni "— MOSSA i di N —" prende il codice dall'intestazione
const blocchi=txt.split(/(?=LEGA BOT · |BLEEPERS · |— MOSSA \d+ di )/);const leghe={},ops={};let seed0=null;
for(const b of blocchi){const sd=(b.match(/codice (\d+)/)||[])[1];if(sd)seed0=sd;if(!b.includes('Dati:'))continue;const seed=sd||seed0,i=b.indexOf('Dati:');let j=null;try{j=JSON.parse(b.slice(i+5).trim().split('\n')[0])}catch(e){console.log('⚠️ prompt illeggibile (JSON tagliato?):',b.slice(0,120).replace(/\n/g,' | '));continue}
  if(!seed){console.log('⚠️ prompt senza codice lega');continue}if(j.cfg&&j.base)leghe[seed]=j;else (ops[seed]=ops[seed]||[]).push(j)}
await mkdir(join(ROOT,'legabot'),{recursive:true});const file=s=>join(ROOT,'legabot',s+'.json');
for(const s in leghe){const old=existsSync(file(s))?JSON.parse(await readFile(file(s),'utf8')):null;const j=leghe[s];j.rev=Math.max((old&&old.rev||0)+1,(j.rev||0)+1);if(old&&old.uff&&!(j.uff||[]).length)j.uff=old.uff;await writeFile(file(s),JSON.stringify(j));console.log(`📦 lega ${s} «${j.nome}» pubblicata, versione ${j.rev} (${j.cfg.teams.length} squadre, persone vere: ${(j.cfg.umani||[]).join(', ')})`)}
for(const s in ops){const v=new Set();ops[s]=ops[s].filter(o=>!o.id||!v.has(o.id)&&v.add(o.id))}
const seeds=Object.keys(ops);if(seeds.length){
  const MT={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.css':'text/css'};
  const srv=createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const b=await readFile(join(ROOT,normalize(p)));res.writeHead(200,{'content-type':MT[extname(p)]||'application/octet-stream'});res.end(b)}catch(e){res.writeHead(404);res.end()}});
  await new Promise(r=>srv.listen(0,r));const br=await chromium.launch();
  for(const s of seeds){if(!existsSync(file(s))){console.log(`⚠️ lega ${s}: non ancora pubblicata, serve prima il prompt della lega intera`);continue}
    const j=JSON.parse(await readFile(file(s),'utf8')),um=j.cfg.umani||[];const G=Object.assign({ds:null,offerte:[]},j,{cfg:Object.assign({},j.cfg,{io:um[0],hum:um.slice(1)}),uffL:j.uff||[]});
    const ctx=await br.newContext({serviceWorkers:'block'}),pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript(g=>{window.BD_NOSIM=1;localStorage.setItem('dl_bdr_saves',JSON.stringify({cur:'uff',list:[{id:'uff',nome:g.nome||'Lega',ts:1}]}));localStorage.setItem('dl_bdr_uff',JSON.stringify(g))},G);
    await pg.route(/site\.api\.espn\.com/,r=>r.abort());
    await pg.goto(`http://localhost:${srv.address().port}/index.html`,{waitUntil:'load'});await pg.waitForTimeout(2000);await pg.evaluate(()=>{cur='bdream';render()});await pg.waitForTimeout(1500);
    const r=await pg.evaluate(o=>{if(!BDREAM.G||!BDREAM.G.base||!BDREAM.STDL())return{err:'lega non caricata'};return BDREAM.uffRun(o)},ops[s]);
    if(r.err||errs.length){console.log(`⚠️ lega ${s}:`,r.err||errs.join(' | '));await ctx.close();continue}
    await writeFile(file(s),JSON.stringify(r.stato));console.log(`✅ lega ${s} «${r.stato.nome}» → versione ${r.stato.rev}`);
    for(const e of r.esiti){if(e.motivo==='già registrata'){console.log(`   ↩︎ già ufficiale (saltata) · ${e.id}`);continue}console.log(`   ${e.ok?'✅ UFFICIALE':'❌ NON VALIDA'} · ${e.tipo} · ${e.chi} · ${new Date(e.ts).toLocaleString('it-IT',{timeZone:'Europe/Rome'})}${e.motivo?' · '+e.motivo:''}`)}
    await ctx.close()}
  await br.close();srv.close()}
process.exit(0)
