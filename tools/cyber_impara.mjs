// (14/12/2026, Francesco) I BOT CYBER IMPARANO DA SOLI: una volta al giorno (GitHub, .github/workflows/cyber.yml).
//   node tools/cyber_impara.mjs
// 1) fotografa gli "ingredienti" delle previsioni di oggi (cyber-memoria.json, ultimi 90 giorni);
// 2) confronta le previsioni fatte almeno 7 giorni fa con le partite giocate DOPO (giusto/sbagliato, senza conoscere il futuro);
// 3) sposta i pesi del cervello di un passo verso quelli che sbagliano meno e scrive cyber-pesi.js (lo usa solo la modalità Cyber).
// Niente foto ricostruite del passato: userebbero i valori di oggi (che sanno già il futuro). Si impara solo da foto vere, dal 14/12/2026.
import {createRequire} from 'module';import {createServer} from 'http';import {readFile,writeFile} from 'fs/promises';import {existsSync} from 'fs';import {extname,join,normalize,dirname} from 'path';import {fileURLToPath} from 'url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
let chromium;try{({chromium}=await import('playwright'))}catch(e){({chromium}=createRequire('/opt/node-tools/')('playwright'))}
const MEMF=join(ROOT,'cyber-memoria.json'),PESF=join(ROOT,'cyber-pesi.js');
const mem=existsSync(MEMF)?JSON.parse(await readFile(MEMF,'utf8')):{foto:{}};
let old=null;if(existsSync(PESF)){try{old=JSON.parse((await readFile(PESF,'utf8')).replace(/^window\.CY_PESI=/,'').replace(/;\s*$/,''))}catch(e){old=null}}
const MT={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const srv=createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const b=await readFile(join(ROOT,normalize(p)));res.writeHead(200,{'content-type':MT[extname(p)]||'application/octet-stream'});res.end(b)}catch(e){res.writeHead(404);res.end()}});
await new Promise(r=>srv.listen(0,r));const br=await chromium.launch();const ctx=await br.newContext({serviceWorkers:'block'}),pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{window.BD_NOSIM=1});await pg.route(/site\.api\.espn\.com|site\.web\.api\.espn\.com|workers\.dev/,r=>r.abort());
await pg.goto(`http://localhost:${srv.address().port}/index.html`,{waitUntil:'load'});await pg.waitForTimeout(2500);await pg.evaluate(()=>{cur='bdream';render()});
for(let i=0;i<40&&!(await pg.evaluate(()=>!!(window.BDREAM&&BDREAM.cyFoto)));i++)await pg.waitForTimeout(500);
if(!(await pg.evaluate(()=>!!(window.BDREAM&&BDREAM.cyFoto)))){console.log('⚠️ Bleepers non caricato',errs.join(' | '));process.exit(1)}
const oggi=await pg.evaluate(()=>BDREAM._dt().oggiUS());
const add=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
if(!mem.foto[oggi]){const f=await pg.evaluate(()=>BDREAM.cyFoto());mem.foto[oggi]={p:f.p};console.log(`📸 foto di oggi ${oggi}: ${Object.keys(f.p).length} giocatori`)}
for(const d of Object.keys(mem.foto))if(d<add(oggi,-60))delete mem.foto[d];
const r=await pg.evaluate(([m,k,o])=>BDREAM.cyImpara(m,k,o),[mem,old&&old.k,oggi]);
await br.close();srv.close();
if(errs.length)console.log('⚠️ errori pagina:',errs.slice(0,3).join(' | '));
const storia=((old&&old.storia)||[]).filter(x=>x.d!==oggi).concat([{d:oggi,err:r.err,k:r.k,mosse:r.mosse}]).slice(-60);
const out={upd:oggi,k:r.k,err:r.err,ultime:r.mosse.map(m=>[m[0],m[1],m[2]]),storia};
await writeFile(MEMF,JSON.stringify(mem));await writeFile(PESF,'window.CY_PESI='+JSON.stringify(out)+';\n');
console.log(r.pochi?`⏳ ancora pochi casi da giudicare (${r.err.n})`:`🧠 errore medio: prima ${r.err.prima} → ora ${r.err.cyber} (valori Dreamers ${r.err.dreamers}, media semplice ${r.err.media}) su ${r.err.n} casi`);
for(const m of r.mosse)console.log(`   ${m[0]}: ${m[1]} → ${m[2]} (−${m[3]})`);
process.exit(0)
