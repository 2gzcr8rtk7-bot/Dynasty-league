// Prompt dei salvataggi Bleepers (LB3-): tutto il salvataggio di un telefono, compresso (deflate-raw + base64url).
//   node tools/bleepers_salvo.mjs leggi <prompt.txt> [salvo.json]   → estrae il salvataggio in JSON (default: salvo.json) e stampa un riassunto
//   node tools/bleepers_salvo.mjs scrivi <salvo.json> [prompt.txt]  → riscrive il prompt da incollare in «Entra in una lega» (default: prompt.txt)
// Il JSON è {v:3,nome,ts,g}: g è lo stato della lega (cfg, base, mosse, cassa, aste, chat, …) come lo salva l'app.
import fs from 'node:fs';import zlib from 'node:zlib';
const [cmd,inp,out]=process.argv.slice(2);
const b64u=b=>Buffer.from(b).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>Buffer.from(s.replace(/-/g,'+').replace(/_/g,'/'),'base64');
function riassunto(o){const g=o.g||{},c=g.cfg||{};const ch=g.chat&&g.chat.th?Object.values(g.chat.th).reduce((a,l)=>a+(l||[]).length,0):0;
  return `«${o.nome}» · squadra ${c.io||'?'} · ${(c.teams||[]).length} squadre · stagione ${c.season||'?'} anno ${c.anno||'?'} · ${g.base?'stagione in corso':g.ds?'draft in corso':'draft da fare'} · mosse ${(g.mosse||[]).length} · aste ${(g.aste||[]).length} · messaggi chat ${ch}`}
if(cmd==='leggi'){const t=fs.readFileSync(inp,'utf8').replace(/\s+/g,'');const m=t.match(/LB3(R?)-([A-Za-z0-9_-]+)/);if(!m){console.error('Nessun codice LB3- nel testo');process.exit(1)}
  const js=m[1]?ub64(m[2]).toString('utf8'):zlib.inflateRawSync(ub64(m[2])).toString('utf8');const o=JSON.parse(js);fs.writeFileSync(out||'salvo.json',JSON.stringify(o,null,1));console.log(riassunto(o));console.log('→ '+(out||'salvo.json'))}
else if(cmd==='scrivi'){const o=JSON.parse(fs.readFileSync(inp,'utf8'));o.v=3;const code='LB3-'+b64u(zlib.deflateRawSync(Buffer.from(JSON.stringify(o)),{level:9}));const d=new Date();const c=(o.g&&o.g.cfg)||{};
  const txt=`BLEEPERS · SALVATAGGIO «${o.nome}»\n${(c.teams||[]).length} squadre · stagione ${c.season||''} · modificato il ${d.toLocaleDateString('it-IT',{timeZone:'Europe/Rome'})}\n• Per aggiornare il salvataggio: Bleepers → Salvataggi → «📥 Aggiorna con un prompt» sotto quel salvataggio, incolla tutto questo messaggio e premi Aggiorna.\n• Per averlo come salvataggio nuovo: incollalo in «Entra in una lega con altre persone» e premi Cerca.\n${code}\n`;
  fs.writeFileSync(out||'prompt.txt',txt);console.log(riassunto(o));console.log(`→ ${out||'prompt.txt'} (${Math.round(code.length/100)/10}k caratteri)`)}
else{console.error('uso: leggi <prompt> [json] | scrivi <json> [prompt]');process.exit(1)}
