/* LEGA BOT (8/12/2026) – GIOCHI › Lega Bot.
   Dreamers giocato da soli contro 3-15 GM bot (da 4 a 16 franchigie), con i giocatori NBA veri e le stesse regole del Dreamers originale:
   draft a crediti (300 crediti per 13 posti, 5 G · 5 A · 3 C; i crediti che avanzano si perdono), poi 80 crediti in cassa per ogni franchigia;
   turni del Dreamers (DR_TURNI, PDK ufficiali Dunkest dai tabellini di Dynasty TV), 10 titolari 4-4-2 con capitano ×1,5, dal 2° al 6° pieni, dal 7° al 10° metà, 3 in tribuna;
   regular season fino al turno DR_REG, poi playoff a tabelloni da 4 (serie al meglio delle 5, fase 1 semifinali, fase 2 finali);
   aste FA (10 cr di commissione + offerta, offerta minima = quotazione arrotondata per difetto, svincolo dichiarato prima), trade speciali 30/40/50,
   scambi (differenza di listone entro 3 cr, oltre: chi risparmia paga 10 volte l'eccedenza); i bot accettano con un vantaggio dal 5% al 10%
   secondo quanto lo scambio rispecchia i loro gusti. I bot fanno da soli aste, speciali, scambi tra loro e proposte a Francesco (simulazione dei giorni all'apertura).
   Più salvataggi sul telefono (dl_bdr_saves + dl_bdr_<id>): ognuno è una dinastia, con cassa, premi di fine anno e sala trofei. */
(function(){"use strict";
const H=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const f1=v=>v==null?"—":pdkF(v);
const lvl=v=>v==null?"na":v>=40?"v":v>=30?"g":v>=20?"y":"r";
const ls=(k,v)=>{try{if(v===undefined){const x=localStorage.getItem(k);return x?JSON.parse(x):null}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const dAdd=(d,n)=>new Date(Date.parse(d+"T00:00:00Z")+n*864e5).toISOString().slice(0,10);
const dIt=d=>{const[y,m,g]=d.split("-");return +g+"/"+ +m};
const GG=["DOM","LUN","MAR","MER","GIO","VEN","SAB"],GGL=["domenica","lunedì","martedì","mercoledì","giovedì","venerdì","sabato"];
const wd=d=>new Date(d+"T00:00:00Z").getUTCDay();
const oggiUS=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/New_York"}).format(new Date());
const oggiIT=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Rome"}).format(new Date());
const oraITmin=()=>{const p=new Intl.DateTimeFormat("it-IT",{timeZone:"Europe/Rome",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date()).split(":");return +p[0]*60+ +p[1]};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
const num=n=>String([...n].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7)%99+1);
const RN={G:"Guardia",F:"Ala",C:"Centro"},RS={G:"G",F:"A",C:"C"},RNP={G:"guardie",F:"ali",C:"centri"};
const nz=s=>{try{return tvNm(s)}catch(e){return String(s).toLowerCase()}};

/* ============ REGOLE (come il Dreamers originale) ============ */
const QUOTE={G:4,F:4,C:2}/* i 10 titolari */,DQ={G:5,F:5,C:3}/* rosa del draft */,NROSA=13,BUDGET=300,CASSA0=80,COMM=10,SOGLIA_LIST=3;
const SP={30:{dur:20,cr:30},40:{dur:40,cr:40},50:{dur:999,cr:50}};
const TURNI=DR_TURNI,NT=DR_TOT,OFF=DR_OFF;let NREG=DR_REG;/* con 4 o 6 squadre niente playoff: la regular season dura fino all'ultimo turno */const NPO=n=>n>=8;const kL=k=>k+OFF;/* il numero di turno come in Dreamers (Turno k+2) */
/* premi di fine anno: regular season (al contrario: più crediti a chi arriva dietro) e playoff, riscalati sul numero di squadre */
const premioRS=(pos,N)=>{const A=[30,40,50,100,150,250,350,450];if(N<=1)return A[0];if(N>=8)return pos<=8?A[pos-1]:450+100*(pos-8);/* oltre le 8: come Dreamers fino all'8°, poi +100 a posizione */const x=(pos-1)/(N-1)*(A.length-1),i=Math.floor(x),f=x-i;return Math.round(A[i]+(A[Math.min(A.length-1,i+1)]-A[i])*f)};
/* playoff come Dreamers per le prime 8 (4° 50, 5° 80 = chi vince il tabellone 5°-8°, poi 50/35/20); chi resta fuori dai playoff si gioca i premi del proprio tabellone */
const premioPO=(pos,N)=>!NPO(N)?0:pos<=3?0:pos===4?50:pos===5?80:pos<=8?[50,35,20][pos-6]:(pos<=12?[60,40,30,20]:[50,35,25,20])[(pos-9)%4];

/* ============ LE 24 FRANCHIGIE (in lega ne entrano al massimo 16) E I LORO GM BOT ============ */
/* P: p = progetto (-1 ricostruzione … +1 vincere subito), role = gusti di ruolo, star = amore per le stelle (>1), form = peso della forma recente,
      age = come guarda l'età, spend = quanto usa la cassa, act = voglia di fare mercato, sp = propensione alle trade speciali, cash = quanto pesa un credito */
const T16={
 ORC:{city:"Seattle",nick:"Orcas",bg:"#2563eb",fg:"#ffffff",trim:"#22d3ee",mono:"O",ico:"wave",shape:"circle",gm:"L'architetto",stile:"costruisce per il futuro: giovani sotto i 24 anni, pazienza, cassa tenuta da parte",P:{p:-.7,role:{G:1,F:1.03,C:1},star:1,form:0,spend:.45,act:.5,sp:.2,cash:1.2}},
 COM:{city:"Chicago",nick:"Comets",bg:"#ef4444",fg:"#ffffff",trim:"#fde047",mono:"C",ico:"star",shape:"shield",gm:"Lo showman",stile:"vuole le stelle e vincere subito: spende tutto per i nomi grossi",P:{p:.85,role:{G:1.04,F:1,C:1},star:1.35,form:.1,spend:.95,act:.8,sp:.6,cash:.8}},
 BAR:{city:"Boston",nick:"Barons",bg:"#10b981",fg:"#ffffff",trim:"#fde68a",mono:"B",ico:"crown",shape:"crest",gm:"Il banchiere",stile:"compra solo a sconto: cerca i giocatori che rendono più di quanto costano e odia sprecare crediti",P:{p:.1,role:{G:1,F:1,C:1},star:.9,form:0,spend:.35,act:.6,sp:.1,cash:1.5}},
 JAC:{city:"Las Vegas",nick:"Jackals",bg:"#fb7185",fg:"#ffffff",trim:"#7f1d1d",mono:"J",ico:"bolt",shape:"hex",gm:"Lo squalo",stile:"segue la forma del momento e scambia tantissimo",P:{p:.5,role:{G:1,F:1,C:1},star:1.05,form:.6,spend:.75,act:1,sp:.4,cash:.9}},
 FIR:{city:"Atlanta",nick:"Firebirds",bg:"#f97316",fg:"#ffffff",trim:"#fde047",mono:"F",ico:"flame",shape:"shield",gm:"Il romantico",stile:"innamorato delle guardie che creano gioco",P:{p:.3,role:{G:1.12,F:.97,C:.95},star:1.1,form:.1,spend:.7,act:.6,sp:.3,cash:1}},
 BIS:{city:"Montana",nick:"Bison",bg:"#c2703d",fg:"#ffffff",trim:"#fde68a",mono:"B",ico:"horns",shape:"crest",gm:"Il vecchio saggio",stile:"si fida dei veterani: esperienza e titolo subito",P:{p:.9,role:{G:1,F:1,C:1.03},star:1.1,form:0,spend:.8,act:.5,sp:.5,cash:.9}},
 GAT:{city:"New Orleans",nick:"Gators",bg:"#22c55e",fg:"#ffffff",trim:"#fde047",mono:"G",ico:"jaw",shape:"circle",gm:"Il muro",stile:"tutto parte dai lunghi: centri e rimbalzi prima di tutto",P:{p:.2,role:{G:.95,F:1,C:1.15},star:1,form:0,spend:.6,act:.5,sp:.3,cash:1}},
 MUS:{city:"Kansas City",nick:"Mustangs",bg:"#6366f1",fg:"#ffffff",trim:"#fca5a5",mono:"KC",ico:"horse",shape:"shield",gm:"Lo statistico",stile:"guarda solo i numeri: PDK medi, costanza e minuti",P:{p:0,role:{G:1,F:1,C:1},star:1,form:.2,spend:.55,act:.7,sp:.2,cash:1.1}},
 SHA:{city:"Hawaii",nick:"Sharks",bg:"#06b6d4",fg:"#ffffff",trim:"#f1f5f9",mono:"S",ico:"fin",shape:"hex",gm:"Il predatore",stile:"fiuta le occasioni: infortunati sottovalutati, aste e trade speciali",P:{p:.4,role:{G:1,F:1,C:1},star:1,form:.2,spend:.8,act:.8,sp:.9,cash:.9}},
 OWL:{city:"Vermont",nick:"Owls",bg:"#c084fc",fg:"#ffffff",trim:"#fde047",mono:"O",ico:"eye",shape:"circle",gm:"Il professore",stile:"scommette sul potenziale: rookie e giovanissimi",P:{p:-.5,role:{G:1,F:1.04,C:1},star:1,form:.1,spend:.5,act:.6,sp:.2,cash:1.1}},
 RAT:{city:"Oklahoma",nick:"Rattlers",bg:"#facc15",fg:"#ffffff",trim:"#111827",mono:"R",ico:"fang",shape:"diamond",gm:"Il pistolero",stile:"ama chi può esplodere: picchi altissimi e serate da 50",P:{p:.6,role:{G:1.03,F:1.03,C:.95},star:1.2,form:.3,spend:.85,act:.7,sp:.5,cash:.85}},
 COR:{city:"Baltimore",nick:"Corsairs",bg:"#5b7aa6",fg:"#ffffff",trim:"#f8fafc",mono:"C",ico:"anchor",shape:"crest",gm:"Il pirata",stile:"arrembaggio sulle ali e scambi a raffica",P:{p:.3,role:{G:.97,F:1.12,C:.97},star:1,form:.2,spend:.7,act:.95,sp:.4,cash:.95}},
 ROA:{city:"Santa Fe",nick:"Roadrunners",bg:"#14b8a6",fg:"#ffffff",trim:"#fb923c",mono:"SF",ico:"wing",shape:"diamond",gm:"Il velocista",stile:"guardie veloci e giocatori in forma",P:{p:.2,role:{G:1.08,F:1,C:.95},star:1,form:.4,spend:.65,act:.7,sp:.3,cash:1}},
 POL:{city:"Minnesota",nick:"Polars",bg:"#38bdf8",fg:"#ffffff",trim:"#e0f2fe",mono:"P",ico:"paw",shape:"shield",gm:"Il freddo",stile:"prudente e paziente: scambia solo se ci guadagna davvero",P:{p:0,role:{G:1,F:1,C:1},star:1,form:0,spend:.4,act:.35,sp:.15,cash:1.3}},
 CUD:{city:"Tampa",nick:"Barracudas",bg:"#d946ef",fg:"#ffffff",trim:"#fde047",mono:"T",ico:"fin",shape:"hex",gm:"La scommettitrice",stile:"rischia sempre: aste aggressive e trade speciali",P:{p:.5,role:{G:1,F:1,C:1.02},star:1.15,form:.3,spend:.95,act:.8,sp:.8,cash:.8}},
 RHI:{city:"Ohio",nick:"Rhinos",bg:"#84cc16",fg:"#ffffff",trim:"#f97316",mono:"R",ico:"horn",shape:"circle",gm:"Il muratore",stile:"rosa profonda ed equilibrata, tanti minuti",P:{p:-.1,role:{G:1,F:1,C:1.05},star:.85,form:.1,spend:.55,act:.55,sp:.25,cash:1.1}},
 DRA:{city:"Portland",nick:"Dragons",bg:"#e11d48",fg:"#ffffff",trim:"#fbbf24",mono:"D",ico:"flame",shape:"crest",gm:"Il collezionista",stile:"colleziona talento puro: prime scelte e nomi da copertina, anche se rendono domani",P:{p:-.3,role:{G:1,F:1,C:1},star:1.28,form:0,spend:.6,act:.4,sp:.2,cash:1.15}},
 KRA:{city:"Anchorage",nick:"Krakens",bg:"#7c3aed",fg:"#ffffff",trim:"#5eead4",mono:"K",ico:"wave",shape:"circle",gm:"Il mercante",stile:"compra e rivende: per lui ogni giocatore ha un prezzo e i crediti sono tutto",P:{p:0,role:{G:1,F:1,C:1},star:.95,form:.15,spend:.3,act:1,sp:.1,cash:1.45}},
 SCO:{city:"Tucson",nick:"Scorpions",bg:"#e0b25a",fg:"#ffffff",trim:"#7c2d12",mono:"T",ico:"fang",shape:"diamond",gm:"Lo stratega",stile:"punta dichiaratamente al fondo: premi in crediti, giovanissimi e il draft dell'anno dopo",P:{p:-.9,role:{G:1,F:1,C:1},star:1,form:0,spend:.25,act:.65,sp:.05,cash:1.4}},
 PAN:{city:"Memphis",nick:"Panthers",bg:"#db2777",fg:"#ffffff",trim:"#f0abfc",mono:"M",ico:"paw",shape:"shield",gm:"La calcolatrice",stile:"costruisce tutto per i playoff: tiene i crediti da parte per le trade speciali di primavera",P:{p:.7,role:{G:1,F:1.02,C:1},star:1.05,form:.1,spend:.45,act:.55,sp:.95,cash:1.1}},
 CON:{city:"San Jose",nick:"Condors",bg:"#94a3b8",fg:"#ffffff",trim:"#111827",mono:"SJ",ico:"wing",shape:"crest",gm:"Il tifoso",stile:"compra i nomi che ama, non quelli che servono: cuore prima dei conti",P:{p:.15,role:{G:1.03,F:1.03,C:.97},star:1.42,form:0,spend:.9,act:.5,sp:.35,cash:.75}},
 FLA:{city:"Miami",nick:"Flamingos",bg:"#f9a8d4",fg:"#ffffff",trim:"#0f172a",mono:"M",ico:"wing",shape:"circle",gm:"Il furbo",stile:"compra basso e vende alto: prende chi ha appena giocato male e cede chi è al picco",P:{p:.25,role:{G:1,F:1,C:1},star:1,form:-.45,spend:.6,act:.9,sp:.3,cash:1.15}},
 YET:{city:"Buffalo",nick:"Yetis",bg:"#67e8f9",fg:"#ffffff",trim:"#0e7490",mono:"B",ico:"paw",shape:"hex",gm:"Il fedele",stile:"si affeziona ai suoi e non scambia quasi mai: ali grosse e lunghi",P:{p:.1,role:{G:.96,F:1.07,C:1.1},star:1,form:0,spend:.5,act:.22,sp:.3,cash:1.2}},
 TIT:{city:"Detroit",nick:"Titans",bg:"#f59e0b",fg:"#ffffff",trim:"#e5e7eb",mono:"D",ico:"bolt",shape:"shield",gm:"Il generale",stile:"tutto e subito, ogni anno: il futuro non esiste, la cassa serve a vincere adesso",P:{p:1,role:{G:1,F:1,C:1},star:1,form:.3,spend:1,act:.9,sp:.7,cash:.7}},
 BEA:{city:"Kodiak",nick:"Bears",bg:"#a16207",fg:"#ffffff",trim:"#fde68a",mono:"K",ico:"paw",shape:"shield",gm:"Il guardiano",stile:"difende la sua tana: lunghi e ali forti, e i suoi titolari non li molla",P:{p:.3,role:{G:.96,F:1.05,C:1.09},star:1,form:0,spend:.6,act:.4,sp:.35,cash:1.1}},
 TIG:{city:"Cincinnati",nick:"Tigers",bg:"#fb923c",fg:"#ffffff",trim:"#111827",mono:"C",ico:"paw",shape:"circle",gm:"Il cacciatore",stile:"punta una preda e non la molla: aste al rialzo finché non è sua",P:{p:.45,role:{G:1,F:1,C:1},star:1.15,form:.25,spend:.92,act:.75,sp:.45,cash:.85}},
 BDG:{city:"Brooklyn",nick:"Bulldogs",bg:"#1d4ed8",fg:"#ffffff",trim:"#f8fafc",mono:"B",ico:"fang",shape:"shield",gm:"Il mastino",stile:"testardo: tratta fino allo sfinimento e lo scambio deve vincerlo lui",P:{p:.2,role:{G:1,F:1,C:1},star:.95,form:0,spend:.45,act:.6,sp:.2,cash:1.38}},
 RAM:{city:"Aspen",nick:"Rams",bg:"#8b5cf6",fg:"#ffffff",trim:"#fde68a",mono:"A",ico:"bolt",shape:"hex",gm:"Il montanaro",stile:"sale piano e non cade mai: regolarità, minuti sicuri, niente colpi di testa",P:{p:.05,role:{G:1,F:1.03,C:1.03},star:.88,form:-.1,spend:.5,act:.45,sp:.2,cash:1.15}},
 PEL:{city:"Key West",nick:"Pelicans",bg:"#2dd4bf",fg:"#ffffff",trim:"#fb923c",mono:"KW",ico:"wing",shape:"circle",gm:"Il pescatore",stile:"pesca ogni settimana tra i free agent: tante aste piccole, mai un colpo grosso",P:{p:.1,role:{G:1.02,F:1,C:1},star:.9,form:.35,spend:.4,act:.92,sp:.3,cash:1.05}},
 WIZ:{city:"Salem",nick:"Wizards",bg:"#818cf8",fg:"#ffffff",trim:"#fbbf24",mono:"S",ico:"bolt",shape:"crest",gm:"L'illusionista",stile:"fa sparire due giocatori e ne fa comparire uno: pacchetti, scambi larghi e tante parole",P:{p:.15,role:{G:1.04,F:1,C:.98},star:1.1,form:.2,spend:.65,act:.97,sp:.3,cash:1}},
 KNI:{city:"Fort Knox",nick:"Knights",bg:"#cbd5e1",fg:"#ffffff",trim:"#dc2626",mono:"FK",ico:"star",shape:"crest",gm:"Il cavaliere",stile:"parola data, parola mantenuta: paga il giusto, non frega nessuno e vuole lo stesso dagli altri",P:{p:.4,role:{G:1.03,F:1.02,C:1},star:1,form:0,spend:.7,act:.55,sp:.4,cash:1}},
 HOR:{city:"Beeville",nick:"Hornets",bg:"#fde047",fg:"#ffffff",trim:"#111827",mono:"B",ico:"bolt",shape:"hex",gm:"Il guastafeste",stile:"punge tutti: rilancia nelle aste degli altri e si butta sulle speciali",P:{p:.35,role:{G:1.05,F:1,C:.97},star:1.05,form:.3,spend:.88,act:.88,sp:.75,cash:.82}},
 KAN:{city:"Akron",nick:"Kangaroos",bg:"#16a34a",fg:"#ffffff",trim:"#fde047",mono:"A",ico:"bolt",shape:"circle",gm:"Il saltatore",stile:"salta da un'idea all'altra: un mese compra per vincere, il mese dopo ricostruisce",P:{p:0,role:{G:1,F:1.04,C:1},star:1.05,form:.55,spend:.7,act:.93,sp:.4,cash:.95}},
 COY:{city:"El Paso",nick:"Coyotes",bg:"#e2725b",fg:"#ffffff",trim:"#fde68a",mono:"EP",ico:"paw",shape:"crest",gm:"L'opportunista",stile:"vive di avanzi: prende chi gli altri hanno appena tagliato o svalutato, e spende pochissimo",P:{p:.1,role:{G:1,F:1,C:1},star:.9,form:-.3,spend:.28,act:.7,sp:.15,cash:1.35}},
 COU:{city:"Boulder",nick:"Cougars",bg:"#a855f7",fg:"#ffffff",trim:"#fde68a",mono:"B",ico:"paw",shape:"shield",gm:"La solitaria",stile:"non tratta quasi con nessuno: la squadra se la fa da sola, al draft e al mercato libero",P:{p:.25,role:{G:1,F:1.05,C:1},star:1.1,form:.1,spend:.72,act:.25,sp:.5,cash:1}},
 TOR:{city:"Amarillo",nick:"Bulls",bg:"#dc2626",fg:"#ffffff",trim:"#f8fafc",mono:"A",ico:"bolt",shape:"shield",gm:"Il toro",stile:"testa bassa e carica: stelle, tutto sul presente e zero pazienza",P:{p:.92,role:{G:1,F:1.02,C:1.03},star:1.27,form:.2,spend:.96,act:.85,sp:.6,cash:.72}}};
const ALL=Object.keys(T16);
ALL.forEach(t=>{const x=T16[t];x.name=x.city+" "+x.nick;{const n=parseInt(x.trim.slice(1),16),l=(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255;x.acc=l<.3?x.bg:x.trim}});
const TM=new Proxy(T16,{get:(o,t)=>o[t]||{name:"Free agent",nick:"FA",city:"",bg:"#334155",fg:"#fff",trim:"#94a3b8",acc:"#94a3b8",gm:"",stile:"",P:{p:0,role:{G:1,F:1,C:1},star:1,form:0,spend:.5,act:.5,sp:.3,cash:1}}});
/* maglie: casa chiara, trasferta col colore sociale */
const lumH=h=>{const n=parseInt(h.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
const KIT={};ALL.forEach(t=>{const x=T16[t];KIT[t]={C:{bg:"#f8fafc",fg:x.bg,trim:x.trim},T:{bg:x.bg,fg:lumH(x.bg)>.68?"#0b1220":"#ffffff",trim:x.trim}}});

/* ============ SALVATAGGI E STATO DELLA PARTITA ============ */
const LD_SAVES="dl_bdr_saves";let SAVE=null,G=null;/* G = stato della partita: {cfg,ds,base,mosse,cassa,aste,offerte,news,storia,sim} */
const SV=()=>{const x=ls(LD_SAVES);return x&&Array.isArray(x.list)?x:{cur:null,list:[]}};
const gKey=id=>"dl_bdr_"+id;
function gSave(){if(SAVE&&G)ls(gKey(SAVE.id),G)}
let ORD=[],ME=null,BOT=[],N=0;
function usaSalvo(id){const x=SV();SAVE=x.list.find(y=>y.id===id)||null;x.cur=SAVE?SAVE.id:null;ls(LD_SAVES,x);G=SAVE?(ls(gKey(SAVE.id))||null):null;
  if(SAVE&&!G){G={cfg:{n:8,teams:[],io:null,season:typeof STAGIONE_CORRENTE!=="undefined"?STAGIONE_CORRENTE:"26/27",k0:null,seed:Math.floor(Math.random()*1e9),anno:1},ds:null,base:null,mosse:[],cassa:[],aste:[],offerte:[],news:[],storia:[],sim:{last:null},chiusi:{}};gSave()}
  setOrd();RC={};WC={};SC=null;POC=null;if(typeof BDV!=="undefined")Object.assign(BDV,{k:null,open:null,pl:null,sq:null,fa:null,scelta:false,hk:null,stk:null,sqk:null,asta:null,tr:{b:BOT[0],dai:[],ricevi:[]}})}
function setOrd(){ORD=G&&G.cfg.teams&&G.cfg.teams.length?G.cfg.teams.slice():[];ME=G&&G.cfg.io&&ORD.includes(G.cfg.io)?G.cfg.io:null;BOT=ORD.filter(t=>t!==ME);N=ORD.length;NREG=N&&!NPO(N)?NT:DR_REG}
function svNuovo(){const x=SV();let i=x.list.length+1;while(x.list.some(y=>y.nome==="Dinastia "+i))i++;const id="b"+Date.now().toString(36);x.list.push({id,nome:"Dinastia "+i,ts:Date.now()});ls(LD_SAVES,x);usaSalvo(id);return id}

/* ============ GIOCATORI NBA (tutta la NBA: rose della lega + listone FA) ============ */
const PL={},LIST=[],BYNZ={};let DAYS=[],SIG="";
/* anno NBA (1 = rookie) e coefficiente GIOVANI della lega bot: in una dinastia chi è al 1°-2° anno e già produce vale più del valore Dreamers.
   Bonus: 1° anno 22% + fino al 40% secondo il PDK medio (da 10 a 25) + età; 2° anno 8% + fino al 20%; si riduce se il valore è già alto e dai 23 anni in su. */
function annoN(n){try{if(NBA_ANNO[n]){const y=NBA_STAG-NBA_ANNO[n];if(y>=1)return y}}catch(e){}try{if(isRookie(n))return 1}catch(e){}return null}
function gioV(p){const y=p.yr;if(y!==1&&y!==2)return 1;const a=p.age,g=p.g.length,av=p.avg||0,cl=x=>Math.max(0,Math.min(1,x));
  let b=y===1?.22+.40*(g>=5?cl((av-10)/15):.35):.08+.20*(g>=5?cl((av-14)/16):.3);
  b+=(a<=19?.06:a===20?.03:a===22?-.05:0)*(y===1?1:.5);if(a>=24)b*=.3;else if(a>=23)b*=.5;
  b*=Math.max(.35,Math.min(1,1.25-p.D0/2000));return 1+Math.max(0,b)}
function dVal(n){try{if(VALORI[n])return VALORI[n][1]}catch(e){}let v=null;try{v=faValStima(n)}catch(e){}if(v==null)try{v=valOf(n)}catch(e){}return v==null?100:v}
function addP(n,r,nba,nm,q){if(PL[n]){if(!PL[n].nba&&nba)PL[n].nba=nba;return PL[n]}const o={n,r:"GFC".includes(r)?r:"F",nba:nba||"",num:nm!=null&&nm!==""?String(nm):num(n),q0:q,g:[],byD:{}};PL[n]=o;LIST.push(o);BYNZ[nz(n)]=o;return o}
function initData(){
  for(const t in ROSTER)for(const p of ROSTER[t])addP(p[0],p[2],p[3],p[1],p[4]>0?p[4]:null);
  for(const x of FA)addP(x[0],x[2],x[1],x[3],null);
  rebuild()}
const mmss=s=>{const m=String(s||"0").split(":");return +m[0]+(+m[1]||0)/60};
function rebuild(){const o=oggiUS();let live=null;
  const s1=(TV.upd||"")+"|"+Object.keys(TV.box).length+"|"+o;
  /* notti live/provvisorie (oggi e ieri) dai dati live dell'app */
  const LV={};for(const d of[dAdd(o,-1),o]){try{if(typeof fantaLiveNotte==="function"){const x=fantaLiveNotte(d);if(x&&Object.keys(x).length)LV[d]=x}}catch(e){}}
  const sig=s1+"|"+JSON.stringify(LV).length;if(sig===SIG)return;SIG=sig;VC=null;RC={};WC={};SC=null;POC=null;
  LIST.forEach(p=>{p.g=[];p.byD={}});
  DAYS=Object.keys(TV.days).sort();
  for(const d of DAYS)for(const g of TV.days[d]){const B=g[7]&&TV.box[g[7]];if(!B)continue;const hw=g[3]>g[2];
    for(const[side,tm,op,win]of[["a",g[0],"@"+g[1],!hw],["h",g[1],g[0],hw]])for(const r of B[side]||[]){let p=BYNZ[nz(r[0])];if(!p){let ro="F";try{ro=ruoloDi(r[0])}catch(e){}p=addP(r[0],ro,tm,null,null)}if(!p.nba)p.nba=tm;
      const x={d,id:g[7],opp:op,tm,wl:g[5]==="F"?(win?"W":"L"):"",min:mmss(r[2]),pts:r[3],reb:r[6],ast:r[7],stl:r[8],blk:r[9],to:r[10],fgm:r[12],fga:r[13],tpm:r[14],tpa:r[15],ftm:r[16],fta:r[17],tit:r[1]?1:0,v:+r[19]||0,lv:g[5]==="L"};
      if(!p.byD[d]){p.g.push(x);p.byD[d]=x}}}
  for(const d in LV)for(const k in LV[d]){const y=LV[d][k],p=BYNZ[k]||BYNZ[nz(y.nm||k)];if(!p||p.byD[d])continue;const x={d,id:"lv"+d+p.nba,opp:y.opp||"",tm:p.nba,wl:"",min:+y.min||0,pts:y.pts||0,reb:y.reb||0,ast:y.ast||0,stl:0,blk:0,to:0,fgm:0,fga:0,tpm:0,tpa:0,ftm:0,fta:0,tit:0,v:+y.p||0,lv:!y.prov};p.g.push(x);p.byD[d]=x}
  for(const p of LIST){p.g.sort((a,b)=>a.d.localeCompare(b.d));p.avg=p.g.length?p.g.reduce((a,x)=>a+x.v,0)/p.g.length:null;p.best=p.g.length?Math.max(...p.g.map(x=>x.v)):null;p.last=p.g.length?p.g[p.g.length-1]:null;
    let a=25;try{a=eta(p.n)}catch(e){}p.age=a;p.D0=dVal(p.n);p.yr=annoN(p.n);p.gv=gioV(p);p.D=Math.round(p.D0*p.gv);
    /* quotazione di listone: quella Dunkest delle rose della lega; per gli altri stimata (circa metà del PDK medio, come le quotazioni vere) */
    if(p.q0)p.q=p.q0;else{let ref=p.avg;try{const f=FA.find(x=>x[0]===p.n),S=f&&f[4]||{},l=S["25/26"];if(l&&l[0]>=10){const g=p.g.length,w=g/(g+12);ref=ref==null?l[2]:w*ref+(1-w)*l[2]}}catch(e){}p.q=Math.max(4,Math.min(30,Math.round((ref||6)*.52*2)/2))}}
  normRef()}
/* le partite NBA di una squadra in una notte */
const GDAY={};function gOf(nba,d){const L=TV.days[d];if(!L)return null;for(const g of L)if(g[0]===nba||g[1]===nba)return g;return null}
const gSt=g=>g?g[5]:"S";
const gId=(g,d)=>g[7]||d+"_"+g[0]+g[1];
const oraIt=g=>g&&g[6]?String(g[6]).replace("+1"," (+1)"):"";

/* ============ VALORI: dinastia (VALORI dell'app) + rendimento Dreamers ============ */
function emax(v,n){const s=v.slice().sort((a,b)=>a-b),m=s.length;if(!m)return 0;if(m<n)return s[m-1];const C=(a,b)=>{if(b<0||b>a)return 0;let r=1;for(let i=1;i<=b;i++)r=r*(a-b+i)/i;return r};let t=0;const den=C(m,n);for(let i=1;i<=m;i++)t+=s[i-1]*C(i-1,n-1)/den;return t}
let VC=null,DREF=1000,CREF=40;
/* valore Dreamers del turno: la miglior partita attesa su 2 partite (un turno Dreamers = di solito 1-2 partite NBA) */
function val(n){if(!VC){VC={};LIST.forEach(o=>{const v=o.g.map(x=>x.v),k=v.length;let V=k?emax(v.slice(-25),2):0;if(k&&k<5){const f=FA.find(x=>x[0]===o.n),l=f&&f[4]&&f[4]["25/26"];const pr=l&&l[2]?l[2]*1.12:15;V=(k*V+(5-k)*pr)/5}if(!k){const f=FA.find(x=>x[0]===o.n),l=f&&f[4]&&f[4]["25/26"];V=l&&l[2]?l[2]*.9:5}VC[o.n]=Math.round(V*100)/100})}return VC[n]??0}
function normRef(){VC=null;const D=LIST.map(o=>o.D).sort((a,b)=>b-a).slice(0,30),C=LIST.map(o=>val(o.n)).sort((a,b)=>b-a).slice(0,30);DREF=D.reduce((a,b)=>a+b,0)/Math.max(1,D.length)||1000;CREF=C.reduce((a,b)=>a+b,0)/Math.max(1,C.length)||40;prezzi.c=null}
/* valore di mercato (0-100 circa): 60% valore dinastia, 40% rendimento Dreamers di oggi */
/* VALORE = quello del Dreamers originale (VALORI, aggiornati la domenica). mval = punti trade del calcolatore: (valore/1000)^esponente × 1000 */
const dv=n=>{const o=PL[n];return o?o.D:0};const tpt=v=>{try{return vtPts(v)}catch(e){return Math.pow(Math.max(0,v)/1000,1.4)*1000}};const CRP=()=>{try{return VAL_CR}catch(e){return 4.05}};
const mval=n=>{const o=PL[n];if(!o)return 0;return tpt(o.D)};
const injOut2=n=>{try{return injOut(n)}catch(e){return false}};
const trend=o=>{const v=o.g.map(x=>x.v);if(v.length<6)return 1;const l=v.slice(-5).reduce((a,b)=>a+b,0)/5,m=v.reduce((a,b)=>a+b,0)/v.length;return m>0?Math.max(.6,Math.min(1.5,l/m)):1};
/* come VALUTA un giocatore il GM bot b (il suo carattere) */
function bv(b,n){const o=PL[n];if(!o)return 0;const P=TM[b].P,w=Math.max(.15,Math.min(.75,.42+.25*P.p));
  let v=tpt(o.D);{const pr=(val(n)/CREF)/Math.max(.05,Math.pow(o.D/DREF,.85));v*=Math.pow(Math.max(.75,Math.min(1.25,pr)),Math.max(0,.15+.3*P.p))}
  const a=o.age;if(P.p<0){if(a<=22)v*=1+.22*-P.p;else if(a<=24)v*=1+.1*-P.p;else if(a>=30)v*=1-.3*-P.p;else if(a>=28)v*=1-.12*-P.p}
  else{if(a>=29)v*=1+.08*P.p;if(a<=21&&(o.yr||9)>2)v*=1-.12*P.p}
  v*=P.role[o.r]||1;if(P.star!==1)v=1000*Math.pow(Math.max(0,v)/1000,1+(P.star-1)*.4);
  if(P.form)v*=Math.pow(trend(o),P.form);
  if(injOut2(n))v*=1-.35*Math.max(0,P.p)+(b==="SHA"?.15:0);
  if(b==="BIS"&&a>=30)v*=1.06;if(b==="OWL"&&o.g.length&&a<=21)v*=1.08;if(b==="RAT"&&o.best)v*=Math.min(1.15,.92+o.best/400);if(b==="MUS"&&o.g.length>=8){const m=o.g.reduce((s,x)=>s+x.min,0)/o.g.length;v*=Math.min(1.08,.9+m/180)}
  if(b==="BAR"){const pr=prezzi()[n]||1;v*=Math.min(1.12,Math.max(.88,1+(mval(n)/Math.max(1,pr)/Math.max(.01,prezzi.avg||1)-1)/6))}
  return v}
/* quanto vale un credito per il bot (punti di valore per credito) */
function crv(b){const P=TM[b].P,pr=prezzi();let s=0,c=0;LIST.forEach(o=>{const p=pr[o.n];if(p>=8){s+=mval(o.n)/p;c++}});return(c?s/c:2)*P.cash}

/* ============ PREZZI DEL DRAFT (riferimento: valori Dreamers dell'app) ============ */
const dTetto=n=>BUDGET*(.355+.0085*(Math.max(4,n)-4));/* tetto di spesa per una stella, cresce col numero di squadre */
function prezzi(){if(prezzi.c)return prezzi.c;const P={},n=Math.max(4,N||8),TOP=[];["G","F","C"].forEach(r=>{const L=LIST.filter(o=>o.r===r).sort((a,b)=>mval(b.n)-mval(a.n)),q=DQ[r]*n,rep=L[q]?mval(L[q].n):0;L.forEach((o,i)=>{const w=Math.max(0,mval(o.n)-rep*.55);P[o.n]=w;if(i<q)TOP.push(w)})});
  /* curva piatta come in un'asta vera: i crediti di tutti (meno 1 a posto) divisi sui giocatori che finiranno nelle rose; */
  const W=TOP.reduce((a,x)=>a+x,0)||1,sc=(BUDGET*n-NROSA*n)/W;/* più squadre = più crediti a caccia delle stesse stelle: i primi costano di più (Wembanyama circa 105 a 4 squadre, 120 a 8, 137 a 16); sopra i 60 crediti la curva si schiaccia */
  const sq=Math.min(1,1.5/Math.pow(n,.46));Object.keys(P).forEach(k=>{let p=1+P[k]*sc;if(p>60)p=60+(p-60)*sq;P[k]=Math.max(1,Math.min(Math.round(BUDGET*.5),Math.round(p)))});{let s=0,c=0;LIST.forEach(o=>{if(P[o.n]>=8){s+=mval(o.n)/P[o.n];c++}});prezzi.avg=c?s/c:1;prezzi.top=Math.max(...Object.values(P))}return prezzi.c=P}


/* ============ LOGHI stile NBA: l'animale (o il simbolo) della franchigia sopra un pallone, con la scritta su un nastro ============ */
const FONT='font-family="Barlow Condensed,Arial Narrow,Impact,sans-serif" font-weight="800" font-style="italic"';
function shade0(h,q){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(q>=0?v*(1-q):v+(255-v)*-q))).toString(16).padStart(2,"0");return"#"+f(n>>16)+f(n>>8&255)+f(n&255)}
const D0="#0b1220";
/* o(...) = gruppo con il contorno scuro spesso (effetto adesivo NBA) */
const OL=(w,s)=>`<g stroke="${D0}" stroke-width="${w||6}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke">${s}</g>`;
const ART={
 /* orca che salta */
 ORC:(P,T,W,K)=>OL(6,`<path d="M22 132 L34 116 C44 82 82 52 128 50 C152 49 172 58 182 74 C174 82 158 86 142 86 C120 88 100 98 88 114 C80 126 70 134 56 136 L46 154 L40 134 Z" fill="${K}"/>
  <path d="M100 58 L88 18 C108 30 122 44 128 52 Z" fill="${K}"/>
  <path d="M62 128 C82 102 112 88 152 84 C142 96 114 100 92 116 C82 124 72 130 62 128 Z" fill="${W}"/>
  <path d="M122 86 C126 102 118 114 104 122 C102 106 108 94 122 86 Z" fill="${K}"/>`)+
  `<ellipse cx="152" cy="64" rx="13" ry="6" transform="rotate(-12 152 64)" fill="${W}"/><circle cx="168" cy="70" r="2.6" fill="${W}"/><path d="M182 74 C176 76 168 77 160 76" stroke="${W}" stroke-width="2" fill="none" opacity=".6"/>
  <path d="M60 64 C70 50 84 42 98 38" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`,
 /* cometa: pallone in fiamme */
 COM:(P,T,W,K)=>OL(6,`<path d="M18 150 C40 132 62 110 92 84 L112 112 C84 128 56 142 18 150 Z" fill="${T}"/><path d="M40 108 C62 92 80 80 96 72 L104 92 C84 98 64 104 40 108 Z" fill="${T}"/><path d="M62 150 C80 138 98 126 116 110 L124 124 C106 136 86 144 62 150 Z" fill="${T}"/>`)+
  `<path d="M36 140 C56 126 74 112 96 94 L106 108 C84 122 62 134 36 140 Z" fill="${W}" opacity=".85"/>`+
  OL(6,`<circle cx="128" cy="76" r="44" fill="#ea7a2a"/>`)+`<g fill="none" stroke="${D0}" stroke-width="3.2"><path d="M84 76 H172"/><path d="M128 32 V120"/><path d="M96 46 C112 62 112 90 96 106"/><path d="M160 46 C144 62 144 90 160 106"/></g><path d="M104 46 C116 38 132 36 146 40" stroke="#fff" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>
  <path d="M178 26 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z M30 40 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="${T}"/>`,
 /* barone: leone con la corona */
 BAR:(P,T,W,K)=>{let m="";for(let i=0;i<18;i++){const a=i/18*Math.PI*2-Math.PI/2,b=a+Math.PI/18,r1=66,r2=46;m+=`${i?"L":"M"}${(100+Math.cos(a)*r1).toFixed(1)} ${(94+Math.sin(a)*r1*.92).toFixed(1)} L${(100+Math.cos(b)*r2).toFixed(1)} ${(94+Math.sin(b)*r2*.92).toFixed(1)} `}
  return OL(6,`<path d="${m}Z" fill="${T}"/><path d="M100 44 C128 44 142 66 140 92 C138 116 122 138 100 142 C78 138 62 116 60 92 C58 66 72 44 100 44 Z" fill="#f3d9a4"/>`)+
  `<path d="M100 44 C88 60 86 78 100 90 C114 78 112 60 100 44 Z" fill="#e8c27c"/>
  <path d="M74 84 L92 88 L76 94 Z M126 84 L108 88 L124 94 Z" fill="${D0}"/><circle cx="84" cy="89" r="2.5" fill="${T}"/><circle cx="116" cy="89" r="2.5" fill="${T}"/>
  ${OL(4,`<path d="M88 106 L112 106 L100 120 Z" fill="${D0}"/><path d="M100 120 C96 130 84 132 80 126 M100 120 C104 130 116 132 120 126" fill="none" stroke="${D0}" stroke-width="3"/>`)}
  ${OL(5,`<path d="M70 40 L68 8 L84 22 L100 2 L116 22 L132 8 L130 40 Z" fill="${T}"/>`)}<circle cx="100" cy="26" r="5" fill="${P}"/><circle cx="80" cy="30" r="3.4" fill="${P}"/><circle cx="120" cy="30" r="3.4" fill="${P}"/>`},
 /* sciacallo di profilo */
 JAC:(P,T,W,K)=>OL(6,`<path d="M54 150 C50 118 56 96 68 80 L62 18 L90 56 L104 22 L112 62 C126 68 146 78 164 90 L184 100 C186 108 180 114 170 114 L136 116 C124 122 116 134 112 150 Z" fill="#a8a29e"/>`)+
  `<path d="M68 26 L84 54 L72 68 Z M104 34 L108 58 L98 56 Z" fill="${T}" opacity=".85"/><path d="M112 62 C128 70 148 80 166 92 L140 92 C126 90 116 84 110 76 Z" fill="#d6d3d1"/><path d="M60 150 C58 126 66 108 80 98 C88 112 96 130 98 150 Z" fill="#78716c"/>
  ${OL(3,`<path d="M108 80 L132 76 L122 88 Z" fill="${T}"/>`)}<circle cx="122" cy="81" r="2.2" fill="${D0}"/><circle cx="182" cy="102" r="5" fill="${D0}"/>
  <path d="M138 116 L146 110 L150 118 L158 110 L160 116" fill="${W}" stroke="${D0}" stroke-width="2"/>`,
 /* fenice */
 FIR:(P,T,W,K)=>OL(6,`<path d="M100 98 C80 86 60 60 54 22 C66 36 72 40 76 30 C80 48 86 52 92 44 C92 62 96 76 100 86 Z" fill="${T}"/><path d="M100 98 C120 86 140 60 146 22 C134 36 128 40 124 30 C120 48 114 52 108 44 C108 62 104 76 100 86 Z" fill="${T}"/>
  <path d="M100 98 C64 98 34 82 14 52 C34 60 42 58 44 50 C54 66 62 66 66 58 C72 74 80 78 88 74 C90 84 94 90 100 92 Z" fill="${P}"/><path d="M100 98 C136 98 166 82 186 52 C166 60 158 58 156 50 C146 66 138 66 134 58 C128 74 120 78 112 74 C110 84 106 90 100 92 Z" fill="${P}"/>
  <path d="M100 66 C112 66 116 80 114 96 C112 112 106 124 100 128 C94 124 88 112 86 96 C84 80 88 66 100 66 Z" fill="${T}"/><path d="M100 120 C92 132 86 144 74 154 C90 150 96 144 100 136 C104 144 110 150 126 154 C114 144 108 132 100 120 Z" fill="${P}"/>
  <path d="M100 48 C110 48 114 56 112 66 L100 78 L88 66 C86 56 90 48 100 48 Z" fill="${T}"/><path d="M100 64 L108 72 L100 84 L92 72 Z" fill="#fde68a"/>`)+
  `<circle cx="95" cy="60" r="2.4" fill="${D0}"/><circle cx="105" cy="60" r="2.4" fill="${D0}"/><path d="M100 36 C96 42 96 46 100 48 C104 46 104 42 100 36 Z" fill="${T}" stroke="${D0}" stroke-width="2.5"/>`,
 /* bisonte di fronte */
 BIS:(P,T,W,K)=>OL(6,`<path d="M58 66 C32 64 18 44 28 22 C34 38 44 48 64 50 Z" fill="#f5f5f4"/><path d="M142 66 C168 64 182 44 172 22 C166 38 156 48 136 50 Z" fill="#f5f5f4"/>
  <path d="M100 30 C134 30 156 52 156 84 C156 116 136 140 100 154 C64 140 44 116 44 84 C44 52 66 30 100 30 Z" fill="#5b3a1e"/>`)+
  `<path d="M100 30 C126 30 146 44 152 66 C138 54 124 50 116 58 C110 46 90 46 84 58 C76 50 62 54 48 66 C54 44 74 30 100 30 Z" fill="#3b2412"/>
  <path d="M60 64 C54 56 50 54 44 56 M140 64 C146 56 150 54 156 56" stroke="${D0}" stroke-width="3" fill="none"/>
  <path d="M70 84 L90 90 L72 96 Z M130 84 L110 90 L128 96 Z" fill="${T}" stroke="${D0}" stroke-width="2.5"/>
  ${OL(4,`<path d="M80 110 C80 100 120 100 120 110 C122 124 112 132 100 132 C88 132 78 124 80 110 Z" fill="#8b6a4a"/>`)}<ellipse cx="91" cy="116" rx="4" ry="5" fill="${D0}"/><ellipse cx="109" cy="116" rx="4" ry="5" fill="${D0}"/>
  <path d="M84 134 C88 148 94 156 100 160 C106 156 112 148 116 134 C110 138 90 138 84 134 Z" fill="#3b2412" stroke="${D0}" stroke-width="3"/>`,
 /* alligatore con le fauci aperte */
 GAT:(P,T,W,K)=>OL(6,`<path d="M18 96 C34 70 72 56 116 58 L182 64 C190 70 186 80 176 80 L120 84 C88 88 58 96 34 110 Z" fill="${T}"/><path d="M34 116 C64 112 106 114 168 118 C178 122 174 132 164 132 L108 134 C76 136 50 132 26 124 Z" fill="${T}"/>
  <path d="M30 70 C42 54 58 48 72 50 C70 58 64 64 54 68 Z" fill="${T}"/>`)+
  `<path d="M120 84 L126 94 L132 84 L138 94 L144 83 L150 93 L156 82 L162 91 L168 81" fill="${W}" stroke="${D0}" stroke-width="2"/><path d="M108 118 L114 108 L120 118 L126 108 L132 118 L138 109 L144 118 L150 110 L156 118" fill="${W}" stroke="${D0}" stroke-width="2"/>
  <path d="M70 88 C90 92 108 96 120 98 C108 104 88 108 66 108 Z" fill="#7f1d1d" stroke="${D0}" stroke-width="3"/>
  ${OL(4,`<ellipse cx="78" cy="62" rx="14" ry="10" fill="${T}"/>`)}<path d="M70 62 C76 56 86 58 90 62 C84 66 76 66 70 62 Z" fill="#fde047" stroke="${D0}" stroke-width="2"/><path d="M80 58 L80 66" stroke="${D0}" stroke-width="2.4"/>
  <circle cx="174" cy="68" r="3" fill="${D0}"/><path d="M96 66 l6 -8 6 8 M112 64 l6 -8 6 8 M128 64 l6 -7 6 7" fill="none" stroke="${D0}" stroke-width="2.5" opacity=".7"/>`,
 /* mustang */
 MUS:(P,T,W,K)=>OL(6,`<path d="M118 26 C136 28 154 42 162 60 C166 70 174 76 186 78 C176 86 166 86 158 82 C166 96 178 104 190 106 C178 114 166 112 156 106 C162 122 170 134 182 142 C168 146 158 142 150 134 L150 156 L132 156 L126 40 Z" fill="${T}"/>
  <path d="M150 156 C152 120 146 80 132 50 C128 40 124 32 118 26 L114 6 L104 26 C92 30 80 40 70 52 C58 66 46 82 38 96 C34 104 36 114 46 118 C56 120 64 116 72 110 C82 104 92 102 98 108 C104 116 108 132 108 156 Z" fill="#8b5a2b"/>`)+
  `<path d="M104 26 C96 34 92 42 92 50 C98 44 104 40 112 38 M108 28 C104 36 104 44 106 50" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M86 56 L104 52 L96 64 Z" fill="${W}" stroke="${D0}" stroke-width="2.5"/><circle cx="97" cy="56" r="2.6" fill="${D0}"/>
  <ellipse cx="46" cy="104" rx="4" ry="3" fill="${D0}"/><path d="M46 116 C54 114 60 112 66 108" stroke="${D0}" stroke-width="2.5" fill="none"/>
  <path d="M66 72 C80 62 96 58 110 60 M118 70 C124 92 124 120 122 150" stroke="#b07a46" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>`,
 /* squalo che esce dall'acqua */
 SHA:(P,T,W,K)=>OL(6,`<path d="M20 150 C40 120 70 84 110 64 C130 54 152 50 176 54 C186 60 186 70 178 76 L160 82 C150 96 132 108 112 116 C88 126 60 138 40 156 Z" fill="#94a3b8"/>
  <path d="M100 70 L94 24 C112 40 124 54 128 60 Z" fill="#94a3b8"/><path d="M24 146 L4 136 L18 160 Z" fill="#94a3b8"/>`)+
  `<path d="M50 140 C76 120 106 104 140 94 L160 82 C150 96 132 108 112 116 C88 126 64 136 46 150 Z" fill="${W}"/>
  ${OL(3,`<path d="M134 80 C150 76 168 74 180 76 L162 98 C152 94 142 88 134 80 Z" fill="#7f1d1d"/>`)}<path d="M138 80 L142 86 L146 79 L150 85 L154 78 L158 84 L162 77 L166 83 L170 76" fill="${W}" stroke="${D0}" stroke-width="1.5"/><path d="M148 92 L152 86 L156 93 L160 88 L162 96" fill="${W}" stroke="${D0}" stroke-width="1.5"/>
  <path d="M150 60 L164 62 L156 68 Z" fill="${D0}"/><path d="M118 72 C116 80 112 86 106 90 M110 72 C108 80 104 86 98 90 M102 74 C100 80 96 86 90 90" stroke="${D0}" stroke-width="2.5" fill="none"/>
  <path d="M8 120 C24 116 36 124 52 118 M6 108 C18 104 30 110 40 106" stroke="${T}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 /* gufo */
 OWL:(P,T,W,K)=>OL(6,`<path d="M100 34 C140 34 162 64 160 104 C158 140 134 158 100 160 C66 158 42 140 40 104 C38 64 60 34 100 34 Z" fill="${P}"/><path d="M52 42 L40 6 L76 34 Z M148 42 L160 6 L124 34 Z" fill="${P}"/>`)+
  `<path d="M100 60 C110 46 134 42 148 56 C154 74 146 96 126 100 C112 102 104 92 100 84 C96 92 88 102 74 100 C54 96 46 74 52 56 C66 42 90 46 100 60 Z" fill="${T}" stroke="${D0}" stroke-width="4"/>
  ${OL(4,`<circle cx="76" cy="74" r="17" fill="${W}"/><circle cx="124" cy="74" r="17" fill="${W}"/>`)}<circle cx="78" cy="75" r="9" fill="#fbbf24"/><circle cx="122" cy="75" r="9" fill="#fbbf24"/><circle cx="79" cy="75" r="5" fill="${D0}"/><circle cx="121" cy="75" r="5" fill="${D0}"/><circle cx="81" cy="72" r="1.8" fill="#fff"/><circle cx="123" cy="72" r="1.8" fill="#fff"/>
  <path d="M60 56 L92 66 M140 56 L108 66" stroke="${D0}" stroke-width="5" stroke-linecap="round"/>
  ${OL(3,`<path d="M92 88 L108 88 L100 104 Z" fill="#f59e0b"/>`)}
  <path d="M70 118 l10 8 10 -8 M90 132 l10 8 10 -8 M110 118 l10 8 10 -8" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M62 160 l-4 10 M72 160 l0 10 M128 160 l0 10 M138 160 l4 10" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>`,
 /* serpente a sonagli che attacca */
 RAT:(P,T,W,K)=>{const body="M40 150 C20 130 30 106 56 104 C86 102 110 120 128 106 C146 92 132 72 112 74";
  return`<path d="${body}" fill="none" stroke="${D0}" stroke-width="32" stroke-linecap="round"/><path d="${body}" fill="none" stroke="${T}" stroke-width="22" stroke-linecap="round"/><path d="${body}" fill="none" stroke="${P}" stroke-width="10" stroke-dasharray="6 12" stroke-linecap="round"/>
  ${OL(6,`<path d="M40 150 L30 160 M34 156 L22 160" fill="none" stroke="#e7d4a8" stroke-width="8"/>`)}
  <path d="M40 152 C34 160 26 166 18 168" stroke="${D0}" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M40 152 C34 160 26 166 18 168" stroke="#e7d4a8" stroke-width="10" stroke-dasharray="4 3" fill="none"/>
  ${OL(6,`<path d="M100 78 C100 56 122 36 150 34 C170 34 184 44 186 54 L160 60 L184 74 C176 88 150 92 128 88 C114 86 102 84 100 78 Z" fill="${T}"/>`)}
  <path d="M160 60 L184 74 L162 66 Z" fill="#7f1d1d"/><path d="M168 56 L172 70 L176 58 Z M178 58 L180 68 L182 60" fill="${W}" stroke="${D0}" stroke-width="1.5"/>
  <path d="M136 46 L156 44 L146 54 Z" fill="#fde047" stroke="${D0}" stroke-width="2.5"/><path d="M146 44 L146 53" stroke="${D0}" stroke-width="2"/><path d="M120 50 C126 42 136 38 146 38" stroke="${P}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M186 76 l8 6 M186 76 l6 10" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>`},
 /* corsaro: teschio con bandana e sciabole incrociate */
 COR:(P,T,W,K)=>OL(6,`<path d="M30 160 L150 40 L160 30 L172 34 L168 46 L158 50 L40 166 Z" fill="${T}"/><path d="M170 160 L50 40 L40 30 L28 34 L32 46 L42 50 L160 166 Z" fill="${T}"/>`)+
  OL(6,`<path d="M100 36 C136 36 154 60 152 92 C150 108 142 116 134 120 L132 140 L68 140 L66 120 C58 116 50 108 48 92 C46 60 64 36 100 36 Z" fill="${W}"/>`)+
  `${OL(5,`<path d="M50 76 C56 48 78 34 100 34 C122 34 144 48 150 76 C130 66 70 66 50 76 Z" fill="${P==="#1f2937"?"#b91c1c":P}"/><path d="M150 70 C164 74 172 86 170 100 C164 92 158 88 150 86 Z" fill="${P==="#1f2937"?"#b91c1c":P}"/>`)}
  <circle cx="74" cy="48" r="3" fill="#fff"/><circle cx="96" cy="44" r="3" fill="#fff"/><circle cx="120" cy="46" r="3" fill="#fff"/>
  <path d="M68 90 C68 80 92 80 92 92 C92 102 70 104 68 90 Z M132 90 C132 80 108 80 108 92 C108 102 130 104 132 90 Z" fill="${D0}"/><path d="M100 102 L106 116 L94 116 Z" fill="${D0}"/>
  <path d="M74 126 V140 M86 126 V140 M100 126 V140 M114 126 V140 M126 126 V140 M68 126 H132" stroke="${D0}" stroke-width="3"/>`,
 /* roadrunner in corsa */
 ROA:(P,T,W,K)=>OL(6,`<path d="M40 52 C60 60 76 76 84 92 C96 82 112 72 126 66 C126 52 132 40 146 34 L138 20 L152 28 L150 14 L162 30 C170 32 176 38 178 44 L196 50 L178 56 C172 64 162 70 150 74 C150 96 136 116 112 122 C96 126 82 122 72 114 C56 104 44 82 40 52 Z" fill="#78716c"/>`)+
  `<path d="M150 74 C150 96 136 116 112 122 C100 124 90 120 84 114 C104 108 126 96 150 74 Z" fill="${W}"/><path d="M40 52 C54 64 66 80 72 98 C60 92 50 76 40 52 Z" fill="${P}"/><path d="M60 64 C70 76 76 90 78 104" stroke="${P}" stroke-width="4" fill="none"/>
  <path d="M154 34 C150 26 152 18 158 14 M146 34 C140 26 140 18 144 12" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="164" cy="42" r="6" fill="${W}" stroke="${D0}" stroke-width="2.5"/><circle cx="165" cy="42" r="3" fill="${D0}"/><path d="M152 46 C158 52 166 52 172 48" stroke="${T}" stroke-width="4" fill="none"/>
  ${OL(4,`<path d="M106 122 L96 152 L82 156 M96 152 L104 160 M122 118 L136 144 L150 140 M136 144 L134 156" fill="none" stroke="#f59e0b" stroke-width="5"/>`)}
  <path d="M6 96 H40 M14 112 H52 M24 128 H64" stroke="${T}" stroke-width="5" stroke-linecap="round"/>`,
 /* orso polare */
 POL:(P,T,W,K)=>OL(6,`<circle cx="56" cy="50" r="18" fill="${W}"/><circle cx="144" cy="50" r="18" fill="${W}"/><path d="M100 36 C140 36 164 66 162 102 C160 136 134 156 100 156 C66 156 40 136 38 102 C36 66 60 36 100 36 Z" fill="${W}"/>`)+
  `<circle cx="56" cy="50" r="9" fill="${T}"/><circle cx="144" cy="50" r="9" fill="${T}"/><path d="M60 128 C70 146 84 154 100 156 C116 154 130 146 140 128 C126 138 74 138 60 128 Z" fill="${T}" opacity=".7"/>
  <path d="M66 82 L88 88 L70 94 Z M134 82 L112 88 L130 94 Z" fill="${D0}"/><circle cx="76" cy="88" r="2" fill="#7dd3fc"/><circle cx="124" cy="88" r="2" fill="#7dd3fc"/>
  ${OL(4,`<ellipse cx="100" cy="118" rx="26" ry="20" fill="#f1f5f9"/>`)}${OL(3,`<path d="M88 106 C88 98 112 98 112 106 C112 114 104 118 100 118 C96 118 88 114 88 106 Z" fill="${D0}"/>`)}<path d="M100 118 V128 M100 128 C96 134 88 134 86 130 M100 128 C104 134 112 134 114 130" stroke="${D0}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M74 64 C82 58 90 56 96 58 M126 64 C118 58 110 56 104 58" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 /* barracuda */
 CUD:(P,T,W,K)=>OL(6,`<path d="M14 156 L30 124 L24 108 L46 118 C80 90 120 64 164 48 L190 40 C194 48 190 54 182 56 L168 64 C130 84 92 112 60 134 L54 158 L40 138 Z" fill="#94a3b8"/>
  <path d="M96 92 L92 66 L114 80 Z M110 104 L120 120 L100 114 Z" fill="#94a3b8"/>`)+
  `<path d="M40 138 C80 110 120 84 168 64 C130 84 92 112 60 134 Z" fill="${W}"/><path d="M60 110 C80 96 110 76 150 58" stroke="${P}" stroke-width="5" fill="none" stroke-dasharray="10 6"/>
  ${OL(3,`<path d="M170 50 L190 40 L192 48 C186 54 178 58 170 60 Z" fill="#7f1d1d"/>`)}<path d="M174 50 l2 5 3 -6 3 5 3 -6 2 5" fill="none" stroke="${W}" stroke-width="2"/>
  <circle cx="160" cy="52" r="5" fill="#fde047" stroke="${D0}" stroke-width="2"/><circle cx="161" cy="52" r="2" fill="${D0}"/><path d="M150 46 L166 44" stroke="${D0}" stroke-width="3" stroke-linecap="round"/>
  <path d="M6 132 C18 128 26 134 34 130 M4 118 C14 114 22 120 28 116" stroke="${T}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 /* rinoceronte alla carica */
 RHI:(P,T,W,K)=>OL(6,`<path d="M40 150 C30 120 34 88 56 68 C72 54 96 50 118 56 C128 52 136 46 142 40 L150 4 L162 46 C168 50 172 56 176 64 L186 60 L184 80 C186 94 180 108 166 114 C150 120 132 118 120 126 C110 134 108 144 110 154 Z" fill="#9ca3af"/>`)+
  `<path d="M150 4 L162 46 C156 46 150 44 144 40 Z" fill="${W}" opacity=".9"/><path d="M186 60 L184 80 L176 66 Z" fill="${W}" opacity=".9"/>
  ${OL(4,`<path d="M74 60 L70 34 L90 52 Z" fill="#9ca3af"/>`)}<path d="M76 54 L74 42 L84 52 Z" fill="${T}"/>
  <path d="M118 72 L138 70 L128 80 Z" fill="${T}" stroke="${D0}" stroke-width="2.5"/><circle cx="128" cy="74" r="2.4" fill="${D0}"/><path d="M114 66 L140 62" stroke="${D0}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M164 96 C170 98 176 96 180 92" stroke="${D0}" stroke-width="3" fill="none"/><path d="M168 86 l4 2" stroke="${D0}" stroke-width="3"/>
  <path d="M60 90 C70 100 74 116 70 132 M88 84 C96 96 98 110 94 124" stroke="#6b7280" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M8 104 H34 M4 120 H30 M10 136 H36" stroke="${T}" stroke-width="5" stroke-linecap="round"/>`,
 /* drago */
 DRA:(P,T,W,K)=>OL(6,`<path d="M36 152 C28 112 46 78 82 64 L66 26 L98 50 L104 16 L126 54 C152 58 178 78 188 102 L162 104 L178 120 L150 122 C140 138 122 144 106 142 C96 152 78 158 58 158 Z" fill="#16a34a"/>`)+
  `<path d="M66 26 L98 50 L84 60 Z M104 16 L126 54 L106 52 Z" fill="${T}"/><path d="M58 158 C78 152 96 146 106 142 C122 144 140 138 150 122 L128 126 C112 128 96 134 84 142 Z" fill="${T}" opacity=".9"/>
  <path d="M118 78 L146 80 L130 92 Z" fill="${T}" stroke="${D0}" stroke-width="2.5"/><ellipse cx="132" cy="84" rx="2.6" ry="5" fill="${D0}"/><path d="M112 70 L150 72" stroke="${D0}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="176" cy="100" r="2.6" fill="${D0}"/><path d="M150 122 L156 112 L162 122 L168 112 L172 120" fill="${W}" stroke="${D0}" stroke-width="2"/>
  <path d="M60 96 C70 104 74 118 70 134 M84 86 C92 98 94 110 90 124" stroke="#166534" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 /* kraken */
 KRA:(P,T,W,K)=>`<g fill="none" stroke-linecap="round"><path d="M70 108 C44 122 22 114 20 88 M82 118 C66 148 40 154 26 140 M100 122 C100 148 96 160 84 164 M118 118 C134 148 160 154 174 140 M130 108 C156 122 178 114 180 88" stroke="${D0}" stroke-width="21"/><path d="M70 108 C44 122 22 114 20 88 M82 118 C66 148 40 154 26 140 M100 122 C100 148 96 160 84 164 M118 118 C134 148 160 154 174 140 M130 108 C156 122 178 114 180 88" stroke="${T}" stroke-width="12"/></g>`+
  OL(6,`<path d="M56 94 C52 40 148 40 144 94 C144 114 126 124 100 124 C74 124 56 114 56 94 Z" fill="${T}"/>`)+
  `<path d="M70 70 C76 54 92 46 106 46" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M70 88 L92 94 L74 104 Z M130 88 L108 94 L126 104 Z" fill="${W}" stroke="${D0}" stroke-width="2.5"/><circle cx="82" cy="96" r="3" fill="${D0}"/><circle cx="118" cy="96" r="3" fill="${D0}"/>
  <g fill="${W}" opacity=".85"><circle cx="24" cy="100" r="3"/><circle cx="34" cy="142" r="3"/><circle cx="166" cy="142" r="3"/><circle cx="176" cy="100" r="3"/></g>`,
 /* scorpione */
 SCO:(P,T,W,K)=>OL(6,`<ellipse cx="96" cy="122" rx="30" ry="22" fill="${T}"/><circle cx="62" cy="116" r="17" fill="${T}"/>
  <circle cx="132" cy="108" r="13" fill="${T}"/><circle cx="150" cy="88" r="12" fill="${T}"/><circle cx="154" cy="64" r="11" fill="${T}"/><circle cx="142" cy="44" r="10" fill="${T}"/><path d="M136 40 C122 28 104 30 96 44 C108 40 120 44 130 52 Z" fill="${K}"/>
  <path d="M48 104 C34 96 26 80 30 64 C40 70 48 80 52 92 Z M30 64 C22 60 18 50 22 42 C30 46 34 54 34 62 Z" fill="${T}"/><path d="M52 132 C36 138 22 132 16 118 C28 116 40 120 50 126 Z M16 118 C8 116 4 108 6 100 C14 102 18 110 18 116 Z" fill="${T}"/>`)+
  `<path d="M74 142 L64 160 M92 146 L88 164 M110 144 L116 162 M124 136 L136 152" stroke="${D0}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="56" cy="112" r="2.6" fill="${D0}"/><circle cx="64" cy="108" r="2.6" fill="${D0}"/><path d="M82 110 C90 104 104 104 112 110 M80 124 C90 118 106 118 116 124" stroke="${D0}" stroke-width="2.5" fill="none" opacity=".55"/>`,
 /* pantera */
 PAN:(P,T,W,K)=>OL(6,`<path d="M44 40 L74 52 C90 46 110 46 126 52 L156 40 L152 80 C160 96 158 116 146 130 C134 146 116 154 100 154 C84 154 66 146 54 130 C42 116 40 96 48 80 Z" fill="${K}"/>`)+
  `<path d="M52 50 L70 58 L58 70 Z M148 50 L130 58 L142 70 Z" fill="${T}"/>
  <path d="M62 88 L90 96 L70 106 Z M138 88 L110 96 L130 106 Z" fill="${T}" stroke="${D0}" stroke-width="2"/><ellipse cx="78" cy="97" rx="2.4" ry="5" fill="${D0}"/><ellipse cx="122" cy="97" rx="2.4" ry="5" fill="${D0}"/>
  <path d="M90 116 L110 116 L100 128 Z" fill="${T}"/><path d="M100 128 V136 M100 136 C92 144 80 142 76 134 M100 136 C108 144 120 142 124 134" stroke="${W}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M84 138 L88 148 L92 139 M108 139 L112 148 L116 138" fill="${W}"/><path d="M58 118 L36 114 M58 126 L38 130 M142 118 L164 114 M142 126 L162 130" stroke="${W}" stroke-width="2" opacity=".7"/>`,
 /* condor */
 CON:(P,T,W,K)=>OL(6,`<path d="M100 76 C82 52 42 42 8 58 C28 64 38 74 42 88 C30 88 22 92 16 100 C34 98 48 102 58 110 C50 114 46 120 44 128 C58 120 74 118 88 122 L100 158 L112 122 C126 118 142 120 156 128 C154 120 150 114 142 110 C152 102 166 98 184 100 C178 92 170 88 158 88 C162 74 172 64 192 58 C158 42 118 52 100 76 Z" fill="${K}"/>
  <circle cx="100" cy="66" r="17" fill="${W}"/>`)+
  `<path d="M92 70 L108 70 L100 92 Z" fill="#f59e0b" stroke="${D0}" stroke-width="2.5"/><circle cx="92" cy="62" r="2.6" fill="${D0}"/><circle cx="108" cy="62" r="2.6" fill="${D0}"/>
  <path d="M84 82 C92 90 108 90 116 82" stroke="${W}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M30 70 C46 70 62 76 74 86 M170 70 C154 70 138 76 126 86" stroke="${W}" stroke-width="3" fill="none" opacity=".55"/>`,
 /* fenicottero */
 FLA:(P,T,W,K)=>`<path d="M92 118 C120 104 128 84 112 72 C96 60 96 42 114 36" fill="none" stroke="${D0}" stroke-width="22" stroke-linecap="round"/>`+
  OL(6,`<path d="M30 124 C36 100 70 92 100 100 C120 106 128 122 120 136 C108 152 60 152 30 124 Z" fill="${W}"/><circle cx="120" cy="36" r="14" fill="${W}"/><path d="M130 30 L162 38 C164 50 156 58 146 58 C146 48 140 44 130 44 Z" fill="${W}"/>`)+
  `<path d="M92 118 C120 104 128 84 112 72 C96 60 96 42 114 36" fill="none" stroke="${W}" stroke-width="11" stroke-linecap="round"/>
  <path d="M150 36 L162 38 C164 50 156 58 146 58 C148 50 150 44 150 36 Z" fill="${D0}"/><circle cx="122" cy="33" r="2.6" fill="${D0}"/>
  <path d="M40 124 C56 112 84 108 108 116 C96 130 64 136 40 124 Z" fill="#fbcfe8"/><path d="M84 146 V164 M84 164 L72 164 M100 144 L112 130 L112 164" stroke="${D0}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 /* yeti */
 YET:(P,T,W,K)=>OL(6,`<path d="M100 22 L114 40 L134 30 L138 52 L160 52 L154 74 L172 86 L158 102 L166 122 L146 128 L140 150 L120 142 L100 158 L80 142 L60 150 L54 128 L34 122 L42 102 L28 86 L46 74 L40 52 L62 52 L66 30 L86 40 Z" fill="${W}"/>`)+
  `<path d="M62 84 C62 62 138 62 138 84 C140 112 124 132 100 132 C76 132 60 112 62 84 Z" fill="#7dd3fc" stroke="${D0}" stroke-width="3.5"/>
  <path d="M70 84 L94 90 L74 98 Z M130 84 L106 90 L126 98 Z" fill="${W}" stroke="${D0}" stroke-width="2.5"/><circle cx="82" cy="91" r="2.8" fill="${D0}"/><circle cx="118" cy="91" r="2.8" fill="${D0}"/><path d="M66 78 L96 84 M134 78 L104 84" stroke="${D0}" stroke-width="4" stroke-linecap="round"/>
  <path d="M92 102 H108 L100 110 Z" fill="${D0}"/><path d="M80 116 H120 L114 126 H86 Z" fill="${D0}"/><path d="M86 116 L90 123 L94 116 M106 116 L110 123 L114 116" fill="${W}"/>`,
 /* elmo del titano */
 TIT:(P,T,W,K)=>OL(6,`<path d="M40 150 C34 96 60 52 110 48 C146 46 172 70 176 104 L178 150 L150 150 L146 116 L120 112 L118 150 Z" fill="${T}"/>
  <path d="M30 96 C30 46 70 14 122 18 C150 20 172 34 184 54 C160 44 136 42 112 46 C76 52 52 74 46 106 Z" fill="#dc2626"/>`)+
  `<path d="M122 96 L170 92 L172 104 L146 116 L120 112 Z" fill="${D0}"/><path d="M134 100 L158 98" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
  <path d="M56 140 C52 104 70 72 104 62" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/><path d="M118 150 L120 126 M150 150 L148 130" stroke="${D0}" stroke-width="2.5" opacity=".6"/>
  <path d="M44 84 C50 54 80 32 120 30 M36 92 C40 70 52 52 68 40" stroke="${D0}" stroke-width="2.5" fill="none" opacity=".45"/>`};
Object.assign(ART,{/* orca: testa che sfonda l'acqua, fauci aperte */
 ORC:(P,T,W,K)=>{let t="";for(let i=0;i<5;i++)t+=`M${(171-i*9.4).toFixed(1)} ${(63.5+i*5.2).toFixed(1)} l-8.4 4.6 l8.6 6.6z`;for(let i=0;i<3;i++)t+=`M${153-i*9} ${(110.4-i*4.7).toFixed(1)} l-8 -4.2 l8.4 -6.4z`;
  return OL(7,`<path d="M66 84 L46 16 C74 26 98 44 110 60 Z" fill="${K}"/>
  <path d="M34 160 C36 112 66 62 118 42 C146 31 170 34 182 50 L176 60 L118 92 L160 115 C150 136 136 150 126 160 Z" fill="${K}"/>`)+
  `<path d="M176 60 L118 92 L158 113 C144 100 148 78 176 60 Z" fill="#7f1d1d"/><path d="M126 95 C138 90 148 96 152 108 Z" fill="#f87171"/>
  <path d="M119 99 L160 115 C150 136 136 150 126 160 L84 160 C90 130 102 110 119 99 Z" fill="${W}"/><path d="M160 115 C150 136 136 150 126 160 L106 160 C124 146 138 130 146 110 Z" fill="#cbd5e1"/>
  <path d="${t}" fill="${W}" stroke="${D0}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M60 110 C74 76 100 54 132 44 C148 39 162 40 174 46 C158 44 144 47 128 54 C100 66 78 84 60 110 Z M60 30 C74 38 88 50 98 60 L84 62 Z" fill="#3b4a63"/>
  <ellipse cx="116" cy="67" rx="17" ry="7.5" transform="rotate(-27 116 67)" fill="${W}"/>
  <path d="M134 62 L156 52 L154 58 L138 67 Z" fill="${T}"/><path d="M138 67 L153 59 L149 67 Z" fill="${W}"/><circle cx="147" cy="64" r="2" fill="${D0}"/>
  ${OL(5,`<path d="M18 168 C20 148 34 140 44 146 C44 132 58 128 66 138 C72 148 80 152 92 152 C104 152 110 160 110 168 Z M118 168 C122 154 134 150 142 156 C148 146 162 146 168 154 C178 150 186 158 186 168 Z" fill="${T}"/><path d="M168 118 l5 9 l-8 2z M178 100 l4 7 l-7 1z M22 122 l6 8 l-9 1z" fill="${T}"/>`)}
  <path d="M30 162 C34 152 40 150 46 154 C50 144 58 144 62 150 C68 158 78 160 90 160 L92 168 L30 168 Z M128 166 C132 160 138 158 144 162 C150 156 158 156 164 162 L176 166 Z" fill="${W}"/>`},
 /* cometa: pallone in fiamme */
 COM:(P,T,W,K)=>OL(7,`<path d="M152 32 C122 16 88 22 62 42 L18 44 C40 56 50 66 54 76 L8 100 C34 102 50 108 60 116 L20 158 C54 152 78 144 96 134 L86 160 C122 152 152 132 168 104 Z" fill="#f97316"/>`)+
  `<path d="M140 40 C116 30 90 36 70 52 L40 56 C56 64 64 74 66 84 L32 102 C52 104 64 110 72 120 L46 146 C70 140 88 132 104 122 L100 142 C126 134 146 118 158 98 Z" fill="${T}"/>
  <path d="M130 52 C112 46 94 52 82 64 L66 68 C76 74 80 82 80 90 L60 100 C74 102 82 108 86 116 L74 130 C90 126 102 118 112 110 Z" fill="${W}"/>`+
  OL(7,`<circle cx="134" cy="78" r="42" fill="#f08a24"/>`)+
  `<path d="M168 54 C182 76 176 104 154 115 C140 122 122 122 108 112 C132 116 154 104 162 84 C166 74 168 64 168 54 Z" fill="#c2570c"/>
  <path d="M100 62 C106 48 120 40 136 40 C124 46 112 54 106 68 Z" fill="#fdba74"/>
  <g transform="rotate(32 134 78)" fill="none" stroke="${D0}" stroke-width="3.4"><path d="M92 78 H176 M134 36 V120 M104 49 C120 64 120 92 104 107 M164 49 C148 64 148 92 164 107"/></g>
  <path d="M150 50 C158 56 162 64 162 72" stroke="#fdba74" stroke-width="4" stroke-linecap="round" fill="none"/>
  ${OL(4,`<path d="M30 76 l10 -3 l-7 8z M44 128 l9 -6 l-4 9z M112 150 l10 -5 l-5 9z" fill="${T}"/>`)}
  <path d="M170 14 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z M34 24 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="${W}" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/>`,
 /* barone: leone con corona che ruggisce */
 BAR:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,sy=p=>"M"+p.concat(p.slice(1,-1).reverse().map(([x,y])=>[200-x,y])).map(q=>q.join(" ")).join("L")+"Z";
  return OL(7,`<path d="${sy([[100,30],[124,30],[134,42],[158,32],[158,54],[184,50],[172,76],[192,94],[174,102],[188,124],[166,126],[170,150],[146,144],[136,162],[100,162]])}" fill="#8a4513"/>`)+
  m(`<path d="M100 40 L130 40 L148 58 L154 84 L148 116 L134 142 L100 152 Z" fill="#5c2a0a"/>
  <path d="M158 32 L158 54 L146 46 Z M172 76 L192 94 L170 92 Z" fill="#b8651e"/>`)+
  OL(4,m(`<path d="M128 56 L146 40 L154 62 L140 70 Z" fill="#e9a23b"/>`)+`<path d="M100 44 L124 47 L141 68 L142 90 L129 112 L131 132 L117 152 L100 157 L83 152 L69 132 L71 112 L58 90 L59 68 L76 47 Z" fill="#f2b84b"/>`)+
  m(`<path d="M142 90 L129 112 L131 132 L122 145 C124 130 121 117 115 108 C128 104 137 97 142 90 Z" fill="#d18a26"/>
  <path d="M100 50 L109 52 L109 96 L100 99 Z" fill="#fcd97a"/>
  <path d="M103 85 L139 64 L137 80 L112 92 Z" fill="${D0}"/>
  <path d="M112 92 L136 81 L131 92 L116 96 Z" fill="${W}"/><circle cx="124" cy="89" r="2.8" fill="${D0}"/>
  <path d="M100 110 L110 108 C122 106 130 114 128 125 L100 126 Z" fill="${W}"/>
  <path d="M100 122 L124 124 C126 138 116 150 100 152 Z" fill="#7f1d1d" stroke="${D0}" stroke-width="2.5"/>
  <path d="M100 138 C108 136 114 140 112 148 L100 152 Z" fill="#f87171"/>
  <path d="M110 123 L121 124 L116 141 Z M105 151 L113 147 L110 136 Z" fill="${W}" stroke="${D0}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M100 96 L117 96 L108 108 L100 112 Z" fill="${D0}"/>`)+
  OL(5,`<path d="M68 42 L62 6 L84 22 L100 2 L116 22 L138 6 L132 42 Z" fill="${T}"/>`)+
  `<path d="M70 32 H130 L132 42 H68 Z" fill="${shade0(T,.25)}"/>
  <g stroke="${D0}" stroke-width="2"><circle cx="100" cy="24" r="5" fill="#dc2626"/></g>`},
 /* sciacallo di profilo che ringhia */
 JAC:(P,T,W,K)=>OL(7,`<path d="M52 162 L38 138 L54 130 L38 108 L56 102 L46 80 L60 74 L56 10 L88 50 L102 8 L118 56 C132 60 144 68 154 76 L180 82 C188 84 192 92 186 99 L176 100 L122 111 L166 128 C152 140 134 144 122 142 L116 162 Z" fill="#2b384d"/>`)+
  `<path d="M52 162 L38 138 L54 130 L38 108 L52 104 L66 122 L60 134 L80 138 L78 152 L98 148 L118 152 L116 162 Z" fill="${D0}"/>
  <path d="M62 24 L84 52 L68 68 Z M103 24 L111 54 L98 54 Z" fill="${shade0(T,-.3)}"/>
  <path d="M118 56 C132 60 144 68 154 76 L180 82 L152 84 C140 76 128 68 114 64 Z M56 10 L62 24 L66 66 L60 74 Z M70 84 L86 84 L78 98 Z M82 106 L98 102 L92 118 Z" fill="#55657f"/>
  <path d="M176 100 L122 111 C112 116 104 124 98 134 C100 116 108 102 124 96 C142 90 162 90 180 92 Z" fill="#d9b98a"/>
  <path d="M122 113 L166 128 C152 140 134 144 122 142 C116 134 116 122 122 113 Z" fill="#d9b98a"/><path d="M166 128 C152 140 134 144 122 142 C136 140 150 134 158 125 Z" fill="#a8845a"/>
  <path d="M176 100 L122 111 L162 126 C154 118 156 108 176 100 Z" fill="#7f1d1d"/>
  <path d="M168 101 L159 103 L165 118 Z M154 104 L147 105.5 L151 113 Z M142 106.5 L136 108 L139 114 Z M157 124 L150 121.5 L154 109 Z M144 119.5 L138 117 L141 111 Z" fill="${W}" stroke="${D0}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M172 82 C184 80 192 88 188 96 C182 98 176 94 172 82 Z" fill="${D0}"/><circle cx="182" cy="87" r="1.8" fill="${W}"/>
  <path d="M148 84 L153 91 M158 85 L162 91" stroke="${D0}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M106 59 L146 72 L144 78 L112 70 Z" fill="${D0}"/>
  <path d="M116 71 L142 77 L128 85 Z" fill="#fde047" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/><circle cx="131" cy="78" r="2.6" fill="${D0}"/>`,
 /* fenice: testa e ali di fuoco */
 FIR:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
  return OL(7,m(`<path d="M96 132 C56 130 18 98 8 14 L28 50 L32 20 L48 60 L54 32 L66 68 L74 46 L86 84 Z" fill="#b91c1c"/>`))+
  m(`<path d="M96 126 C62 122 32 100 18 44 L30 64 L36 44 L50 72 L56 52 L68 78 L74 62 L86 90 Z" fill="#ef4444"/>
  <path d="M96 120 C72 116 50 102 36 74 L48 84 L54 72 L64 90 L70 78 L80 94 L88 98 Z" fill="${T}"/>
  <path d="M96 114 C82 110 70 104 60 94 L72 99 L80 101 L90 104 Z" fill="${W}"/>`)+
  OL(7,`<path d="M74 104 C72 130 86 150 100 164 C114 150 128 130 126 104 Z" fill="#b91c1c"/>
  <path d="M100 46 C84 36 78 18 86 2 C90 18 98 22 102 12 C108 26 116 30 120 22 C122 34 128 42 136 52 Z" fill="${T}"/>
  <path d="M76 112 L66 96 L76 90 L66 72 C70 54 86 44 102 42 C118 40 132 46 138 58 L136 82 C134 96 128 106 124 114 Z" fill="#c81e1e"/>`)+
  `<path d="M98 42 C90 34 86 24 88 14 C92 24 98 28 102 22 C106 32 114 36 122 42 Z" fill="${W}"/>
  <path d="M88 116 C88 134 94 148 100 156 C106 148 114 134 114 114 Z" fill="${T}"/><path d="M95 120 L100 146 L107 120 Z" fill="${W}"/>
  <path d="M76 112 L66 96 L76 90 L66 72 C68 64 72 58 78 54 C76 72 82 94 96 114 Z" fill="#7f1d1d"/>
  <path d="M96 48 C110 42 126 44 136 54 C122 50 108 52 98 56 Z" fill="#f87171"/>
  ${OL(4,`<path d="M120 84 L146 96 L124 104 Z" fill="#f59e0b"/><path d="M128 54 L168 68 C168 84 160 96 148 104 C150 92 142 82 124 80 Z" fill="${T}"/>`)}
  <path d="M168 68 C168 84 160 96 148 104 C150 94 148 86 142 80 C154 78 162 74 168 68 Z" fill="#f59e0b"/><path d="M140 62 l8 3 l-4 3z" fill="${D0}"/>
  <path d="M90 54 L134 61 L131 70 L98 66 Z" fill="${D0}"/><path d="M100 66 L130 70 L115 80 Z" fill="${W}" stroke="${D0}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="117" cy="71.5" r="2.6" fill="${D0}"/>`},
 /* bisonte frontale che carica */
 BIS:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,sy=p=>"M"+p.concat(p.slice(1,-1).reverse().map(([x,y])=>[200-x,y])).map(q=>q.join(" ")).join("L")+"Z";
  return OL(7,m(`<path d="M142 58 C162 62 176 48 174 14 C192 42 188 82 146 88 Z" fill="${T}"/>`)+
  `<path d="${sy([[100,10],[114,20],[126,13],[136,28],[150,26],[152,46],[164,50],[158,70],[168,90],[154,96],[158,114],[142,116],[134,140],[118,156],[100,162]])}" fill="#3b2414"/>`)+
  m(`<path d="M174 14 C192 42 188 82 146 88 L146 78 C174 74 182 50 174 14 Z" fill="#d9a95b"/>
  <path d="M142 58 L153 60 L155 87 L146 88 Z" fill="#8a6a48"/>
  <path d="M100 17 L112 26 L124 20 L130 34 L118 34 L110 44 L100 36 Z M152 46 L161 53 L156 68 L146 60 Z" fill="#65432a"/>
  <path d="M146 96 L164 100 L150 112 Z" fill="#24150b"/>`)+
  OL(4,`<path d="M100 60 C122 60 138 68 138 88 C138 106 130 122 126 134 C124 150 114 158 100 158 C86 158 76 150 74 134 C70 122 62 106 62 88 C62 68 78 60 100 60 Z" fill="#8a5a34"/>`)+
  m(`<path d="M138 88 C138 106 130 122 126 134 C120 124 120 112 124 104 C132 100 136 94 138 88 Z" fill="#5e3a1e"/>
  <path d="M100 52 L134 56 L130 72 L120 64 L114 80 L106 68 L100 78 Z" fill="#24150b"/>
  <path d="M104 89 L137 76 L135 88 L110 98 Z" fill="${D0}"/>
  <path d="M112 97 L133 89 L128 98 L116 101 Z" fill="${W}"/><circle cx="123" cy="95.5" r="3" fill="#b91c1c"/>`)+
  `<path d="M100 118 C116 118 128 124 128 138 C128 152 114 160 100 160 C86 160 72 152 72 138 C72 124 84 118 100 118 Z" fill="#24150b" stroke="${D0}" stroke-width="2.5"/>
  <path d="M82 126 C92 121 108 121 118 126 C108 125 92 125 82 126 Z" fill="#8a6a48"/>`+
  m(`<ellipse cx="113" cy="140" rx="7" ry="4.5" transform="rotate(-20 113 140)" fill="${D0}" stroke="#8a6a48" stroke-width="1.5"/>`)},GAT:(P,T,W,K)=>{const g="#4f7420",gl="#8fb03c",gd="#2e4712",y2=shade0(T,.28);let tu="",tl="";
  for(let i=0;i<7;i++){const x=90+i*13.5,y=100-.396*(x-74);tu+=`M${(x-5).toFixed(1)} ${(y+2).toFixed(1)} L${(x+5).toFixed(1)} ${(y-2).toFixed(1)} L${(x+1).toFixed(1)} ${(y+(i==6?18:12)).toFixed(1)} Z `}
  for(let i=0;i<6;i++){const x=97+i*13.5,y=100+.235*(x-74);tl+=`M${(x-5).toFixed(1)} ${(y-1).toFixed(1)} L${(x+5).toFixed(1)} ${(y+1).toFixed(1)} L${x.toFixed(1)} ${(y-(i==5?16:11)).toFixed(1)} Z `}
  return OL(7,`<path d="M24 92 L6 80 L26 76 Z M30 72 L16 54 L38 58 Z M44 54 L36 34 L56 46 Z" fill="${gd}"/>
  <path d="M20 110 C24 132 40 148 62 152 C100 158 142 154 172 144 C184 140 186 128 176 124 L74 100 Z" fill="${T}"/>
  <path d="M74 100 L180 58 L176 124 Z" fill="#7a1616"/>
  <path d="M20 110 C16 80 30 54 58 46 C60 28 76 18 90 24 C98 28 101 38 100 46 C118 44 140 40 156 34 C166 26 180 28 186 37 C191 46 188 55 180 58 L74 100 L50 118 Z" fill="${g}"/>`)+
  `<path d="M20 110 C24 132 40 148 62 152 C100 158 142 154 172 144 C180 141 184 134 182 129 C150 140 100 144 62 136 C44 132 30 122 24 108 Z" fill="${y2}"/>
  <path d="M74 100 L176 124 C150 122 120 116 96 110 Z" fill="${g}"/><path d="M92 104 C112 100 140 92 166 96 C160 108 150 114 140 114 Z" fill="#e2506a"/>
  <path d="M50 118 L74 100 L180 58 C186 55 189 49 188 43 C160 60 110 76 66 92 C50 98 34 104 21 104 Z" fill="${gd}"/>
  <path d="M100 51 C120 49 142 45 158 39 C166 33 176 33 181 38 C160 46 130 54 100 57 Z M34 70 C40 60 48 54 58 51 L60 57 C50 60 42 66 37 74 Z" fill="${gl}"/>
  <g stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"><path d="${tu}${tl}" fill="${W}"/></g>
  <path d="M66 48 L98 37 C99 49 88 59 74 57 Z" fill="${T}" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="86" cy="47" rx="3" ry="7" transform="rotate(-18 86 47)" fill="${D0}"/><circle cx="80" cy="46" r="2" fill="${W}"/>
  <path d="M56 46 L98 26 L102 38 L62 54 Z" fill="${gd}" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="174" cy="41" rx="5" ry="3" transform="rotate(-20 174 41)" fill="${D0}"/>
  <g fill="${gd}"><circle cx="40" cy="88" r="4"/><circle cx="54" cy="78" r="4"/><circle cx="56" cy="94" r="3.5"/><circle cx="70" cy="72" r="3.5"/></g>`},
 MUS:(P,T,W,K)=>{const b="#9a5527",bl="#c9813f",bd="#5e2f12",md=shade0(T,.3);
  return OL(7,`<path d="M104 12 C82 18 62 26 40 18 C50 32 44 42 22 44 C40 54 36 66 14 74 C34 80 34 94 16 106 C36 104 40 118 28 134 C44 128 50 142 44 166 L80 166 C66 112 80 62 108 36 Z" fill="${W}"/>
  <path d="M78 46 L74 12 L98 40 Z" fill="${bd}"/><path d="M90 42 L100 30 L114 34 C130 44 148 66 160 88 C170 98 186 108 186 122 C186 136 176 144 164 142 C152 142 144 134 136 126 C128 130 120 133 113 133 C115 147 122 157 130 168 L52 168 C50 130 58 82 90 42 Z" fill="${b}"/>`)+
  `<path d="M113 133 C115 147 122 157 130 168 L84 168 C80 140 86 118 100 104 C100 118 104 128 113 133 Z M136 126 C144 134 152 142 164 142 C176 144 186 136 186 122 C180 132 168 134 158 130 C150 127 142 120 138 112 Z" fill="${bd}"/>
  <path d="M112 40 L112 38 L112 38 C126 46 142 66 154 86 C146 80 136 70 126 58 C116 50 106 44 96 38 Z M62 150 C60 118 68 86 86 60 C76 92 72 122 74 150 Z" fill="${bl}"/>
  <path d="M104 12 C82 18 62 26 40 18 C56 30 80 28 96 22 Z M36 50 C52 52 66 46 78 38 C66 56 54 66 30 70 C40 64 42 56 36 50 Z M34 86 C48 84 60 76 70 64 C62 88 52 102 30 110 C38 102 40 92 34 86 Z M42 120 C52 116 60 106 64 96 C60 122 62 146 66 166 L50 166 C54 146 52 128 42 120 Z" fill="${T}"/>
  ${OL(6,`<path d="M90 44 L92 4 L114 36 Z" fill="${b}"/>`)}<path d="M96 36 L96 16 L107 34 Z" fill="${bd}"/>
  <path d="M120 44 C134 54 148 72 160 90 C150 86 138 74 122 54 Z" fill="${W}"/>
  <path d="M112 62 L146 70 L140 84 C130 86 120 80 112 62 Z" fill="${D0}"/><path d="M124 71 L140 75 L138 81 C132 81 127 77 124 71 Z" fill="${W}"/><circle cx="135" cy="77" r="2.6" fill="${D0}"/>
  <path d="M106 54 L150 64 L148 72 L108 62 Z" fill="${bd}" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M168 112 C174 108 181 112 180 119 C176 123 169 121 168 112 Z" fill="${D0}"/><path d="M184 130 C176 132 168 130 160 126" stroke="${D0}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M120 100 C126 110 130 118 136 126" stroke="${bd}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
 SHA:(P,T,W,K)=>{const s="#52637a",sl="#8496ad",sd="#334155";let tu="",tl="";
  for(let i=0;i<6;i++){const x=120+i*10,y=100-.226*(x-112);tu+=`M${x-5} ${(y+1).toFixed(1)} L${x+5} ${(y-1).toFixed(1)} L${x+1} ${(y+12).toFixed(1)} Z `}
  for(let i=0;i<5;i++){const x=122+i*9.5,y=104+.35*(x-112);tl+=`M${x-4.5} ${(y-1.5).toFixed(1)} L${x+4.5} ${(y+1.5).toFixed(1)} L${x+1} ${(y-11).toFixed(1)} Z `}
  return OL(7,`<path d="M86 72 L74 16 C100 26 118 42 126 54 Z" fill="${s}"/><path d="M76 116 L40 150 L52 170 L104 136 Z" fill="${sd}"/>
  <path d="M10 170 C22 108 70 58 124 48 C154 43 180 50 192 68 C190 80 182 86 174 86 L112 102 L166 122 C170 134 162 142 150 144 C128 148 106 154 88 170 Z" fill="${s}"/>
  <path d="M112 102 L174 86 C174 100 172 112 166 122 Z" fill="#7a1616"/>`)+
  `<path d="M112 103 L166 122 C170 134 162 142 150 144 C128 148 106 154 88 170 L40 170 C52 140 80 114 112 103 Z" fill="${W}"/>
  <path d="M88 170 C106 154 128 148 150 144 C160 142 167 136 167 127 C150 138 110 142 70 170 Z" fill="#cbd5e1"/>
  <path d="M30 120 C50 86 86 62 126 55 C150 51 172 55 184 64 C160 58 136 60 112 68 C80 78 52 98 30 120 Z M84 66 L78 26 C92 34 104 44 112 54 Z" fill="${sl}"/>
  <path d="M112 102 L174 86 C182 86 190 80 192 68 C176 78 150 86 126 90 C116 92 108 96 104 100 Z" fill="${sd}"/>
  <path d="${tu}${tl}" fill="${W}" stroke="${D0}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M134 62 L162 68 L158 78 C148 80 140 74 134 62 Z" fill="${D0}"/><circle cx="153" cy="72.5" r="3" fill="${W}"/>
  <path d="M130 54 L166 62 L164 70 L132 62 Z" fill="${sd}" stroke="${D0}" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="182" cy="70" rx="3" ry="2" fill="${D0}"/>
  <g stroke="${D0}" stroke-width="3" fill="none" stroke-linecap="round"><path d="M86 86 C82 96 82 106 86 114"/><path d="M74 92 C70 102 70 112 74 120"/><path d="M62 100 C58 110 58 118 62 126"/></g>`},
 OWL:(P,T,W,K)=>{const b="#6b4a2f",bl="#a37a4c",bd="#3f2a18",c="#ead9b8";
  return OL(7,`<path d="M100 34 L58 6 C52 28 38 42 30 58 C12 82 10 122 28 152 L62 142 L100 162 L138 142 L172 152 C190 122 188 82 170 58 C162 42 148 28 142 6 Z" fill="${b}"/>`)+
  `<path d="M30 58 C12 82 10 122 28 152 L62 142 C46 124 40 96 44 70 Z M170 58 C188 82 190 122 172 152 L138 142 C154 124 160 96 156 70 Z" fill="${bd}"/>
  <path d="M100 34 L58 6 C56 20 50 30 44 40 C60 34 80 36 100 46 C120 36 140 34 156 40 C150 30 144 20 142 6 Z" fill="${bl}"/>
  <path d="M100 58 C84 40 56 40 46 62 C38 82 50 104 72 106 C86 107 96 100 100 90 C104 100 114 107 128 106 C150 104 162 82 154 62 C144 40 116 40 100 58 Z" fill="${c}" stroke="${D0}" stroke-width="3"/>
  <path d="M62 116 L72 126 L82 116 M118 116 L128 126 L138 116 M88 130 L100 142 L112 130" stroke="${bl}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g stroke="${D0}" stroke-width="3"><circle cx="72" cy="76" r="17" fill="${T}"/><circle cx="128" cy="76" r="17" fill="${T}"/></g>
  <circle cx="76" cy="78" r="8" fill="${D0}"/><circle cx="124" cy="78" r="8" fill="${D0}"/><circle cx="73" cy="75" r="2.6" fill="${W}"/><circle cx="121" cy="75" r="2.6" fill="${W}"/>
  <path d="M100 66 L50 34 L40 54 L92 82 Z M100 66 L150 34 L160 54 L108 82 Z" fill="${bd}" stroke="${D0}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M90 80 L110 80 L104 100 L100 108 L96 100 Z" fill="#f59e0b" stroke="${D0}" stroke-width="3" stroke-linejoin="round"/><path d="M100 80 L110 80 L104 100 L100 108 Z" fill="#c2740a"/>
  <g fill="${T}" stroke="${D0}" stroke-width="3" stroke-linejoin="round"><path d="M50 140 L44 162 L54 152 L60 166 L66 152 L76 162 L72 140 Z"/><path d="M128 140 L124 162 L134 152 L140 166 L146 152 L156 162 L150 140 Z"/></g>`},
 RAT:(P,T,W,K)=>{const s=shade0(T,-.28),sl=shade0(T,-.5),c="#f3e3b3",cd="#c9a65a",body="M52 108 C40 78 70 58 108 56",tail="M32 124 C18 104 20 82 30 66";
  return `<g fill="none" stroke-linecap="round"><path d="${tail}" stroke="${D0}" stroke-width="22"/><path d="${tail}" stroke="${s}" stroke-width="13"/>
  <ellipse cx="84" cy="128" rx="58" ry="22" stroke="${D0}" stroke-width="32"/><ellipse cx="84" cy="128" rx="58" ry="22" stroke="${s}" stroke-width="23"/>
  <ellipse cx="84" cy="124" rx="58" ry="22" stroke="${sl}" stroke-width="6" stroke-dasharray="16 14"/>
  <path d="${body}" stroke="${D0}" stroke-width="36"/><path d="${body}" stroke="${s}" stroke-width="27"/><path d="M62 104 C52 82 78 68 108 66" stroke="${c}" stroke-width="8"/>
  <path d="M40 104 C30 72 62 48 104 46" stroke="${sl}" stroke-width="6" stroke-dasharray="14 12"/></g>`+
  OL(5,`<ellipse cx="33" cy="58" rx="11" ry="7" fill="${c}"/><ellipse cx="37" cy="46" rx="10" ry="6.5" fill="${cd}"/><ellipse cx="41" cy="35" rx="8.5" ry="6" fill="${c}"/><ellipse cx="45" cy="25" rx="7" ry="5" fill="${cd}"/><ellipse cx="48" cy="16" rx="5" ry="4" fill="${c}"/>`)+
  OL(7,`<path d="M104 70 L128 76 L160 108 C144 114 122 108 108 94 C100 86 98 76 104 70 Z" fill="${c}"/>
  <path d="M122 68 L188 44 L160 108 Z" fill="#8f1d1d"/>
  <path d="M94 66 C90 40 112 20 142 20 C164 20 182 30 190 44 L150 60 L122 70 Z" fill="${s}"/>`)+
  `<path d="M94 66 L122 70 L190 44 C189 42 188 41 187 40 C162 51 124 64 94 62 Z" fill="${c}"/><path d="M108 94 C122 108 144 114 160 108 L154 102 C140 104 124 100 112 88 Z" fill="${cd}"/>
  <path d="M104 40 C112 28 128 23 144 24 C158 25 170 29 178 35 C160 32 138 32 122 38 Z" fill="${sl}"/>
  <path d="M192 84 L178 92 L192 102 M178 92 C164 94 152 90 142 84" stroke="#e11d48" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g fill="${W}" stroke="${D0}" stroke-width="2.4" stroke-linejoin="round"><path d="M168 51 L178 47 C178 60 174 72 166 80 C168 70 168 60 168 51 Z"/><path d="M148 59 L156 56 C156 64 153 70 148 74 Z"/><path d="M142 94 L150 99 L149 84 Z"/></g>
  <path d="M124 40 L156 34 L154 46 C144 50 132 48 124 40 Z" fill="#f97316" stroke="${D0}" stroke-width="2.5"/><ellipse cx="143" cy="41" rx="2.4" ry="5.5" transform="rotate(-10 143 41)" fill="${D0}"/>
  <path d="M116 38 L160 26 L162 34 L120 44 Z" fill="${D0}"/><ellipse cx="178" cy="40" rx="3" ry="1.8" transform="rotate(-20 178 40)" fill="${D0}"/>`},
 COR:(P,T,W,K)=>{const r="#dc2626",rd="#991b1b",rl="#f87171",g1="#cbd5e1",g2="#94a3b8",
  sab=OL(6,`<path d="M42 130 C90 112 142 76 186 22 C188 58 150 106 54 148 Z" fill="#e2e8f0"/><path d="M38 144 L50 152 L30 166 L20 156 Z" fill="#92400e"/><path d="M30 122 L42 114 L66 150 L54 158 Z" fill="#f59e0b"/>`)+`<path d="M54 148 C150 106 188 58 186 22 C182 54 146 98 48 139 Z" fill="${g2}"/>`;
  return sab+`<g transform="matrix(-1 0 0 1 200 0)">${sab}</g>`+
  OL(7,`<path d="M146 50 L184 36 L174 58 L190 76 L150 68 Z" fill="${rd}"/>
  <path d="M54 72 C52 44 74 28 100 28 C126 28 148 44 146 72 C147 88 141 99 133 105 L130 126 C120 136 80 136 70 126 L67 105 C59 99 53 88 54 72 Z" fill="${W}"/>
  <path d="M50 66 C54 30 80 14 100 14 C122 14 146 30 150 66 C120 54 80 54 50 66 Z" fill="${r}"/>`)+
  `<path d="M146 72 C147 88 141 99 133 105 L130 126 C124 132 112 135 100 135 C112 128 120 118 122 104 C132 96 138 84 138 66 Z" fill="${g1}"/>
  <path d="M50 66 C80 54 120 54 150 66 C149 58 147 51 144 45 C116 38 84 38 56 45 C53 51 51 58 50 66 Z" fill="${rd}"/>
  <path d="M66 34 C76 22 90 18 102 18 C92 22 80 28 72 40 Z" fill="${rl}"/><circle cx="118" cy="30" r="3.5" fill="${W}"/><circle cx="96" cy="32" r="3" fill="${W}"/><circle cx="134" cy="40" r="3" fill="${W}"/>
  <path d="M62 74 L94 84 L92 98 C82 104 66 98 62 74 Z M138 74 L106 84 L108 98 C118 104 134 98 138 74 Z M100 96 L92 112 L100 109 L108 112 Z" fill="${D0}"/>
  <circle cx="82" cy="90" r="3.2" fill="${r}"/><circle cx="118" cy="90" r="3.2" fill="${r}"/>
  <path d="M72 116 L128 116 L126 128 C116 134 84 134 74 128 Z" fill="${W}" stroke="${D0}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M83 116 V131 M94 116 V133 M106 116 V133 M117 116 V131" stroke="${D0}" stroke-width="2.6"/>`},/* roadrunner: testa di profilo con cresta */
 ROA:(P,T,W,K)=>`<g stroke-linecap="round" fill="none"><path d="M12 112 H42 M20 128 H48 M10 144 H44" stroke="${D0}" stroke-width="9"/><path d="M12 112 H42 M10 144 H44" stroke="${T}" stroke-width="4"/><path d="M20 128 H48" stroke="${W}" stroke-width="4"/></g>`+
  OL(7,`<path d="M96 56 L44 10 L70 46 L18 30 L60 60 L16 66 L62 78 L36 96 L84 88 Z" fill="#3a2a20"/>
  <path d="M52 160 C50 130 62 108 78 94 C74 84 76 70 86 60 C98 48 120 46 136 56 C144 62 148 70 148 78 L140 96 C134 106 126 112 120 122 C114 134 116 148 120 160 Z" fill="#7a5a40"/>
  <path d="M132 90 C148 92 166 100 180 110 C162 112 146 106 134 100 Z" fill="${T}"/>
  <path d="M136 58 C154 62 174 72 190 86 L186 93 L178 87 L146 86 L134 80 Z" fill="#fcd34d"/>`)+
  `<path d="M134 84 L164 87 L158 98 L134 92 Z" fill="#7f1d1d"/>
  <path d="M92 60 L58 30 L74 52 L40 44 L68 64 L42 70 L72 76 Z" fill="${T}"/>
  <path d="M52 160 C50 130 62 108 78 94 C76 110 74 134 80 160 Z" fill="#563d2b"/>
  <path d="M88 62 C100 50 120 48 134 58 C120 56 104 58 94 68 Z" fill="#a07c58"/>
  <path d="M138 98 C132 108 124 114 120 122 C114 134 116 148 120 160 L98 160 C98 136 106 114 122 100 Z" fill="#eadfc6"/>
  <path d="M110 74 C98 76 90 82 84 92 L98 92 C104 86 110 84 118 82 Z" fill="#38bdf8"/><path d="M98 92 C104 86 110 84 118 82 L116 88 C110 90 106 92 104 96 Z" fill="${T}"/>
  <path d="M98 56 L142 66 L138 74 L104 68 Z" fill="${D0}"/><path d="M108 68 L136 74 L128 84 L113 81 Z" fill="#fde047" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="125" cy="77" r="3.4" fill="${D0}"/><circle cx="126.5" cy="75.5" r="1.2" fill="#fff"/>
  <path d="M150 74 L160 76" stroke="${D0}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M66 120 l5 12 M82 128 l4 12 M64 142 l3 10 M104 128 l-2 12" stroke="#3a2a20" stroke-width="4" stroke-linecap="round" fill="none"/>`,
 /* orso polare che ruggisce */
 POL:(P,T,W,K)=>OL(7,`<path d="M84 46 C86 32 98 26 108 32 C116 38 114 48 108 52 Z" fill="#a9bcd4"/><path d="M28 160 C20 120 28 82 50 60 C46 46 52 34 64 32 C76 30 84 38 84 48 C98 42 114 42 126 50 C142 52 160 56 174 62 C184 64 188 72 184 80 L178 88 L168 128 C170 138 162 148 150 146 C138 146 126 144 118 148 C112 152 110 156 110 160 Z" fill="#e6eef7"/>`)+
  `<path d="M28 160 C22 130 26 100 42 74 C38 100 44 132 58 160 Z" fill="#a9bcd4"/>
  <path d="M110 160 C110 156 112 152 118 148 C126 144 138 146 150 146 C160 148 168 142 168 134 L150 134 C134 132 118 132 104 140 C92 146 84 152 80 160 Z" fill="#a9bcd4"/>
  <path d="M92 80 C96 96 104 108 118 112 L104 116 L112 128 L94 124 L96 138 L78 126 C80 110 84 94 92 80 Z" fill="#c9d6e6"/>
  <path d="M60 58 C74 46 100 44 124 52 C142 54 158 58 170 62 C150 62 134 62 120 60 C100 56 78 56 60 58 Z" fill="#fff"/>
  <circle cx="66" cy="45" r="7.5" fill="#7d93b2"/>
  <path d="M118 103 C138 96 158 91 178 88 L174 104 L168 128 C154 122 138 114 118 103 Z" fill="${D0}"/><path d="M124 104 C142 98 160 93 176 91 L172 106 L166 124 C152 118 138 112 124 104 Z" fill="#8f1d2c"/>
  <path d="M134 108 C146 108 158 114 165 123 C153 121 142 116 134 108 Z" fill="#f4728a"/>
  <g fill="#fff" stroke="${D0}" stroke-width="2" stroke-linejoin="round"><path d="M161 92 L172 90 L165 108 Z"/><path d="M135 98 L142 96 L139 105 Z"/><path d="M147 95 L154 94 L151 103 Z"/><path d="M146 116 L156 121 L153 103 Z"/></g>
  <path d="M168 58 C180 58 189 65 187 76 C183 81 176 81 172 76 C167 70 166 63 168 58 Z" fill="${D0}"/><path d="M172 62 C176 62 180 64 182 67" stroke="#64748b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M142 70 C148 75 151 82 151 89 M154 68 C160 73 162 79 162 86" stroke="#7d93b2" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M96 53 L138 63 L134 71 L102 65 Z" fill="${D0}"/><path d="M108 66 L133 71 L125 80 L112 77 Z" fill="${D0}"/><circle cx="121" cy="73" r="3" fill="${P}"/><circle cx="122.5" cy="71.5" r="1.2" fill="#fff"/>`,
 /* barracuda che scatta */
 CUD:(P,T,W,K)=>`<g transform="translate(-2 13)">`+`<path d="M16 92 C28 98 38 108 44 120 M30 122 C42 128 52 138 58 150 M70 112 C80 120 88 130 92 142" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>`+
  OL(7,`<path d="M40 46 L12 20 L26 51 L10 76 L40 60 Z" fill="#334e68"/><path d="M92 54 L106 28 L116 64 Z M54 46 L58 30 L70 48 Z" fill="#334e68"/><path d="M112 106 L98 134 L126 122 Z M64 74 L54 96 L80 86 Z" fill="#334e68"/>
  <path d="M36 46 C60 46 92 56 124 70 C150 78 174 94 190 110 L150 106 L128 106 L158 122 L186 132 C168 140 146 136 128 124 C104 104 80 74 38 60 Z" fill="#334e68"/>`)+
  `<path d="M40 55 C70 60 100 74 126 94 L128 106 L158 122 L186 132 C168 140 146 136 128 124 C104 104 80 74 40 58 Z" fill="#cbd5e1"/>
  <path d="M70 75 C92 96 112 116 130 125 C148 135 168 138 184 133 C166 133 148 128 134 120 C112 108 92 92 70 75 Z" fill="${W}"/>
  <path d="M58 50 C88 54 118 66 146 82" stroke="#6b8cae" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M64 61 l7 7 M82 68 l7 8 M100 78 l7 8" stroke="#334e68" stroke-width="5" stroke-linecap="round"/>
  <path d="M124 74 C117 86 119 98 128 106" stroke="${D0}" stroke-width="2.5" fill="none"/>
  <path d="M128 106 L156 106 L158 122 Z" fill="#7f1d1d"/>
  <g fill="#fff" stroke="${D0}" stroke-width="2" stroke-linejoin="round"><path d="M154 106 L162 107 L158 118 Z M165 107 L172 108 L169 116 Z M175 108 L181 109 L178 115 Z"/><path d="M160 122 L167 125 L165 112 Z M171 127 L177 129 L176 118 Z M179 130 L185 132 L184 119 Z"/></g>
  <path d="M130 75 L162 86 L159 93 L133 84 Z" fill="${D0}"/><circle cx="146" cy="91" r="6.5" fill="${T}" stroke="${D0}" stroke-width="2.5"/><ellipse cx="147" cy="91" rx="2" ry="4.5" fill="${D0}"/>`+`</g>`,
 /* rinoceronte che carica */
 RHI:(P,T,W,K)=>OL(7,`<path d="M22 160 C14 124 22 86 44 66 C34 52 32 38 38 26 C52 32 60 42 64 52 C70 50 78 50 84 52 C84 42 88 32 98 24 C106 34 108 46 106 58 C120 64 136 76 148 86 L176 92 C184 98 188 108 186 120 C186 132 180 140 170 142 C156 144 142 142 130 146 C120 150 114 154 112 160 Z" fill="#8b95a5"/>
  <path d="M116 68 C120 56 126 46 134 38 C136 52 138 64 140 80 Z" fill="#f1e9d2"/>
  <path d="M142 88 C150 60 162 34 180 12 C182 40 182 66 180 96 C166 100 152 96 142 88 Z" fill="#f1e9d2"/>`)+
  `<path d="M162 95 C170 70 177 40 180 12 C182 40 182 66 180 96 C174 98 168 97 162 95 Z" fill="#c9b98f"/><path d="M130 76 C132 62 133 50 134 38 C136 52 138 64 140 80 Z" fill="#c9b98f"/>
  <path d="M112 160 C114 154 120 150 130 146 C142 142 156 144 170 142 C180 140 186 132 186 122 C176 130 160 130 144 128 C122 126 100 134 92 160 Z" fill="#5f6b7c"/>
  <path d="M22 160 C16 126 22 92 42 70 C38 100 42 132 54 160 Z" fill="#5f6b7c"/>
  <path d="M60 60 C84 58 110 66 140 88 L152 98 C126 86 100 76 68 74 Z" fill="#b8c0cc"/>
  <path d="M42 36 C50 42 55 48 58 56 L48 62 C42 54 40 44 42 36 Z M96 34 C100 42 101 50 100 58 L90 56 C90 48 92 40 96 34 Z" fill="#5f6b7c"/>
  <path d="M66 84 C58 106 58 134 66 160 M88 104 C82 122 84 144 90 160" stroke="#5f6b7c" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M94 78 L134 90 L130 98 L100 91 Z" fill="${D0}"/><path d="M104 91 L130 97 L122 106 L109 103 Z" fill="${T}" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="119" cy="99" r="3" fill="${D0}"/><circle cx="120.5" cy="97.5" r="1.1" fill="#fff"/>
  <ellipse cx="174" cy="114" rx="5.5" ry="3.5" transform="rotate(-25 174 114)" fill="${D0}"/>
  <path d="M186 126 C176 133 162 134 146 131" stroke="${D0}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M150 104 C156 108 160 114 160 122" stroke="#5f6b7c" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 /* drago che sputa fuoco */
 DRA:(P,T,W,K)=>OL(7,`<path d="M100 48 C94 34 84 20 66 10 C72 26 78 40 86 52 Z" fill="#c9b98f"/>
  <path d="M58 74 L34 76 L48 92 L24 102 L42 114 L22 130 L44 136 Z" fill="${T}"/>
  <path d="M40 160 C32 124 40 92 58 72 C66 58 80 48 94 48 C106 48 114 52 122 58 C134 58 146 60 156 62 C166 62 174 70 172 80 L164 88 C148 90 130 94 114 102 L132 114 C142 118 150 122 154 130 C148 138 136 138 124 134 C112 134 104 142 100 160 Z" fill="#17595c"/>
  <path d="M88 54 C72 42 52 28 24 16 C36 36 52 54 70 66 Z" fill="#f1e9d2"/>
  <path d="M128 108 C150 98 172 106 190 94 C186 108 178 114 190 124 C176 124 170 132 178 148 C160 140 142 126 128 108 Z" fill="#f97316"/>`)+
  `<path d="M134 108 C152 104 168 108 182 102 C178 112 174 118 180 122 C168 124 164 130 168 138 C154 130 142 120 134 108 Z" fill="${T}"/><path d="M138 109 C150 108 160 110 168 110 C162 114 160 118 160 124 C150 120 144 114 138 109 Z" fill="${W}"/>
  <path d="M40 160 C34 128 40 98 56 76 C50 104 54 134 64 160 Z" fill="#0c3336"/>
  <path d="M100 160 C104 142 112 134 124 134 L116 124 C102 126 90 138 84 160 Z" fill="${T}"/><path d="M92 146 L108 150 M98 136 L113 141" stroke="${D0}" stroke-width="2.5"/>
  <path d="M96 94 L72 98 L88 106 L70 118 L94 120 L106 108 Z" fill="#0c3336"/>
  <path d="M66 70 C76 56 92 52 104 56 L112 62 C98 60 82 64 72 76 Z M124 62 C136 62 148 63 158 66 C148 68 136 68 126 68 Z" fill="#2f8f8a"/>
  <path d="M114 102 C130 94 148 90 164 88 L160 96 C146 98 132 102 122 106 Z" fill="#7f1d1d"/>
  <path d="M114 102 L132 114 C142 118 150 122 154 130 C148 138 136 138 124 134 L116 124 C126 128 136 128 144 126 C132 120 122 112 114 102 Z" fill="#0c3336"/>
  <g fill="#fff" stroke="${D0}" stroke-width="2" stroke-linejoin="round"><path d="M152 90 L162 88 L156 104 Z M138 93 L145 91 L142 101 Z M127 97 L133 95 L131 103 Z"/><path d="M136 116 L146 121 L144 105 Z"/></g>
  <path d="M100 56 L142 66 L138 73 L106 66 Z" fill="${D0}"/><path d="M110 67 L136 72 L128 81 L114 78 Z" fill="#fde047" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/><path d="M123 71 L125 79" stroke="${D0}" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="162" cy="71" rx="4" ry="2.5" transform="rotate(20 162 71)" fill="${D0}"/>
  <path d="M40 30 L60 46 M50 26 L68 42" stroke="#c9b98f" stroke-width="3" stroke-linecap="round"/>`,
 /* kraken */
 KRA:(P,T,W,K)=>{const t="M72 100 C40 96 22 76 26 50 C28 34 44 32 48 44 M128 100 C160 96 178 76 174 50 C172 34 156 32 152 44 M76 110 C54 130 26 128 16 106 M124 110 C146 130 174 128 184 106 M86 114 C78 140 58 154 36 146 M114 114 C122 140 142 154 164 146 M100 116 C96 134 108 144 102 158",a=shade0(T,.22),b=shade0(T,.5),c=shade0(T,-.6);
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${t}" stroke="${D0}" stroke-width="22"/><path d="${t}" stroke="${a}" stroke-width="14"/><path d="${t}" stroke="${c}" stroke-width="4.5" stroke-dasharray="0 10"/></g>`+
  OL(7,`<path d="M100 10 C134 10 154 40 148 74 C146 92 138 104 126 114 L74 114 C62 104 54 92 52 74 C46 40 66 10 100 10 Z" fill="${T}"/>`)+
  `<path d="M52 74 C48 52 54 32 68 20 C62 44 66 74 82 114 L74 114 C62 104 54 92 52 74 Z M148 74 C152 52 146 32 132 20 C138 44 134 74 118 114 L126 114 C138 104 146 92 148 74 Z" fill="${a}"/>
  <path d="M82 22 C92 16 106 16 116 22 C106 22 94 24 84 30 Z" fill="${c}"/>
  <path d="M90 40 l6 0 M106 34 l5 0 M98 52 l6 0 M84 54 l4 0 M114 50 l5 0" stroke="${b}" stroke-width="5" stroke-linecap="round"/>
  <path d="M56 66 L96 84 L100 96 L104 84 L144 66 L142 80 L104 100 L96 100 L58 80 Z" fill="${b}"/>
  <path d="M62 78 L96 90 L92 100 L72 96 Z M138 78 L104 90 L108 100 L128 96 Z" fill="#fde047" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M84 88 L86 98 M116 88 L114 98" stroke="${D0}" stroke-width="4" stroke-linecap="round"/><path d="M74 114 C84 108 116 108 126 114 Z" fill="${b}"/><path d="M60 30 C64 24 70 19 76 16" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M90 108 L100 114 L110 108" stroke="${D0}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`},/* scorpione: chele aperte, coda alzata */
 SCO:(P,T,W,K)=>`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M72 128 L46 126 L34 96 M128 128 L154 126 L166 96" stroke="${K}" stroke-width="21"/><path d="M66 138 L38 140 L24 158 M70 146 L50 156 L44 170 M134 138 L162 140 L176 158 M130 146 L150 156 L156 170" stroke="${K}" stroke-width="11"/><path d="M72 128 L46 126 L34 96 M128 128 L154 126 L166 96" stroke="#a83a16" stroke-width="13"/><path d="M66 138 L38 140 L24 158 M70 146 L50 156 L44 170 M134 138 L162 140 L176 158 M130 146 L150 156 L156 170" stroke="#a83a16" stroke-width="5"/><path d="M68 124 L48 121 L38 98 M132 124 L152 121 L162 98" stroke="#e07a3a" stroke-width="4"/></g>`+
  OL(6,`<path d="M22 92 C8 76 6 50 20 28 C22 44 28 56 37 62 C38 50 44 40 56 32 C66 54 62 80 50 94 C42 102 28 102 22 92 Z M178 92 C192 76 194 50 180 28 C178 44 172 56 163 62 C162 50 156 40 144 32 C134 54 138 80 150 94 C158 102 172 102 178 92 Z" fill="#a83a16"/>
  <circle cx="100" cy="102" r="15" fill="#a83a16"/><circle cx="98" cy="83" r="14" fill="#a83a16"/><circle cx="98" cy="64" r="13" fill="#a83a16"/><circle cx="100" cy="46" r="12" fill="#a83a16"/><path d="M88 34 C86 18 100 8 114 12 C126 16 130 28 126 38 C139 50 137 68 122 82 C125 66 120 54 110 48 C98 50 90 44 88 34 Z" fill="${T}"/>
  <path d="M66 114 C78 100 122 100 134 114 L142 136 C134 160 66 160 58 136 Z" fill="#a83a16"/>`)+
  `<path d="M58 136 C66 160 134 160 142 136 L138 126 C128 146 72 146 62 126 Z M24 92 C30 100 42 100 50 92 C58 82 62 66 60 50 C56 70 46 84 24 92 Z M176 92 C170 100 158 100 150 92 C142 82 138 66 140 50 C144 70 154 84 176 92 Z M87 91 A14 14 0 0 0 109 91 A19 19 0 0 1 87 91 Z M88 72 A13 13 0 0 0 108 72 A18 18 0 0 1 88 72 Z M91 53 A12 12 0 0 0 109 53 A16 16 0 0 1 91 53 Z" fill="#6b210c"/>
  <path d="M17 70 C13 58 15 46 19 38 C20 50 24 60 30 66 Z M183 70 C187 58 185 46 181 38 C180 50 176 60 170 66 Z M76 112 C88 106 112 106 124 112 L120 118 C108 112 92 112 80 118 Z M90 76 A11 11 0 0 1 106 76 A15 15 0 0 0 90 76 Z M91 58 A10 10 0 0 1 105 58 A14 14 0 0 0 91 58 Z M93 41 A9 9 0 0 1 107 41 A13 13 0 0 0 93 41 Z M94 26 C98 18 108 15 116 18 C108 19 102 23 98 31 Z" fill="#e07a3a"/>
  <path d="M68 122 L94 130 L92 137 L70 131 Z M132 122 L106 130 L108 137 L130 131 Z" fill="${K}"/><path d="M73 130 L91 135 C86 140 78 138 73 130 Z M127 130 L109 135 C114 140 122 138 127 130 Z" fill="#fde047"/><path d="M90 150 L96 144 L98 156 Z M110 150 L104 144 L102 156 Z" fill="${W}" stroke="${K}" stroke-width="2"/>`,
 /* pantera nera che ringhia */
 PAN:(P,T,W,K)=>`<path d="M100 22 C90 22 82 24 74 28 C68 12 46 8 36 24 C30 36 30 50 36 60 C26 76 22 92 28 108 L12 116 L30 124 C34 142 50 154 70 158 L100 162 L130 158 C150 154 166 142 170 124 L188 116 L172 108 C178 92 174 76 164 60 C170 50 170 36 164 24 C154 8 132 12 126 28 C118 24 110 22 100 22 Z" fill="#2b3350" stroke="${W}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/>
  <path d="M100 22 C90 22 82 24 74 28 C68 12 46 8 36 24 C30 36 30 50 36 60 C26 76 22 92 28 108 L12 116 L30 124 C34 142 50 154 70 158 L100 162 L130 158 C150 154 166 142 170 124 L188 116 L172 108 C178 92 174 76 164 60 C170 50 170 36 164 24 C154 8 132 12 126 28 C118 24 110 22 100 22 Z" fill="#2b3350" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M44 28 C40 36 40 46 44 54 C50 46 58 40 66 36 C62 26 50 22 44 28 Z M156 28 C160 36 160 46 156 54 C150 46 142 40 134 36 C138 26 150 22 156 28 Z" fill="${shade0(T,.45)}"/>
  <path d="M28 108 L16 114 L30 124 C34 142 50 154 70 158 L100 162 L130 158 C150 154 166 142 170 124 L184 114 L172 108 C168 126 156 140 140 146 L100 150 L60 146 C44 140 32 126 28 108 Z M40 60 C34 74 32 88 36 100 C40 86 48 76 58 70 Z M160 60 C166 74 168 88 164 100 C160 86 152 76 142 70 Z" fill="#141a2b"/>
  <path d="M100 26 C90 26 82 29 76 34 L86 60 L92 96 L108 96 L114 60 L124 34 C118 29 110 26 100 26 Z M52 104 C60 100 72 102 80 108 C70 108 60 110 54 116 Z M148 104 C140 100 128 102 120 108 C130 108 140 110 146 116 Z" fill="#55628a"/>
  <path d="M34 60 C56 62 80 72 96 90 L90 99 C76 88 58 83 42 84 Z M166 60 C144 62 120 72 104 90 L110 99 C124 88 142 83 158 84 Z" fill="${K}"/>
  <path d="M48 85 C64 85 78 90 88 97 C78 102 60 100 48 85 Z M152 85 C136 85 122 90 112 97 C122 102 140 100 152 85 Z" fill="#fde047"/><path d="M69 88 L74 90 L73 99 L69 98 Z M131 88 L126 90 L127 99 L131 98 Z" fill="${K}"/>
  <path d="M64 120 C76 112 90 116 100 116 C110 116 124 112 136 120 C140 138 128 154 100 156 C72 154 60 138 64 120 Z" fill="#7f1d1d" stroke="${K}" stroke-width="3"/><path d="M80 148 C88 134 112 134 120 148 C112 155 88 155 80 148 Z" fill="#fb7185"/>
  <path d="M68 119 L80 117 L76 142 Z M132 119 L120 117 L124 142 Z M80 152 L85 134 L91 154 Z M120 152 L115 134 L109 154 Z M84 117 L116 117 L113 124 L109 119 L105 125 L100 119 L95 125 L91 119 L87 124 Z" fill="${W}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M84 104 C78 106 72 110 68 114 M116 104 C122 106 128 110 132 114 M92 78 L100 84 L108 78" fill="none" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/><path d="M86 100 L114 100 L106 114 L94 114 Z" fill="${T}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`,
 /* condor: testa di profilo, collare, ali aperte */
 CON:(P,T,W,K)=>OL(6,`<path d="M100 96 C80 68 50 38 12 26 L22 48 L10 54 L24 70 L14 80 L30 92 L24 104 L44 112 L42 126 L64 126 C76 134 90 132 100 124 C110 132 124 134 136 126 L158 126 L156 112 L176 104 L170 92 L186 80 L176 70 L190 54 L178 48 L188 26 C150 38 120 68 100 96 Z" fill="#1b2233"/>`)+
  `<path d="M22 34 C52 46 78 70 96 98 L92 106 C74 80 52 58 26 44 Z M178 34 C148 46 122 70 104 98 L108 106 C126 80 148 58 174 44 Z" fill="#4a5878"/><path d="M34 96 L60 104 L58 116 L78 118 L64 126 L42 126 L44 112 Z M166 96 L140 104 L142 116 L122 118 L136 126 L158 126 L156 112 Z" fill="${W}" opacity=".9"/>`+
  OL(6,`<path d="M78 130 C72 106 68 84 74 66 C80 46 100 36 120 42 C132 46 138 54 140 64 L138 100 C132 110 130 120 130 130 Z" fill="#d9482f"/>
  <path d="M124 60 C142 52 166 57 176 74 C182 87 178 101 171 110 C169 99 163 93 154 91 C144 89 134 90 124 93 Z" fill="#f5e6b8"/>
  <path d="M58 134 L66 114 L78 124 L88 108 L100 120 L112 108 L122 124 L134 114 L142 134 L132 138 L138 154 L122 148 L114 164 L100 152 L86 164 L78 148 L62 154 L68 138 Z" fill="${W}"/>`)+
  `<path d="M76 128 C72 106 68 86 74 68 C76 90 84 110 96 122 Z" fill="#a3301c"/><path d="M82 58 C90 46 106 42 120 46 C108 46 96 52 88 62 Z" fill="#f58a6c"/>
  <path d="M124 93 L124 85 C140 81 158 84 168 92 C170 98 171 104 171 110 C169 99 163 93 154 91 C144 89 134 90 124 93 Z" fill="#d6b76e"/><path d="M128 64 C144 58 162 62 172 74 C160 67 144 66 129 70 Z" fill="${W}"/><path d="M124 95 C136 92 148 92 157 96 C150 104 136 106 124 104 Z" fill="#d6b76e" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="148" cy="75" r="2.4" fill="${K}"/>
  <path d="M84 62 L116 70 L114 78 L88 72 Z" fill="${K}"/><path d="M92 73 L112 78 C106 84 96 82 92 73 Z" fill="#fde047"/><circle cx="103" cy="78" r="2.4" fill="${K}"/>
  <path d="M62 154 L78 148 L86 164 L100 152 L114 164 L122 148 L138 154 L133 140 L122 138 L114 150 L100 140 L86 150 L78 138 L67 140 Z" fill="#b9c6d8"/>`,
 /* fenicottero cattivo: collo a S */
 FLA:(P,T,W,K)=>OL(7,`<path d="M96 118 C118 124 126 146 110 160 C90 168 66 167 50 162 C34 158 20 146 12 128 L34 132 L16 108 L42 118 L30 94 L60 110 C72 106 86 110 96 118 Z" fill="#f43f6e"/>`)+
  `<path d="M12 128 L34 132 L16 108 L42 118 L30 94 L46 104 L52 126 L40 126 L46 140 L26 140 Z" fill="${T}"/><path d="M50 162 C70 160 92 150 100 132 C112 140 118 150 110 160 C90 168 66 167 50 162 Z" fill="#be123c"/><path d="M52 112 C66 108 82 112 92 120 C78 116 64 118 54 124 Z" fill="#ff9db0"/>
  <g fill="none" stroke-linecap="round"><path d="M92 130 C132 120 138 90 108 80 C80 70 78 44 106 36" stroke="${K}" stroke-width="27"/><path d="M92 130 C132 120 138 90 108 80 C80 70 78 44 106 36" stroke="#f43f6e" stroke-width="16"/><path d="M96 134 C136 124 142 92 112 84" stroke="#be123c" stroke-width="5"/><path d="M104 74 C80 66 80 44 102 34" stroke="#ff9db0" stroke-width="4"/></g>`+
  OL(7,`<path d="M92 38 C92 20 106 10 124 12 C136 14 142 24 142 36 C142 50 130 60 114 60 C102 60 92 52 92 38 Z" fill="#f43f6e"/><path d="M126 20 C148 12 170 24 174 46 C177 64 166 78 152 86 L146 62 C146 52 138 48 126 50 Z" fill="${W}"/>`)+
  `<path d="M154 21 C168 28 176 42 174 58 C171 70 162 80 152 86 L146 62 C150 50 154 36 154 21 Z" fill="${T}"/><path d="M126 50 C138 48 146 52 146 62 L148 72 C142 60 136 55 126 55 Z" fill="#fbcfe8"/><path d="M97 30 C101 20 111 15 122 16 C113 19 106 24 102 34 Z" fill="#ff9db0"/>
  <path d="M98 24 L131 32 L129 41 L100 33 Z" fill="${K}"/><path d="M105 35 L128 41 C121 49 110 47 105 35 Z" fill="#fde047"/><circle cx="117" cy="41" r="2.8" fill="${K}"/><path d="M40 126 C56 122 76 126 90 138 C74 134 58 134 46 138 Z" fill="#ff9db0"/>`,
 /* yeti che urla */
 YET:(P,T,W,K)=>OL(7,`<path d="M100 6 L114 26 L136 10 L140 34 L168 24 L160 50 L188 54 L170 76 L190 96 L168 108 L180 132 L156 132 L154 158 L130 148 L100 166 L70 148 L46 158 L44 132 L20 132 L32 108 L10 96 L30 76 L12 54 L40 50 L32 24 L60 34 L64 10 L86 26 Z" fill="${W}"/>`)+
  `<path d="M20 132 L32 108 L10 96 L30 76 L40 100 L36 122 L52 126 L52 146 L72 140 L100 156 L128 140 L148 146 L148 126 L164 122 L160 100 L170 76 L190 96 L168 108 L180 132 L156 132 L154 158 L130 148 L100 166 L70 148 L46 158 L44 132 Z" fill="#a9bdd6"/>`+
  OL(4,`<path d="M100 54 C84 42 60 46 52 64 C46 80 50 100 58 112 C64 134 80 152 100 154 C120 152 136 134 142 112 C150 100 154 80 148 64 C140 46 116 42 100 54 Z" fill="#2f80c2"/>`)+
  `<path d="M58 112 C64 134 80 152 100 154 C120 152 136 134 142 112 C136 124 126 132 122 118 L78 118 C74 132 64 124 58 112 Z" fill="#1d5a94"/><path d="M60 62 C68 52 84 52 96 60 L100 98 L104 60 C116 52 132 52 140 62 C128 58 116 60 106 68 L100 76 L94 68 C84 60 72 58 60 62 Z" fill="#6db6e8"/>
  <path d="M66 54 L76 66 L84 52 L92 70 L100 54 L108 70 L116 52 L124 66 L134 54 L124 40 L76 40 Z" fill="${W}"/><path d="M62 52 L76 66 L84 52 L92 70 L100 54 L108 70 L116 52 L124 66 L138 52" fill="none" stroke="${K}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M52 70 L94 86 L92 94 L56 84 Z M148 70 L106 86 L108 94 L144 84 Z" fill="${K}"/><path d="M60 84 L90 93 C82 100 68 98 60 84 Z M140 84 L110 93 C118 100 132 98 140 84 Z" fill="${W}"/><circle cx="78" cy="93" r="3" fill="${K}"/><circle cx="122" cy="93" r="3" fill="${K}"/>
  <path d="M90 100 C94 96 106 96 110 100 L112 110 L88 110 Z" fill="#1d5a94"/><path d="M93 106 h4 M103 106 h4" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
  <path d="M70 118 C84 112 116 112 130 118 C134 138 122 150 100 150 C78 150 66 138 70 118 Z" fill="#0c2a4a" stroke="${K}" stroke-width="3"/><path d="M82 144 C88 132 112 132 118 144 C112 149 88 149 82 144 Z" fill="#e0465f"/>
  <path d="M74 117 L86 115 L82 136 Z M126 117 L114 115 L118 136 Z M84 147 L88 132 L94 149 Z M116 147 L112 132 L106 149 Z M89 115 L111 115 L109 121 L105 117 L100 122 L95 117 L91 121 Z" fill="${W}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>`,
 /* titano: elmo spartano di profilo */
 TIT:(P,T,W,K)=>OL(6,`<path d="M154 50 C152 26 124 8 90 10 C54 12 26 42 20 90 C18 112 20 130 28 146 L46 122 C44 98 52 72 68 56 C86 38 114 34 138 46 Z" fill="#dc2626"/>`)+
  `<path d="M28 146 L46 122 C44 98 52 72 68 56 C86 38 114 34 138 46 L142 40 C116 28 84 32 64 50 C44 68 36 96 38 122 Z" fill="#991b1b"/><path d="M30 80 C38 48 62 24 92 20 C70 30 50 50 42 82 Z" fill="#f87171"/><g fill="none" stroke="#7f1d1d" stroke-width="2.5"><path d="M56 28 L74 50 M36 52 L58 66 M24 84 L48 90 M22 116 L44 112 M92 12 L98 38 M126 16 L120 40"/></g>`+
  `<path d="M116 84 L160 88 L166 122 L154 152 L118 142 Z" fill="${K}"/>`+
  OL(6,`<path d="M50 156 C42 124 44 86 62 60 C80 36 118 30 142 46 C152 53 158 64 160 78 L168 124 L157 122 L150 94 L120 90 C114 98 116 108 124 112 L144 116 L154 156 L114 156 C106 148 100 140 98 130 L92 156 Z" fill="#9aa5b5"/>`)+
  `<path d="M50 156 C44 126 46 98 58 76 C58 104 66 132 82 156 Z M98 130 C100 140 106 148 114 156 L154 156 L150 140 C134 146 114 142 98 130 Z M150 94 L157 122 L168 124 L162 92 Z" fill="#5b6577"/><path d="M66 62 C84 40 116 36 140 50 C118 44 92 50 76 70 C66 84 62 100 62 116 C56 98 58 76 66 62 Z M124 112 L144 116 L147 128 C138 122 130 118 124 112 Z" fill="${T}"/>
  <path d="M104 86 C122 72 146 72 160 80 L161 90 C146 82 126 82 112 92 Z" fill="#3f4858"/><path d="M126 98 L148 102 L130 106 Z" fill="${W}"/><circle cx="92" cy="140" r="3" fill="#3f4858"/><circle cx="60" cy="140" r="3" fill="${T}"/>`,/* orso bruno che ruggisce, di fronte */
 BEA:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,sy=p=>"M"+p.concat(p.slice(1,-1).reverse().map(([x,y])=>[200-x,y])).map(q=>q.join(" ")).join("L")+"Z";
  const b=m(`<circle cx="146" cy="30" r="17" fill="#5e3616"/>`)+`<path d="${sy([[100,18],[122,20],[142,34],[154,58],[153,82],[164,96],[151,102],[158,118],[143,122],[136,140],[120,152],[100,156]])}" fill="#5e3616"/>`;
  return `<g stroke="${T}" stroke-width="13" stroke-linejoin="round">${b}</g>`+OL(7,`<path d="M14 166 L24 138 L56 122 L144 122 L176 138 L186 166Z" fill="#40230d"/>`+b)+
  m(`<circle cx="147" cy="31" r="8.5" fill="#2e1808"/>
  <path d="M153 82 L164 96 L151 102 L158 118 L143 122 L136 140 L120 152 C128 136 132 118 134 100 C142 96 150 90 153 82Z" fill="#40230d"/>
  <path d="M100 24 L120 26 L136 38 L126 46 L112 40 L100 44Z M150 134 L172 142 L176 152Z" fill="#84522a"/>
  <path d="M103 77 L141 55 L140 70 L114 85Z" fill="${D0}"/>
  <path d="M114 85 L139 71 L134 85 L119 89Z" fill="${T}"/><circle cx="127" cy="82" r="3" fill="${D0}"/>`)+
  OL(4,`<path d="M100 74 L112 76 C128 82 136 100 133 122 C130 142 116 154 100 156 C84 154 70 142 67 122 C64 100 72 82 88 76Z" fill="#e3bd85"/>`)+
  m(`<path d="M133 122 C130 142 116 154 100 156 L100 150 C114 146 124 136 126 116Z" fill="#b88a52"/>
  <path d="M100 80 L116 81 L110 96 L100 100Z" fill="${D0}"/>
  <path d="M100 106 L120 103 C126 122 120 144 100 148Z" fill="#7f1d1d" stroke="${D0}" stroke-width="2.5"/>
  <path d="M100 132 C110 130 115 137 112 144 L100 148Z" fill="#f87171"/>
  <path d="M110 104.5 L120 103 L117 122Z M104 147 L113 143 L109 127Z" fill="${W}" stroke="${D0}" stroke-width="1.5" stroke-linejoin="round"/>`)+
  `<path d="M100 100 V106" stroke="${D0}" stroke-width="2.5"/>`},
 /* tigre che ruggisce, di fronte */
 TIG:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,sy=p=>"M"+p.concat(p.slice(1,-1).reverse().map(([x,y])=>[200-x,y])).map(q=>q.join(" ")).join("L")+"Z";
  const b=`<path d="${sy([[100,20],[116,24],[128,22],[146,8],[160,32],[156,52],[168,66],[160,80],[178,88],[164,100],[176,114],[158,120],[160,136],[144,138],[130,152],[100,160]])}" fill="#e8610e"/>`;
  return `<g stroke="${W}" stroke-width="13" stroke-linejoin="round">${b}</g>`+OL(7,`<path d="M18 166 L30 142 L60 128 L140 128 L170 142 L182 166Z" fill="#c2500a"/>`+b)+
  m(`<path d="M160 80 L178 88 L164 100 L176 114 L158 120 L160 136 L144 138 L130 152 L100 160 L100 120 L130 104 L146 84Z" fill="${W}"/>
  <path d="M160 136 L144 138 L130 152 L100 160 V152 L126 144Z" fill="#cbd5e1"/>
  <path d="M132 28 L146 16 L154 34 L148 46Z" fill="#7c2d12"/>
  <path d="M100 22 L105 26 L100 48Z M112 28 L119 29 L111 50Z M124 30 L132 36 L120 54Z M164 72 L142 80 L160 86Z M172 92 L148 98 L166 104Z" fill="${T}"/>
  <path d="M108 72 L138 54 L140 62 L108 78Z" fill="${W}"/>
  <path d="M104 82 L140 61 L139 73 L114 88Z" fill="${D0}"/>
  <path d="M114 88 L138 74 L133 86 L119 90Z" fill="#fde047"/><circle cx="126" cy="84" r="2.6" fill="${D0}"/>`)+
  OL(4,`<path d="M100 92 L116 96 C130 100 136 114 132 128 L120 150 L100 156 L80 150 L68 128 C64 114 70 100 84 96Z" fill="${W}"/>`)+
  m(`<path d="M100 90 L114 91 L108 102 L100 105Z" fill="#f87171" stroke="${D0}" stroke-width="2"/>
  <path d="M100 110 L122 106 C128 124 120 146 100 150Z" fill="#7f1d1d" stroke="${D0}" stroke-width="2.5"/>
  <path d="M100 134 C110 132 115 139 112 146 L100 150Z" fill="#f87171"/>
  <path d="M110 107.5 L121 106 L118 128Z M104 149 L113 145 L110 129Z" fill="${W}" stroke="${D0}" stroke-width="1.5"/>`)},
 /* bulldog imbronciato con collare borchiato */
 BDG:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,sy=p=>"M"+p.concat(p.slice(1,-1).reverse().map(([x,y])=>[200-x,y])).map(q=>q.join(" ")).join("L")+"Z";
  return OL(7,m(`<path d="M128 22 L158 8 L180 30 L172 56 L150 40Z" fill="#8a5a2b"/>`)+
  `<path d="${sy([[100,12],[122,14],[142,26],[152,46],[156,70],[168,88],[166,108],[152,122],[130,128],[100,130]])}" fill="#cf9f63"/>`)+
  m(`<path d="M158 8 L180 30 L172 56 L162 30Z" fill="#5f3c1a"/>
  <path d="M100 17 L120 19 L134 29 L122 34 L100 30Z" fill="#e8c38c"/>
  <path d="M156 70 L168 88 L166 108 L152 122 L130 128 C140 116 148 100 146 82Z" fill="#a87742"/>
  <path d="M104 44 C110 39 118 40 126 46 M100 50 L104 57" stroke="#a87742" stroke-width="3" fill="none"/>
  <path d="M103 64 L136 46 L141 57 L116 71Z" fill="${D0}"/>
  <path d="M115 71 L139 59 L135 70 L121 74Z" fill="${W}"/><circle cx="127" cy="68" r="3" fill="${D0}"/>`)+
  OL(4,`<path d="M100 66 L112 68 C130 70 146 82 146 102 C146 116 134 124 122 120 L100 124 L78 120 C66 124 54 116 54 102 C54 82 70 70 88 68Z" fill="${W}"/>`)+
  m(`<path d="M146 102 C146 116 134 124 122 120 L100 124 V118 L120 114 C130 114 136 106 137 94Z" fill="#cbd5e1"/>
  <path d="M100 68 L116 69 C120 74 116 82 108 84 L100 86Z" fill="${D0}"/>
  <path d="M100 98 C112 98 124 104 129 116" stroke="${D0}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M110 100 L120 105 L114 88Z" fill="${W}" stroke="${D0}" stroke-width="1.6" stroke-linejoin="round"/>`)+
  `<path d="M100 86 V98" stroke="${D0}" stroke-width="3"/>`+
  `<g transform="translate(0 -7)">`+OL(5,`<path d="M32 158 L38 118 C64 138 136 138 162 118 L168 158Z" fill="#dc2626"/>`)+
  `<path d="M34 144 C70 160 130 160 166 144 L168 158 L32 158Z" fill="#991b1b"/>
  <path d="M44 138 l6 -13 l7 15z M68 147 l6 -14 l7 15z M93 150 l7 -14 l7 14z M119 148 l7 -15 l6 14z M143 140 l7 -15 l6 13z" fill="${T}" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/></g>`},
 /* ariete di tre quarti, corna a spirale */
 RAM:(P,T,W,K)=>OL(7,`<path d="M126 44 C134 18 174 14 186 46 C192 70 188 90 180 98 C180 82 172 62 158 54 C148 48 140 52 136 60Z" fill="#c9953f"/>
  <path d="M34 166 L44 134 L58 140 L62 118 L80 128 L120 120 L150 134 L160 146 L172 166Z" fill="${W}"/>
  <circle cx="70" cy="86" r="34" fill="#3b3350"/>
  <path d="M96 58 L104 46 L112 36 L121 43 L130 34 L138 46 L152 60 L156 82 L174 108 C180 122 174 136 160 138 L146 140 L128 132 L112 114 L100 92Z" fill="${W}"/>`)+
  `<path d="M150 27 L152 48 M171 33 L163 56 M185 56 L172 66 M188 80 L178 82" stroke="#6b4416" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M44 150 L60 144 L84 150 L120 140 L150 146 L162 150 L172 166 L34 166Z" fill="#cbd5e1"/>
  <path d="M100 92 L112 114 L128 132 L146 140 L160 138 C148 130 140 114 136 98 L120 84 L104 78Z" fill="#cbd5e1"/>
  <path d="M112 114 L128 132 L146 140 L160 138 C146 136 132 128 122 114Z" fill="#94a3b8"/>
  <path d="M164 110 L175 110 C180 122 174 134 164 137 L156 128Z" fill="#334155"/><path d="M168 122 l5 -2 l-2 5z" fill="${D0}"/>
  <path d="M163 137 L146 128 L136 131" stroke="${D0}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M106 66 L142 82 L140 91 L112 80Z" fill="${D0}"/>
  <path d="M114 81 L138 90 L123 96Z" fill="#fde047" stroke="${D0}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="126" cy="89.5" r="2.5" fill="${D0}"/>
  <path d="M148 80 L158 68 L159 78 L153 87Z" fill="${D0}"/>`+
  OL(4,`<path d="M100 88 L68 92 L84 104Z" fill="#cbd5e1"/>`)+`<path d="M95 91 L76 93 L85 100Z" fill="#94a3b8"/>`+
  OL(7,`<path d="M106 46 C92 30 60 26 40 42 C16 60 14 100 38 122 C60 142 96 138 108 112 C114 98 106 86 94 84 C100 96 94 110 80 114 C62 120 44 106 42 86 C40 68 54 54 72 56 C84 57 92 64 96 72Z" fill="#e2b565"/>`)+
  `<path d="M40 42 C16 60 14 100 38 122 C60 142 96 138 108 112 C96 128 66 132 46 116 C26 98 26 64 40 42Z" fill="#a8742c"/>
  <path d="M104 46 C92 32 62 28 44 42 C62 34 86 36 100 50Z" fill="${T}"/>
  <path d="M70 57 L69 31 M49 63 L37 51 M41 84 L20 84 M50 104 L37 117 M70 114 L70 134 M88 110 L98 126 M92 62 L101 42" stroke="#6b4416" stroke-width="2.5" stroke-linecap="round"/>`,/* pellicano di profilo, becco enorme, sguardo cattivo */
 PEL:(P,T,W,K)=>OL(7,`<path d="M20 165 C22 140 38 124 56 116 C54 104 56 94 62 86 C52 78 46 66 46 54 L20 60 L38 45 L16 32 L48 32 C56 18 74 10 92 12 C110 14 124 26 126 42 L122 76 C118 92 110 100 106 108 L112 112 C134 122 152 142 160 165 Z" fill="${W}"/>`)+
  `<path d="M46 54 L20 60 L38 45 L16 32 L48 32 L56 46 Z" fill="#cbd5e1"/>
  <path d="M106 110 C92 106 80 98 70 84 C72 100 78 114 88 124 L118 126 Z" fill="#cbd5e1"/>
  <path d="M20 165 C22 138 40 120 62 112 L72 126 L54 131 L64 142 L46 146 L56 156 L40 165 Z" fill="#64748b"/>
  <path d="M160 165 C152 142 134 122 112 110 L110 124 L126 131 L120 142 L136 148 L132 158 L146 165 Z" fill="#94a3b8"/>`+
  OL(6,`<path d="M106 62 C136 74 160 90 179 107 C172 140 136 148 116 128 C103 112 102 84 106 62 Z" fill="#fcd34d"/>
  <path d="M108 33 L124 32 C152 44 176 70 189 100 C191 109 184 114 179 107 C160 90 136 74 106 62 Z" fill="${T}"/>`)+
  `<path d="M179 107 C172 140 136 148 116 128 C138 136 158 128 167 98 Z" fill="#f59e0b"/>
  <path d="M114 78 C116 96 124 112 136 122 M131 86 C135 100 143 110 153 116" stroke="#d97706" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M122 37 C144 47 164 64 178 86 C158 68 140 57 118 48 Z" fill="${shade0(T,-.45)}"/>
  <path d="M179 107 C184 114 191 109 189 100 L181 93 L173 100 Z" fill="#7c2d12"/>
  <path d="M134 52 l10 5" stroke="${D0}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M64 27 L108 41 L106 50 L70 42 Z" fill="${D0}"/>
  <path d="M75 44 L105 50 L90 61 Z" fill="#fde047" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/><circle cx="91" cy="52.5" r="2.8" fill="${D0}"/>
  <path d="M60 22 C70 16 82 14 94 16 C82 18 72 22 64 30 Z" fill="#e2e8f0"/>`,
 /* mago: cappello a punta, barba bianca, sguardo torvo */
 WIZ:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,N="#312e81",N2="#1e1b4b";
  return OL(7,`<path d="M100 114 L60 116 L28 131 L14 165 H186 L172 131 L140 116 Z" fill="${N}"/>`)+
  `<path d="M140 116 L172 131 L186 165 L162 165 C160 146 152 128 140 116 Z" fill="${N2}"/>`+
  OL(5,`<path d="M64 64 H136 L134 106 L100 116 L66 106 Z" fill="#e8b48a"/>`)+
  `<path d="M64 64 H136 L135 86 H65 Z" fill="#b9805a"/>`+
  OL(6,`<path d="M100 112 L118 106 L128 88 L139 86 L147 114 L139 122 L147 141 L131 140 L130 156 L114 152 L100 167 L86 152 L70 156 L69 140 L53 141 L61 122 L53 114 L61 86 L72 88 L82 106 Z" fill="${W}"/>`)+
  `<path d="M139 122 L147 141 L131 140 L130 156 L114 152 L100 167 L86 152 L70 156 L69 140 C84 150 116 150 132 120 Z" fill="#cbd5e1"/>
  <path d="M88 122 L112 122 L100 134 Z" fill="#7f1d1d" stroke="${D0}" stroke-width="2"/>`+
  OL(4,m(`<path d="M100 112 C112 103 130 108 146 127 C128 126 112 129 100 123 Z" fill="${W}"/>`)+`<path d="M100 88 L112 108 L100 118 L88 108 Z" fill="#d99a6c"/>`)+
  `<path d="M100 88 L112 108 L100 118 Z" fill="#b9805a"/>`+
  m(`<path d="M109 100 L133 91 L131 101 L116 105 Z" fill="${T}" stroke="${D0}" stroke-width="1.5"/><circle cx="122" cy="99" r="2.8" fill="${D0}"/>`)+
  OL(4,m(`<path d="M102 94 L134 78 L147 84 L132 91 L108 101 Z" fill="${W}"/>`))+
  OL(7,`<path d="M54 56 L86 20 C100 6 128 2 152 10 L170 24 C152 22 140 26 134 34 L148 56 Z" fill="${N}"/>
  <path d="M12 68 C40 50 70 46 100 46 C130 46 160 50 188 68 C160 80 130 76 100 76 C70 76 40 80 12 68 Z" fill="${N}"/>`)+
  `<path d="M134 34 L146 52 L120 46 C122 32 130 20 152 10 L170 24 C152 22 140 26 134 34 Z" fill="${N2}"/>
  <path d="M64 44 L90 21 C98 14 108 11 118 10 C104 18 92 30 82 44 Z" fill="#4f46e5"/>
  <path d="M12 68 C40 78 70 74 100 74 C130 74 160 78 188 68 C160 63 130 65 100 65 C70 65 40 63 12 68 Z" fill="${N2}"/>
  <path d="M55 55 C80 47 122 47 147 55 L141 40 C120 33 84 33 66 42 Z" fill="${T}" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M90 33 H112 V55 H90 Z" fill="${shade0(T,-.5)}" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/><path d="M96 39 H106 V49 H96 Z" fill="${D0}"/>
  <path d="M136 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="${T}"/>`},
 /* elmo da cavaliere di tre quarti, pennacchio rosso */
 KNI:(P,T,W,K)=>OL(7,`<path d="M16 165 C18 140 40 126 66 124 L140 124 C162 126 182 140 184 165 Z" fill="#475569"/>
  <path d="M100 26 C92 8 64 2 42 14 C22 26 8 50 14 80 L25 75 L21 98 L33 93 L33 115 L44 108 C40 94 44 82 52 72 C50 54 62 38 84 36 Z" fill="${T}"/>`)+
  `<path d="M44 108 C40 94 44 82 52 72 C50 54 62 38 84 36 C62 30 42 44 38 62 C30 76 32 96 44 108 Z" fill="${shade0(T,.35)}"/>
  <path d="M88 16 C70 8 50 12 38 26 C52 20 70 20 84 26 Z" fill="${shade0(T,-.45)}"/>
  <path d="M26 44 C22 56 22 68 26 80 M34 30 C30 36 28 40 27 44" stroke="${shade0(T,.35)}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M16 165 C18 140 40 126 66 124 L74 138 C54 140 40 150 36 165 Z" fill="#334155"/>
  <path d="M140 124 C162 126 182 140 184 165 L170 165 C166 148 154 136 136 134 Z" fill="#94a3b8"/>`+
  OL(7,`<path d="M52 134 L46 72 C48 42 72 22 102 22 C130 22 150 38 156 60 L178 100 L152 114 L144 140 L100 150 Z" fill="#7b8ba3"/>`)+
  `<path d="M52 134 L46 72 C48 52 58 38 74 29 C66 54 68 104 80 144 Z" fill="#4b5a70"/>
  <path d="M96 28 C118 25 138 34 148 54 C134 44 116 38 94 38 Z" fill="#e2e8f0"/>
  <path d="M134 60 L178 100 L152 114 L144 140 L128 144 L132 110 Z" fill="#9fb0c6"/>
  <path d="M134 84 L176 99 L152 113 L134 108 Z" fill="#e2e8f0"/>
  <path d="M82 62 L134 58 L158 58 L168 80 L134 86 L86 84 Z" fill="${D0}"/>
  <path d="M132 22 L136 58 L134 110 L128 144" stroke="${D0}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
  <path d="M98 68 L126 66 L124 76 L104 78 Z M142 66 L158 65 L161 74 L144 77 Z" fill="${T}"/>
  <path d="M106 70 L120 69 L119 73 L108 74 Z M146 68 L155 68 L156 72 L147 73 Z" fill="#fde047"/>
  <path d="M96 100 V124 M108 100 V128 M120 100 V130 M142 104 V122 M152 106 V114" stroke="${D0}" stroke-width="4" stroke-linecap="round"/>
  <path d="M52 134 L100 150 L144 140 L142 150 L100 160 L54 144 Z" fill="#fbbf24" stroke="${D0}" stroke-width="2.5" stroke-linejoin="round"/>
  <g fill="#fbbf24" stroke="${D0}" stroke-width="1.5"><circle cx="64" cy="76" r="3.5"/><circle cx="66" cy="112" r="3.5"/><circle cx="94" cy="24" r="6"/></g>`,
 /* calabrone di fronte: ali aperte, pungiglione */
 HOR:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,A="#f59e0b";
  return OL(7,m(`<path d="M118 92 C146 92 172 104 182 126 C160 130 134 120 116 104 Z" fill="#cbd5e1"/>
  <path d="M116 78 C136 46 166 28 188 32 C192 58 174 86 138 96 Z" fill="#f1f5f9"/>
  <path d="M82 20 C72 6 54 6 40 20" fill="none" stroke-width="10"/>`)+
  `<path d="M100 84 L124 88 L136 106 L132 126 L118 144 L108 152 L100 167 L92 152 L82 144 L68 126 L64 106 L76 88 Z" fill="${T}"/>
  <ellipse cx="100" cy="82" rx="27" ry="19" fill="${T}"/>`)+
  m(`<path d="M116 78 C136 46 166 28 188 32 C170 44 150 62 136 86 Z" fill="${W}"/>
  <path d="M124 84 C142 66 162 50 184 40 M124 100 C142 104 160 112 176 122" stroke="#64748b" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M100 100 L122 96 L135 106 L133 118 L100 116 Z M100 126 L130 128 L120 142 L100 138 Z M100 66 L122 70 L126 84 L114 94 L100 96 Z" fill="${A}"/>
  <path d="M122 96 L135 106 L133 118 L124 117 Z M130 128 L120 142 L114 141 L121 128 Z" fill="#b45309"/>`)+
  `<path d="M100 167 L93 150 L107 150 Z" fill="#e2e8f0" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/>`+
  OL(6,`<path d="M100 12 L122 14 L142 30 L142 52 L126 72 L112 84 L88 84 L74 72 L58 52 L58 30 L78 14 Z" fill="${T}"/>`)+
  m(`<path d="M100 36 L110 44 L114 62 L108 74 L100 76 Z" fill="${A}"/>
  <path d="M108 48 L138 30 L141 52 L127 68 L113 62 Z" fill="${W}" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M104 50 L140 26 L141 38 L110 56 Z" fill="${D0}"/>
  <circle cx="124" cy="53" r="4.5" fill="#dc2626"/><circle cx="124" cy="53" r="2" fill="${D0}"/>
  <path d="M103 74 L117 68 L114 86 L104 94 Z" fill="${W}" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/>`)},/* canguro pugile: testa di profilo, orecchie dritte, guantoni alzati */
 KAN:(P,T,W,K)=>OL(7,`<path d="M72 48 C56 34 52 16 60 6 C76 14 88 30 90 44 Z M94 44 C88 28 94 12 108 4 C120 16 122 32 114 44 Z" fill="#c8823e"/>
  <path d="M18 166 C20 140 34 120 56 110 L60 80 C58 62 64 50 74 44 L112 40 C128 44 140 52 150 62 L176 74 C184 78 185 88 179 93 L171 100 C158 106 146 108 136 106 C130 114 128 124 132 132 C152 138 168 150 172 166 Z" fill="#c8823e"/>`)+
  `<path d="M72 40 C62 30 60 20 63 13 C73 20 81 30 84 42 Z M99 40 C95 28 99 18 107 11 C114 20 115 32 110 41 Z" fill="#f3c9a5"/>
  <path d="M56 110 L60 80 C59 68 61 58 66 52 C70 76 86 96 112 104 C104 118 104 134 110 150 L100 166 L18 166 C20 140 34 120 56 110 Z" fill="#96562a"/>
  <path d="M136 106 C130 114 128 124 132 132 C152 138 168 150 172 166 L108 166 C106 140 116 118 136 106 Z" fill="#f6dfb4"/>
  <path d="M84 46 L112 42 C128 46 140 54 150 64 L176 76 L150 75 C136 65 116 55 84 46 Z" fill="#e6ad68"/>
  <path d="M96 78 C108 90 124 92 141 88 C133 92 132 100 136 106 C120 106 104 96 96 78 Z" fill="#b06c30"/>
  <path d="M180 88 L171 100 C158 106 146 108 136 106 C130 99 133 90 143 87 C156 85 168 86 180 88 Z" fill="#f6dfb4"/>
  <path d="M177 95 L144 95 C147 102 158 105 170 101 Z" fill="#7f1d1d" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M171 95 l-7 0 l4 6z M159 95 l-6 0 l3 6z" fill="${W}"/>
  <path d="M168 74 C180 73 187 81 183 89 C176 91 170 86 168 74 Z" fill="${D0}"/><circle cx="178" cy="79" r="1.7" fill="${W}"/>
  <path d="M104 50 L144 62 L142 69 L110 62 Z" fill="${D0}"/>
  <path d="M114 63 L140 69 L127 76 Z" fill="${T}" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/><circle cx="128" cy="69.5" r="2.6" fill="${D0}"/>`+
  OL(6,`<path d="M142 148 L174 154 L172 168 L138 168 Z M28 144 L58 138 L62 168 L30 168 Z" fill="${T}"/>
  <path d="M140 150 C130 136 134 116 150 110 C166 104 184 112 187 128 C189 142 182 152 172 156 Z M60 140 C68 126 64 106 48 100 C32 94 15 102 13 118 C11 132 19 142 29 146 Z" fill="#dc2626"/>`)+
  `<path d="M140 150 C152 152 174 146 187 130 C188 142 182 152 172 156 Z M60 140 C48 144 26 138 13 120 C12 132 19 142 29 146 Z" fill="#991b1b"/>
  <path d="M144 122 C148 114 158 110 168 111 C158 114 152 118 148 126 Z M22 108 C28 102 38 100 46 102 C36 104 30 108 26 114 Z" fill="#fca5a5"/>
  <path d="M152 138 C146 130 150 120 158 120 C166 122 166 132 160 140 M48 130 C54 122 50 112 42 112 C34 114 34 124 40 132" fill="none" stroke="${D0}" stroke-width="2.5" stroke-linecap="round"/>`,
 /* coyote di profilo che ringhia, guance a ciuffi */
 COY:(P,T,W,K)=>OL(7,`<path d="M178 166 L184 142 L168 134 L182 114 L164 106 L170 86 L156 76 L160 10 L128 50 L112 8 L96 54 C82 58 68 66 58 74 L22 80 C12 82 8 90 14 98 L24 100 L80 110 L36 127 C46 137 64 141 80 138 L60 150 L80 151 L56 166 Z" fill="#8d8478"/>`)+
  `<path d="M178 166 L184 142 L168 134 L182 114 L166 108 L150 124 L158 136 L138 140 L140 152 L120 150 L100 158 L80 151 L56 166 Z" fill="#5a5148"/>
  <path d="M160 10 L154 26 L150 68 L156 76 Z" fill="#5a5148"/>
  <path d="M154 26 L132 52 L148 68 Z M112 22 L105 52 L119 52 Z" fill="${T}"/>
  <path d="M96 54 C82 58 68 66 58 74 L22 80 L52 83 C64 76 78 70 102 63 Z M112 8 L105 52 L96 54 Z" fill="#b9ae9d"/>
  <path d="M100 84 C94 96 88 104 80 110 L94 116 L88 130 L106 124 L106 140 L122 128 L128 142 L138 120 C126 110 112 98 100 84 Z" fill="#f5e6c8"/>
  <path d="M24 100 L80 110 C90 104 96 96 100 86 C80 92 50 94 20 92 Z" fill="#f5e6c8"/>
  <path d="M80 111 L36 127 C46 137 64 141 80 138 C85 130 85 120 80 111 Z" fill="#f5e6c8"/><path d="M36 127 C46 137 64 141 80 138 C68 137 52 133 44 124 Z" fill="#c4ad84"/>
  <path d="M26 100 L80 110 L40 125 C46 117 44 107 26 100 Z" fill="#7f1d1d"/>
  <path d="M33 101 L42 103 L37 118 Z M48 104 L55 105.5 L52 113 Z M60 106.5 L66 108 L63 114 Z M43 123.5 L50 121 L46 109 Z M56 119 L62 117 L59 111 Z" fill="${W}" stroke="${D0}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M28 80 C16 79 8 87 12 96 C18 98 24 93 28 80 Z" fill="${D0}"/><circle cx="18" cy="86" r="1.8" fill="${W}"/>
  <path d="M52 85 L47 91 M42 85 L38 91" stroke="${D0}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M96 58 L54 72 L56 78 L90 70 Z" fill="${D0}"/>
  <path d="M84 71 L58 77 L72 85 Z" fill="#fde047" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/><circle cx="70" cy="77.5" r="2.6" fill="${D0}"/>`,
 /* puma di fronte che ruggisce */
 COU:(P,T,W,K)=>{const m=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`,sy=p=>"M"+p.concat(p.slice(1,-1).reverse().map(([x,y])=>[200-x,y])).map(q=>q.join(" ")).join("L")+"Z";
  return OL(7,`<path d="${sy([[100,108],[150,110],[172,122],[186,144],[186,166],[100,166]])}" fill="#b87a34"/>`)+
  m(`<path d="M152 118 L172 124 L184 148 L184 164 L150 164 L160 140 Z" fill="#7d4a1c"/>`)+
  OL(7,`<path d="${sy([[100,24],[120,26],[134,20],[146,8],[160,12],[166,28],[162,46],[170,64],[168,86],[178,100],[160,104],[150,124],[134,142],[118,154],[100,158]])}" fill="#d99a4e"/>`)+
  m(`<path d="M140 22 L148 14 L157 18 L160 30 L154 42 Z" fill="#3a2412"/>
  <path d="M170 64 L168 86 L178 100 L160 104 L150 124 L134 142 L118 154 L124 132 C142 118 152 98 154 70 Z" fill="#a8692a"/>
  <path d="M100 30 L112 32 L109 72 L100 76 Z M122 30 L134 26 L130 50 Z" fill="#f0c27e"/>
  <path d="M104 78 L143 56 L141 72 L114 87 Z" fill="${D0}"/>
  <path d="M114 87 L140 74 L135 86 L119 91 Z" fill="${T}"/><circle cx="127" cy="84" r="3" fill="${D0}"/>
  <path d="M110 90 L118 92 L116 106 L110 104 Z" fill="${D0}"/>
  <path d="M100 106 L110 104 C124 102 135 110 133 125 L100 127 Z" fill="${W}"/>
  <path d="M100 122 L128 124 C130 140 118 152 100 154 Z" fill="#7f1d1d" stroke="${D0}" stroke-width="2.5"/>
  <path d="M100 139 C109 137 115 142 113 149 L100 153 Z" fill="#f87171"/>
  <path d="M110 123 L123 124 L117 143 Z M104 152 L113 148 L110 136 Z" fill="${W}" stroke="${D0}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M100 95 L112 95 L107 105 L100 109 Z" fill="#c2566e" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="118" cy="112" r="1.4" fill="${D0}"/><circle cx="125" cy="116" r="1.4" fill="${D0}"/>`)},
 /* toro da corrida nero, tre quarti, che sbuffa, fazzoletto rosso */
 TOR:(P,T,W,K)=>OL(7,`<path d="M16 166 C14 126 30 98 58 86 L150 96 C170 110 184 136 186 166 Z" fill="#222d3f"/>
  <path d="M62 56 C40 54 22 38 22 8 C34 28 50 36 74 38 Z M122 36 C146 34 162 24 168 6 C174 30 160 48 136 50 Z" fill="${T}"/>
  <path d="M66 40 L126 32 L140 44 L150 56 L172 54 L156 70 C156 76 154 80 152 84 L166 98 C176 106 178 120 172 128 C164 136 150 136 138 132 L112 128 C92 122 70 108 60 88 L50 78 L22 74 L46 58 L58 56 Z" fill="#2e3b52"/>`)+
  `<path d="M62 56 C40 54 22 38 22 8 C26 34 42 48 66 48 Z M136 50 C160 48 174 30 168 6 C168 26 154 40 128 42 Z" fill="${shade0(T,.28)}"/>
  <path d="M16 166 C15 150 18 136 24 124 C50 142 90 154 130 156 L150 166 Z" fill="${D0}"/><path d="M28 114 C36 100 48 92 58 88 L64 96 C52 100 42 108 36 120 Z" fill="#46556e"/>
  <path d="M60 88 C70 108 92 122 112 128 L138 132 C118 122 100 108 94 88 L74 70 L50 78 Z M30 72 L46 64 L50 74 Z" fill="#111a29"/>
  <path d="M72 44 L122 37 L132 48 L112 58 L84 60 Z M114 62 L132 58 L160 98 L150 102 Z" fill="#46556e"/>
  <path d="M76 60 L114 71 L112 78 L80 69 Z M130 60 L152 53 L153 59 L135 66 Z" fill="#6b7a93"/>
  <path d="M84 71 L111 79 L98 87 Z M136 67 L152 61 L148 71 Z" fill="${W}" stroke="${D0}" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="79.5" r="3" fill="#dc2626"/><circle cx="146" cy="65.5" r="2.4" fill="#dc2626"/>
  <path d="M150 100 L166 98 C176 106 178 120 172 128 C164 136 150 136 138 132 C134 120 140 106 150 100 Z" fill="#59657a" stroke="${D0}" stroke-width="2.5"/>
  <ellipse cx="164" cy="111" rx="5" ry="3.4" transform="rotate(30 164 111)" fill="${D0}"/><ellipse cx="149" cy="116" rx="5" ry="3.4" transform="rotate(-10 149 116)" fill="${D0}"/>
  <path d="M154 121 C150 138 168 140 166 122" fill="none" stroke="${D0}" stroke-width="7" stroke-linecap="round"/><path d="M154 121 C150 138 168 140 166 122" fill="none" stroke="#fbbf24" stroke-width="3.2" stroke-linecap="round"/>
  ${OL(4,`<path d="M174 106 C178 98 188 100 187 108 C192 112 189 120 182 118 C178 120 174 116 174 106 Z M132 138 C126 140 126 148 132 148 C134 154 144 152 142 146 C144 140 138 136 132 138 Z" fill="${W}"/>`)}
  ${OL(5,`<path d="M34 118 L14 102 L22 120 L14 138 L36 128 Z" fill="#ef4444"/><path d="M34 108 C58 128 96 140 128 142 L126 158 C92 156 54 144 28 124 Z" fill="#ef4444"/>`)}
  <path d="M30 120 C56 140 92 152 127 152 L126 158 C92 156 54 144 28 124 Z M22 122 L14 138 L36 128 L34 123 Z" fill="#991b1b"/><path d="M52 124 l4 3 l-5 2z M76 135 l5 2 l-5 3z M102 141 l5 1 l-4 4z" fill="${W}"/>`});
/* 4 STILI di logo: 1 pallone col nastro · 2 scudo · 3 sigillo rotondo con la scritta in cerchio · 4 mascotte su stella con la scritta grande */
const LSTY={};const LDRT={};let LSTYD=16;
const EST={BEA:1953,TIG:1978,BDG:1947,RAM:1984,PEL:1992,WIZ:1962,KNI:1951,HOR:1987,KAN:2000,COY:1974,COU:1991,TOR:1969,ORC:1967,COM:1966,BAR:1946,JAC:2004,FIR:1968,BIS:1949,GAT:1988,MUS:1972,SHA:1995,OWL:1961,RAT:2008,COR:1963,ROA:1976,POL:1989,CUD:1998,RHI:1970,DRA:1971,KRA:2021,SCO:1996,PAN:2001,CON:1980,FLA:1988,YET:1959,TIT:1957};
function logoSvg(t,sty){const x=T16[t];sty=sty||LSTY[t]||LSTYD;const dk=shade0(x.bg,.55),P=x.bg,T=x.trim,W="#f8fafc",K="#0b1220",nick=x.nick.toUpperCase(),city=x.city.toUpperCase(),nfs=nick.length>9?20:nick.length>7?23:26;
  const lp=shade0(P,-.18),A=(ART[t]||ART.ORC)(P,T,W,K),TL=nick.length>8?' textLength="124" lengthAdjust="spacingAndGlyphs"':"";
  const head=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 200 200"><defs><radialGradient id="g" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${lp}"/><stop offset="1" stop-color="${shade0(P,.28)}"/></radialGradient></defs>`;
  /* 5 · mascotte libera: adesivo col bordo bianco e la scritta ad arco */
  if(sty===5)return head+`<filter id="h" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5"/><feFlood flood-color="#f8fafc"/><feComposite operator="in" in2="SourceAlpha" result="o"/><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#f8fafc"/><feComposite operator="in" in2="d" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <ellipse cx="100" cy="92" rx="88" ry="70" fill="url(#g)" stroke="${D0}" stroke-width="6" transform="rotate(-8 100 92)"/><ellipse cx="100" cy="92" rx="80" ry="62" fill="none" stroke="${TT}" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round" transform="rotate(-8 100 92)"/>
  <g filter="url(#h)"><g transform="translate(6 -8) scale(.94)">${A}</g></g>
  <path id="c" d="M6 164 Q100 208 194 164" fill="none"/>
  <text ${FONT} font-size="${nick.length>10?19:nick.length>8?22:nick.length>6?27:35}" fill="#ffffff" stroke="${D0}" stroke-width="9" paint-order="stroke" stroke-linejoin="round" letter-spacing="1.5"><textPath xlink:href="#c" href="#c" startOffset="50%" text-anchor="middle">${nick}</textPath></text>
  <text ${FONT} font-size="${nick.length>10?19:nick.length>8?22:nick.length>6?27:35}" fill="${shade0(P,-.45)}" letter-spacing="1.5"><textPath xlink:href="#c" href="#c" startOffset="50%" text-anchor="middle">${nick}</textPath></text></svg>`;
  /* 6 · rombo con fascia */
  if(sty===6)return head+`<path d="M100 4 L190 94 L100 184 L10 94 Z" fill="url(#g)" stroke="${D0}" stroke-width="7" stroke-linejoin="round"/><path d="M100 16 L178 94 L100 172 L22 94 Z" fill="none" stroke="${TT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M100 30 L164 94 L100 158 L36 94 Z" fill="${shade0(P,.4)}" opacity=".45"/>
  <g transform="translate(18 6) scale(.82)">${A}</g>
  <path d="M0 150 L200 138 L200 176 L0 188 Z" fill="${dk}" stroke="${D0}" stroke-width="6" stroke-linejoin="round"/><path d="M6 154.500 L194 143.500 M6 183 L194 171.500" stroke="${TT}" stroke-width="2.5"/>
  <text x="100" y="173" text-anchor="middle" transform="rotate(-3.4 100 164)" ${FONT} font-size="${nick.length>9?24:nick.length>7?27:30}" fill="#ffffff" stroke="${D0}" stroke-width="4" paint-order="stroke" letter-spacing="2"${nick.length>8?' textLength="172" lengthAdjust="spacingAndGlyphs"':""}>${nick}</text></svg>`;
  /* 7 · pallone vero (arancione) dentro l'anello della squadra, targa inclinata */
  if(sty===7)return head+`<circle cx="100" cy="92" r="86" fill="${P}" stroke="${D0}" stroke-width="7"/><circle cx="100" cy="92" r="86" fill="none" stroke="${shade0(P,-.35)}" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>
  <circle cx="100" cy="92" r="68" fill="#f08a24" stroke="${D0}" stroke-width="5"/><path d="M40 60 C70 40 130 40 160 60" fill="none" stroke="#ffb45e" stroke-width="7" stroke-linecap="round" opacity=".7"/>
  <g fill="none" stroke="${D0}" stroke-width="3.5"><path d="M32 92 H168"/><path d="M100 24 V160"/><path d="M54 42 C80 68 80 116 54 142"/><path d="M146 42 C120 68 120 116 146 142"/></g>
  <g transform="translate(14 2) scale(.86)">${A}</g>
  <g transform="rotate(-6 100 168)"><path d="M18 148 H182 L174 188 H26 Z" fill="${P}" stroke="${D0}" stroke-width="6" stroke-linejoin="round"/><path d="M24 153 H176 L170 183 H30 Z" fill="none" stroke="${TT}" stroke-width="2.5"/>
  <text x="100" y="179" text-anchor="middle" ${FONT} font-size="${nfs+2}" fill="#ffffff" stroke="${D0}" stroke-width="4.500" paint-order="stroke" letter-spacing="1.5"${nick.length>8?' textLength="128" lengthAdjust="spacingAndGlyphs"':""}>${nick}</text></g></svg>`;
  /* 8 · toppa da maglia: quadrato arrotondato a due toni con la lettera dietro */
  if(sty===8)return head+`<rect x="8" y="8" width="184" height="184" rx="38" fill="url(#g)" stroke="${D0}" stroke-width="7"/><path d="M8 150 L8 46 Q8 8 46 8 L150 8 Z" fill="${shade0(P,-.3)}" opacity=".55"/>
  <rect x="17" y="17" width="166" height="166" rx="30" fill="none" stroke="${TT}" stroke-width="3"/>
  <text x="150" y="92" text-anchor="middle" ${FONT} font-size="120" fill="${D0}" opacity=".18">${ini}</text>
  <g transform="translate(16 12) scale(.84)">${A}</g>
  <path d="M11 146 H189 V154 Q189 189 154 189 H46 Q11 189 11 154 Z" fill="${TT}" stroke="${D0}" stroke-width="5" stroke-linejoin="round"/>
  <text x="100" y="178" text-anchor="middle" ${FONT} font-size="${nfs+1}" fill="${lumT<.5&&lumT>=.3?"#ffffff":D0}" letter-spacing="2"${nick.length>8?' textLength="150" lengthAdjust="spacingAndGlyphs"':""}>${nick}</text></svg>`;
  const lumT=(()=>{const n=parseInt(T.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255})(),TT=lumT<.3?"#f8fafc":T,ini=(x.mono||nick[0])[0];
  /* 10-12 · mascotte libera con la scritta grande attaccata sotto (come i loghi Dreamers): 10 dritta · 11 ad arco · 12 in salita */
  if(sty>=10&&sty<=12){const fs=nick.length>10?30:nick.length>8?35:nick.length>6?42:nick.length>5?48:54,tl=` textLength="${Math.round(Math.min(sty===11?160:178,nick.length*fs*.6))}" lengthAdjust="spacingAndGlyphs"`,cfs=city.length>12?11:13,
    wg=`<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="${shade0(P,-.75)}"/><stop offset=".55" stop-color="${shade0(P,-.3)}"/><stop offset="1" stop-color="${shade0(P,.1)}"/></linearGradient>`,
    lay=(at,inner)=>`<text ${at} ${FONT} font-size="${fs}" fill="none" stroke="${D0}" stroke-width="13" stroke-linejoin="round" letter-spacing="1"${tl}>${inner}</text><text ${at} ${FONT} font-size="${fs}" fill="none" stroke="${shade0(P,.3)}" stroke-width="7" stroke-linejoin="round" letter-spacing="1"${tl}>${inner}</text><text ${at} ${FONT} font-size="${fs}" fill="url(#w)" stroke="#ffffff" stroke-width="1.2" letter-spacing="1"${tl}>${inner}</text>`,
    cty=(at,inner)=>`<text ${at} ${FONT} font-size="${cfs}" fill="#ffffff" stroke="${D0}" stroke-width="4.5" paint-order="stroke" stroke-linejoin="round" letter-spacing="2.5">${inner}</text>`;
    const art=`<g transform="translate(14 6) scale(.86)">${A}</g>`;
    if(sty===10)return head+wg+art+cty(`x="100" y="${150-fs*.52}" text-anchor="middle"`,city)+lay(`x="100" y="186" text-anchor="middle"`,nick)+`</svg>`;
    if(sty===11)return head+wg+`<path id="c" d="M14 192 Q100 156 186 192" fill="none"/><path id="c2" d="M30 ${166-fs*.62} Q100 ${146-fs*.62} 170 ${166-fs*.62}" fill="none"/>`+art+cty("",`<textPath xlink:href="#c2" href="#c2" startOffset="50%" text-anchor="middle">${city}</textPath>`)+lay("",`<textPath xlink:href="#c" href="#c" startOffset="50%" text-anchor="middle">${nick}</textPath>`)+`</svg>`;
    return head+wg+art+`<g transform="rotate(-7 100 170)">`+cty(`x="12" y="${152-fs*.5}"`,city)+lay(`x="100" y="186" text-anchor="middle"`,nick)+`<path d="M10 194 H190" stroke="${D0}" stroke-width="7" stroke-linecap="round"/><path d="M10 194 H190" stroke="${TT}" stroke-width="3" stroke-linecap="round"/></g></svg>`}
  /* 13-15 · stile "targa": busto della mascotte appoggiato su una scritta a blocco. 13 targa scura col bordo colorato · 14 targa del colore squadra · 15 scritta bianca col doppio contorno */
  if(sty>=13&&sty<=18){const F2='font-family="Barlow Condensed,Arial Narrow,Impact,sans-serif" font-weight="800"',fs=nick.length>10?31:nick.length>8?36:nick.length>6?41:44,w=Math.round(Math.min(168,nick.length*fs*.56)),pw=Math.min(192,w+26),x0=100-pw/2,x1=100+pw/2,
    art=`<g transform="translate(13 -2) scale(.87)">${A}</g>`,navy="#0b1630",col=lumH(P)>.72?shade0(P,.25):P,
    plate=(fill,brd)=>`<path d="M${x0} 142 H${x1} V190 H${x0} Z" fill="${D0}" stroke="${D0}" stroke-width="9" stroke-linejoin="round"/><path d="M${x0} 142 H${x1} V190 H${x0} Z" fill="${fill}" stroke="${brd}" stroke-width="3.5" stroke-linejoin="miter"/>`,
    txt=(fill,st,sw)=>`<text x="100" y="${166+fs*.34}" text-anchor="middle" ${F2} font-size="${fs}" fill="${fill}" stroke="${st}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round" textLength="${w}" lengthAdjust="spacingAndGlyphs">${nick}</text>`;
    if(sty===13)return head+art+plate(navy,col)+txt("#ffffff",D0,3)+`</svg>`;
    if(sty===14)return head+art+plate(col,"#ffffff")+txt("#ffffff",D0,4.5)+`</svg>`;
    /* 15 · scritta e mascotte sono una cosa sola: la scritta sale sopra il busto, leggermente ad arco, con un unico alone colorato */
    const f3=fs+6,w3=Math.min(178,Math.round(nick.length*f3*.58)),cv=LDRT[t]?0:7,pid=`<path id="c" d="M${100-w3/2-2} 181 Q100 ${181-cv*2} ${100+w3/2+2} 181" fill="none"/>`,tp=`<textPath xlink:href="#c" href="#c" startOffset="50%" text-anchor="middle" textLength="${w3}" lengthAdjust="spacingAndGlyphs">${nick}</textPath>`,
      art3=`<g transform="translate(13 9) scale(.87)">${A}</g>`;
    /* 16-18 · scritta "piena" come i loghi Dreamers: un blocco unico che segue il contorno delle lettere. 16 metallo · 16 due toni · 18 a rilievo */
    if(sty>=16&&sty<=18){const L=(at)=>`<text ${F2} font-size="${f3}" ${at}>${tp}</text>`,lt=shade0(col,-.6),dkc=shade0(col,.45),
      gr=`<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".52" stop-color="${lt}"/><stop offset="1" stop-color="${shade0(col,-.15)}"/></linearGradient>`,
      back=`${L(`fill="${D0}" stroke="${D0}" stroke-width="25" stroke-linejoin="round"`)}${L(`fill="${col}" stroke="${col}" stroke-width="18" stroke-linejoin="round"`)}`;
      if(sty===16)return head+gr+pid+back+art3+L(`fill="${D0}" stroke="${D0}" stroke-width="11" stroke-linejoin="round"`)+L(`fill="url(#w)" stroke="#ffffff" stroke-width="1"`)+`</svg>`;
      if(sty===17)return head+pid+L(`fill="${D0}" stroke="${D0}" stroke-width="25" stroke-linejoin="round"`)+L(`fill="#ffffff" stroke="#ffffff" stroke-width="19" stroke-linejoin="round"`)+art3+L(`fill="${dkc}" stroke="${dkc}" stroke-width="12" stroke-linejoin="round"`)+L(`fill="${D0}" stroke="${D0}" stroke-width="5" stroke-linejoin="round"`)+L(`fill="#ffffff"`)+`</svg>`;
      let ex="";for(let i=7;i>=1;i--)ex+=`<g transform="translate(${i*.7} ${i})">${L(`fill="${dkc}" stroke="${dkc}" stroke-width="9" stroke-linejoin="round"`)}</g>`;
      return head+gr+pid+`<g transform="translate(2.5 4)">${L(`fill="${D0}" stroke="${D0}" stroke-width="26" stroke-linejoin="round"`)}</g>`+L(`fill="${D0}" stroke="${D0}" stroke-width="24" stroke-linejoin="round"`)+art3+ex+L(`fill="${col}" stroke="${col}" stroke-width="9" stroke-linejoin="round"`)+L(`fill="url(#w)" stroke="${D0}" stroke-width="1.5"`)+`</svg>`}
    return head+pid+`<text ${F2} font-size="${f3}" fill="none" stroke="${col}" stroke-width="17" stroke-linejoin="round">${tp}</text><g stroke="${col}" stroke-width="9" stroke-linejoin="round" opacity="1"><g transform="translate(13 9) scale(.87)" fill="none">${""}</g></g>`+art3+`<text ${F2} font-size="${f3}" fill="none" stroke="${D0}" stroke-width="9" stroke-linejoin="round">${tp}</text><text ${F2} font-size="${f3}" fill="#ffffff" stroke="${col}" stroke-width="1.2">${tp}</text></svg>`}
  /* 9 · solo la mascotte, senza sfondo */
  if(sty===9)return head+`<g transform="translate(-4 10) scale(1.04)">${A}</g></svg>`;
  if(sty===2)return head+`<path d="M100 5 L187 28 V102 C187 150 150 182 100 196 C50 182 13 150 13 102 V28 Z" fill="url(#g)" stroke="${D0}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M100 15 L178 36 V102 C178 144 145 172 100 186 C55 172 22 144 22 102 V36 Z" fill="none" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
  <text x="100" y="40" text-anchor="middle" ${FONT} font-size="14" fill="#ffffff" stroke="${D0}" stroke-width="3" paint-order="stroke" letter-spacing="2">${city}</text>
  <g transform="translate(26 34) scale(.74)">${A}</g>
  <path d="M2 140 L198 140 L188 174 L12 174 Z" fill="${dk}" stroke="${D0}" stroke-width="6" stroke-linejoin="round"/><path d="M9 144.500 L191 144.500 L183 169.500 L17 169.500 Z" fill="none" stroke="${T}" stroke-width="2"/>
  <text x="100" y="166" text-anchor="middle" ${FONT} font-size="${nfs}" fill="#ffffff" stroke="${D0}" stroke-width="4" paint-order="stroke" letter-spacing="1.5"${nick.length>8?' textLength="150" lengthAdjust="spacingAndGlyphs"':""}>${nick}</text></svg>`;
  if(sty===3)return head+`<circle cx="100" cy="100" r="95" fill="${dk}" stroke="${D0}" stroke-width="7"/><circle cx="100" cy="100" r="89" fill="none" stroke="${T}" stroke-width="2.5"/>
  <circle cx="100" cy="100" r="66" fill="url(#g)" stroke="${D0}" stroke-width="5"/><circle cx="100" cy="100" r="66" fill="none" stroke="${T}" stroke-width="2.5"/>
  <path id="a" d="M27 100 A73 73 0 0 1 173 100" fill="none"/><path id="b" d="M18.2 70.2 A87 87 0 1 0 181.8 70.2" fill="none"/>
  <text ${FONT} font-size="19" fill="#ffffff" letter-spacing="2.5"><textPath xlink:href="#a" href="#a" startOffset="50%" text-anchor="middle">${nick}</textPath></text>
  <g transform="translate(30 36) scale(.7)">${A}</g>
  <text ${FONT} font-size="${city.length>9?11.5:13}" stroke="${dk}" stroke-width="3" paint-order="stroke" fill="${lumT<.45?"#ffffff":T}" letter-spacing="${city.length>9?1:1.6}"><textPath xlink:href="#b" href="#b" startOffset="50%" text-anchor="middle">★ ${city} · EST. ${EST[t]||1990} ★</textPath></text></svg>`;
  if(sty===4){let st="";for(let i=0;i<32;i++){const a=i*Math.PI/16-Math.PI/2,r=i%2?74:92;st+=(i?"L":"M")+(100+r*Math.cos(a)).toFixed(1)+" "+(86+r*Math.sin(a)).toFixed(1)+" "}
   return head+`<path d="${st}Z" fill="${T==="#111827"||T==="#0f172a"?"#f8fafc":T}" stroke="${D0}" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="86" r="66" fill="url(#g)" stroke="${D0}" stroke-width="5"/>
  <g transform="translate(14 -4) scale(.86)">${A}</g>
  <g transform="rotate(-5 100 176)"><text x="102" y="190" text-anchor="middle" ${FONT} font-size="${nick.length>9?28:nick.length>7?32:38}" fill="${D0}" stroke="${D0}" stroke-width="9" stroke-linejoin="round" letter-spacing="1"${nick.length>7?' textLength="176" lengthAdjust="spacingAndGlyphs"':""}>${nick}</text>
  <text x="100" y="187" text-anchor="middle" ${FONT} font-size="${nick.length>9?28:nick.length>7?32:38}" fill="#ffffff" stroke="${D0}" stroke-width="5" paint-order="stroke" stroke-linejoin="round" letter-spacing="1"${nick.length>7?' textLength="176" lengthAdjust="spacingAndGlyphs"':""}>${nick}</text></g></svg>`}
  return head+`<circle cx="100" cy="94" r="80" fill="url(#g)" stroke="${D0}" stroke-width="7"/><circle cx="100" cy="94" r="80" fill="none" stroke="${T}" stroke-width="3"/>
  <g fill="none" stroke="${T}" stroke-opacity=".28" stroke-width="3"><path d="M20 94 H180"/><path d="M100 14 V174"/><path d="M44 38 C70 66 70 122 44 150"/><path d="M156 38 C130 66 130 122 156 150"/></g>
  <g transform="translate(10 4) scale(.9)">${A}</g>
  <path d="M22 156 L178 156 L170 190 L30 190 Z" fill="${dk}" stroke="${D0}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/><path d="M28 160 L172 160 L166 186 L34 186 Z" fill="none" stroke="${T}" stroke-width="2.5"/>
  <text x="100" y="182" text-anchor="middle" ${FONT} font-size="${nfs}" fill="#ffffff" stroke="${D0}" stroke-width="4" paint-order="stroke" letter-spacing="1.5"${TL}>${nick}</text></svg>`}
const LURL={},LURS={};ALL.forEach(t=>{LURL[t]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(logoSvg(t));LURS[t]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(logoSvg(t,9))});
const logoUrl=t=>LURL[t]||"";
const badgeT=(t,sm)=>`<span class="badge logo" role="img" aria-label="${TM[t].nick}" style="background-image:url(&quot;${sm?LURS[t]:logoUrl(t)}&quot;)"></span>`;
const lg=(t,z)=>`<span class="drlg ${z||""}" style="--tc:${TM[t].bg}">${badgeT(t,z==="s")}</span>`;
const tf=t=>{try{return drTfH(TM[t].bg)}catch(e){return"#fff"}};


/* ============ ROSE E MOSSE ============ */
/* mosse: asta {tipo:"asta",t,in,out,cr,k} · speciale {tipo:"sp",t,in,out,sp,k,fine} · scambio {tipo:"tr",a,b,da,ricevi,comp,k} · svincolo {tipo:"rel",t,out,k} */
const roseBase=()=>G&&G.base?G.base:null;
const mosse=()=>G?G.mosse.slice().sort((a,b)=>a.k-b.k||a.ts-b.ts):[];
let RC={},WC={};
function applica(R,m){const rm=(L,n)=>{const i=L.indexOf(n);if(i>=0)L.splice(i,1)};
  if(m.tipo==="asta"){rm(R[m.t],m.out);R[m.t].push(m.in)}
  else if(m.tipo==="sp"){R[m.t].push(m.in)}
  else if(m.tipo==="rel"){rm(R[m.t],m.out)}
  else if(m.tipo==="tr"){m.da.forEach(n=>{rm(R[m.a],n);R[m.b].push(n)});m.ricevi.forEach(n=>{rm(R[m.b],n);R[m.a].push(n)})}}
function roseAt(k){if(RC[k])return RC[k];const B=roseBase();if(!B)return null;const R={};ORD.forEach(t=>R[t]=B[t].slice());for(const m of mosse())if(m.k<=k)applica(R,m);return RC[k]=R}
/* chi è fuori per una trade speciale ancora attiva nel turno k (resta in rosa ma non gioca) */
const spFuoriB=(n,t,k)=>!!G&&G.mosse.some(m=>m.tipo==="sp"&&m.t===t&&m.out===n&&k>=m.k&&k<=m.fine);
const ownerAt=(n,k)=>{const R=roseAt(k);if(!R)return null;for(const t of ORD)if(R[t].includes(n))return t;return null};

/* ============ MOTORE (come Dreamers) ============ */
function curK(){const o=oggiUS();if(o<TURNI[0][0])return 1;for(let k=1;k<=NT;k++){const W=week(k);if(!W.closed)return k}return NT}
const k0=()=>G&&G.cfg.k0||1;
/* una mossa vale dal turno dopo; se nel turno in corso non è ancora iniziata nessuna partita, vale già da questo (come Dreamers) */
function effK(){const k=Math.max(curK(),k0()),W=week(k);return W.started?k+1:k}
function week(k){if(WC[k])return WC[k];const[s,e]=TURNI[k-1],len=Math.round((Date.parse(e)-Date.parse(s))/864e5)+1,acc={},o=oggiUS();let nights=0,allF=true,anyF=false;
  for(let i=0;i<len;i++){const d=dAdd(s,i),L=TV.days[d]||[];if(L.length&&d<=o)nights++;for(const g of L){if(g[5]==="F"||g[5]==="L")anyF=true;if(g[5]!=="F"&&g[5]!=="P")allF=false}}
  LIST.forEach(p=>{for(const x of p.g){if(x.d<s||x.d>e)continue;const a=acc[p.n]||(acc[p.n]={s:0,g:0,b:null});a.s+=x.v;a.g++;a.b=a.b==null?x.v:Math.max(a.b,x.v)}});
  const closed=o>e&&allF,started=o>=s&&(anyF||o>s);
  return WC[k]={k,acc,nights,len,closed,started,start:s,end:e}}
function sett(n,W){const o=PL[n],out=[];if(!o)return out;for(let i=0;i<W.len;i++){const d=dAdd(W.start,i),g=gOf(o.nba,d);if(!g){out.push(null);continue}const casa=g[1]===o.nba,opp=casa?g[0]:g[1],x=o.byD[d],st=gSt(g);
  out.push({d,id:gId(g,d),opp:(casa?"":"@")+opp,oppN:(TV.teams[opp]||[opp])[0],v:x?x.v:null,fin:st==="F"||(x&&!x.lv&&st!=="L"),lv:st==="L"||(x&&x.lv),ng:st==="F"&&!x,ora:oraIt(g),st})}return out}
const avgTo=(o,d)=>{const L=o.g.filter(x=>x.d<=d);return L.length?L.reduce((a,x)=>a+x.v,0)/L.length:null};
function squadra(k,t,W){W=W||week(k);const R=roseAt(k);const F0=R&&R[t]?R[t].filter(n=>!spFuoriB(n,t,k)):[];
  const pool=F0.map((n,i)=>{const o=PL[n]||{r:"F",g:[],byD:{}};const a=W.acc[n];let e=a?a.b:null,cal=false;
    if(e==null&&o.nba){let has=false;for(let d=W.start;d<=W.end;d=dAdd(d,1)){const g=gOf(o.nba,d);if(g&&g[5]!=="P")has=true}if(!has){const m=avgTo(o,W.end);if(m!=null){e=m;cal=true}}}
    const inj=!W.closed&&e==null&&injOut2(n)?1:0;return{n,i,r:o.r,e,a,cal,inj}});
  const key=x=>x.e==null?-1e9:x.e,med=x=>x.e==null?(x.inj?-500:0)+((PL[x.n]&&PL[x.n].avg)??-99):0,ord=(p,q)=>key(q)-key(p)||med(q)-med(p)||p.i-q.i;
  let sel=[];for(const r of["G","F","C"]){const l=pool.filter(x=>x.r===r).sort(ord);sel.push(...l.slice(0,QUOTE[r]))}
  sel.sort(ord);let A=sel.slice(0,5),B=sel.slice(5);
  for(const r of["C","F","G"]){if(A.some(x=>x.r===r))continue;const up=B.find(x=>x.r===r);if(!up)continue;const cnt=x=>A.filter(y=>y.r===x.r).length,down=[...A].reverse().find(x=>cnt(x)>1);if(!down)continue;A=A.filter(x=>x!==down).concat(up).sort(ord);B=B.filter(x=>x!==up).concat(down).sort(ord)}
  const top=[...A,...B],inT=new Set(top),trib=pool.filter(x=>!inT.has(x)&&x.e!=null),wait=pool.filter(x=>!inT.has(x)&&x.e==null);
  top.forEach((x,i)=>{x.m=i===0?1.5:i>=6?.5:1;x.cap=i===0;x.half=x.m===.5;x.f=x.e!=null?x.e*x.m:(W.closed?0:null)});
  const played=top.filter(x=>x.e!=null).length,score=played||W.closed?top.reduce((a,x)=>a+(x.f||0),0):null;
  return{t,slots:top,top,trib,wait,score,played}}
/* proiezione: chi deve ancora giocare vale il suo valore Dreamers */
function proiez(k,t,W){const R=roseAt(k);if(!R)return null;const A={...W.acc};R[t].forEach(n=>{const s=sett(n,W);if(!s.some(x=>x&&!x.fin&&x.st!=="P"))return;if(injOut2(n))return;const v=val(n);if(A[n]){if(v>(A[n].b??0))A[n]={...A[n],b:v}}else A[n]={s:v,g:1,b:v}});return squadra(k,t,{...W,acc:A,closed:true}).score}

/* ============ CALENDARIO: girone all'italiana (metodo del cerchio) dal primo turno della partita alla fine della regular season ============ */
let SC=null;
function sched(){if(SC)return SC;SC={};if(!N)return SC;const T=ORD.slice(),odd=T.length%2===1;if(odd)T.push(null);const n=T.length,R=[];
  let arr=T.slice();for(let r=0;r<n-1;r++){const P=[];for(let i=0;i<n/2;i++){const a=arr[i],b=arr[n-1-i];if(a&&b)P.push(r%2===0?[a,b]:[b,a])}R.push(P);arr=[arr[0],arr[n-1],...arr.slice(1,n-1)]}
  let j=0;for(let k=k0();k<=NREG;k++,j++){const giro=Math.floor(j/R.length),P=R[j%R.length].map(([a,b])=>giro%2?[b,a]:[a,b]);SC[k]=P}return SC}
const isPO=k=>k>NREG;
function pairs(k){if(!N)return[];if(k<k0())return[];if(!isPO(k))return sched()[k]||[];const P=po();return(P.T[k]||[]).map(s=>[s.a,s.b])}
const riposa=k=>{if(isPO(k)){const P=pairs(k).flat();return ORD.filter(t=>!P.includes(t))}const P=pairs(k).flat();return ORD.filter(t=>!P.includes(t))};

/* classifica della regular season: vittorie, poi media punti a turno (a parità nella sfida vince chi gioca in casa, il primo nome) */
function classifica(){const S={};ORD.forEach(t=>S[t]={t,w:0,l:0,pf:0,pa:0,n:0,f:[]});if(!roseBase())return ORD.map(t=>({...S[t],avg:null,pct:0}));
  for(let k=k0();k<=NREG;k++){const W=week(k);if(!W.closed)continue;pairs(k).forEach(([a,b])=>{const A=squadra(k,a,W).score,B=squadra(k,b,W).score;S[a].pf+=A;S[a].pa+=B;S[b].pf+=B;S[b].pa+=A;S[a].n++;S[b].n++;if(A>=B){S[a].w++;S[b].l++;S[a].f.push("V");S[b].f.push("P")}else{S[b].w++;S[a].l++;S[b].f.push("V");S[a].f.push("P")}})}
  return Object.values(S).map(x=>({...x,avg:x.n?x.pf/x.n:null,pct:x.n?x.w/x.n:0})).sort((x,y)=>y.pct-x.pct||y.w-x.w||(y.avg??-1)-(x.avg??-1)||ORD.indexOf(x.t)-ORD.indexOf(y.t))}

/* ============ PLAYOFF: tabelloni da 4 per fascia di classifica (1ª-4ª per il titolo, 5ª-8ª, …), serie al meglio delle 5
   Fase 1 (5 turni dopo la regular season) = semifinali 1-4 e 2-3; Fase 2 (gli ultimi 5) = finali (1°-2° e 3°-4° di ogni tabellone).
   Gruppo da 3: semifinale 2-3, poi finale contro la 1ª; gruppo da 2: solo la finale; a parità di punteggio in una gara vince la testa di serie migliore. */
let POC=null;
function po(){if(POC)return POC;const st=classifica(),regFin=week(NREG).closed,seed=st.map(x=>x.t),F1=[NREG+1,NREG+5],F2=[NREG+6,NT],T={},S=[],place={};
  const serie=(a,b,k1,k2,lab,g)=>{/* a = testa di serie migliore */const s={a,b,lab,g,w:{[a]:0,[b]:0},gare:[],k1,k2,done:false,win:null,los:null};
    for(let k=k1;k<=k2;k++){if(s.done)break;(T[k]=T[k]||[]).push(s);const W=week(k);if(!W.closed){continue}const A=squadra(k,a,W).score||0,B=squadra(k,b,W).score||0,w=A>=B?a:b;s.w[w]++;s.gare.push({k,A,B,w});if(s.w[w]>=3){s.done=true;s.win=w;s.los=w===a?b:a}}
    S.push(s);return s};
  const groups=[];if(NPO(N))for(let i=0;i<seed.length;i+=4)groups.push(seed.slice(i,i+4));
  const gLab=gi=>gi===0?"Titolo":`${gi*4+1}°-${gi*4+groups[gi].length}° posto`;
  if(!NPO(N)){if(regFin)seed.forEach((t,i)=>place[t]=i+1)}
  groups.forEach((g,gi)=>{const base=gi*4,lab=gLab(gi);
    if(g.length===4){const s1=serie(g[0],g[3],F1[0],F1[1],"Semifinale "+lab,gi),s2=serie(g[1],g[2],F1[0],F1[1],"Semifinale "+lab,gi);
      if(s1.done&&s2.done){const f=serie(s1.win,s2.win,F2[0],F2[1],gi===0?"Finale per il titolo":`Finale ${base+1}° posto`,gi),f3=serie(s1.los,s2.los,F2[0],F2[1],`Finale ${base+3}° posto`,gi);
        if(f.done){place[f.win]=base+1;place[f.los]=base+2}if(f3.done){place[f3.win]=base+3;place[f3.los]=base+4}}}
    else if(g.length===3){const s=serie(g[1],g[2],F1[0],F1[1],"Semifinale "+lab,gi);if(s.done){const f=serie(g[0],s.win,F2[0],F2[1],`Finale ${base+1}° posto`,gi);place[s.los]=base+3;if(f.done){place[f.win]=base+1;place[f.los]=base+2}}}
    else if(g.length===2){const f=serie(g[0],g[1],F2[0],F2[1],`Finale ${base+1}° posto`,gi);if(f.done){place[f.win]=base+1;place[f.los]=base+2}}
    else if(g.length===1)place[g[0]]=base+1});
  const done=regFin&&ORD.every(t=>place[t]);
  return POC={seed,groups,T,S,place,done,regFin,champ:done?ORD.find(t=>place[t]===1):null,F1,F2,npo:NPO(N)}}
const fase=k=>k<=NREG?"Regular season":k<=NREG+5?"Playoff · fase 1 (semifinali)":"Playoff · fase 2 (finali)";
/* nome del tabellone: titolo, 5°-8°, e sotto chi è rimasto fuori dai playoff */
const tabNome=(gi,len)=>gi===0?"Playoff · tabellone per il titolo (1ª-4ª)":gi===1?`Playoff · tabellone ${gi*4+1}°-${gi*4+len}° posto`:`Fuori dai playoff · tabellone ${gi*4+1}°-${gi*4+len}° posto`;

/* ============ CASSA ============ */
const saldo=t=>G?G.cassa.filter(x=>x.t===t).reduce((a,x)=>a+x.v,0):0;
function mov(t,v,c){G.cassa.push({t,v,c,d:oggiIT(),k:curK(),ts:Date.now()})}
const news=(txt,t,tipo,x)=>{G.news.unshift({txt,t,tipo,x:x||null,d:oggiIT(),ts:Date.now(),id:"n"+Date.now().toString(36)+Math.floor(Math.random()*1e4)});G.news=G.news.slice(0,300)};


/* ============ DRAFT A CREDITI (300 cr per 13 posti: 5 G · 5 A · 3 C; i crediti che avanzano si perdono) ============ */
let DS=null;const dSave=()=>{if(G){G.ds=DS;gSave()}};
const dPres=()=>new Set(ORD.flatMap(t=>DS.rose[t].map(x=>x[0])));
const dNeed=(t,r)=>DS.rose[t].filter(x=>PL[x[0]].r===r).length<DQ[r];
const dSlots=t=>NROSA-DS.rose[t].length;
const dCap=t=>DS.bud[t]-(dSlots(t)-1);
function dNuovo(){return{seed:G.cfg.seed,bud:Object.fromEntries(ORD.map(t=>[t,BUDGET])),rose:Object.fromEntries(ORD.map(t=>[t,[]])),ni:0,cur:null,log:[],done:false}}
/* pool del draft: chi ha un valore vero (giocatori con partite o con valore dinastia) */
const dPool=()=>LIST.filter(o=>o.g.length>=2||o.D>=300);
/* offerta massima (segreta) del bot: valore per il suo carattere, ritmo dei crediti, scarsità del ruolo e voglia di non lasciare crediti */
function dMax(t,n){const o=PL[n];if(!dNeed(t,o.r)||dSlots(t)<=0)return 0;const sl=dSlots(t),per=(DS.bud[t]-sl)/sl+1,q=Math.min(3.2,Math.max(.5,per/23)),fs=q>1?Math.pow(q,1.1):Math.sqrt(q);
  const pv=bv(t,n)/Math.max(1,mval(n)),pres=dPres(),left=LIST.filter(x=>x.r===o.r&&!pres.has(x.n)&&mval(x.n)>=mval(n)*.85).length,need=ORD.reduce((a,x)=>a+Math.max(0,DQ[o.r]-DS.rose[x].filter(y=>PL[y[0]].r===o.r).length),0),scar=need>0?Math.min(1.25,Math.max(.9,need/Math.max(1,left*1.6))):1;
  const star=TM[t].P.star>1.1&&prezzi()[n]>=35?1.12:1,save=TM[t].P.spend<.5&&sl>4?.94:1;
  const pr=prezzi()[n];return Math.min(dCap(t),Math.round(dTetto(N)*(.93+.1*hash(DS.seed+t+"tetto"))*Math.pow(Math.min(1,pr/Math.max(1,prezzi.top||pr)),.35)),Math.round(pr*2+4),Math.max(1,Math.round(pr*pv*(.9+.22*hash(DS.seed+t+n))*fs*scar*star*save*((o.yr||9)<=2?1.15:1))))}
function dWar(){const c=DS.cur;const L=BOT.map(t=>[t,dMax(t,c.n)]).filter(([t,m])=>m>c.p||t===c.lead).sort((a,b)=>b[1]-a[1]);if(!L.length)return;
  const[tt,tm]=L[0],second=L.length>1?L[1][1]:0;if(tt===c.lead&&second<=c.p)return;if(tt!==c.lead&&tm<=c.p)return;
  const np=tt===c.lead?Math.min(tm,second+1):Math.min(tm,Math.max(second,c.p)+1);if(np<=c.p&&tt!==c.lead)return;
  const who=[...new Set([...(c.lead!==tt&&c.lead!==ME?[c.lead]:[]),...L.slice(0,3).map(x=>x[0])])].filter(t=>t!==tt);const steps=[];let p=c.p,i=0;
  while(who.length&&p<np-1&&steps.length<4){p=Math.min(np-1,p+1+Math.floor(hash(DS.seed+"s"+p+c.n)*3));steps.push([who[i%who.length],p]);i++}
  steps.push([tt,np]);c.p=Math.max(c.p,np);c.lead=tt;c.steps=steps}
function dNext(){if(ORD.every(t=>dSlots(t)<=0)){DS.done=true;DS.cur=null;return}
  let g=0;while(dSlots(ORD[DS.ni%N])<=0&&g<N+1){DS.ni++;g++}const t=ORD[DS.ni%N];DS.ni++;
  if(t===ME){DS.cur={chiama:ME};return}
  /* il bot chiama: il giocatore che vuole di più tra quelli che può prendere (a volte una stella per far spendere gli altri) */
  const pres=dPres(),av=dPool().filter(o=>!pres.has(o.n)&&dNeed(t,o.r));const sc=o=>bv(t,o.n)*(.85+.3*hash(DS.seed+t+o.n+DS.ni));
  const pick=av.sort((a,b)=>sc(b)-sc(a))[0];
  if(!pick){if((DS._g=(DS._g||0)+1)>N*2){DS.done=true;DS.cur=null;return}return dNext()}DS._g=0;DS.cur={n:pick.n,p:1,lead:t,da:t,steps:[[t,1]]};dWar();dAuto()}
function dAuto(){const c=DS.cur;if(!c||!c.n)return;if(c.lead!==ME&&(!dNeed(ME,PL[c.n].r)||dCap(ME)<=c.p||dSlots(ME)<=0)){dAss();dNext()}}
function dSnap(){const z=JSON.parse(JSON.stringify({bud:DS.bud,rose:DS.rose,ni:DS.ni,cur:DS.cur,log:DS.log}));DS.hist=(DS.hist||[]).concat([z]).slice(-15)}
function dAss(){const c=DS.cur;if(!c||!c.n)return;if(!dNeed(c.lead,PL[c.n].r)||dSlots(c.lead)<=0){DS.cur=null;return}dSnap();DS.rose[c.lead].push([c.n,c.p]);DS.bud[c.lead]-=c.p;DS.log.push([c.n,c.lead,c.p]);DS.cur=null}
/* fine draft: rose in gioco, 80 crediti a testa in cassa, la partita parte dal turno in corso (se non è ancora iniziato) o dal prossimo */
function dChiudi(){if(!DS||!DS.done||G.base)return;G.base={};G.cfg.dd=oggiIT();ORD.forEach(t=>G.base[t]=DS.rose[t].map(x=>x[0]));
  const o=oggiUS();let k=1;for(;k<=NREG;k++){const W=week(k);if(!W.started&&TURNI[k-1][0]>=o)break}G.cfg.k0=Math.min(NREG,k);G.cassa=[];ORD.forEach(t=>G.cassa.push({t,v:CASSA0,c:"Cassa dopo il draft (i crediti del draft avanzati si perdono)",d:oggiIT(),k:G.cfg.k0,ts:Date.now()}));
  G.sim={last:oggiIT()};news(`Draft finito: si parte dal turno ${kL(G.cfg.k0)} (${dIt(TURNI[G.cfg.k0-1][0])}). Ogni franchigia ha ${CASSA0} crediti in cassa.`,null,"draft");RC={};SC=null;POC=null;gSave()}

/* ============ INTELLIGENZA DEI BOT ============ */
const rng=(...a)=>hash([G&&G.cfg.seed,...a].join("|"));
/* rosa disponibile del bot al prossimo turno valido */
const roseNow=()=>roseAt(Math.min(NT,effK()))||{};
const cntR=L=>{const c={G:0,F:0,C:0};L.forEach(n=>{if(PL[n])c[PL[n].r]++});return c};
/* peso del posto in rosa: i 10 titolari contano (capitano, pieni, panchina), la tribuna poco (di più per chi ricostruisce) */
function teamVal(b,L){const P=TM[b].P,sorted=L.slice().sort((x,y)=>bv(b,y)-bv(b,x)),q={G:0,F:0,C:0},w=[];let i=0;
  for(const n of sorted){const r=PL[n]?PL[n].r:"F";if(q[r]<QUOTE[r]&&i<10){q[r]++;w.push([n,i===0?1.3:i<6?1:.6]);i++}else w.push([n,P.p<0?.45:.25])}
  return w.reduce((a,[n,k])=>a+bv(b,n)*k,0)}
/* il bot accetta uno scambio se, con il suo metro, ci guadagna almeno dal 5% al 10%: 5% se lo scambio rispecchia in pieno i suoi gusti, 10% se no */
/* REGOLA DEI RUOLI (Dreamers): ogni giocatore che esce deve tornare con uno dello stesso ruolo */
const stessiRuoli=(A,B)=>A.length===B.length&&A.map(n=>PL[n]?PL[n].r:"?").sort().join()===B.map(n=>PL[n]?PL[n].r:"?").sort().join();const RUOLI_TXT="per la regola dei ruoli ogni giocatore che esce deve tornare con uno dello stesso ruolo (guardia per guardia, ala per ala, centro per centro)";
function tradeEval(b,dai,ricevi,compToB,mul,thX){/* dai = giocatori che il bot riceve, ricevi = quelli che cede; compToB = crediti che il bot incassa (negativo se paga).
   Il conto è quello del CALCOLATORE Dreamers: punti trade dei giocatori + crediti. Il bot dice sì se il suo vantaggio è almeno la sua soglia (da -5% a +10%) */
  if(!stessiRuoli(dai,ricevi))return{ok:false,gain:-1,th:.1,motivo:RUOLI_TXT};const R=roseNow(),L=(R[b]||[]).slice(),L2=L.filter(n=>!ricevi.includes(n)).concat(dai);const c=cntR(L2);
  if(c.G<QUOTE.G||c.F<QUOTE.F||c.C<QUOTE.C)return{ok:false,gain:-1,th:.1,motivo:"resterebbe senza abbastanza giocatori per un ruolo"};
  const inn=dai.reduce((a,n)=>a+mval(n),0),out=ricevi.reduce((a,n)=>a+mval(n),0)||1,gain=(inn+(compToB||0)*CRP()-out)/out,th=thX!=null?thX:soglia(b,dai,ricevi,compToB||0,false,true);return{ok:gain>=th,gain,th}}
/* regola del listone (art. 3): differenza fino a 3 cr ok; oltre, chi risparmia paga 10 volte l'eccedenza a chi ci perde */
/* nella Lega Bot gli scambi si pesano con i valori Dreamers del calcolatore: nessuna compensazione automatica di listone */
function compens(a,b,da,ricevi){return null}
function eseguiScambio(a,b,da,ricevi,cr){cr=cr||0;if(!stessiRuoli(da,ricevi))return{ok:false,motivo:RUOLI_TXT};const k=effK(),c=compens(a,b,da,ricevi);const need={[a]:(c&&c.da===a?c.v:0)+Math.max(0,cr),[b]:(c&&c.da===b?c.v:0)+Math.max(0,-cr)};if(saldo(a)<need[a]||saldo(b)<need[b])return{ok:false,motivo:`crediti insufficienti per chiudere (${TM[saldo(a)<need[a]?a:b].nick})`};if(cr){const p=cr>0?a:b,r=cr>0?b:a;mov(p,-Math.abs(cr),`Crediti inseriti nello scambio con ${TM[r].nick}`);mov(r,Math.abs(cr),`Crediti ricevuti nello scambio con ${TM[p].nick}`)}
  G.mosse.push({id:"m"+Date.now().toString(36)+Math.floor(Math.random()*999),tipo:"tr",a,b,da:da.slice(),ricevi:ricevi.slice(),comp:c,cr,k,ts:Date.now()});
  if(c){mov(c.da,-c.v,`Compensazione scambio con ${TM[c.a].nick} (listone +${Math.round(c.diff*10)/10} cr)`);mov(c.a,c.v,`Compensazione scambio con ${TM[c.da].nick}`)}
  news(`🔁 Scambio ${TM[a].nick}–${TM[b].nick}: ai ${TM[b].nick} ${da.join(", ")}; ai ${TM[a].nick} ${ricevi.join(", ")}${c?` · ${TM[c.da].nick} pagano ${c.v} cr di compensazione`:""}${cr?` · ${TM[cr>0?a:b].nick} aggiungono ${Math.abs(cr)} cr`:""} · dal turno ${kL(k)}`,a,"tr",{ev:"tr",a,b,da,ricevi});
  RC={};POC=null;gSave();return{ok:true,k,c}}

/* ---------- aste FA ---------- */
const liberi=()=>{const R=roseNow();const own=new Set(ORD.flatMap(t=>R[t]||[]));const aste=new Set((G.aste||[]).filter(x=>x.stato==="open").map(x=>x.n));const sp=new Set(G.mosse.filter(m=>m.tipo==="sp"&&!m.chiusa).map(m=>m.in));return LIST.filter(o=>!own.has(o.n)&&!aste.has(o.n)&&!sp.has(o.n))};
const minBid=n=>Math.max(1,Math.floor(PL[n]?PL[n].q:1));
/* chi taglierebbe il bot per far posto (il meno utile per lui, tenendo almeno 4 G · 4 A · 2 C) */
function tagliaBot(b,inN){const R=roseNow(),L=(R[b]||[]).filter(n=>!spFuoriB(n,b,effK()));const r=PL[inN].r;let best=null,bvv=1e9;
  for(const n of L){const c=cntR(L.filter(x=>x!==n).concat(inN));if(c.G<QUOTE.G||c.F<QUOTE.F||c.C<QUOTE.C)continue;const v=bv(b,n)*(PL[n].r===r?1:1.05);if(v<bvv){bvv=v;best=n}}return best}
/* ============ SCOUT dei bot: a cosa SERVE davvero un giocatore a quella rosa, e chi sta per ESPLODERE (stesso ragionamento del radar esplosione della sala DAX) ============ */
const c01=(v,a,b)=>Math.max(a,Math.min(b,v));
const dDraft=()=>G&&G.cfg.dd||TURNI[Math.max(0,k0()-1)][0];
const giorniDa=d=>Math.round((Date.parse(oggiIT())-Date.parse(d))/864e5);
/* resa di ADESSO: metà valore di stagione, metà ultime 6 partite; zero se è fuori per infortunio */
function ora(n){const o=PL[n];if(!o||injOut2(n))return 0;const v=val(n),g=o.g;if(g.length<4)return v;return v*.55+emax(g.slice(-6).map(x=>x.v),2)*.45}
/* RADAR ESPLOSIONE 0-100: 55% PDK nascosti (resa al minuto × minuti che gli mancano per arrivare a 32') + 45% segnali che i minuti stanno arrivando */
let SCC={};
function radar(n){const o=PL[n],Z={i:0,why:[],nasc:0,dMin:0,dV:0};if(!o)return Z;const key=n+"|"+o.g.length;if(SCC[key])return SCC[key];SCC[key]=Z;
  const g=o.g.filter(x=>x.min>0);if(g.length<5||dAdd(g[g.length-1].d,10)<oggiUS())return Z;const av=(A,f)=>A.length?A.reduce((s,x)=>s+f(x),0)/A.length:0;
  const L=g.slice(-4),B=g.slice(-14,-4),T=g.slice(-12),mL=av(L,x=>x.min),mB=B.length>=3?av(B,x=>x.min):mL,pm=av(T,x=>x.v)/Math.max(1,av(T,x=>x.min)),vL=av(L,x=>x.v),vB=B.length>=3?av(B,x=>x.v):vL,age=o.age||27;
  Z.nasc=pm*Math.max(0,32-mL);Z.dMin=mL-mB;Z.dV=vL-vB;Z.pm=pm;Z.min=mL;
  const h=c01(Z.nasc/13,0,1)*c01(pm/.85,.3,1.15),p=c01(.5*c01(Z.dMin/7,-.6,1)+.3*c01(Z.dV/9,-.6,1)+.2*(age<=22?1:age<=24?.7:age<=26?.3:age>=30?-.6:0),0,1);
  Z.i=Math.round(100*c01(.55*h+.45*p,0,1)*(mL<12||vL<10?.55:1));/* chi gioca una manciata di minuti non è un'esplosione, è rumore */const f=v=>v.toFixed(1).replace(".",",");
  if(Z.dMin>=2)Z.why.push(`minuti in salita (+${f(Z.dMin)}')`);if(Z.dV>=3)Z.why.push(`+${f(Z.dV)} PDK nelle ultime 4`);if(Z.nasc>=5)Z.why.push(`${f(Z.nasc)} PDK nascosti se arriva a 32'`);if(age<=23)Z.why.push(age+" anni");return Z}
/* punti attesi a turno della squadra (i 10 titolari per ruolo, con la resa di adesso) */
function resaSq(L){const S=L.map(n=>[n,ora(n)]).sort((x,y)=>y[1]-x[1]),q={G:0,F:0,C:0};let i=0,t=0;for(const[n,v]of S){const r=PL[n]?PL[n].r:"F";if(q[r]<QUOTE[r]&&i<10){q[r]++;t+=v*(i===0?1.3:i<6?1:.6);i++}}return t}
/* dopo il draft: un free agent ha senso solo se da allora è CAMBIATO qualcosa (se lo volevi, lo prendevi al draft) */
function novita(n){const o=PL[n];if(!o)return false;const dd=dDraft(),A=o.g.filter(x=>x.d>dd&&x.min>0),B=o.g.filter(x=>x.d<=dd&&x.min>0);if(A.length<2)return false;if(!B.length)return A.length>=3;
  const av=X=>X.reduce((s,x)=>s+x.v,0)/X.length,a=av(A),b=av(B.slice(-15));return a>=Math.max(b*1.25,b+5)||(A.length>=3&&radar(n).dMin>=4)}
/* il bot studia un free agent: chi taglierebbe, quanto ci guadagna a turno, se è un colpo UTILE o una scommessa da RADAR, e quanti crediti vale per lui */
function scout(b,n){const o=PL[n],P=TM[b].P,k=effK(),L0=roseNow()[b]||[],L=L0.filter(x=>!spFuoriB(x,b,k));if(!o||!L.length)return{max:0,out:null,no:"rosa"};
  let INC=null;try{INC=incedibile(b)}catch(e){}const FS=faseB(b),BET=radar(n).i>=62&&(o.age||27)<=25&&P.p<.6;const rd=radar(n),base=teamVal(b,L0),rs0=resaSq(L0),rif=Math.max(1,rs0/9.1);let best=null;
  for(const x of L){if(x===INC)continue;const L2=L0.filter(z=>z!==x).concat(n),c=cntR(L2);if(c.G<QUOTE.G||c.F<QUOTE.F||c.C<QUOTE.C)continue;if(radar(x).i>=62&&(PL[x].age||27)<=24)continue;/* non si taglia un patrimonio, né un infortunato forte che rientra (per quello c'è la speciale) */if(mval(x)>mval(n)*1.33&&!(FS==='compra'&&val(x)<val(n)*.9)&&!(BET&&val(x)<=ora(n)*1.1+3&&(mval(x)<=mval(n)*2.2||(PL[x].age||27)>=28)))continue;if(injOut2(x)&&val(x)>=val(n)*.9)continue;
    const tv=teamVal(b,L2)-base,du=resaSq(L2)-rs0,sc=tv/Math.max(1,base/9)+du/rif;if(!best||sc>best.sc)best={x,tv,du,sc}}
  if(!best)return{max:0,out:null,no:"nessuno da tagliare"};
  const out=best.x,u=best.du/rif,fs=faseB(b),age=o.age||27;
  if(giorniDa(dDraft())<14&&!novita(n)&&!injOut2(out))return{max:0,out,no:"draft",u};
  let tipo=null;if(!injOut2(n)){
    if(best.tv>0&&u>=.05&&ora(n)>=ora(out)*1.12+1&&(mval(n)>=mval(out)*.75||fs==="compra")&&!(fs==="vende"&&age>=29))tipo="utile";
    else if(BET&&u>=-.01&&val(out)<=ora(n)*1.1+3&&bv(b,n)*(1+(rd.i-50)/60)>bv(b,out)&&(rd.dMin>=2.5||rd.dV>=4))tipo="radar"}
  if(!tipo)return{max:0,out,no:u<.05?"non mi migliora":"non conviene",u};
  /* i crediti GIUSTI: il guadagno di valore (col suo metro) tradotto in crediti + i punti in più a turno per la stagione che resta */
  const resto=Math.max(0,NREG-k+1);
  let fair=Math.max(0,best.tv)/CRP()*(.45+.4*P.spend)+Math.max(0,best.du)*resto/3*(.45+.55*Math.max(0,P.p));
  if(tipo==="radar")fair=Math.max(fair*(1+(rd.i-60)/80),COMM+minBid(n)+(rd.i-60)/4*(.6+.8*P.spend));/* scommessa: si paga poco più del listone */fair*=(fs==="compra"?1.12:fs==="vende"&&age>=28?.5:1)*(.9+.2*rng("am",b,n,curK()));
  let MT=null;try{MT=metaCr(b)}catch(e){}if(MT&&MT.k==="draft"&&tipo==="utile"&&age>=26)return{max:0,out,no:"i crediti mi servono per il draft dei giovani",u};
  const s=saldo(b),res=Math.max(P.sp>.5?20:P.spend<.5?25:10,MT&&MT.k==="po"&&u<.15?SP[30].cr:MT&&MT.k==="draft"?45:0),cap=Math.min(s-COMM-res,Math.floor(s*(u>=.15||rd.i>=75?.7:.45))),mb=minBid(n);
  fair-=COMM;/* la commissione la paga comunque: il colpo deve ripagare anche quella */if(cap<mb||fair<mb)return{max:0,out,no:"costa troppo per quello che mi dà",u,tipo};
  const f1b=v=>v.toFixed(1).replace(".",",");
  return{max:Math.max(mb,Math.min(cap,Math.round(fair))),out,tipo,u,du:best.du,rd,sc:u+(tipo==="radar"?(rd.i-50)/250:0),why:tipo==="utile"?`mi dà circa +${f1b(best.du)} PDK a turno al posto di ${nomeB(out)}`:`radar esplosione ${rd.i}/100: ${rd.why.slice(0,2).join(", ")||"sta crescendo"}`}}
/* offerta massima del bot in un'asta: solo se il giocatore gli SERVE (o sta per esplodere), e non oltre i crediti che vale per lui */
function astaMax(b,n){const S=scout(b,n);return S.max>0?{max:S.max,out:S.out,why:S.why,tipo:S.tipo,sc:S.sc}:{max:0,out:S.out||null,no:S.no}}
function astaApri(n,da,cut,bid,io,why){const now=Date.now(),m=oraITmin(),oggi=oggiIT(),chiude=m<17*60?oggi:dAdd(oggi,1);
  const A={id:"a"+now.toString(36)+Math.floor(Math.random()*99),n,da,t0:now,d0:oggi,close:chiude,cut:{[da]:cut},bids:[[da,bid,now]],x:[],max:{},stato:"open",io:!!io,why:why||""};
  BOT.forEach(b=>{if(b===da)return;const m2=astaMax(b,n);A.max[b]=m2.max;if(m2.out)A.cut[b]=m2.out});if(da!==ME){const m2=astaMax(da,n);A.max[da]=Math.max(bid,m2.max)}
  G.aste.push(A);astaGuerra(A);news(`🔨 ${TM[da].nick} chiamano all'asta ${n} (offerta ${bid} cr, tagliano ${cut})`,da,"asta",{ev:"apri",n,da,bid,why:why||""});astaUff(A);gSave();return A}
const astaTop=A=>A.bids[A.bids.length-1];
/* i bot rispondono: rilancio (proxy, di 1-3 crediti sopra) oppure X */
function astaGuerra(A){for(let g=0;g<80;g++){const[lt,lv]=astaTop(A);const C=BOT.filter(b=>b!==lt&&!A.x.includes(b)&&A.cut[b]&&(A.max[b]||0)>lv).sort((x,y)=>A.max[y]-A.max[x]);if(!C.length)break;
    const b=C[0],mx=A.max[b],gap=mx-lv,step=Math.max(1,Math.min(gap,Math.round(1+Math.min(gap,8)*.3*rng("st",A.id,b,lv))));A.bids.push([b,lv+step,Date.now()])}
  const[lt,lv]=astaTop(A);BOT.forEach(b=>{if(b!==lt&&!A.x.includes(b)&&(A.max[b]||0)<=lv)A.x.push(b)})}
function astaChiudi(A){if(A.stato!=="open")return;const[t,v]=astaTop(A),out=A.cut[t];A.stato="done";A.win=t;A.cr=v;
  if(!out||saldo(t)<COMM+v||!(roseNow()[t]||[]).includes(out)){A.stato="nulla";news(`Asta per ${A.n} annullata: ${TM[t].nick} senza crediti o senza svincolo.`,t,"asta");return}
  const k=effK();G.mosse.push({id:"m"+Date.now().toString(36)+Math.floor(Math.random()*999),tipo:"asta",t,in:A.n,out,cr:v,k,nb:A.bids.length,da:A.da,ts:Date.now()});mov(t,-(COMM+v),`Asta FA: ${A.n} (${COMM} commissione + ${v} offerta), svincolato ${out}`);
  news(`✍️ ${TM[t].nick} vincono l'asta: ${A.n} per ${v} cr (+${COMM} di commissione), svincolato ${out} · dal turno ${kL(k)}`,t,"asta",{ev:"vinta",n:A.n,t,v,bids:A.bids.length,da:A.da});RC={};POC=null}
/* UFFICIALE SUBITO: quando tutti gli altri hanno messo X l'asta è chiusa (non si aspetta le 20:30). Vale dal turno in corso se non è ancora iniziato, altrimenti dal prossimo */
function astaUff(A){if(!A||A.stato!=="open")return false;const lt=astaTop(A)[0];if(!ORD.every(t=>t===lt||A.x.includes(t)))return false;astaChiudi(A);return true}
const astaScaduta=A=>{const o=oggiIT();return A.close<o||(A.close===o&&oraITmin()>=20*60+30)};

/* ---------- trade speciali ---------- */
function attivaSp(t,inN,out,tipo){const k=effK(),S=SP[tipo];if(saldo(t)<S.cr)return{ok:false,motivo:"crediti insufficienti"};const fine=tipo===50?NT:Math.min(NT,k+S.dur-1);
  G.mosse.push({id:"m"+Date.now().toString(36)+Math.floor(Math.random()*999),tipo:"sp",t,in:inN,out,sp:tipo,k,fine,ts:Date.now()});mov(t,-S.cr,`Trade speciale ${tipo}: dentro ${inN}, fuori ${out} (turni ${kL(k)}-${kL(fine)})`);
  news(`⭐ Trade speciale ${tipo} dei ${TM[t].nick}: dentro ${inN}, fuori ${out} fino al turno ${kL(fine)}`,t,"sp",{ev:"sp",t,in:inN,out,tipo});RC={};POC=null;gSave();return{ok:true,k,fine}}

/* ============ SIMULAZIONE: ogni volta che si apre la partita i bot vivono i giorni passati (al massimo 10) ============ */
function simula(){if(!G||!G.base||!G.sim)return;const oggi=oggiIT();let d=G.sim.last||oggi;if(dAdd(d,10)<oggi)d=dAdd(oggi,-10);let ch=false;
  /* aste scadute */
  (G.aste||[]).forEach(A=>{if(A.stato==="open"&&(astaScaduta(A)?(astaChiudi(A),true):astaUff(A)))ch=true});
  while(d<oggi||(d===oggi&&!G.sim.fatto)){ch=simGiorno(d)||ch;if(d===oggi){G.sim.fatto=oggi;break}d=dAdd(d,1);G.sim.fatto=null}
  G.sim.last=oggi;
  /* fine stagione: premi e sala trofei */
  fineStagione();if(ch){RC={};POC=null}gSave()}
function simGiorno(d){let ch=false;const k=curK();if(k>NT)return false;const R=roseNow(),wk=wd(d);
  /* 1) speciali scadute: il bot svincola il meno utile (deve tornare a 13) */
  G.mosse.filter(m=>m.tipo==="sp"&&m.fine<k&&!m.chiusa).forEach(m=>{m.chiusa=true;if(m.t===ME){news(`⏰ La tua trade speciale è scaduta: ${m.out} torna disponibile. Se hai più di ${NROSA} giocatori svincolane uno dalla pagina Free agent.`,ME,"sp");return}
    const L=(roseNow()[m.t]||[]);if(L.length<=NROSA)return;const out=L.slice().sort((x,y)=>bv(m.t,x)-bv(m.t,y)).find(n=>{const c=cntR(L.filter(z=>z!==n));return c.G>=QUOTE.G&&c.F>=QUOTE.F&&c.C>=QUOTE.C});if(out){G.mosse.push({id:"m"+Date.now().toString(36)+out.length,tipo:"rel",t:m.t,out,k:effK(),ts:Date.now()});news(`${TM[m.t].nick}: finita la speciale, svincolato ${out}`,m.t,"rel");RC={};ch=true}});
  const REG=k<=NREG;/* mercato FA e scambi aperti fino alla fine della regular season; le trade speciali anche ai playoff */
  let FAL=liberi().filter(o=>o.g.length>=3);
  /* 2) aste dei bot: chi ha un buco di valore e i crediti chiama il FA che gli serve di più */
  const aperte=(G.aste||[]).filter(x=>x.stato==="open");let nuove=0;
  for(const b of REG?BOT:[]){const P=TM[b].P;if(nuove>=2||aperte.some(x=>x.da===b))continue;if(rng("fa",b,d)>.2+.35*P.act)continue;if(saldo(b)<COMM+5)continue;
    const cand=[...new Set(FAL.slice().sort((x,y)=>ora(y.n)-ora(x.n)).slice(0,25).concat(FAL.slice().sort((x,y)=>radar(y.n).i-radar(x.n).i).slice(0,10)))];
    let best=null;for(const o of cand){const m=astaMax(b,o.n);if(m.out&&m.max>0&&(!best||m.sc>best[1].sc))best=[o.n,m]}
    if(best){const[n,m]=best;astaApri(n,b,m.out,Math.min(m.max,minBid(n)+Math.floor(rng("ap",b,n)*3)),false,m.why);FAL=FAL.filter(o=>o.n!==n);nuove++;ch=true}}
  /* 3) speciali dei bot: titolare infortunato a lungo + progetto vincente + cassa */
  for(const b of BOT){const P=TM[b].P;{const fs=faseB(b);let inPO=false;if(!REG){try{inPO=statoB(b).p<=8}catch(e){}if(!inPO)continue}if(rng("sp",b,d)>(inPO?.85:P.sp*.35*(fs==="compra"?1.5:fs==="vende"?.2:1)))continue}const L=(R[b]||[]);const inj=L.filter(n=>injOut2(n)&&!spFuoriB(n,b,effK())&&!G.mosse.some(m=>m.tipo==="sp"&&m.out===n&&m.fine>=k));if(!inj.length)continue;
    if(faseB(b)==="vende")continue;const n=inj.sort((x,y)=>val(y)-val(x))[0],r=PL[n].r,resto=NT-k+1;if(L.slice().sort((x,y)=>val(y)-val(x)).indexOf(n)>6||resto<4)continue;
    const tipo=P.p>.6&&saldo(b)>=70&&resto>24?40:30;if(saldo(b)<SP[tipo].cr+5)continue;const fa=FAL.filter(o=>o.r===r&&!injOut2(o.n)).sort((x,y)=>ora(y.n)-ora(x.n))[0];if(!fa)continue;
    /* la speciale costa: si attiva solo se il sostituto porta punti veri (almeno 2 PDK per credito speso, nei turni in cui resta) */
    const rs0=resaSq(L),du=resaSq(L.filter(x=>x!==n).concat(fa.n))-rs0;
    if(du>=rs0/9.1*.07&&du*Math.min(SP[tipo].dur,resto)>=SP[tipo].cr*2){attivaSp(b,fa.n,n,tipo);FAL=FAL.filter(o=>o.n!==fa.n);ch=true}}
  /* 4) il lunedì: proposte di scambio a Francesco e scambi tra bot */
  if(!REG)return ch;
  if(wk===1&&ME){G.offerte=(G.offerte||[]).filter(o=>o.scade>=d&&o.stato==="aperta");
    for(const b of BOT){if(rng("of",b,d)>.18+.3*TM[b].P.act)continue;const o=offertaBot(b);if(o){mandaOfferta(b,o,d);ch=true}}
    const bb=BOT.slice().sort((x,y)=>rng("bb",x,d)-rng("bb",y,d));for(let i=0;i+1<bb.length&&i<8;i+=2){if(rng("bt",bb[i],d)>.6*(TM[bb[i]].P.act+TM[bb[i+1]].P.act)/2)continue;const s=scambioBot(bb[i],bb[i+1]);if(s){eseguiScambio(bb[i],bb[i+1],s.da,s.ricevi,s.cr||0);ch=true}}}
  return ch}
/* il bot cerca uno scambio 1x1 o 2x2 con Francesco che gli convenga (e che sia credibile anche per lui) */
function propostaBot(b){const R=roseNow(),mine=(R[ME]||[]).filter(n=>!spFuoriB(n,ME,effK())),his=(R[b]||[]);let best=null;
  for(const x of mine)for(const y of his){if(PL[x].r!==PL[y].r&&rng("mx",b,x,y)>.25)continue;const e=tradeEval(b,[x],[y],0);if(!e.ok)continue;const fair=mval(y)/Math.max(1,mval(x));if(fair<.82||fair>1.25)continue;const sc=e.gain+fair*.1;if(!best||sc>best.sc)best={sc,da:[y],ricevi:[x]}}
  return best?{da:best.da,ricevi:best.ricevi}:null/* da = quelli che il bot dà a Francesco, ricevi = quelli che chiede */}
function scambioBot(a,b){const R=roseNow();let best=null;const A=(R[a]||[]).filter(n=>!spFuoriB(n,a,effK())),B=(R[b]||[]).filter(n=>!spFuoriB(n,b,effK()));
  for(const x of A)for(const y of B){if(PL[x].r!==PL[y].r)continue;const c=compens(a,b,[x],[y]);if(c&&c.v>Math.min(saldo(c.da),30))continue;const ca=c?(c.a===a?c.v:-c.v):0;
    let cr=Math.max(-30,Math.min(30,Math.round((mval(y)-mval(x))/CRP())));if(Math.abs(cr)<2)cr=0;if(cr>0&&saldo(a)<cr+COMM||cr<0&&saldo(b)<-cr+COMM)continue;
    /* tra bot: i crediti pareggiano i valori, lo scambio si fa solo se a tutti e due arriva un giocatore più in linea col proprio progetto */
    const ea=tradeEval(a,[y],[x],-cr,null,soglia(a,[y],[x],-cr,false,true)-.045),eb=tradeEval(b,[x],[y],cr,null,soglia(b,[x],[y],cr,false,true)-.045);if(ea.ok&&eb.ok){const s=(ea.gain-ea.th)+(eb.gain-eb.th);if(!best||s>best.s)best={s,da:[x],ricevi:[y],cr}}}return best}

/* ============ FINE STAGIONE: premi in cassa e sala trofei (dinastia) ============ */
function fineStagione(){const P=po();if(!P.done||!G||G.chiusi[G.cfg.season])return;const st=classifica(),ord=ORD.slice().sort((a,b)=>P.place[a]-P.place[b]);
  G.chiusi[G.cfg.season]=true;G.storia.push({anno:G.cfg.anno,season:G.cfg.season,ordine:ord,rs:st[0].t,rsOrd:st.map(x=>x.t)});
  st.forEach((x,i)=>mov(x.t,premioRS(i+1,N),`Premio regular season ${G.cfg.season}: ${i+1}° posto`));ord.forEach((t,i)=>{const p=premioPO(i+1,N);if(p)mov(t,p,`Premio playoff ${G.cfg.season}: ${i+1}° posto`)});
  news(`🏆 ${TM[ord[0]].name} campioni ${G.cfg.season}! Premi di fine anno in cassa.`,ord[0],"fine")}
/* stagione nuova (quando l'app passa alla stagione dopo): si riparte con le rose di fine anno e le casse con i premi */
function nuovaStagione(){if(!G||!G.base||typeof STAGIONE_CORRENTE==="undefined"||STAGIONE_CORRENTE===G.cfg.season||!G.chiusi[G.cfg.season])return;const R=roseAt(NT);G.base=JSON.parse(JSON.stringify(R));G.mosse=[];G.aste=[];G.offerte=[];G.cfg.season=STAGIONE_CORRENTE;G.cfg.anno++;G.cfg.k0=1;RC={};SC=null;POC=null;news(`Inizia la stagione ${STAGIONE_CORRENTE}: anno ${G.cfg.anno} della dinastia.`,null,"fine");gSave()}


/* ============ CHAT: messaggi privati con ogni GM bot e chat di gruppo della lega (come WhatsApp) ============ */
/* forma del momento: media delle ultime 4 partite (solo se ha giocato negli ultimi 10 giorni) */
function hot(n){const o=PL[n];if(!o||o.g.length<3)return 0;const L=o.g.slice(-4);if(dAdd(L[L.length-1].d,10)<oggiUS())return 0;return L.reduce((a,x)=>a+x.v,0)/L.length*1.08}
const VOICE={BEA:{e:"🐻",ciao:"Oh"},TIG:{e:"🐯",ciao:"Ehi"},BDG:{e:"🐶",ciao:"Ehi tu"},RAM:{e:"🐏",ciao:"Salve"},PEL:{e:"🎣",ciao:"Ciao"},WIZ:{e:"🧙",ciao:"Saluti"},KNI:{e:"🛡️",ciao:"Onore a te"},HOR:{e:"🐝",ciao:"Bzz, ciao"},KAN:{e:"🦘",ciao:"Hop, ciao"},COY:{e:"🐺",ciao:"Ehi"},COU:{e:"🐾",ciao:"Ciao"},TOR:{e:"🐂",ciao:"Yee-haw"},DRA:{e:"🐉",ciao:"Salve"},KRA:{e:"🐙",ciao:"Ehilà"},SCO:{e:"🦂",ciao:"Ciao"},PAN:{e:"🐆",ciao:"Buongiorno"},CON:{e:"🦅",ciao:"Grande"},FLA:{e:"🦩",ciao:"Ciao caro"},YET:{e:"❄️",ciao:"Ciao amico"},TIT:{e:"⚔️",ciao:"Allora"},ORC:{e:"🐋",ciao:"Ehi"},COM:{e:"☄️",ciao:"Yo"},BAR:{e:"🎩",ciao:"Buongiorno"},JAC:{e:"🃏",ciao:"Ciao bello"},FIR:{e:"🔥",ciao:"Ciao"},BIS:{e:"🦬",ciao:"Salve"},GAT:{e:"🐊",ciao:"Ciao"},MUS:{e:"📊",ciao:"Ciao"},SHA:{e:"🦈",ciao:"Ehi"},OWL:{e:"🦉",ciao:"Ciao"},RAT:{e:"🐍",ciao:"Ehi tu"},COR:{e:"🏴‍☠️",ciao:"Ahoy"},ROA:{e:"💨",ciao:"Ciao"},POL:{e:"🧊",ciao:"Buongiorno"},CUD:{e:"🎲",ciao:"Ciao"},RHI:{e:"🦏",ciao:"Ciao"}};
const VE=t=>(VOICE[t]||{e:"🏀"}).e;
const CH=()=>{if(!G.chat)G.chat={th:{},seen:{},done:{},nid:0,lastNews:0};return G.chat};
function say(th,f,txt,o){const C=CH();o=o||{};const L=C.th[th]||(C.th[th]=[]);const ts=Math.min(Date.now(),o.ts||Date.now());const m={id:"c"+(++C.nid)+ts.toString(36),f,txt,ts,k:o.k||"t",x:o.x||null};if(o.tag)m.tag=1;if(o.q)m.q=o.q;L.push(m);L.sort((a,b)=>a.ts-b.ts);if(L.length>400)L.splice(0,L.length-400);return m}
const tsAt=(d,h,m)=>Date.parse(`${d}T${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:00+01:00`);
const unread=th=>{if(!G||!G.chat)return 0;const C=G.chat,s=C.seen[th]||0;return(C.th[th]||[]).filter(m=>m.f!==ME&&m.f!=="sys"&&m.ts>s).length};
const unreadAll=()=>G&&G.chat?Object.keys(G.chat.th).reduce((a,t)=>a+unread(t),0):0;
const LIVET=["asta","sp","tr","rel","fine"];
const unreadLive=()=>G&&G.news?G.news.filter(x=>LIVET.includes(x.tipo)&&x.t!==ME&&x.ts>((G.chat&&G.chat.seen.LIVE)||0)).length:0;
const PKU=new Map();const pk=(arr0,...k)=>{const arr=typeof k[0]==="string"&&k[0].startsWith("cv")?(pk.A[k[0]+arr0.length]=pk.A[k[0]+arr0.length]||[]):arr0;if(arr!==arr0){arr.length=0;arr.push(...arr0)}let i=Math.floor(rng("pk",...k)*arr.length)%arr.length;const u=PKU.get(arr)||[];for(let j=0;j<arr.length&&u.includes(i);j++)i=(i+1)%arr.length;u.push(i);while(u.length>Math.max(0,Math.min(4,arr.length-1)))u.shift();PKU.set(arr,u);return arr[i]};pk.A={};
const sur=n=>{const p=String(n).split(" ");return p.length>1?p.slice(1).join(" ").replace(/ (Jr\.|Sr\.|II|III|IV)$/,""):n};
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]!=null?o[k]:"");
const nk=t=>t===ME?TM[ME].nick:TM[t].nick;
const altri=(seed,...ex)=>BOT.filter(t=>!ex.includes(t)).sort((a,b)=>rng("al",seed,a)-rng("al",seed,b));
const pos=t=>classifica().findIndex(x=>x.t===t)+1;

const TX={
 brag:["{n} {v} stanotte. Prendete appunti 📝","Avete visto {n}? {v} PDK. Io l'avevo detto {e}","{v} da {n}. Ditemi chi ce l'ha uno così","Buongiorno a tutti tranne a chi non ha {n} ☕️ ({v} PDK)","{n}: {v}. Niente da aggiungere {e}","Sveglia ragazzi, {n} ha fatto {v} mentre dormivate {e}"],
 bragMe:["Ok {me}, {n} ha fatto {v}. Goditela, capita una volta l'anno","{n} {v}… stamattina i {me} si sentono dei geni 🙄","Fortuna sfacciata dei {me}: {v} da {n}","{v} da {n}? {me}, chi te l'ha consigliato?"],
 reBrag:["Sì vabbè, una partita","Chiamatemi quando lo fa due volte di fila","Comunque in classifica stai sotto 😂","Bello, ma il turno lo vinco io","Ok ma il mio ha fatto le stesse cose in meno minuti","Statistiche gonfiate, garbage time 🙄"],
 flop:["{n} {v} in {min} minuti. {o}, tutto bene? 😂","Qualcuno avvisi i {o} che {n} è sceso in campo stanotte… forse","{n}: {v}. Al mercatino dell'usato ce lo danno a 2 crediti","{o}, {n} {v}… vuoi che ti presti un titolare? 😇"],
 flopMe:["{me}, {n} {v} in {min} minuti 😂 Lo tagli o lo incornici?","Stanotte {n} ha giocato per noi, grazie {me} 🙏 ({v})","{n} {v}… {me}, tutto ok a casa?"],
 poster:["Locandina del turno {k}. Fate le vostre previsioni 🔥","Turno {k}: ecco il programma. Il big match è {a} - {b} 👀","Nuovo turno, nuove vittime. Turno {k} 🎬","Si riparte! Turno {k}, mettetevi comodi 🍿"],
 pre:["{b}, preparati: questo turno si fa male {e}","Contro i {b}? Turno facile","{b}, vi ho guardato la rosa… auguri 😂","Ai {b} dico solo: tribuna piena, panchina vuota"],
 preMe:["{me}, ti ho già fatto la formazione: perdi tu 😈","Questo turno tocca a te, {me} {e}","{me}, ti conviene sperare che il mio capitano si fermi 😂","Ci vediamo domenica, {me}. Porta i fazzoletti"],
 win:["{ws} a {ls}. Grazie {l} per la partecipazione 🏆","Vittoria. Avanti il prossimo {e}","Turno portato a casa. {l}, la prossima volta porta i titolari","Due punti in cascina. {l}, nessun rancore 😘"],
 winMe:["{me} {ls} a {ws}… sveglia! ⏰","Ahia {me}, brutto turno eh? 😂","Tranquillo {me}, c'è sempre l'anno prossimo 🙃","{me} battuti {ws}-{ls}. Chi ha fatto la formazione, il gatto?"],
 loseToMe:["Ok {me}, stavolta è andata a te. Non abituarti","Turno rubato, ma lo accetto {e}","{me} ha vinto solo perché il mio capitano si è fatto male. Fatto.","Complimenti {me}… la fortuna dei principianti"],
 leader:["Classifica aggiornata: {t} in testa. Abituatevi 👑","Vedo i {t} in testa. Godetevela, dura poco","Primi in classifica. Non vi disturbate a rincorrerci {e}"],
 apri:["Ho chiamato {n} a {v}. Chi ha coraggio rilanci 😏","{n} all'asta, {v} crediti. Pensateci bene prima di rilanciare","Reparto {r} da sistemare: {n} a {v}. Vediamo chi mi segue","Asta aperta su {n} ({v}). Chi non rilancia, taccia per sempre {e}"],
 apriMeSi:["{me} su {n}? Non te lo lascio 😤","{n}… ci stavo pensando anche io, {me}. Ci vediamo all'asta","Bella chiamata {me}. Peccato che lo prendo io {e}"],
 apriMeNo:["{me} che chiama {n}… coraggioso","{n} a {v}? {me}, fossi in te ci penserei","Tutto tuo {me}, io passo 🤷"],
 vinta:["{n} è mio per {v}. Grazie a tutti 🤝","Preso {n} a {v}. Affare {e}","Benvenuto {n}! {v} crediti spesi benissimo"],
 caro:["{v} crediti per {n}? 😂 Ti hanno truffato","Con {v} crediti mi compravo mezza panchina","{v} per {n}… qualcuno ha bevuto 🍷"],
 vintaMe:["{me} si prende {n} a {v}. Vedremo se li vale","Complimenti {me}, {n} a {v}… io non ci sarei arrivato"],
 sp:["Speciale attivata: dentro {in}, fuori {out}. Si fa sul serio","{out} ai box, entra {in}. Speciale {tipo} {e}"],
 spCom:["Speciale… sento odore di disperazione 😂","Trade speciale dei {t}? Siete messi male eh","{in} con la speciale? Mossa interessante"],
 tr:["Affare fatto con i {b}. {pl} è nostro 🤝","Scambio chiuso con i {b}. Ci abbiamo guadagnato noi, ovviamente {e}"],
 trCom:["Chi ha vinto lo scambio {a}-{b}? Secondo me i {x} 👀","Scambio {a}-{b}… qualcuno è stato fregato e non lo sa","{a} e {b} che si scambiano giocatori… il mercato si muove 🔥"],
 trMe:["Scambio fatto con {me}. Grazie per {pl} 😇","Affare con i {me}. Tra un mese mi ringrazierete (forse)"],
 live:["{n} sta a {v} e la partita non è finita 🔥","Accendete la TV: {n} {v} live {e}","{n} {v} live. Sto piangendo di gioia 😭"],
 liveMe:["{me}, {n} sta facendo il fenomeno ({v} live)… mi rovina il turno","Qualcuno fermi {n} dei {me}! {v} live 😤"],
 benv:["Benvenuti nella lega! Qui non si fanno sconti {e}","Finalmente siamo al completo. Che vinca il migliore (io)","Ciao {me}, se ti serve qualcosa scrivimi in privato… a prezzo giusto 😉","Draft finito. Ho la squadra migliore, lo sapete tutti {e}"],
 rispTop:["Parla quello in testa… durerà poco","Ok capolista, calmati 😂","Sì sì {me}, intanto ti aspetto al prossimo turno"],
 rispBot:["Parli tu? Guarda la classifica 😂","{me}, prima vinci un turno poi scrivi","Detto da uno che sta {p}° 🤣"],
 risp:["Ahah","Vedremo in campo {e}","Concordo, tranne su tutto","{me} sempre sul pezzo 😂","Parole, parole… voglio i fatti nel turno"],
 champ:["CAMPIONI! 🏆🏆🏆 Inchinatevi","Titolo nostro. Ci vediamo l'anno prossimo, stessa storia {e}"],
 champCom:["Complimenti ai {t}… ma l'anno prossimo è nostro","Campioni con un po' di fortuna, ma bravi 👏"]};

/* --- la chat va avanti da sola: notti, turni, mercato --- */
function chatTick(){if(!G||!G.base||!ME)return false;if(!chatTick.pul){chatTick.pul=1;/* proposte vecchie che non rispettano più valori o ruoli: via */(G.offerte||[]).forEach(o=>{if(o.stato==='aperta'){let ok=false;try{ok=tEv(o.b,o.ricevi,o.da,-(o.cr||0)).ok}catch(e){}if(!ok)o.stato='scaduta'}})}const C=CH(),D=C.done,o=oggiUS(),me=nk(ME);let ch=false;const now=Date.now();
  if(!D.benv){D.benv=1;altri("benv").slice(0,3).forEach((t,i)=>say("GRP",t,fill(pk(TX.benv,"b",t,i),{me,e:VE(t)}),{ts:now-(3-i)*60000}));ch=true}
  /* notti (data USA): la mattina dopo il migliore delle rose si vanta, il peggiore viene preso in giro */
  const k0d=TURNI[Math.max(0,k0()-1)][0];
  for(let i=4;i>=1;i--){const d=dAdd(o,-i);if(d<k0d||D["n"+d])continue;const Gs=TV.days[d]||[];if(!Gs.length){D["n"+d]=1;continue}if(Gs.some(g=>g[5]!=="F"&&g[5]!=="P"))continue;D["n"+d]=1;
    const R=roseAt(Math.max(k0(),kOfD(d)));if(!R)continue;const L=[];ORD.forEach(t=>R[t].forEach(n=>{const x=PL[n]&&PL[n].byD[d];if(x)L.push({n,t,v:x.v,min:Math.round(x.min)})}));if(!L.length)continue;L.sort((a,b)=>b.v-a.v);
    const t0=tsAt(dAdd(d,1),8,10+Math.floor(rng("h",d)*40)),top=L[0];
    if(top.v>=35){if(top.t!==ME){say("GRP",top.t,fill(pk(TX.brag,"b",d),{n:top.n,v:f1(top.v),e:VE(top.t)}),{ts:t0});if(rng("rb",d)<.6){const r=altri(d,top.t)[0];say("GRP",r,fill(pk(TX.reBrag,"rb",d),{}),{ts:t0+4*60000})}}
      else{const r=altri(d)[0];say("GRP",r,fill(pk(TX.bragMe,"bm",d),{n:top.n,v:f1(top.v),me}),{ts:t0})}}
    const fl=L.filter(x=>x.min>=18&&x.v<=12).sort((a,b)=>a.v-b.v)[0];if(fl&&rng("fl",d)<.75){const m=altri(d+"f",fl.t)[0];say("GRP",m,fill(pk(fl.t===ME?TX.flopMe:TX.flop,"fl",d),{n:fl.n,v:f1(fl.v),min:fl.min,o:nk(fl.t),me}),{ts:t0+25*60000})}
    ch=true}
  /* turni: locandina all'inizio, sfottò prima, risultati alla fine */
  for(let k=k0();k<=NT;k++){const W=week(k),st=TURNI[k-1][0];if(st>o&&k!==k0())break;
    if(!D["p"+k]&&(dAdd(st,3)>=o||k===curK())){D["p"+k]=1;const P=pairs(k);if(P.length){const RK={};classifica().forEach((x,i)=>RK[x.t]=i);const big=P.slice().sort((x,y)=>Math.min(RK[x[0]],RK[x[1]])-Math.min(RK[y[0]],RK[y[1]]))[0];
      const pb=altri("p"+k)[0],t1=tsAt(st,12,5+Math.floor(rng("pt",k)*30));say("GRP",pb,fill(pk(TX.poster,"po",k),{k:kL(k),a:nk(big[0]),b:nk(big[1])}),{ts:t1,k:"poster",x:{k}});
      const mp=P.find(p=>p.includes(ME));if(mp){const av=mp[0]===ME?mp[1]:mp[0];say("GRP",av,fill(pk(TX.preMe,"pm",k),{me,e:VE(av)}),{ts:t1+9*60000})}
      const bp=P.filter(p=>!p.includes(ME));if(bp.length){const p=bp[Math.floor(rng("bp",k)*bp.length)];say("GRP",p[0],fill(pk(TX.pre,"pr",k),{b:nk(p[1]),e:VE(p[0])}),{ts:t1+17*60000})}ch=true}}
    if(W.closed&&!D["r"+k]&&dAdd(W.end,4)>=o){D["r"+k]=1;const t2=tsAt(dAdd(W.end,1),10,Math.floor(rng("rt",k)*50));let j=0;
      pairs(k).forEach(([a,b])=>{const A=squadra(k,a,W).score,B=squadra(k,b,W).score,w=A>=B?a:b,l=w===a?b:a,ws=f1(Math.max(A,B)),ls=f1(Math.min(A,B));
        if(l===ME){say("GRP",w,fill(pk(TX.winMe,"wm",k),{me,ws,ls,e:VE(w)}),{ts:t2+(j++)*7*60000})}
        else if(w===ME){say("GRP",l,fill(pk(TX.loseToMe,"lm",k),{me,e:VE(l)}),{ts:t2+(j++)*7*60000})}
        else if(rng("wg",k,a)<.45)say("GRP",w,fill(pk(TX.win,"wi",k,a),{ws,ls,l:nk(l),e:VE(w)}),{ts:t2+(j++)*7*60000})});
      if(!isPO(k)&&rng("ld",k)<.5){const ld=classifica()[0].t;if(ld!==ME)say("GRP",ld,fill(pk(TX.leader,"ld",k),{t:nk(ld),e:VE(ld)}),{ts:t2+(j+1)*7*60000})}ch=true}}
  const P=po();if(P.champ&&!D["c"+G.cfg.season]){D["c"+G.cfg.season]=1;if(P.champ!==ME)say("GRP",P.champ,fill(pk(TX.champ,"ch",G.cfg.season),{e:VE(P.champ)}));const r=altri("cc",P.champ)[0];say("GRP",r,fill(pk(TX.champCom,"cc",G.cfg.season),{t:nk(P.champ)}));ch=true}
  /* mercato: commenti su aste, speciali e scambi */
  const NW=(G.news||[]).filter(x=>x.x&&x.ts>(C.lastNews||0)).sort((a,b)=>a.ts-b.ts);
  for(const x of NW){C.lastNews=Math.max(C.lastNews||0,x.ts);const e=x.x,seed=x.id||x.ts;
    if(e.ev==="apri"){if(e.da!==ME){if(e.why||rng("ap",seed)<.6)say("GRP",e.da,fill(pk(TX.apri,"ap",seed),{n:e.n,v:e.bid,r:({G:"guardie",F:"ali",C:"centri"})[PL[e.n]?PL[e.n].r:"F"]||"ali",e:VE(e.da)})+(e.why?`<br><small>Perché: ${H(e.why)}.</small>`:""),{ts:x.ts})}
      else{const A=(G.aste||[]).find(a=>a.n===e.n&&a.da===ME);const fan=A?BOT.filter(b=>(A.max[b]||0)>0):[];const b=fan[0]||altri(seed)[0];say("GRP",b,fill(pk(fan.length?TX.apriMeSi:TX.apriMeNo,"am",seed),{me,n:e.n,v:e.bid,e:VE(b)}),{ts:x.ts+60000})}}
    else if(e.ev==="vinta"){const mb=minBid(e.n);if(e.t!==ME){if(rng("vi",seed)<.6)say("GRP",e.t,fill(pk(TX.vinta,"vi",seed),{n:e.n,v:e.v,e:VE(e.t)}),{ts:x.ts})}else say("GRP",altri(seed)[0],fill(pk(TX.vintaMe,"vm",seed),{me,n:e.n,v:e.v}),{ts:x.ts+60000});
      if(e.v>=mb+15&&rng("ca",seed)<.8)say("GRP",altri(seed+"c",e.t)[0],fill(pk(TX.caro,"ca",seed),{n:e.n,v:e.v}),{ts:x.ts+3*60000})}
    else if(e.ev==="sp"){if(e.t!==ME&&rng("sp",seed)<.6)say("GRP",e.t,fill(pk(TX.sp,"sp",seed),{in:e.in,out:e.out,tipo:e.tipo,e:VE(e.t)}),{ts:x.ts});if(rng("sc",seed)<.5)say("GRP",altri(seed,e.t)[0],fill(pk(TX.spCom,"sc",seed),{t:nk(e.t),in:e.in}),{ts:x.ts+2*60000})}
    else if(e.ev==="tr"){const bot=e.a===ME?e.b:e.b===ME?e.a:null;if(bot){const pl=(e.a===ME?e.da:e.ricevi)[0];say("GRP",bot,fill(pk(TX.trMe,"tm",seed),{me,pl}),{ts:x.ts+60000})}
      else{if(rng("tr",seed)<.6)say("GRP",e.a,fill(pk(TX.tr,"tr",seed),{b:nk(e.b),pl:e.ricevi[0],e:VE(e.a)}),{ts:x.ts});const ob=altri(seed,e.a,e.b)[0];if(ob&&rng("to",seed)<.6)say("GRP",ob,fill(pk(TX.trCom,"to",seed),{a:nk(e.a),b:nk(e.b),x:nk(rng("tx",seed)<.5?e.a:e.b)}),{ts:x.ts+5*60000})}}
    ch=true}
  /* stanotte live: chi sta esplodendo */
  for(const d of[dAdd(o,-1),o]){const GD=TV.days[d]||[];if(!GD.some(g=>g[5]!=="F"&&g[5]!=="P"))continue;const R=roseAt(Math.max(k0(),kOfD(d)));if(!R)continue;ORD.forEach(t=>R[t].forEach(n=>{const x=PL[n]&&PL[n].byD[d];if(!x||x.v<45||D["h"+d+n])return;D["h"+d+n]=1;
    if(t!==ME)say("GRP",t,fill(pk(TX.live,"lv",d,n),{n,v:f1(x.v),e:VE(t)}));else say("GRP",altri(d+n)[0],fill(pk(TX.liveMe,"lm",d,n),{me,n,v:f1(x.v)}));ch=true}))}
  try{if(cvTick())ch=true}catch(e){console.error(e)}
  if(ch)gSave();return ch}
const kOfD=d=>{const i=TURNI.findIndex(t=>t[0]<=d&&d<=t[1]);if(i>=0)return i+1;const j=TURNI.findIndex(t=>t[0]>d);return j>=0?j+1:NT};

/* ============ TRATTATIVE ============ */
const quoteOk2=L=>{const c=cntR(L);return c.G>=QUOTE.G&&c.F>=QUOTE.F&&c.C>=QUOTE.C};
/* per Francesco: circa 2,5 punti di valore di mercato per credito */
const lista=L=>L.length===1?L[0]:L.slice(0,-1).join(", ")+" e "+L[L.length-1];
/* compensazione di listone vista dal bot b (positiva = il bot incassa) */
const compB=(b,daBot,aBot)=>{const c=compens(b,ME,daBot,aBot);return c?(c.a===b?c.v:-c.v):0};
/* il bot b cerca lo scambio più furbo con Francesco: prende chi gli piace di più, dà chi vale meno per lui che per il mercato, e usa i crediti per far quadrare */
function offertaBot(b,forza){const k=effK();if(k>NREG||!ME)return null;const R=roseNow(),mine=(R[ME]||[]).filter(n=>!spFuoriB(n,ME,k)),his=(R[b]||[]).filter(n=>!spFuoriB(n,b,k));
  const pend=new Set((G.offerte||[]).filter(o=>o.stato==="aperta").flatMap(o=>[...o.da,...o.ricevi]));
  const PU=pupilli(b),INC=incedibile(b),want=mine.filter(n=>!pend.has(n)).sort((x,y)=>(PU.includes(y)?1:0)-(PU.includes(x)?1:0)||fit(b,y)-fit(b,x)).slice(0,8),give=his.filter(n=>!pend.has(n)&&n!==INC).sort((x,y)=>fit(b,x)-fit(b,y)).slice(0,8);
  let best=null;const cap=Math.max(0,Math.min(40,saldo(b)-COMM-10)),VC0=vuoleCr(b),ST=statoB(b);
  /* la proposta nasce dai VALORI: i due pacchetti devono essere vicini (entro il 25% in punti trade), i crediti servono solo a pareggiare, e al bot resta il vantaggio della sua soglia (da -5% a +10%) */
  const tryO=(da,ricevi)=>{if(!stessiRuoli(da,ricevi))return;if(!quoteOk2(mine.filter(n=>!ricevi.includes(n)).concat(da)))return;const inn=ricevi.reduce((s,n)=>s+mval(n),0),out=da.reduce((s,n)=>s+mval(n),0);if(Math.abs(inn-out)/Math.max(inn,out,1)>.25)return;
    /* il bot pensa alla SUA franchigia: parte chiedendo più della soglia (dal 2% al 5% in più), poi trattando può scendere */
    const th=soglia(b,ricevi,da,0),need=out*(1+th+.02+.03*rng("mg",b,da.join(),ricevi.join(),oggiIT()))-inn;let cr=0;if(need>0){cr=-Math.ceil(need/CRP());if(-cr>Math.min(40,saldo(ME)))return}else cr=Math.min(cap,Math.floor(-need/CRP()));if(cr<2)cr=0;
    const ev=tEv(b,ricevi,da,-cr);if(!ev.ok)return;const pIn=ricevi.reduce((s,n)=>s+val(n),0),pOut=da.reduce((s,n)=>s+val(n),0)||1;
    const sc=fitL(b,ricevi)-fitL(b,da)+(ricevi.some(n=>PU.includes(n))?.09:0)+.09*rng("of",b,da.join(),ricevi.join(),oggiIT())-Math.abs(cr)/400+(VC0&&cr<0?.05:0)+(ST.f==="compra"&&ST.mom!=="inizio"?Math.max(-.05,Math.min(.06,(pIn/pOut-1)*.25)):0)+(ST.f==="vende"?Math.max(-.04,Math.min(.05,(etaM(da)-etaM(ricevi))*.012)):0);if(!best||sc>best.sc)best={sc,da,ricevi,cr,ev}};
  for(const x of want)for(const y of give)tryO([y],[x]);
  if(!best||forza){for(let i=0;i<3;i++)for(let j=i+1;j<4;j++)for(let p=0;p<4;p++)for(let q=p+1;q<5;q++)if(want[i]&&want[j]&&give[p]&&give[q])tryO([give[p],give[q]],[want[i],want[j]])}
  if(!best)return null;return{da:best.da,ricevi:best.ricevi,cr:best.cr,why:perche(b,best.da,best.ricevi,best.cr)}}
/* il motivo, detto con il carattere del GM */
function perche(b,da,ricevi,cr){const P=TM[b].P,x=PL[ricevi[0]],y=PL[da[0]],R=[],ST=statoB(b),vc=cr<0?vuoleCr(b):null;
  if(vc)R.push(vc);if(pupilli(b).includes(ricevi[0]))R.push(`${ricevi[0]} lo seguo da settimane: è un mio pallino`);
  if(ST.f==="compra"&&ST.mom!=="inizio"&&x.age>=y.age+2&&val(ricevi[0])>val(da[0]))R.push(`sono ${ST.p}° e mi gioco il titolo: mi serve uno pronto come ${ricevi[0]}, in cambio ti lascio un giovane`);
  else if(giovB(ricevi[0])&&P.p<.5)R.push(`${ricevi[0]} è al ${x.yr}° anno NBA e fa già questi numeri: in una dinastia giocatori così valgono oro`);
  if(P.p<-.2&&x.age<y.age-2)R.push(`sto ricostruendo e ${ricevi[0]} ha ${x.age} anni: è il mio progetto`);
  else if(P.p>.5&&val(ricevi[0])>val(da[0]))R.push(`voglio vincere adesso e ${ricevi[0]} mi serve subito`);
  if(hot(ricevi[0])>val(ricevi[0])*1.1)R.push(`${ricevi[0]} è in forma pazzesca`);
  if((P.role[x.r]||1)>1.04)R.push(`sai che ${RNP[x.r]} sono la mia fissa`);
  if(b==="BAR")R.push("a me piacciono gli affari ragionati");if(b==="MUS")R.push("i numeri parlano chiaro");
  if(!R.length)R.push(`${ricevi[0]} nel mio sistema rende di più`);return R.slice(0,2).join(", ")}
function offTxt(b,o){const cb=compens(b,ME,o.da,o.ricevi),me=TM[ME].nick,v=VOICE[b]||{ciao:"Ciao",e:""};
  return`${v.ciao} ${me}! ${o.why[0].toUpperCase()+o.why.slice(1)}. Ti propongo: ti do <b>${H(lista(o.da))}</b> per <b>${H(lista(o.ricevi))}</b>${o.cr>0?` e ci aggiungo <b>${o.cr} crediti</b>`:o.cr<0?`, però mi metti <b>${-o.cr} crediti</b>`:""}.${cb?` (Listone: compensazione di ${cb.v} cr ${cb.da===ME?"a carico tuo":"a carico mio"}.)`:""} ${o.cr>0?"Più di così non posso 😅":"Pensaci "+v.e}`}
function mandaOfferta(b,o,d){const id="o"+b+Date.now().toString(36)+Math.floor(Math.random()*99);const of={da:o.da,ricevi:o.ricevi,cr:o.cr||0,why:o.why||"",id,b,d:d||oggiIT(),scade:dAdd(d||oggiIT(),4),stato:"aperta",chi:o.chi||"bot"};G.offerte=(G.offerte||[]).concat([of]);
  say(b,b,o.txt||offTxt(b,of),{k:o.chi==="cnt"?"cnt":"offer",x:{id},ts:d&&d<oggiIT()?tsAt(d,11+Math.floor(rng("ot",b,d)*9),Math.floor(rng("om",b,d)*59)):Date.now()});news(`📨 ${TM[b].nick} ti propongono uno scambio (Chat).`,b,"of");return of}
/* il bot valuta la proposta di Francesco: dai = giocatori di Francesco, ricevi = del bot, cr = crediti di Francesco al bot (negativo: li chiede al bot) */
function valuta(b,dai,ricevi,cr){const k=effK(),R=roseNow(),mine=R[ME]||[],his=R[b]||[];cr=cr||0;
  if(k>NREG)return{ok:false,txt:"Il mercato è chiuso fino alla prossima stagione."};
  if(!dai.length||dai.length!==ricevi.length)return{ok:false,txt:"Facciamo stesso numero di giocatori dalle due parti, così le rose restano a 13."};
  if(!stessiRuoli(dai,ricevi))return{ok:false,txt:`Non si può: ${RUOLI_TXT}.`};
  if(!quoteOk2(mine.filter(n=>!dai.includes(n)).concat(ricevi)))return{ok:false,txt:"Così resti senza abbastanza giocatori in un ruolo (servono almeno 4 G, 4 A, 2 C)."};
  const cb=compB(b,ricevi,dai);/* dal punto di vista del bot: dà ricevi, riceve dai */
  if(cr>0&&saldo(ME)<cr)return{ok:false,txt:`Mi offri ${cr} crediti ma in cassa ne hai ${saldo(ME)} 😅`};if(cr<0&&saldo(b)<-cr)return{ok:false,txt:`Non ho ${-cr} crediti da darti, in cassa ne ho ${saldo(b)}.`};
  const ev=tEv(b,dai,ricevi,cb+cr);if(ev.ok)return{ok:true,ev};
  if(ev.motivo)return{ok:false,txt:`No: ${ev.motivo}.`};
  /* controproposte: prima i crediti, poi un giocatore diverso. Se l'offerta era una rapina o gli proponi uno che non sopporta, prima ti prende in giro */
  const wst=dai.slice().sort((x,y)=>fit(b,x)-fit(b,y))[0],pre=ev.gain<ev.th-.14?pk([`${risata(b,dai.join(),ricevi.join())} Ci hai provato. `,"Mi hai preso per scemo? 😂 ","Bel tentativo, truffatore 😏 ","Questa non la commento nemmeno. "],"cvpre"+b,dai.join(),ricevi.join()):wst&&fit(b,wst)<=-.08?pk([`${H(wst)} non è proprio il mio tipo, lo sai 🙄 `,`Con ${H(wst)} parti male. `],"cvpr2"+b,wst):"";
  const maxE=Math.min(50,saldo(ME)-Math.max(0,cr)-(cb<0?0:cb));for(let e=5;e<=maxE;e+=5)if(tEv(b,dai,ricevi,cb+cr+e).ok)return{ok:false,cnt:{dai,ricevi,cr:cr+e},txt:`${pre||"Ci siamo quasi. "}Se ci metti <b>${cr+e>0?cr+e+" crediti":"…"}</b>${cr<0?` (invece di chiedermene ${-cr})`:""} chiudiamo subito.`};
  let alt=null;ricevi.forEach((y,i)=>his.filter(z=>!ricevi.includes(z)&&PL[z].r===PL[y].r&&!spFuoriB(z,b,k)).forEach(z=>{const r2=ricevi.slice();r2[i]=z;const c2=compB(b,r2,dai);if(tEv(b,dai,r2,c2+cr).ok&&(!alt||mval(z)>mval(alt.z)))alt={r2,z,y}}));
  if(alt)return{ok:false,cnt:{dai,ricevi:alt.r2,cr},txt:`${pre}${alt.y} ${pre?"così non te lo do":"non lo mollo"}. Però ti posso dare <b>${H(alt.z)}</b> al suo posto.`};
  let alt2=null;dai.forEach((x,i)=>mine.filter(w=>!dai.includes(w)&&PL[w].r===PL[x].r&&!spFuoriB(w,ME,k)).forEach(w=>{const d2=dai.slice();d2[i]=w;const c2=compB(b,ricevi,d2);if(tEv(b,d2,ricevi,c2+cr).ok&&(!alt2||mval(w)<mval(alt2.w)))alt2={d2,w,x}}));
  if(alt2)return{ok:false,cnt:{dai:alt2.d2,ricevi,cr},txt:`${pre}${alt2.x} non mi basta. Se al suo posto mi dai <b>${H(alt2.w)}</b> si fa.`};
  return{ok:false,ev,txt:ev.gain>ev.th-.05?"Non ci siamo, ma nemmeno lontani. Cambia qualcosa e riparliamone.":sfotto(b,dai,ricevi,ev)||pk(["No grazie, così ci perdo troppo.","Ahah, bel tentativo 😂 No.","Mi stai prendendo in giro? 😅","Non se ne parla."],"rj",b,dai.join(),ricevi.join())}}
/* domande veloci in privato */
function risposta(b,q){const R=roseNow(),mine=R[ME]||[],his=R[b]||[],P=TM[b].P,v=VOICE[b]||{e:""};
  if(q==="cerca"){const w=mine.slice().sort((x,y)=>bv(b,y)-bv(b,x)).slice(0,2),r=["G","F","C"].sort((x,y)=>(P.role[y]||1)-(P.role[x]||1))[0];return`${P.p<-.2?"Sto costruendo per il futuro: cerco giovani.":P.p>.5?"Voglio vincere subito: cerco gente pronta.":"Cerco qualità."} Mi piacciono ${RNP[r]}${w.length?`, e tra i tuoi mi piacciono parecchio <b>${H(lista(w))}</b>`:""}.${(pu=>pu.length?` I miei pallini in giro per la lega: <b>${H(lista(pu))}</b>`:"")(pupilli(b))} ${v.e}`}
  if(q==="vendi"){const inc=incedibile(b),g=his.filter(n=>n!==inc).sort((x,y)=>bv(b,x)/Math.max(1,mval(x))-bv(b,y)/Math.max(1,mval(y))).slice(0,3);return`Per il prezzo giusto ascolto offerte su <b>${H(lista(g))}</b>. Ma non regalo niente.${inc?` <b>${H(inc)}</b> invece non si tocca: è l'incedibile.`:""}`}
  return pk(["Dimmi tutto","Sono qui, parliamo di affari 😉","Se vuoi trattare mandami una proposta 🔁","Ok 👍"],"rq",b,Date.now()%97)}
function rispGruppo(){const p=pos(ME),me=TM[ME].nick,out=[];const n=1+(rng("ng",Date.now()%1000)<.5?1:0);altri(Date.now()%1000).slice(0,n).forEach((t,i)=>out.push([t,fill(pk(p<=2?TX.rispTop:p>N/2?TX.rispBot:TX.risp,"rg",t,Date.now()%1000+i),{me,p,e:VE(t)})]));return out}

/* ============ LA TESTA DEI GM BOT: progetto, soglia variabile, capire i messaggi ============ */
/* DOVE SI TROVA il bot: momento della stagione (inizio / metà / finale), classifica (zona titolo = prime 4) e quindi cosa fa: "compra", "vende", "neutro" */
function statoB(b){const P=TM[b].P,k=effK(),prog=Math.min(1,k/Math.max(1,NREG));let p=0,giocate=false;try{const st=classifica();p=st.findIndex(x=>x.t===b)+1;giocate=st.some(x=>x.w+x.l>0)}catch(e){}
  const top=Math.min(4,Math.max(2,Math.floor(N/2))),zona=p>0&&p<=top,vicino=p>0&&p<=top+Math.max(1,Math.round(N/8)),mom=!giocate||prog<.25?"inizio":prog>=.7?"finale":"meta";let f="neutro";
  if(mom==="inizio")f=P.p<-.2?"vende":P.p>.6?"compra":"neutro";/* a inizio anno nessuno si sta ancora giocando niente: conta solo il carattere */
  else if(mom==="meta")f=zona?(P.p>-.2?"compra":"neutro"):vicino?(P.p>.4?"compra":P.p<-.2?"vende":"neutro"):(P.p>.6?"neutro":"vende");
  else f=zona?"compra":vicino?(P.p<-.2?"vende":"compra"):"vende";/* nel finale chi è in corsa compra, chi è fuori pensa all'anno dopo */
  return{f,mom,prog,p,zona,vicino,top}}
const faseB=b=>statoB(b).f;
/* un credito vale come nel calcolatore Dreamers */
const crvS=b=>CRP();
/* rapporto con Francesco: offerte ridicole irritano, rifiuti ripetuti ammorbidiscono, affari fatti creano fiducia */
function rel(b){const C=CH();C.rel=C.rel||{};const r=C.rel[b]||(C.rel[b]={irr:0,no:0,ts:0});const gg=Math.floor((Date.now()-(r.ts||0))/864e5);if(r.ts&&gg>=2){r.irr=Math.max(0,r.irr-Math.floor(gg/2));r.no=Math.max(0,r.no-Math.floor(gg/3));r.ts=Date.now()}return r}
const relBad=b=>{const r=rel(b);r.irr=Math.min(3,r.irr+1);r.ts=Date.now()},relNo=b=>{const r=rel(b);r.no=Math.min(3,r.no+1);r.ts=Date.now()};
const affari=b=>G.mosse.filter(m=>m.tipo==="tr"&&((m.a===b&&m.b===ME)||(m.b===b&&m.a===ME))).length;
const etaM=L=>L.reduce((a,n)=>a+(PL[n]?PL[n].age:26),0)/Math.max(1,L.length);
/* quanto un giocatore è IN LINEA col progetto del GM: il suo metro (età, ruolo, stelle, forma) rispetto al valore Dreamers. Da -30% a +30% */
const fit=(b,n)=>Math.max(-.3,Math.min(.3,bv(b,n)/Math.max(1,mval(n))-1));
const fitL=(b,L)=>{const w=L.reduce((a,n)=>a+mval(n),0)||1;return L.reduce((a,n)=>a+fit(b,n)*mval(n),0)/w};
/* VANTAGGIO RICHIESTO dal bot sui VALORI DREAMERS (punti del calcolatore) per dire sì: da -5% a +10%.
   Scende se i giocatori che arrivano sono in linea col suo progetto, se gli servono per la fase in cui è (corsa al titolo / futuro), se ha un buco;
   sale se non c'entrano col progetto, se gli tocchi un pilastro, se è irritato. dai = giocatori che riceve, ricevi = quelli che cede, crToB = crediti che incassa; bb = scambio tra bot */
/* il bot ha BISOGNO DI CREDITI? (titolare rotto e cassa che non basta per una speciale, una speciale in preparazione, un free agent da chiamare): allora svende un po' pur di incassare */
/* OBIETTIVO DI CASSA del GM: perché sta raccogliendo crediti e quanti gliene mancano.
   - chi ricostruisce (o è fuori dai giochi) mette via crediti per il DRAFT dei giovani dell'anno dopo: premi di classifica + scambi
   - chi è in corsa vuole arrivare ai playoff con una TRADE SPECIALE (30 o 40) pronta in cassa, per avere le spalle coperte se si rompe un titolare
   - chi ha un titolare fuori e non arriva a una speciale cerca i 5-10 crediti che gli mancano */
function metaCr(b){const P=TM[b].P,S=statoB(b),s=saldo(b),k=effK(),R=roseNow()[b]||[];if(k>NT)return null;const M=(k,t,why)=>({k,t,manca:Math.max(0,t-s),why});
  if(S.f!=="vende"&&R.some(n=>injOut2(n)&&val(n)>=CREF*.45)&&!G.mosse.some(m=>m.tipo==="sp"&&m.t===b&&!m.chiusa)&&s<SP[30].cr+5)return M("inf",SP[30].cr+5,`ho un titolare fuori e mi mancano ${SP[30].cr+5-s} crediti per una trade speciale da 30`);
  if(S.f==="compra"&&(S.mom!=="inizio"||P.sp>.6)){const tp=P.sp>.5||P.p>.75?40:30,t=SP[tp].cr+(S.mom==="finale"?5:15);if(s<t)return M("po",t,`voglio arrivare ai playoff con una trade speciale da ${tp} pronta in cassa: mi mancano ${t-s} crediti`);return M("po",t,`tengo ${SP[tp].cr} crediti fermi per una trade speciale ai playoff`)}
  if(S.f==="vende"||P.p<=-.3){const gio=R.filter(n=>PL[n]&&(PL[n].age||27)<=23).length;return M("draft",CASSA0+60,`sto mettendo via crediti per il draft dei giovani dell'anno prossimo${gio>=4?" (la mia è una squadra giovane, ragiono a due anni)":""}`)}
  return null}
function vuoleCr(b){const P=TM[b].P,s=saldo(b),k=effK(),R=roseNow()[b]||[];if(k>NREG)return null;{const m=metaCr(b);if(m&&(m.manca>0||m.k==="draft"))return m.why}
  if(R.some(n=>injOut2(n)&&val(n)>=CREF*.45)&&s<SP[30].cr+COMM+15)return"ho un titolare fuori e mi mancano i crediti per una trade speciale";
  if(P.sp>.35&&s<75&&rng("vc1",b,k)<.2+.5*P.sp)return"sto mettendo da parte i crediti per una trade speciale";
  if(s<60&&rng("vc2",b,k)<.15+.35*P.spend)return"c'è un free agent che voglio chiamare all'asta e sono corto di crediti";
  if(s<COMM+12)return"sono a secco di crediti";return null}
const giovB=n=>{const o=PL[n];return o&&(o.yr||9)<=2&&o.gv>1.12};
function soglia(b,dai,ricevi,crToB,det,bb){const P=TM[b].P,S=statoB(b),f=S.f,R=roseNow(),his=R[b]||[],W=[];let th=.045+.04*(P.cash-1)-.03*(P.act-.6);const add=(v,w)=>{if(v){th+=v;W.push([v,w])}};
  const dF=fitL(b,dai)-fitL(b,ricevi);add(-Math.max(-.05,Math.min(.05,dF*.3)),"gusto");
  const dAge=etaM(dai)-etaM(ricevi),vIn=dai.reduce((a,n)=>a+val(n),0),vOut=ricevi.reduce((a,n)=>a+val(n),0)||1,prod=(vIn-vOut)/vOut;
  if(f==="compra")add(-Math.max(-.04,Math.min(.04,prod*.2))*(S.mom==="finale"?1:.5),"corsa");
  if(f==="vende"){add(Math.max(-.03,Math.min(.03,dAge*.006)),"futuro");if(crToB>0)add(-.01,"futuro")}
  /* in corsa da metà anno in poi: per un giocatore PRONTO (più vecchio e che rende di più) lascia andare un giovane sotto prezzo */
  if(f==="compra"&&S.mom!=="inizio"&&dAge>=2.5&&prod>.03)add(S.mom==="finale"?-.035:-.02,"pronto");
  /* i giovanissimi (1°-2° anno): chi non si gioca il titolo adesso li protegge e li cerca */
  if(ricevi.some(giovB)&&!(f==="compra"&&S.mom!=="inizio"))add(.02,"gioiello");
  if(dai.some(giovB)&&P.p<.5&&!(f==="compra"&&S.mom==="finale"))add(P.p<-.2?-.03:-.015,"talento");
  if(crToB>=10&&vuoleCr(b))add(crToB>=25?-.035:-.02,"liquidi");{const mt=metaCr(b);if(mt&&crToB>=5&&crToB<10&&mt.manca>0&&mt.manca<=12)add(-.02,"liquidi");if(mt&&crToB<=-5&&(mt.k==="draft"||saldo(b)+crToB<mt.t))add(mt.k==="draft"?.03:.02,"salvadanaio")}
  if(S.mom==="inizio")add(.01,"presto");if(S.mom==="finale"&&f==="compra"&&S.prog>.85)add(-.01,"scadenza");
  const ko=his.filter(n=>injOut2(n)&&!ricevi.includes(n)).map(n=>PL[n].r);if(dai.some(n=>!injOut2(n)&&ko.includes(PL[n].r)))add(-.015,"buco");
  if(dai.some(n=>injOut2(n))&&f!=="vende"&&b!=="SHA")add(.02,"rotto");
  const s=saldo(b);if(crToB>0){if(s<35)add(-.015*P.cash,"cassa");else if(s>110)add(.01,"ricco")}else if(crToB<0)add(Math.min(.04,-crToB/Math.max(1,s)*.08)*P.cash,"paga");
  /* GUSTI PERSONALI: l'incedibile non si cede (o costa carissimo), per un pallino si fa uno sconto, e ogni carattere ha i suoi no */
  const inc=incedibile(b),pu=pupilli(b),np=dai.filter(n=>pu.includes(n)).length,hitInc=!!inc&&ricevi.includes(inc);
  if(hitInc)add(np?.025:.05,"incedibile");if(np)add(np>1?-.04:-.03,"pupillo");
  if(P.p<=-.2&&dai.some(n=>PL[n].age>=31&&val(n)>=CREF*.4))add(.03,"vecchio");
  if(P.p>=.6&&f!=="vende"&&S.mom!=="inizio"&&dai.some(n=>(PL[n].yr||9)<=1))add(.025,"acerbo");
  {const rf=ruoloFisso(b);if(rf){const bestR=his.filter(n=>PL[n].r===rf).sort((x,y)=>val(y)-val(x))[0];if(bestR&&ricevi.includes(bestR)&&!hitInc)add(.02,"reparto");else if(dai.some(n=>PL[n].r===rf&&val(n)>=CREF*.5))add(-.015,"reparto")}}
  if(P.cash>=1.3&&crToB<=-10)add(.02,"taccagno");
  const top=his.slice().sort((x,y)=>bv(b,y)-bv(b,x)).slice(0,2);if(!hitInc&&ricevi.some(n=>top.includes(n))&&dF<.03)add(.02,"pilastro");
  if(!bb){const r=rel(b);add(.015*r.irr,"irritato");add(-.01*r.no,"vuole");add(-.005*Math.min(2,affari(b)),"fiducia")}add((rng("md",b,oggiIT())-.5)*.03,"umore");
  th=Math.max(-.05,Math.min(.12,th));return det?{th,W}:th}
function tEv(b,dai,ricevi,c,sc){const cr=c||0;
  if(cr>saldo(ME))return{ok:false,gain:-1,th:.1,motivo:`servirebbero ${cr} crediti e in cassa ne hai ${saldo(ME)}`};
  if(-cr>saldo(b))return{ok:false,gain:-1,th:.1,motivo:`dovrei tirare fuori ${-cr} crediti e in cassa ne ho ${saldo(b)}`};
  return tradeEval(b,dai,ricevi,c,1,Math.max(-.05,soglia(b,dai,ricevi,c)-(sc||0)))}

/* ---------- capire quello che scrive Francesco ---------- */
const nrm=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9+ ]/g," ").replace(/\s+/g," ").trim();
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j}return d[a.length][b.length]};
/* trova i giocatori nominati (nome intero, cognome, nome, anche con un errore di battitura). Se il cognome è di tutti e due (es. Thompson) decide la frase: "ti do…" = mio, "per…/dammi…" = suo */
function trovaNomi(txt,L,mine){const t=" "+nrm(txt)+" ",tok=t.trim().split(" "),hit=[];
  L.forEach(n=>{const p=nrm(n).split(" ").filter(w=>!/^(jr|sr|ii|iii|iv)$/.test(w)),full=p.join(" "),sur=p[p.length-1],first=p[0];let sc=0,key=full;
    if(t.includes(" "+full+" "))sc=4;else if(sur.length>=3&&t.includes(" "+sur+" ")){sc=3;key=sur}else if(first.length>=4&&p.length>1&&t.includes(" "+first+" ")){sc=2;key=first}
    else if(sur.length>=5){const w=tok.find(w=>w.length>=4&&lev(w,sur)<=(sur.length>=9?2:1));if(w){sc=1;key=w}}
    if(sc)hit.push({n,sc,key,full})});
  const pieni=hit.filter(h=>h.sc===4),by={};hit.forEach(h=>{if(h.sc<4&&pieni.some(f=>f.full.split(" ").includes(h.key)))return;(by[h.key]=by[h.key]||[]).push(h)});
  const out=[];Object.keys(by).forEach(k=>{let C=by[k];const mx=Math.max(...C.map(h=>h.sc));C=C.filter(h=>h.sc===mx);
    if(mine&&C.length>1&&C.some(h=>mine.includes(h.n))&&C.some(h=>!mine.includes(h.n))){const pre=t.slice(0,t.indexOf(" "+k+" ")+1),li=re=>{let j=-1,m;const g=new RegExp(re,"g");while((m=g.exec(pre)))j=m.index;return j};
      const io=li(" (ti do|ti offro|ti cedo|cedo|vendo|offro|ti interessa|ti piace|mio|miei|il mio) "),tu=li(" (per|dammi|voglio|mi dai|mi interessa|mi piace|tuo|tuoi|il tuo|in cambio di|quanto vuoi) ");if(io!==tu)C=C.filter(h=>mine.includes(h.n)===(io>tu))}
    C.sort((x,y)=>mval(y.n)-mval(x.n));out.push(C[0])});
  const mx=Math.max(0,...out.map(h=>h.sc));return out.filter(h=>h.sc>=Math.min(mx,2)).map(h=>h.n).filter((n,i,a)=>a.indexOf(n)===i)}
/* crediti nel messaggio: numero + verso (positivo = li mette Francesco, negativo = li chiede al bot) */
function trovaCr(txt){const t=nrm(txt);if(/senza crediti|niente crediti|zero crediti|togli i crediti|alla pari/.test(t)||/(^| )0 (crediti|cr)\b/.test(t))return{v:0,abs:true};
  const m=t.match(/(?:^|[^a-z0-9])\+? ?(\d{1,3}) ?(?:cr\b|crediti|credito|cred\b)/)||t.match(/\+ ?(\d{1,3})\b/)||(/credit|cassa|aggiung|metto|metti|conguaglio|soldi/.test(t)&&t.match(/(?:^| )(\d{1,3})(?: |$)/));if(!m)return null;
  const v=Math.min(200,+m[1]);if(!v)return{v:0,abs:true};const i=t.indexOf(m[1]),pre=t.slice(Math.max(0,i-34),i);
  const lastI=(re)=>{let j=-1,m2;const g=new RegExp(re,"g");while((m2=g.exec(pre)))j=m2.index;return j};
  const tu=lastI("mi dai|dammi|mi aggiungi|aggiungimi|mi metti|mettimi|tu metti|tu aggiungi|chiedo|mi paghi|pagami|mi devi|voglio|aggiungi tu|metti tu|ci metti|ci aggiungi|tuoi"),io=lastI("ti do|ti aggiungo|ci metto|ci aggiungo|ti offro|offro|aggiungo|metto|ti pago|pago|miei");
  return{v:tu>io?-v:v,abs:!/aggiung|in piu|altri|ancora|\+/.test(t)}}
const SI=/^(ok|okay|si|va bene|vabbe|ci sto|accetto|affare fatto|andata|d accordo|daccordo|perfetto|facciamolo|chiudiamo|fatto|deal|certo)\b/,NO=/^(no\b|rifiuto|non mi interessa|non ci sto|lascia stare|niente da fare|scordatelo)/;
const SCONTO=/sconto|troppo|esagerat|meno|abbassa|scendi|di meglio|migliora|sforzo|vienimi incontro|incontro|ultima offerta|caro|ladro|trattiamo|tratta|rilancia|qualcosa in piu|di piu/;
/* che cosa farebbe Francesco con la proposta aperta scrivendo "ok" o "no" */
function intentoOff(b,t0){const ap=(G.offerte||[]).filter(x=>x.b===b&&x.stato==="aperta").slice(-1)[0];if(!ap)return null;const t=nrm(t0);if(t.split(" ").length>5)return null;
  if(SI.test(t)&&!trovaCr(t0))return{a:"ofok",id:ap.id};if(NO.test(t)&&!SCONTO.test(t))return{a:"ofno",id:ap.id};return null}
/* manda una scheda (una sola proposta viva per bot: la nuova sostituisce la vecchia) */
function carta(b,dai,ricevi,cr,txt){(G.offerte||[]).forEach(o=>{if(o.b===b&&o.stato==="aperta")o.stato="sostituita"});
  const of=mandaOfferta(b,{da:ricevi,ricevi:dai,cr:-cr,why:"",txt,chi:"cnt"});const L=CH().th[b];if(L&&L.length)L[L.length-1].k="cnt";return of}
const crTxt=cr=>cr>0?` + <b>${cr} crediti</b> tuoi`:cr<0?` e ti aggiungo <b>${-cr} crediti</b>`:"";
/* perché sì / perché no, detto col carattere */
function umore(b,ev,dai,ricevi,c,si){const d=soglia(b,dai,ricevi,c,true),w=d.W.filter(x=>si?x[0]<0:x[0]>0).sort((x,y)=>Math.abs(y[0])-Math.abs(x[0]))[0],k=w?w[1]:"";
  const T={gusto:w&&w[0]<0?"sono giocatori in linea col mio progetto":"non sono giocatori da mio progetto",corsa:w&&w[0]<0?"sono in corsa per il titolo e mi rinforza subito":"sono in corsa per il titolo e così mi indebolisco adesso",futuro:w&&w[0]<0?"ormai penso alla prossima stagione e così ringiovanisco":"ormai penso al futuro e questo non mi aiuta",presto:"è presto, la stagione è appena iniziata e non ho fretta",scadenza:"il mercato sta per chiudere e voglio chiudere",buco:"ho un infortunato in quel ruolo e mi serve",rotto:"mi dai un infortunato",cassa:"i crediti mi fanno comodo, sono a secco",ricco:"di crediti ne ho già abbastanza",paga:"mi svuoti la cassa",pilastro:"mi tocchi uno dei miei pilastri",irritato:"dopo le offerte che mi hai fatto il prezzo sale",vuole:"un affare con te lo voglio fare",fiducia:"con te ho già fatto buoni affari",pronto:"sono in corsa e mi serve uno pronto adesso: per questo ti lascio il giovane a meno",gioiello:"mi chiedi uno dei miei giovani, e quelli me li tengo stretti",talento:"un giovane così nel mio progetto ci sta benissimo",salvadanaio:"i crediti li sto mettendo via per un obiettivo preciso, non li spendo volentieri",liquidi:"mi servono crediti adesso, quindi un piccolo sconto lo faccio",incedibile:"mi chiedi l'unico giocatore della mia rosa che non ha prezzo",pupillo:"quel giocatore lo seguo da tempo, è un mio pallino",vecchio:"io costruisco sui giovani, i trentenni non mi servono",acerbo:"io voglio vincere adesso, e un ragazzo al primo anno oggi non mi porta punti",reparto:w&&w[0]<0?"è proprio il ruolo su cui costruisco la squadra":"mi togli il migliore nel reparto a cui tengo di più",taccagno:"tirare fuori crediti mi fa male, li spendo solo per un affare sicuro",umore:w&&w[0]<0?"oggi sono di buon umore":"oggi non sono in vena di regali"};return T[k]||""}
/* risposta a una proposta completa scritta a parole */
function trattaProp(b,dai,ricevi,cr){BDV.lastP={b,dai,ricevi,cr};const r=valuta(b,dai,ricevi,cr);
  if(r.ok){const c=compB(b,ricevi,dai)+cr,u=umore(b,r.ev,dai,ricevi,c,true);carta(b,dai,ricevi,cr,`Fammi capire: mi dai <b>${H(lista(dai))}</b>${crTxt(cr)} per <b>${H(lista(ricevi))}</b>? ${r.ev.th<0?"Ci rimetto qualcosa, ma ":r.ev.gain>r.ev.th+.08?"Volentieri 😏 ":"Si può fare: "}${u||"ci sto"}. Conferma qui sotto 🤝`);return}
  if(r.cnt){carta(b,r.cnt.dai,r.cnt.ricevi,r.cnt.cr,r.txt);return}
  if(r.ev&&r.ev.gain<r.ev.th-.14)relBad(b);const u=r.ev?umore(b,r.ev,dai,ricevi,compB(b,ricevi,dai)+cr):"";say(b,b,r.txt+(u&&r.ev&&!/No:/.test(r.txt)?` (${u})`:"")+(rel(b).irr>=2?" E basta offerte al ribasso, che mi fai solo alzare il prezzo 😤":""))}
const libero=(n,t)=>!spFuoriB(n,t,effK());
/* "quanto vuoi per Y?": il bot dice il suo prezzo (un tuo giocatore, con o senza crediti) */
function chiedePer(b,y){const R=roseNow(),mine=(R[ME]||[]).filter(n=>libero(n,ME)),his=R[b]||[],C=[],maxC=Math.min(50,saldo(ME));if(!libero(y,b)){say(b,b,`${y} adesso è fuori per una trade speciale, non posso muoverlo.`);return}
  mine.filter(x=>PL[x].r===PL[y].r).forEach(x=>{if(!quoteOk2((R[ME]||[]).filter(n=>n!==x).concat(y)))return;const cb=compB(b,[y],[x]);for(let cr=0;cr<=maxC;cr+=5)if(tEv(b,[x],[y],cb+cr).ok){let c2=cr;if(!cr&&cb<=0){const cap=Math.min(30,saldo(b)-COMM-10);for(let e=1;e<=cap;e++){if(tEv(b,[x],[y],cb-e).ok)c2=-e;else break}if(c2<0)c2=Math.ceil(c2/2)}C.push({x,cr:c2,cost:mval(x)+c2*CRP()});break}});
  const top=his.slice().sort((p,q)=>bv(b,q)-bv(b,p)),pil=top.indexOf(y)<2;
  if(!C.length){say(b,b,pil?`<b>${H(y)}</b> è incedibile: è il centro del mio progetto ${VE(b)} Chiedimi altro.`:`Per <b>${H(y)}</b> non vedo niente nella tua rosa che mi faccia cambiare idea, nemmeno coi crediti. Guarda chi ti ho detto che mi piace.`);return}
  C.sort((p,q)=>p.cost-q.cost);const a=C[0],alt=C[1];
  carta(b,[a.x],[y],a.cr,`${pil?`${H(y)} è uno dei miei pilastri, quindi costa. `:""}Per <b>${H(y)}</b> voglio <b>${H(a.x)}</b>${a.cr>0?` più <b>${a.cr} crediti</b>`:a.cr<0?` e ti do pure <b>${-a.cr} crediti</b>`:""}.${alt?` In alternativa: ${H(alt.x)}${alt.cr>0?` + ${alt.cr} crediti`:alt.cr<0?` e ${-alt.cr} crediti miei`:""}.`:""} ${VE(b)}`)}
/* "ti interessa X?": il bot dice cosa darebbe */
function offrePer(b,x){const R=roseNow(),his=(R[b]||[]).filter(n=>libero(n,b)),P=TM[b].P,o=PL[x],C=[];if(!libero(x,ME)){say(b,b,`${x} è fuori per una tua trade speciale, non si può scambiare adesso.`);return}
  his.filter(y=>PL[y].r===o.r).forEach(y=>{if(mval(y)<mval(x)*.4||!quoteOk2((R[ME]||[]).filter(n=>n!==x).concat(y)))return;const cb=compB(b,[y],[x]);
    if(tEv(b,[x],[y],cb).ok){let c2=0;const cap=cb>0?0:Math.min(40,saldo(b)-COMM-10);for(let e=1;e<=cap;e++){if(tEv(b,[x],[y],cb-e).ok)c2=-e;else break}if(c2<0)c2=Math.ceil(c2*.6);C.push({y,cr:c2,sc:mval(y)-c2*CRP()})}
    else for(let cr=5;cr<=Math.min(30,saldo(ME));cr+=5)if(tEv(b,[x],[y],cb+cr).ok){C.push({y,cr,sc:mval(y)-cr*CRP()});break}});
  if(!C.length){const why=P.p<-.2&&o.age>=28?`ha ${o.age} anni e io guardo al futuro`:P.p>.4&&o.age<=21?"è ancora acerbo e io voglio vincere adesso":injOut2(x)?"è infortunato, non posso rischiare":(P.role[o.r]||1)<1?`${RNP[o.r]} non sono la mia priorità`:"con il mio metro vale meno di quanto pensi";say(b,b,sfotto(b,[x],[],null)||`<b>${H(x)}</b>? No grazie: ${why}.`);return}
  C.sort((p,q)=>q.sc-p.sc);const a=C[0];carta(b,[x],[a.y],a.cr,`<b>${H(x)}</b> mi interessa${bv(b,x)>mval(x)*1.04?" parecchio":""}. Ti do <b>${H(a.y)}</b>${a.cr<0?` e ci aggiungo <b>${-a.cr} crediti</b>`:a.cr>0?`, ma mi servono anche <b>${a.cr} crediti</b>`:""}.${C[1]?` Se preferisci, in alternativa c'è ${H(C[1].y)}.`:""}`)}
/* "fammi uno sconto": il bot può venire incontro (fino a 3 volte), in base a carattere e rapporto */
function sconto(b,ap){ap.h=(ap.h||0)+1;const P=TM[b].P,maxH=P.act>.75?3:P.cash>1.2?1:2,dai=ap.ricevi,ricevi=ap.da,cr=-(ap.cr||0),cb=compB(b,ricevi,dai);
  if(ap.h>maxH){if(ap.h>maxH+1)relBad(b);say(b,b,pk(["È la mia ultima parola. Prendere o lasciare.","Più di così no. Decidi tu.","Ho già fatto il massimo, non insistere 😅"],"up",b,ap.id,ap.h));return}
  const c2=cr-5;if((c2<0&&saldo(b)<-c2+COMM)||!tEv(b,dai,ricevi,cb+c2,.012*ap.h).ok){say(b,b,pk(["Non posso scendere: così è già al limite per me.","Mi piacerebbe, ma ci rimetterei. Resta com'è.","No, il prezzo è giusto così."],"ns",b,ap.id,ap.h));return}
  const of=carta(b,dai,ricevi,c2,pk(["Va bene, ti vengo incontro: ","Ok, un piccolo sforzo lo faccio: ","Solo perché sei tu: "],"sc",b,ap.id,ap.h)+(c2>0?`mi bastano <b>${c2} crediti</b> invece di ${cr}.`:c2===0?"togliamo i crediti, scambio alla pari.":`ci aggiungo <b>${-c2} crediti</b>.`));of.h=ap.h}
/* i piani del bot su free agent, speciali e cassa */
function piani(b){const P=TM[b].P,f=faseB(b),s=saldo(b);let c=null;try{liberi().filter(o=>o.g.length>=3).sort((x,y)=>Math.max(val(y.n),hot(y.n))-Math.max(val(x.n),hot(x.n))).slice(0,15).forEach(o=>{const m=astaMax(b,o.n);if(m.max>0&&(!c||m.sc>c.sc))c={n:o.n,m:m.max,sc:m.sc,why:m.why}})}catch(e){}
  const mt=metaCr(b);return`In cassa ho ${s} crediti. ${mt?mt.why[0].toUpperCase()+mt.why.slice(1)+". ":""}${f==="compra"?"Sono in corsa: se serve li spendo.":f==="vende"?"Penso al futuro: i crediti me li tengo stretti.":"Li uso solo per i colpi giusti."} ${c?`Tra i free agent tengo d'occhio <b>${H(c.n)}</b> (${H(c.why)})… ma non ti dico fino a quanto arrivo 😏`:giorniDa(dDraft())<14?"Abbiamo appena fatto il draft: chi volevo l'ho preso lì. Un free agent lo chiamo solo se nel frattempo esplode qualcuno.":"Tra i free agent adesso non vedo nessuno che mi migliori davvero: i crediti non si buttano."} ${P.sp>.5?"E una trade speciale, se mi si fa male un titolare, la attivo subito.":P.sp<.25?"Le trade speciali per me costano troppo.":"La trade speciale la tengo come ultima carta."}`}
function progetto(b){const f=faseB(b),p=pos(b);return`${TM[b].stile[0].toUpperCase()+TM[b].stile.slice(1)}. Sono ${p}° e ${f==="compra"?"voglio rinforzarmi adesso":f==="vende"?"sto già pensando alla prossima stagione: ascolto offerte per i veterani":"resto alla finestra, ma un buon affare non lo rifiuto"} ${VE(b)}`}
/* il bot legge il messaggio e risponde */
function parla(b,t0){const t=nrm(t0),R=roseNow(),mine=R[ME]||[],his=R[b]||[],all=trovaNomi(t0,mine.concat(his),mine),M=all.filter(n=>mine.includes(n)),Hs=all.filter(n=>his.includes(n)),c=trovaCr(t0),cr=c?c.v:0;
  const ap=(G.offerte||[]).filter(x=>x.b===b&&x.stato==="aperta").slice(-1)[0];
  if(effK()>NREG&&(M.length||Hs.length)){say(b,b,"Il mercato è chiuso fino alla prossima stagione.");return}
  if(M.length&&Hs.length){if(M.length===Hs.length&&!stessiRuoli(M,Hs)){say(b,b,`Non si può: ${RUOLI_TXT}. Qui mi dai ${M.map(n=>RN[PL[n].r].toLowerCase()).join(" + ")} e chiedi ${Hs.map(n=>RN[PL[n].r].toLowerCase()).join(" + ")}.`);return}if(M.length!==Hs.length){say(b,b,`Devono essere pari: mi nomini ${M.length} dei tuoi e ${Hs.length} dei miei. Dimmi ${Math.max(M.length,Hs.length)} per parte, così le rose restano a 13.`);return}trattaProp(b,M,Hs,cr);return}
  if(Hs.length){if(Hs.length===1)chiedePer(b,Hs[0]);else{const us=[],fr=Hs.map(h=>{const c=mine.filter(n=>libero(n,ME)&&PL[n].r===PL[h].r&&!us.includes(n)).sort((x,y)=>bv(b,y)-bv(b,x))[0];if(c)us.push(c);return c}).filter(Boolean);trattaProp(b,fr,Hs,cr)}return}
  if(M.length){if(M.length===1)offrePer(b,M[0]);else{const us=[],g=M.map(m=>{const c=his.filter(n=>libero(n,b)&&PL[n].r===PL[m].r&&!us.includes(n)).sort((x,y)=>bv(b,x)/Math.max(1,mval(x))-bv(b,y)/Math.max(1,mval(y)))[0];if(c)us.push(c);return c}).filter(Boolean);trattaProp(b,M,g,cr)}return}
  const oth=trovaNomi(t0,LIST.map(o=>o.n).filter(n=>!mine.includes(n)&&!his.includes(n)));
  if(oth.length&&nrm(oth[0]).split(" ").some(w=>w.length>=4&&t.includes(w))){const n=oth[0],ow=ORD.find(x=>(R[x]||[]).includes(n));if(ow)say(b,b,`${n} è dei ${TM[ow].nick}, devi parlare con loro. Io posso trattare solo i miei.`);else{let m=0;try{m=astaMax(b,n).max}catch(e){}say(b,b,`${n} è free agent: chiamalo all'asta in Trade live.${m>0?" Occhio però che potrei rilanciare 😏":" A me non interessa."}`)}return}
  if(c&&(ap||BDV.lastP&&BDV.lastP.b===b)){const base=ap?{dai:ap.ricevi,ricevi:ap.da,cr:-(ap.cr||0)}:BDV.lastP;trattaProp(b,base.dai,base.ricevi,c.abs?c.v:base.cr+c.v);return}
  if(ap&&SCONTO.test(t)){sconto(b,ap);return}
  if(/che cerchi|cosa cerchi|cosa ti serve|che ti serve|ti serve|ti interessa|chi ti piace|chi vuoi|cosa vuoi/.test(t)){say(b,b,risposta(b,"cerca"));return}
  if(/vend|cedi|cedibil|sul mercato|chi dai|chi molli|chi scambi/.test(t)){say(b,b,risposta(b,"vendi"));return}
  if(/offert|propo|scamb|trade|tratt|affar|scrivi(mi)? tu|fai tu|fammi tu|dimmi tu|dillo tu|comincia tu|inizia tu|parti tu|tocca a te|decidi tu|scegli tu|cosa mi dai|che mi dai|cosa (mi )?offri|hai qualcosa|hai idee|qualche idea|ti serve qualcuno dei miei|vuoi qualcuno/.test(t)){if(ap){say(b,b,"La mia proposta è qui sopra 👆 Dimmi tu cosa cambieresti: un nome, o quanti crediti.");return}const o=offertaBot(b,true);if(o)mandaOfferta(b,o);else say(b,b,pk(["Ho guardato la tua rosa: ad oggi da te non voglio nulla. Se cambia qualcosa ti scrivo io.","Ad oggi non c'è niente dei tuoi che mi serva al prezzo giusto. Ne riparliamo più avanti.","Per ora passo: nessuno scambio con te mi migliora la squadra. Se hai tu un'idea precisa, dimmi i nomi."],"nulla",b,Date.now()%97));return}
  if(/credit|cassa|soldi|free agent|\bfa\b|asta|aste|speciale|speciali/.test(t)){say(b,b,piani(b));return}
  if(/progetto|strategia|obiettiv|piano|punti a|come va|classifica|squadra/.test(t)){say(b,b,progetto(b));return}
  if(/^(ciao|ehi|hey|buongiorno|buonasera|salve|we|oh)\b/.test(t)){say(b,b,`${(VOICE[b]||{ciao:"Ciao"}).ciao}! ${pk(["Hai qualcosa da propormi?","Dimmi un nome e trattiamo.","Sei qui per affari, spero 😏"],"hi",b,Date.now()%97)}`);return}
  if(/grazie|grande|bravo|bella/.test(t)){say(b,b,pk(["Figurati 😉","Quando vuoi.","È un piacere fare affari."],"gz",b,Date.now()%97));return}
  if(/scarso|ladro|fortun|culo|perdi|ti batto|ti distruggo|vinco io|pippa|ridicol/.test(t)){say(b,b,pk(["Parla il campo, non la chat 😏","Ne riparliamo a fine turno.",`Detto da chi è ${pos(ME)}° in classifica… 😂`,"Ahah, intanto guarda la mia rosa."],"bt",b,Date.now()%97));return}
  say(b,b,pk(["Non ho capito bene. Scrivimi un nome (dei miei o dei tuoi) e ti dico subito cosa ne penso.","Parliamo di affari: dimmi chi vuoi, chi offri e quanti crediti ci metti.","Se vuoi trattare scrivi ad esempio: «ti do Tizio per Caio + 10 crediti»."],"nc",b,Date.now()%97))}
/* gruppo: risponde chi viene chiamato in causa */
function parlaGruppo(t0){const t=nrm(t0),R=roseNow(),out=[];const tm=BOT.filter(b=>t.includes(nrm(TM[b].nick))||t.includes(nrm(TM[b].nick).replace(/s$/,""))||(TM[b].city&&t.includes(nrm(TM[b].city))));
  const nm=trovaNomi(t0,BOT.flatMap(b=>R[b]||[])).filter(n=>nrm(n).split(" ").some(w=>w.length>=4&&t.includes(w)));
  nm.slice(0,2).forEach(n=>{const ow=BOT.find(b=>(R[b]||[]).includes(n));if(ow)out.push([ow,pk([`Giù le mani da ${n} 😤`,`${n} non si tocca. Se proprio lo vuoi scrivimi in privato… e porta i crediti`,`Ti piace ${n} eh? Lo so, è forte ${VE(ow)}`],"gn",ow,n,Date.now()%97)])});
  tm.filter(b=>!out.some(x=>x[0]===b)).slice(0,2).forEach(b=>out.push([b,/scamb|trade|vend|cerc|offr/.test(t)?"Scrivimi in privato che ne parliamo 😉":pk(["Mi hai chiamato? 😏","Parli di me? Guarda la classifica prima","Sempre a pensare a noi, eh "+VE(b)],"gt",b,Date.now()%97)]));
  if(!out.length&&/scamb|trade|vendo|cerco|offro|chi vuole|chi ha/.test(t)){BOT.slice().sort((x,y)=>TM[y].P.act-TM[x].P.act).slice(0,2).forEach((b,i)=>out.push([b,i?"Anche io ascolto. In privato però.":"Io ci sono: scrivimi in privato e vediamo cosa hai 😉"]))}
  return out.length?out:rispGruppo()}

/* ============ CHIACCHIERE DEL GRUPPO: ogni 8 minuti una conversazione tra i GM bot su cose VERE ============ */
/* partite della notte, tabellini, sfida del turno, classifica, valori della domenica, infortuni, free agent caldi, partite di stanotte, voci di mercato, giovani.
   Ogni conversazione = 2-4 messaggi che si rispondono; ogni fatto si usa una volta sola (chiave in G.chat.done); a volte taggano Francesco (@squadra). */
const CVMS=8*60000;
const cvTag=t=>`<i class="bdtag${t===ME?" me":""}">@${H(nk(t))}</i>`;
const cvP=n=>`<b>${H(sur(n))}</b>`;
const cvCity=c=>{try{if(typeof GZ_NBA!=="undefined"&&GZ_NBA[c])return GZ_NBA[c]}catch(e){}return c};
const cvLine=x=>{const a=[`${x.pts} punti`];if(x.reb>=6)a.push(`${x.reb} rimbalzi`);if(x.ast>=5)a.push(`${x.ast} assist`);if(x.stl>=3)a.push(`${x.stl} recuperi`);if(x.blk>=3)a.push(`${x.blk} stoppate`);return a.join(", ")};
const cvD=d=>{const o=oggiUS();return d===dAdd(o,-1)?"stanotte":d===dAdd(o,-2)?"l'altra notte":"il "+dIt(d)};
/* l'ultima notte con tutte le partite finite */
function cvNight(){const o=oggiUS();for(let i=1;i<=4;i++){const d=dAdd(o,-i),L=TV.days[d]||[];if(L.length&&L.every(g=>g[5]==="F"||g[5]==="P"))return d}return null}
const cvOwn=()=>{const R=roseNow(),m={};ORD.forEach(t=>(R[t]||[]).forEach(n=>m[n]=t));return m};
const cvTon=t=>{const o=oggiUS(),R=roseNow()[t]||[];return R.filter(n=>{const g=PL[n]&&gOf(PL[n].nba,o);return g&&g[5]==="S"&&!injOut2(n)})};
/* la frase "di carattere" del GM, ogni tanto */
const CVTIC={BEA:["La mia tana non si tocca.","Sotto canestro comando io."],TIG:["Quando punto uno, è già mio.","Io non rilancio: azzanno."],BDG:["Io non mollo. Mai.","Si tratta finché non vinco io."],RAM:["Un passo alla volta, ma sempre in salita.","Chi corre in montagna cade."],PEL:["Ogni settimana si butta la rete.","Il mare dei free agent è pieno di pesci."],WIZ:["Guardate bene la mano destra…","Due per uno e siamo tutti contenti. Io di più."],KNI:["Una parola è una parola.","Si vince con onore o non si vince."],HOR:["Bzzz. Vi do fastidio? Bene.","Se non la vinco io, almeno la pagate cara."],KAN:["Ho cambiato idea. Di nuovo.","Oggi si compra. Domani vediamo."],COY:["Quello che buttate voi, lo mangio io.","Io aspetto. Qualcuno sbaglia sempre."],COU:["Io caccio da sola.","Non mi servono soci."],TOR:["Testa bassa e carica!","Io non giro intorno: travolgo."],DRA:["Il talento non si svaluta mai.","Io colleziono, non scambio figurine."],KRA:["Tutto ha un prezzo. Tutto.","I crediti non si infortunano mai."],SCO:["Ultimo oggi, primo al draft domani.","Perdere bene è un'arte."],PAN:["I conti si fanno a primavera.","Io la speciale ce l'ho già pronta in cassa."],CON:["Io compro col cuore.","Certi nomi non si discutono, si amano."],FLA:["Compro quando piangete, vendo quando ridete.","Il picco è il momento di vendere."],YET:["I miei ragazzi non si toccano.","La fedeltà paga, prima o poi."],TIT:["Il futuro è per chi non sa vincere oggi.","All-in. Sempre."],ORC:["Io guardo a tre anni da qui.","Pazienza, ragazzi. Pazienza."],COM:["Le stelle vincono i titoli, punto.","Io voglio lo spettacolo."],BAR:["Io guardo solo il rapporto qualità/prezzo.","Ogni credito sprecato è un peccato."],JAC:["Chi è caldo gioca, chi è freddo si vende.","Io intanto ho già tre trattative aperte."],FIR:["Datemi una guardia che crea e sono felice.","Il basket è dei playmaker."],BIS:["I veterani non tradiscono mai.","L'esperienza non si compra al draft."],GAT:["Chi controlla l'area controlla la partita.","Rimbalzi e stoppate, il resto è contorno."],MUS:["I numeri non mentono.","Guardate le medie, non le serate."],SHA:["Io sento odore di occasione.","Dove c'è un infortunato c'è un affare."],OWL:["Il potenziale prima di tutto.","Tra due anni ne riparliamo."],RAT:["A me servono quelli che ne fanno 50.","Meglio un'esplosione che dieci serate normali."],COR:["All'arrembaggio!","Le ali vincono le partite."],ROA:["Velocità, ragazzi. Velocità.","Chi corre vince."],POL:["Io non ho fretta.","Calma. Il mercato premia chi aspetta."],CUD:["Io rischio, sempre.","Chi non scommette non vince."],RHI:["Tredici giocatori veri, non tre stelle e dieci comparse.","La profondità paga sul lungo periodo."]};
const cvTic=(b,...k)=>rng("tic",b,...k)<.22&&CVTIC[b]?"<br>"+CVTIC[b][Math.floor(rng("ti2",b,...k)*CVTIC[b].length)]:"";
/* ---- argomenti: ognuno ritorna {key, m:[[squadra, testo], ...]} oppure null ---- */
const CVT={
 /* la prestazione della notte */
 notte(s,D){const d=cvNight();if(!d)return null;const own=cvOwn(),L=[];Object.keys(own).forEach(n=>{const x=PL[n].byD[d];if(x&&x.v>=28)L.push({n,t:own[n],x})});L.sort((a,b)=>b.x.v-a.x.v);
  const c=L.filter(z=>!D["cvn"+d+z.n]).slice(0,6);if(!c.length)return null;const z=c[Math.floor(rng("cv",s,"n")*Math.min(3,c.length))],{n,t,x}=z,ln=cvLine(x),key="cvn"+d+n;
  const best=u=>{const B=(roseNow()[u]||[]).map(m=>({m,x:PL[m].byD[d]})).filter(q=>q.x).sort((a,b)=>b.x.v-a.x.v)[0];return B||null};
  if(t===ME){const a=altri(s+"a")[0],b=altri(s+"b",a)[0];return{key,m:[[a,pk([`${cvTag(ME)} ${cvP(n)} ${cvD(d)}: ${ln}, <b>${f1(x.v)} PDK</b> contro ${cvCity(x.opp.replace("@",""))}. Quanto vuoi? Dico sul serio`,`${cvTag(ME)} complimenti per ${cvP(n)}: ${ln} (${f1(x.v)} PDK). Non capita tutte le sere però 😏`,`Ok, ${cvP(n)} ${f1(x.v)} PDK ${cvD(d)} (${ln}). ${cvTag(ME)} adesso non montarti la testa`],"cvnm",s)],[b,pk([`Non glielo dite che poi alza il prezzo 🙄`,`Una serata così la fanno tutti. Vediamo la prossima`,`Io gliel'avevo chiesto due settimane fa e mi ha riso in faccia. Aveva ragione lui ${VE(b)}`],"cvnm2",s)]]}}
  const u=altri(s+"u",t)[0],bu=best(u),m=[[t,pk([`${cvP(n)} ${cvD(d)}: ${ln}. <b>${f1(x.v)} PDK</b> contro ${cvCity(x.opp.replace("@",""))} ${VE(t)}`,`Avete visto ${cvP(n)}? ${ln} in ${Math.round(x.min)} minuti, ${f1(x.v)} PDK. Ditemi chi ce l'ha uno così`,`Buongiorno: ${cvP(n)} ${f1(x.v)} PDK (${ln}). Prendete appunti ${VE(t)}`,`${ln} per ${cvP(n)} ${cvD(d)}. ${f1(x.v)} PDK. E qualcuno diceva che l'avevo pagato troppo`],"cvn",s)+cvTic(t,s)]];
  if(bu&&bu.x.v>=x.v*.85)m.push([u,pk([`Bravo, ma ${cvP(bu.m)} ne ha fatti ${f1(bu.x.v)} (${cvLine(bu.x)}). Non sei l'unico`,`Sì sì. Intanto ${cvP(bu.m)}: ${cvLine(bu.x)}, ${f1(bu.x.v)} PDK. Pari e patta`],"cvn2",s)]);
  else m.push([u,pk([`Contro ${cvCity(x.opp.replace("@",""))} li faccio anche io ${Math.round(x.pts)} punti 😂`,`Bella serata, ma la media è ${f1(PL[n].avg||0)}. Deve rifarlo`,`${Math.round(x.min)} minuti in campo: con quel minutaggio ci mancherebbe`,`Ok, stanotte il migliore è tuo. Segnato`,`Bello eh. ${bu?`Il mio migliore si è fermato a ${f1(bu.x.v)} con ${cvP(bu.m)}, stanotte hai vinto tu`:"Stanotte hai vinto tu"}`,pos(t)>Math.ceil(N/2)&&classifica().some(q=>q.n)?`Goditela, che in classifica sei ${pos(t)}° ${VE(u)}`:`Una partita. Io guardo le medie`],"cvn3",s)]);
  if(rng("cv",s,"n3")<.55)m.push([t,pk([`Invidia, solo invidia.`,`Parla il campo, non io ${VE(t)}`,`Tra una settimana ne riparliamo.`,`Tabellino alla mano, c'è poco da discutere`,`E non era nemmeno la sua serata migliore`,`${f1(PL[n].avg||0)} di media in ${PL[n].g.length} partite. Fai tu i conti`],"cvn4",s)]);return{key,m}},
 /* la serata storta */
 flop(s,D){const d=cvNight();if(!d)return null;const own=cvOwn(),L=[];Object.keys(own).forEach(n=>{const x=PL[n].byD[d],o=PL[n];if(x&&x.min>=22&&o.avg>=22&&x.v<=o.avg*.5)L.push({n,t:own[n],x})});L.sort((a,b)=>a.x.v/PL[a.n].avg-b.x.v/PL[b.n].avg);
  const z=L.find(q=>!D["cvf"+d+q.n]);if(!z)return null;const{n,t,x}=z,key="cvf"+d+n,a=altri(s+"f",t)[0],fg=x.fga?` (${x.fgm}/${x.fga} al tiro)`:"";
  const m=[[a,pk([`${cvTag(t)} ${cvP(n)} ${cvD(d)}: ${x.pts} punti in ${Math.round(x.min)} minuti${fg}, ${f1(x.v)} PDK. Tutto bene a casa?`,`${f1(x.v)} PDK per ${cvP(n)} con ${Math.round(x.min)} minuti in campo${fg}. ${cvTag(t)} lo metti in tribuna la prossima?`,`${cvTag(t)} ho visto il tabellino di ${cvP(n)}: ${x.pts} punti${fg}. La media era ${f1(PL[n].avg)}… era`],"cvf",s)]];
  if(t!==ME)m.push([t,pk([`Media stagionale ${f1(PL[n].avg)}. Una serata storta capita, stai sereno`,`Capita. Il tuo migliore quanto ha fatto, scusa?`,`Lo so, l'ho vista. Non infierire ${VE(t)}`,`Tanto conta il miglior PDK del turno, e ${cvP(n)} ha ancora partite`],"cvf2",s)+cvTic(t,s)]);
  else if(rng("cv",s,"f2")<.6)m.push([altri(s+"g",a)[0],pk([`Dai non infierire, anche i tuoi stanotte non hanno brillato`,`Io al posto suo lo venderei prima che scenda il valore 👀`],"cvf3",s)]);return{key,m}},
 /* la sfida del turno */
 sfida(s,D){const k=curK();if(k>NT)return null;const W=week(k),P=pairs(k);if(!P.length||!W.started||W.closed)return null;const o=oggiUS(),left=Math.max(0,Math.round((Date.parse(W.end)-Date.parse(o))/864e5)+1);
  const p=P[Math.floor(rng("cv",s,"s")*P.length)],key="cvs"+k+p[0]+o+(left>1?Math.floor(rng("cv",s,"s2")*2):0);if(D[key])return null;let[a,b]=p;const A=squadra(k,a,W).score||0,B=squadra(k,b,W).score||0;if(!A&&!B)return null;if(B>A)[a,b]=[b,a];
  const hi=Math.max(A,B),lo=Math.min(A,B),df=hi-lo,ta=cvTon(a).length,tb=cvTon(b).length,tx=`${TM[a].nick} ${f1(hi)} – ${f1(lo)} ${TM[b].nick}`;
  const sp=a===ME?altri(s+"s",b)[0]:a,m=[];
  if(a===ME)m.push([b,pk([`${cvTag(ME)} sei avanti ${f1(hi)}–${f1(lo)}, ma ${left>1?`mancano ${left} notti`:"non è finita"} e stanotte io ne ho ${tb} in campo`,`${cvTag(ME)} ${f1(df)} punti di vantaggio non bastano. ${tb?`Stanotte giocano ${tb} dei miei`:"Ci vediamo alla fine del turno"} ${VE(b)}`],"cvs",s)]);
  else m.push([a,pk([`Turno ${kL(k)}: ${tx}. ${b===ME?cvTag(ME):nk(b)}, ${left>1?`mancano ${left} notti`:"è l'ultima notte"} e sei sotto di ${f1(df)} ${VE(a)}`,`${b===ME?cvTag(ME):nk(b)} siamo ${f1(hi)}–${f1(lo)} per me. ${ta?`E stanotte ne ho ancora ${ta} in campo`:"Vediamo se rimonti"}`,`${tx}. ${df<15?"Partita vera, me la sto sudando":"Per ora la controllo io"} ${VE(a)}`],"cvs",s)]);
  if(b!==ME&&a!==ME)m.push([b,pk([`${tb?`Stanotte ne ho ${tb} in campo${tb>ta?`, tu ${ta}`:""}. Non è finita`:`Stanotte non gioca nessuno dei miei… mi sa che è andata`}`,`${df<15?`${f1(df)} punti si recuperano con una partita buona`:"Ride bene chi ride ultimo"} ${VE(b)}`,`Conta il miglior PDK del turno: basta una serata giusta dei miei`],"cvs2",s)+cvTic(b,s)]);
  else if(a===ME&&rng("cv",s,"s3")<.5)m.push([altri(s+"s3",b)[0],`Io tifo ${nk(b)}, senza offesa ${cvTag(ME)} 😇`]);
  if(m.length<3&&rng("cv",s,"s4")<.5){const c=altri(s+"s4",a,b)[0];if(c){const q=P.find(z=>z.includes(c));if(q){const e=q[0]===c?q[1]:q[0],C=squadra(k,c,W).score||0,E=squadra(k,e,W).score||0;m.push([c,`Io intanto ${C>=E?"sono avanti":"sono sotto"} ${f1(C)}–${f1(E)} con ${e===ME?cvTag(ME):nk(e)}. ${C>=E?"Tutto sotto controllo":"Ma la ribalto"}`])}}}return{key,m}},
 /* la classifica */
 classifica(s,D){const st=classifica();if(!st.some(x=>x.n))return null;const k=curK(),key="cvc"+k+Math.floor(rng("cv",s,"c")*3);if(D[key])return null;const ld=st[0],ul=st[st.length-1],sk=st.find(x=>x.f.length>=3&&x.f.slice(-3).every(r=>r==="V")),bad=st.find(x=>x.f.length>=3&&x.f.slice(-3).every(r=>r==="P")),cut=NPO(N)?8:1,m=[];
  const who=t=>t===ME?cvTag(ME):nk(t);
  if(sk&&rng("cv",s,"c1")<.5){const sp=sk.t===ME?altri(s+"c")[0]:sk.t;m.push([sp,sk.t===ME?`${cvTag(ME)} tre vittorie di fila. Ok, adesso ti prendiamo sul serio (${sk.w}-${sk.l})`:`Tre di fila. ${sk.w}-${sk.l} e ${f1(sk.avg)} di media a turno. Chi ci ferma? ${VE(sp)}`]);const r=altri(s+"c2",sk.t)[0];m.push([r,pk([`Calendario facile, niente di più`,`Vediamo contro di me come va`,`${ld.t!==sk.t?`Intanto in testa c'è ${who(ld.t)}`:"Primo adesso non vuol dire primo alla fine"}`],"cvc2",s)])}
  else if(bad&&rng("cv",s,"c3")<.5){const sp=altri(s+"c3",bad.t)[0];m.push([sp,`${who(bad.t)} tre sconfitte di fila (${bad.w}-${bad.l}). ${bad.t===ME?"Serve una mano? 😇":"Tutto bene lì?"}`]);if(bad.t!==ME)m.push([bad.t,pk([`Il premio di regular season per chi arriva dietro è più alto. Sto investendo 😌`,`Ho avuto due infortunati, aspettate che tornino`,`Ridete ridete. ${TM[bad.t].P.p<0?"Io costruisco per l'anno prossimo":"Mi rifaccio nel prossimo turno"}`],"cvc4",s)+cvTic(bad.t,s)])}
  else{const sp=ld.t===ME?altri(s+"c5")[0]:ld.t;m.push([sp,ld.t===ME?`Classifica: ${cvTag(ME)} primo con ${ld.w}-${ld.l}. Chi l'avrebbe detto. Ultimi: ${nk(ul.t)} (${ul.w}-${ul.l})`:`Classifica aggiornata: noi primi ${ld.w}-${ld.l}, media ${f1(ld.avg)}. ${who(ul.t)} ultimo con ${ul.w}-${ul.l} ${VE(sp)}`]);
   if(NPO(N)&&st.length>8){const x8=st[7],x9=st[8];m.push([x9.t===ME?altri(s+"c6",sp)[0]:x9.t,x9.t===ME?`${cvTag(ME)} sei 9°: oggi saresti fuori dai playoff. Ti manca ${x8.w-x9.w>0?`${x8.w-x9.w} vittoria`:"solo la media punti"} per prendere ${nk(x8.t)}`:`Io sono 9°, a ${x8.w-x9.w>0?`${x8.w-x9.w} vittoria`:"un soffio"} dai playoff. ${who(x8.t)} guardati le spalle`])}
   else if(ul.t!==ME)m.push([ul.t,pk([`Ultimo adesso. Il premio di regular season più alto però lo prendo io 😌`,`Lasciatemi lavorare.`],"cvc7",s)]);else m.push([altri(s+"c8",sp)[0],`${cvTag(ME)} ultimo posto… almeno a fine anno prendi il premio più alto 😅`])}
  return m.length?{key,m}:null},
 /* i valori della domenica */
 valori(s,D){let w=null;try{w=valStorico(Date.now()).weeks.find(x=>x.ch.length)}catch(e){}if(!w)return null;const own=cvOwn(),L=w.ch.filter(x=>own[x.n]&&Math.abs(x.p)>=6&&!D["cvv"+w.date+x.n]);if(!L.length)return null;
  const x=L[Math.floor(rng("cv",s,"v")*Math.min(5,L.length))],t=own[x.n],key="cvv"+w.date+x.n,up=x.p>0,a=altri(s+"v",t)[0],dd=w.date.slice(0,5),m=[];
  if(up){if(t!==ME){m.push([t,pk([`Valori di domenica ${dd}: ${cvP(x.n)} +${x.p}% (da ${x.a} a ${x.b}). L'avevo detto io ${VE(t)}`,`${cvP(x.n)} sale ancora: ${x.a} → ${x.b}. Chi me lo voleva pagare poco?`],"cvv",s)]);m.push([a,pk([`Vendilo adesso che è al massimo, dammi retta`,`${x.b} mi sembra tanto. Tra due settimane scende`,`Complimenti. A quanto lo dai? Chiedo per un amico`],"cvv2",s)]);if(rng("cv",s,"v3")<.5)m.push([t,pk([`Non è in vendita.`,`Si tratta solo in privato, e porta i crediti`],"cvv3",s)+cvTic(t,s)])}
   else{m.push([a,`${cvTag(ME)} ${cvP(x.n)} +${x.p}% domenica (${x.a} → ${x.b}). Te lo stai godendo o lo vendi al massimo?`]);m.push([altri(s+"v2",a)[0],`Se lo vende io ci sono 🙋`])}}
  else{m.push([a,`${cvTag(t)} ${cvP(x.n)} ${x.p}% domenica: da ${x.a} a ${x.b}. ${pk(["Te l'avevo detto di venderlo","Brutta botta","Si mette male"],"cvv4",s)}`]);if(t!==ME)m.push([t,pk([`Massimo ±15% a settimana, si riprende. Io non vendo in saldo`,`È il momento di comprare, non di vendere. Voi non capite`,`Lo so. Fa male ${VE(t)}`],"cvv5",s)+cvTic(t,s)])}
  return{key,m}},
 /* infortuni veri */
 infortuni(s,D){const own=cvOwn(),L=Object.keys(own).filter(n=>injOut2(n)&&val(n)>=CREF*.4&&!D["cvi"+n+Math.floor(effK()/2)]);if(!L.length)return null;const n=L[Math.floor(rng("cv",s,"i")*L.length)],t=own[n],key="cvi"+n+Math.floor(effK()/2);let I=null;try{I=INJ[n]}catch(e){}
  const det=I?`${I.tipo?` (${String(I.tipo).toLowerCase()})`:""}${I.rientro?`. ${I.rientro}`:""}`:"",a=altri(s+"i",t)[0],sl=saldo(t),m=[];
  m.push([a,`${cvTag(t)} senza ${cvP(n)}${det}. ${pk(["Come la metti?","Trade speciale in arrivo?","Chi gioca al suo posto?"],"cvi",s)}`]);
  if(t!==ME)m.push([t,sl>=SP[30].cr+COMM?pk([`Ho ${sl} crediti in cassa: se trovo il free agent giusto la speciale da 30 la faccio`,`Ci sto pensando. ${sl} crediti ci sono, manca il nome giusto`],"cvi2",s):pk([`Con ${sl} crediti in cassa la speciale me la sogno. Stringo i denti`,`Sono a ${sl} crediti… se qualcuno vuole comprare un mio giocatore, è il momento`],"cvi3",s)]);
  else m.push([altri(s+"i2",a)[0],pk([`Se ti servono crediti per la speciale io un giocatore te lo compro volentieri 😏`,`Occhio che i free agent buoni finiscono presto`],"cvi4",s)]);return{key,m}},
 /* free agent caldi */
 fa(s,D){if(effK()>NREG)return null;let L=[];try{L=liberi().filter(o=>o.g.length>=4&&hot(o.n)>=22&&!D["cva"+o.n+effK()]).sort((a,b)=>hot(b.n)-hot(a.n)).slice(0,5)}catch(e){}if(!L.length)return null;const o=L[Math.floor(rng("cv",s,"a")*L.length)],n=o.n,key="cva"+n+effK(),u=o.g.slice(-3).map(x=>f1(x.v)).join(", "),[a,b]=altri(s+"a");
  const m=[[a,pk([`Ma ${cvP(n)} è ancora libero? Ultime tre: ${u} PDK. ${RN[o.r]}, ${o.age} anni, ${cvCity(o.nba)}`,`Free agent: ${cvP(n)} (${cvCity(o.nba)}) viaggia a ${u} nelle ultime tre. Nessuno lo chiama?`],"cva",s)]];
  if(b)m.push([b,pk([`Base d'asta ${minBid(n)} più ${COMM} di commissione. Giù le mani, lo chiamo io`,`L'ho visto. Ma chi svincoli per prenderlo?`,`Fuoco di paglia. ${f1(o.avg||0)} di media stagionale`],"cva2",s)+cvTic(b,s)]);
  if(rng("cv",s,"a3")<.4)m.push([a,pk([`Allora ci vediamo all'asta 😈`,`${cvTag(ME)} tu che dici, lo chiami?`],"cva3",s)]);return{key,m}},
 /* le partite di stanotte */
 stasera(s,D){const o=oggiUS(),GD=(TV.days[o]||[]).filter(g=>g[5]==="S");if(GD.length<1)return null;const key="cvt"+o+Math.floor(rng("cv",s,"t")*3);if(D[key])return null;const[a,b]=altri(s+"t"),A=cvTon(a),g=GD[Math.floor(rng("cv",s,"t2")*GD.length)],ora=oraIt(g).replace(" (+1)","");
  const inG=t=>(roseNow()[t]||[]).filter(n=>PL[n].nba===g[0]||PL[n].nba===g[1]);const gi=inG(a),m=[];
  m.push([a,`Stanotte ${GD.length} partite. ${cvCity(g[0])}–${cvCity(g[1])}${ora?` alle ${ora}`:""}${gi.length?`: lì ho ${gi.slice(0,2).map(cvP).join(" e ")}`:""}. In tutto ne ho ${A.length} in campo ${VE(a)}`]);
  if(b){const B=cvTon(b);m.push([b,B.length>A.length?`Io ${B.length}: ${B.slice().sort((x,y)=>val(y)-val(x)).slice(0,3).map(cvP).join(", ")}. Stanotte si recupera`:B.length?`Io solo ${B.length}${B[0]?` (${cvP(B.slice().sort((x,y)=>val(y)-val(x))[0])} su tutti)`:""}. Mi basta una serata buona`:`Io nessuno stanotte. Guardo e soffro`])}
  const M=cvTon(ME);if(rng("cv",s,"t3")<.45)m.push([altri(s+"t4",a,b)[0]||a,M.length?`${cvTag(ME)} tu ne hai ${M.length} stanotte. ${cvP(M.slice().sort((x,y)=>val(y)-val(x))[0])} lo guardo anche io`:`${cvTag(ME)} stanotte dei tuoi non gioca nessuno, riposati 😴`]);return{key,m}},
 /* una partita NBA vera della notte */
 partita(s,D){const d=cvNight();if(!d)return null;const own=cvOwn(),GD=(TV.days[d]||[]).filter(g=>g[5]==="F"&&g[2]!=null&&!D["cvg"+d+g[0]]);if(!GD.length)return null;const sc=g=>Object.keys(own).filter(n=>(PL[n].nba===g[0]||PL[n].nba===g[1])&&PL[n].byD[d]).sort((x,y)=>PL[y].byD[d].v-PL[x].byD[d].v);
  const C=GD.map(g=>({g,L:sc(g)})).filter(z=>z.L.length>=2).sort((x,y)=>Math.abs(x.g[2]-x.g[3])-Math.abs(y.g[2]-y.g[3]));if(!C.length)return null;const{g,L}=C[Math.floor(rng("cv",s,"g")*Math.min(3,C.length))],key="cvg"+d+g[0],hw=g[3]>g[2],W=hw?g[1]:g[0],Lo=hw?g[0]:g[1],n1=L[0],n2=L.find(n=>own[n]!==own[n1])||L[1],t1=own[n1],t2=own[n2],x1=PL[n1].byD[d],x2=PL[n2].byD[d];
  const sp=t1===ME?altri(s+"g")[0]:t1,m=[[sp,`${cvCity(W)} batte ${cvCity(Lo)} ${Math.max(g[2],g[3])}–${Math.min(g[2],g[3])} ${cvD(d)}. ${t1===ME?`${cvTag(ME)} il tuo ${cvP(n1)}`:cvP(n1)}: ${cvLine(x1)}, ${f1(x1.v)} PDK${Math.abs(g[2]-g[3])<=5?". Che finale":""}`]];
  if(t2!==t1){const r=t2===ME?altri(s+"g2",sp)[0]:t2;m.push([r,t2===ME?`E ${cvP(n2)} di ${cvTag(ME)} ${f1(x2.v)} (${cvLine(x2)}). Bella partita per tutti e due`:`Nella stessa partita ${cvP(n2)} ${f1(x2.v)} PDK (${cvLine(x2)}). ${x2.v>x1.v?"Meglio il mio":"Stavolta meglio il tuo, lo ammetto"} ${VE(r)}`])}
  else m.push([altri(s+"g3",sp)[0],pk([`L'ho vista. ${PL[n1].nba===W?"Vittoria meritata":"Ha perso però"}`,`Io ero su un'altra partita, ma il tabellino parla chiaro`],"cvg",s)]);return{key,m}},
 /* voci di mercato (sui valori veri) */
 voci(s,D){if(effK()>NREG)return null;const b=altri(s+"r")[0],R=roseNow(),tg=rng("cv",s,"r1")<.35?ME:altri(s+"r2",b)[0];if(!tg)return null;const L=(R[tg]||[]).filter(n=>!injOut2(n)).sort((x,y)=>fit(b,y)-fit(b,x)).slice(0,3),n=L[Math.floor(rng("cv",s,"r3")*L.length)];if(!n)return null;const key="cvr"+b+n+effK();if(D[key])return null;
  const y=(R[b]||[]).filter(z=>PL[z].r===PL[n].r&&!injOut2(z)&&dv(z)>=dv(n)*.7&&dv(z)<=dv(n)*1.04).sort((p,q)=>dv(p)-dv(q))[Math.floor(rng("cv",s,"r7")*2)]||(R[b]||[]).filter(z=>PL[z].r===PL[n].r&&!injOut2(z)&&dv(z)>=dv(n)*.7&&dv(z)<=dv(n)*1.04)[0];if(!y)return null;const rt=dv(y)/Math.max(1,dv(n)),m=[];
  m.push([b,`${cvTag(tg)} ${cvP(n)} è sul mercato? Ti darei ${cvP(y)} (valori ${Math.round(dv(y))} contro ${Math.round(dv(n))})${cvTic(b,s)}`]);
  if(tg!==ME){const th=soglia(tg,[y],[n],0,false,true),g=(mval(y)-mval(n))/Math.max(1,mval(n));m.push([tg,g>=th?pk([`Mmm. Scrivimi in privato che ne parliamo`,`Non è una follia. Sentiamoci dopo`],"cvr",s):rt<.9?pk([`Con ${cvP(y)}? Mancano ${Math.round((mval(n)-mval(y))/CRP()/5)*5} crediti buoni. Aggiungili e ne parliamo`,`${Math.round(dv(y))} contro ${Math.round(dv(n))}: ci provi sempre tu ${VE(tg)}`],"cvr2",s):pk([`${cvP(n)} per me è un pilastro. No grazie`,`Non adesso. Magari più avanti`],"cvr3",s)]);
   if(rng("cv",s,"r4")<.4)m.push([altri(s+"r5",b,tg)[0]||b,`Se salta, ${nk(tg)}, per ${cvP(n)} io ci sono`])}
  else m.push([altri(s+"r6",b)[0]||b,pk([`Mettiti in fila, ${cvP(n)} gliel'ho chiesto prima io`,`${cvTag(ME)} non svenderlo, mi raccomando`],"cvr4",s)]);return{key,m}},
 /* i giovani: 1° e 2° anno NBA */
 giovani(s,D){const own=cvOwn(),L=LIST.filter(o=>(o.yr||9)<=2&&o.g.length>=5&&o.avg>=14&&!D["cvy"+o.n+effK()]).sort((a,b)=>b.D-a.D).slice(0,14);if(!L.length)return null;const o=L[Math.floor(rng("cv",s,"y")*L.length)],n=o.n,t=own[n],key="cvy"+n+effK();
  const reb=BOT.filter(b=>TM[b].P.p<0).sort((a,b)=>rng("cv",s,"y1",a)-rng("cv",s,"y1",b))[0]||altri(s+"y")[0],win=BOT.filter(b=>TM[b].P.p>.5&&b!==reb&&b!==t).sort((a,b)=>rng("cv",s,"y2",a)-rng("cv",s,"y2",b))[0],sp=t&&t!==ME?t:reb,m=[];
  m.push([sp,`${cvP(n)}: ${o.yr===1?"primo":"secondo"} anno NBA, ${o.age} anni, <b>${f1(o.avg)} PDK</b> di media in ${o.g.length} partite. ${t===sp?"E ce l'ho io.":t===ME?`${cvTag(ME)} lo sai cos'hai in casa?`:t?`Beato ${cvTag(t)}.`:"Ed è free agent!"} ${pk(["In una dinastia giocatori così valgono oro","A quell'età con quei numeri il valore può solo salire","Tra due anni sarà da prima fascia"],"cvy",s)}`]);
  if(win)m.push([win,pk([`I giovani non vincono i titoli. Io prendo quelli pronti${cvTic(win,s)}`,`Sì, tra due anni. Io il titolo lo voglio quest'anno`,`Bello. Ma stanotte chi ti fa 40?`],"cvy2",s)]);
  if(t&&t!==sp&&t!==ME)m.push([t,pk([`Non è in vendita, prima che chiediate ${VE(t)}`,`Valore ${Math.round(o.D)} e sale ogni domenica. Giù le mani`],"cvy3",s)]);else if(rng("cv",s,"y4")<.5)m.push([sp,`Ne riparliamo quando varrà il doppio.`]);return{key,m}},
 /* i migliori della lega */
 record(s,D){const own=cvOwn(),L=Object.keys(own).filter(n=>PL[n].g.length>=6);if(L.length<5)return null;const md=rng("cv",s,"l")<.5;
  if(md){const T=L.slice().sort((a,b)=>PL[b].avg-PL[a].avg).slice(0,3),key="cvl"+effK()+T[0];if(D[key])return null;const t=own[T[0]],a=altri(s+"l",t)[0];
   return{key,m:[[a,`Medie PDK della lega: 1° ${cvP(T[0])} ${f1(PL[T[0]].avg)} (${nk(own[T[0]])}), 2° ${cvP(T[1])} ${f1(PL[T[1]].avg)} (${nk(own[T[1]])}), 3° ${cvP(T[2])} ${f1(PL[T[2]].avg)} (${nk(own[T[2]])})`],[t===ME?altri(s+"l2",a)[0]:t,t===ME?`${cvTag(ME)} con ${cvP(T[0])} in rosa dovresti essere primo. Com'è che sei ${pos(ME)}°?`:`E ce l'ho io ${VE(t)}${cvTic(t,s)}`]]}}
  const B=L.map(n=>({n,x:PL[n].g.slice().sort((a,b)=>b.v-a.v)[0]})).sort((a,b)=>b.x.v-a.x.v)[0],key="cvb"+B.n+B.x.d;if(D[key])return null;const t=own[B.n],a=altri(s+"b",t)[0];
  return{key,m:[[a,`Record stagionale ancora di ${cvP(B.n)}: ${f1(B.x.v)} PDK il ${dIt(B.x.d)} contro ${cvCity(B.x.opp.replace("@",""))} (${cvLine(B.x)}). Chi lo batte?`],[t===ME?altri(s+"b2",a)[0]:t,t===ME?`${cvTag(ME)} quella sera hai vinto il turno da solo`:pk([`Nessuno. ${VE(t)}`,`Me la ricordo bene quella notte`],"cvb",s)]]}},
 /* la forma: chi sale e chi scende */
 forma(s,D){const own=cvOwn(),L=Object.keys(own).filter(n=>PL[n].g.length>=8&&PL[n].avg>=15).map(n=>({n,tr:trend(PL[n])})).filter(z=>(z.tr>=1.22||z.tr<=.78)&&!D["cvo"+z.n+effK()]);if(!L.length)return null;const z=L[Math.floor(rng("cv",s,"o")*L.length)],n=z.n,t=own[n],o=PL[n],l5=o.g.slice(-5).reduce((a,x)=>a+x.v,0)/5,up=z.tr>1,key="cvo"+n+effK(),a=altri(s+"o",t)[0],m=[];
  m.push([up&&t!==ME?t:a,up?`${t===ME?cvTag(ME)+" ":""}${cvP(n)} nelle ultime 5: ${f1(l5)} di media contro ${f1(o.avg)} stagionale. ${t===ME?"Sta volando":"È in forma pazzesca "+VE(t)}`:`${cvTag(t)} ${cvP(n)} ultime 5 a ${f1(l5)} di media (stagione ${f1(o.avg)}). Che succede?`]);
  m.push([up?(t===ME?altri(s+"o2",a)[0]:a):(t===ME?altri(s+"o3",a)[0]:t),up?pk([`Il valore domenica sale di sicuro. ${t===ME?"Io lo terrei":"Vendilo ora, fidati"}`,`Forma del momento. Poi torna sulla sua media`],"cvo",s):pk([`Momento no. Passa`,`Io lo scambierei prima di domenica, che il valore scende`,`Minuti in calo, l'ho notato anche io`],"cvo2",s)]);return{key,m}},
 /* la cassa */
 cassa(s,D){const key="cvk"+effK();if(D[key]||effK()>NREG)return null;const S=BOT.map(t=>({t,v:saldo(t)})).sort((a,b)=>b.v-a.v),ri=S[0],po=S[S.length-1];if(!ri||ri.t===po.t||ri.v-po.v<25)return null;const a=altri(s+"k",ri.t,po.t)[0]||po.t;
  return{key,m:[[a,`Casse: ${nk(ri.t)} ha ${ri.v} crediti e non spende, ${nk(po.t)} è a ${po.v}. ${cvTag(ME)} tu sei a ${saldo(ME)}`],[ri.t,pk([`Li tengo per il colpo giusto${cvTic(ri.t,s)}`,`Chi ha crediti a febbraio comanda il mercato`],"cvk",s)],[po.t,pk([`Io li ho spesi per vincere. I crediti in cassa non fanno punti`,`Se qualcuno vuole un mio giocatore pagando in crediti, ascolto 👂`],"cvk2",s)]]}},
 /* stanotte in diretta */
 live(s,D){const o=oggiUS(),own=cvOwn(),L=[];for(const d of[dAdd(o,-1),o]){if(!(TV.days[d]||[]).some(g=>g[5]==="L"))continue;Object.keys(own).forEach(n=>{const x=PL[n].byD[d];if(x&&x.lv&&x.v>=25&&!D["cvx"+d+n+Math.floor(x.v/12)])L.push({n,x,d})})}if(!L.length)return null;L.sort((a,b)=>b.x.v-a.x.v);const z=L[0],t=own[z.n],key="cvx"+z.d+z.n+Math.floor(z.x.v/12),a=altri(s+"x",t)[0];
  return{key,m:[[t===ME?a:t,`🔴 LIVE: ${t===ME?`${cvTag(ME)} `:""}${cvP(z.n)} è già a ${cvLine(z.x)}, ${f1(z.x.v)} PDK e la partita non è finita`],[t===ME?altri(s+"x2",a)[0]:a,pk([`Lo sto guardando. Impressionante`,`Speriamo lo tolgano presto 😅`,`E io che sto perdendo contro di lui in questo turno…`],"cvx",s)]]}}
};
/* una conversazione per lo slot s (8 minuti). Ritorna true se ha parlato qualcuno */
function cvRun(s,ts){const C=CH(),D=C.done;if(BOT.length<2)return false;C.tk=C.tk||[];
  const W={notte:3,flop:4,batosta:2.5,sfida:3,classifica:2,valori:2,infortuni:1.5,fa:1.5,stasera:2,partita:2.5,voci:2.5,giovani:1.5,record:1,forma:1.5,cassa:.7,live:4,draft:1.3,filosofia:1.6,pupillo:2.4,affare:3.2,sondaggio:1.1,obiettivo:1.7,tema:5};
  const ord=Object.keys(CVT).map(k=>[k,rng("cvw",s,k)/(W[k]||1)*(C.tk.slice(-3).includes(k)?6:C.tk.slice(-6).includes(k)?2:1)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  for(const k of ord){let r=null;try{r=CVT[k](s,D)}catch(e){r=null}if(!r||!r.m||!r.m.length||D[r.key])continue;D[r.key]=1;C.tk.push(k);if(C.tk.length>12)C.tk.shift();
    /* ognuno risponde coi SUOI tempi (chi subito, chi dopo qualche minuto); se passa più di un minuto cita il messaggio a cui risponde */
    const M=r.m.filter(x=>x&&x[0]&&x[0]!==ME&&x[1]);let t=ts+Math.floor(rng("cvt",s)*40000),prev=null;
    M.forEach((x,i)=>{let d=0;if(i){d=prev&&prev[0]===x[0]?4000+Math.floor(rng("cvs",s,i)*9000):Math.min(ritG(x[0],s,i),270000);t+=d}const o={};if(x[2])Object.assign(o,x[2]);if(/bdtag me/.test(x[1]))o.tag=1;if(prev&&d>150000&&prev[0]!==x[0])o.q=qOf(prev);sayAt("GRP",x[0],x[1],t,o);prev=x});
    try{cvEcho(k,M,s,t)}catch(e){console.error(e)}return true}
  return false}
/* recupera gli slot passati (al massimo gli ultimi 6) e fa parlare il gruppo ogni 8 minuti; di notte (1:30-7:30 italiane) solo se ci sono partite in corso */
function cvTick(){const C=CH(),now=Date.now(),cur=Math.floor(now/CVMS);let ch=false;if(C.slot>=cur)return false;
  /* se manchi da tanto: le ultime 4 conversazioni più fino a 8 sparse nelle ore in cui non c'eri (al massimo 2 giorni indietro) */
  const S=[];if(!C.slot||cur-C.slot<=6){for(let s=Math.max((C.slot||0)+1,cur-5);s<=cur;s++)S.push(s)}else{const a=Math.max(C.slot+1,cur-360),b=cur-4,n=Math.min(8,b-a+1);for(let i=0;i<n;i++)S.push(a+Math.floor((b-a)*(i+.5)/n));for(let s=cur-3;s<=cur;s++)S.push(s)}
  const o=oggiUS(),lv=[dAdd(o,-1),o].some(d=>(TV.days[d]||[]).some(g=>g[5]==="L"));
  for(const s of [...new Set(S)].sort((x,y)=>x-y)){const ts=s*CVMS,hm=(()=>{const p=new Intl.DateTimeFormat("it-IT",{timeZone:"Europe/Rome",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(ts)).split(":");return +p[0]*60+ +p[1]})();
    if(hm>=90&&hm<450&&!(lv&&s>=cur-1))continue;try{if(cvRun(s,ts))ch=true}catch(e){console.error(e)}}
  C.slot=cur;return ch}

/* ============ BOT PIÙ VIVI: tempi di risposta per carattere, coda dei messaggi, risposte che citano, nuovi argomenti, pallini e incedibili ============ */
/* quanto è LENTO a rispondere un GM (0 = attaccato al telefono, 0.65 = risponde con calma): dipende dalla sua voglia di fare (P.act) */
const lat=b=>1-Math.max(0,Math.min(1,TM[b].P.act));
/* ritardo nel gruppo: dai 20 secondi dei più svelti ai 3-7 minuti dei più lenti; in privato: da 2 secondi a un minuto e mezzo */
const ritG=(b,...k)=>Math.round((18+Math.pow(lat(b),1.4)*520)*(.55+.9*rng("rg",b,...k)))*1000;
const ritD=(b,...k)=>Math.round((2.5+Math.pow(lat(b),1.8)*150)*(.6+.8*rng("rd",b,...k)))*1000;
const ritTxt=b=>{const l=lat(b);return l<=.22?"risponde subito":l<=.45?"risponde in fretta":l<=.55?"risponde con calma":"ci mette un po' a rispondere"};
/* messaggio a un'ora precisa: se è già passata esce subito con quell'ora, altrimenti va in coda */
function sayAt(th,f,txt,at,o){const C=CH();if(at<=Date.now()+400)return say(th,f,txt,{...(o||{}),ts:at});C.q=C.q||[];C.q.push({th,f,txt,at,o:o||null});return null}
const qOf=x=>({f:x[0],t:String(x[1]||"").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").slice(0,90)});
/* le risposte in privato: il bot "ci pensa" per il suo tempo e poi risponde (resta in coda anche se esci dalla chat) */
const JOBS={
 no(th,p){say(th,th,pk(["Peccato. Se cambi idea sai dove trovarmi","Ok, ma ti pentirai 😏","Come vuoi. La mia porta resta aperta (per poco)"],"no",p.id))},
 ok(th,p){say(th,th,pk(["Affare fatto! 🤝 Benvenuto a "+p.n,"Grande! Stretta di mano virtuale 🤝","Fatto. È stato un piacere fare affari con te "+VE(th)],"ok",p.id))},
 prop(b2,P){const r=valuta(b2,P.dai,P.ricevi,P.cr);if(r.ok){const x=eseguiScambio(ME,b2,P.dai,P.ricevi,P.cr);if(x.ok){say(b2,b2,pk(["Affare fatto! 🤝","Ci sto. Stretta di mano 🤝","Andata, è tuo. Trattami bene "+P.ricevi[0]+"."],"ac",b2,P.dai.join())+` Vale dal turno ${kL(x.k)}.`);BDV.msg={ok:1,t:`✅ I ${TM[b2].nick} accettano: scambio fatto.`}}else say(b2,b2,"Ci starei, ma "+x.motivo)}
   else if(r.cnt)mandaOfferta(b2,{da:r.cnt.ricevi,ricevi:r.cnt.dai,cr:-r.cnt.cr,why:"",txt:r.txt,chi:"cnt"});else say(b2,b2,r.txt)},
 q(b2,p){const q=p.q;if(q==="offri"){const ap=(G.offerte||[]).find(x=>x.b===b2&&x.stato==="aperta");if(ap){say(b2,b2,pk(["La mia proposta ce l'hai qui sopra 👆 Accetta o fammi una controproposta","Te l'ho già fatta, guarda sopra 👆","Quella sopra è la mia offerta. Se non ti piace, modificala tu ✏️"],"ap",b2,Date.now()%50));return}const o=offertaBot(b2,true);if(o)mandaOfferta(b2,o);else say(b2,b2,pk(["Adesso non ho niente che vada bene a tutti e due. Ripassa tra qualche giorno","Mmm, per ora no: la tua rosa non mi convince 😅","Sto bene così, per ora."],"nf",b2,Date.now()%50))}else say(b2,b2,risposta(b2,q))},
 txt(th,p){parla(th,p.t)},
 grp(th,p){let t=Date.now();parlaGruppo(p.t).forEach(([b,x],i)=>{if(i)t+=Math.max(2500,Math.round(ritG(b,t,i)/5));sayAt("GRP",b,x,t)})}
};
function job(th,kind,p){const C=CH();C.jobs=C.jobs||[];const at=Date.now()+(th==="GRP"?1500+Math.floor(Math.random()*2500):Math.max(1500,ritD(th,Date.now())));C.jobs.push({th,kind,p:p||{},at,t0:Date.now()});BDV.scrollChat=true}
/* chi sta scrivendo adesso in quella chat (negli ultimi secondi prima che arrivi il messaggio) */
function typing(th){if(!G||!G.chat)return null;const C=G.chat,now=Date.now();const j=(C.jobs||[]).find(x=>x.th===th&&(x.at-now<=6500||now-x.t0<1200&&x.at-x.t0<=9000));if(j)return th==="GRP"?"…":th;const m=(C.q||[]).filter(x=>x.th===th&&x.at-now<=7000).sort((a,b)=>a.at-b.at)[0];return m?m.f:null}
/* fa uscire i messaggi e le risposte arrivati a scadenza */
function qFlush(){if(!G||!G.chat||!G.base||!ME)return false;const C=G.chat,now=Date.now();let ch=false;
  if(C.jobs&&C.jobs.length){const due=C.jobs.filter(j=>j.at<=now);if(due.length){C.jobs=C.jobs.filter(j=>j.at>now);due.forEach(j=>{try{if(JOBS[j.kind]&&(j.th==="GRP"||BOT.includes(j.th)))JOBS[j.kind](j.th,j.p||{})}catch(e){console.error(e)}});ch=true}}
  if(C.q&&C.q.length){const due=C.q.filter(m=>m.at<=now).sort((a,b)=>a.at-b.at);if(due.length){C.q=C.q.filter(m=>m.at>now);due.forEach(m=>{if(m.f===ME||BOT.includes(m.f))say(m.th,m.f,m.txt,{...(m.o||{}),ts:m.at})});ch=true}}
  return ch}

/* ---- PALLINI E INCEDIBILI: ogni GM ha tre giocatori delle altre squadre che vuole da sempre e uno dei suoi che non cede ---- */
function pupilli(b){if(!G||!G.base)return[];const C=CH();C.pup=C.pup||{};const R=roseNow(),mine=new Set(R[b]||[]),own={};ORD.forEach(t=>{if(t!==b)(R[t]||[]).forEach(n=>own[n]=t)});
  let L=((C.pup[b]&&C.pup[b].s===G.cfg.season&&C.pup[b].L)||[]).filter(n=>own[n]&&!mine.has(n)&&PL[n]);
  if(L.length<3){const cand=Object.keys(own).filter(n=>!L.includes(n)&&PL[n]&&PL[n].g.length>=3&&val(n)>=CREF*.35&&!injOut2(n)).map(n=>({n,s:fit(b,n)+.12*rng("pup",b,n,G.cfg.season)})).filter(x=>x.s>.03).sort((x,y)=>y.s-x.s);
    for(const x of cand){if(L.length>=3)break;L.push(x.n)}C.pup[b]={s:G.cfg.season,L:L.slice()}}
  return L}
const INCC={};
function incedibile(b){if(!G||!G.base)return null;const R=roseNow()[b]||[],key=b+"|"+effK()+"|"+R.length+"|"+(G.mosse||[]).length;if(key in INCC)return INCC[key];
  const L=R.filter(n=>PL[n]&&!injOut2(n)).map(n=>({n,s:bv(b,n)*(1+Math.max(0,fit(b,n)))})).sort((x,y)=>y.s-x.s);return INCC[key]=L.length?L[0].n:null}
const ruoloFisso=b=>{const P=TM[b].P,r=["G","F","C"].sort((x,y)=>(P.role[y]||1)-(P.role[x]||1))[0];return(P.role[r]||1)>=1.08?r:null};

/* ---- COME LA VEDE LUI: una frase su un giocatore (o su una squadra) detta col metro del GM, con numeri veri ---- */
function lente(c,n,seed){const o=PL[n];if(!o)return"";const P=TM[c].P,s=`<b>${H(sur(n))}</b>`,g=o.g.length,l5=g>=5?o.g.slice(-5).reduce((a,x)=>a+x.v,0)/5:null,mn=g?o.g.reduce((a,x)=>a+x.min,0)/g:0,bst=g?Math.max(...o.g.map(x=>x.v)):0,V=[],rf=ruoloFisso(c);
  if(P.p<=-.4)V.push(o.age<=23?`${s} ha ${o.age} anni: tra due stagioni vale molto di più. Sono questi i giocatori da dinastia`:o.age>=30?`${s} ha ${o.age} anni. Bello oggi, ma tra due anni chi lo vuole?`:`${s}, ${o.age} anni: né giovane né vecchio. Io cerco altro`);
  if(P.p>=.8)V.push(o.age>=29?`${o.age} anni e ancora ${f1(o.avg||0)} di media: ${s} sa come si vince. L'esperienza non si insegna`:`${s} ha ${o.age} anni: deve ancora dimostrarlo nei turni che contano`);
  if(P.star>=1.15&&g)V.push(`Il massimo stagionale di ${s} è ${f1(bst)} PDK: ${bst>=50?"quelli così un turno lo decidono da soli":"per essere una stella vera deve fare di più"}`);
  if(P.form>=.3&&l5!=null)V.push(`${s} nelle ultime 5 è a ${f1(l5)} contro ${f1(o.avg)} di media: ${l5>=o.avg*1.08?"è caldo, va cavalcato adesso":l5<=o.avg*.92?"è freddo, io lo venderei oggi":"forma normale, niente da segnalare"}`);
  if(P.cash>=1.3&&g)V.push(`${s}: listone ${o.q}, ${f1(o.avg)} di media. ${o.avg/Math.max(1,o.q)>=2.3?"Per quello che costa rende tanto: è così che si costruisce una squadra":"Rende poco per quello che costa. Io a quel prezzo passo"}`);
  if(c==="MUS"&&g)V.push(`I numeri di ${s}: ${f1(o.avg)} di media in ${g} partite, ${Math.round(mn)} minuti. ${mn>=32?"Minutaggio da titolare vero, la media regge":"Con quei minuti la media è fragile"}`);
  if(c==="RHI"&&g)V.push(`${s} gioca ${Math.round(mn)} minuti a sera. ${mn>=30?"A me servono quelli così: presenza, tutte le notti":"Pochi. Io voglio gente che sta in campo"}`);
  if(c==="SHA")V.push(injOut2(n)?`${s} è fuori, e quando uno è fuori il prezzo scende. Io ci sto pensando`:`${s} è sano e in campo: niente sconto. Peccato`);
  if(c==="POL")V.push(`Io aspetto domenica: se il valore di ${s} (${Math.round(o.D)}) regge, allora se ne parla. Mai avere fretta`);
  if(c==="CUD"&&g)V.push(`${s} va da ${f1(Math.min(...o.g.map(x=>x.v)))} a ${f1(bst)}: ${bst>=o.avg*1.6?"è una scommessa, e a me le scommesse piacciono":"troppo regolare, non mi diverte"}`);
  if(rf)V.push(o.r===rf?`${rf==="C"?"I centri":rf==="G"?"Le guardie":"Le ali"} come ${s} sono la mia fissa: lo prenderei domani`:pk([`${s} è forte, ma io la squadra la costruisco partendo ${rf==="C"?"dai centri":rf==="G"?"dalle guardie":"dalle ali"}`,`Bel giocatore ${s}. Ma se devo spendere, spendo per ${rf==="C"?"un centro":rf==="G"?"una guardia":"un'ala"}`,`${s}, ${f1(o.avg||0)} di media. Fosse ${rf==="C"?"un centro":rf==="G"?"una guardia":"un'ala"} avrei già scritto al suo GM`],"cvlrf"+c,n,seed));
  if(!V.length)V.push(`${s}: ${f1(o.avg||0)} di media, valore ${Math.round(o.D)}. ${trend(o)>=1.08?"E sta salendo":trend(o)<=.92?"Ma sta scendendo":"Stabile"}`);
  return V[Math.floor(rng("len",c,n,seed)*V.length)]}
function lenteT(c,a,seed){const P=TM[c].P,R=roseNow()[a]||[],age=etaM(R),s=saldo(a),st=classifica().find(x=>x.t===a)||{n:0,pf:0,w:0,l:0},p=pos(a),gio=classifica().some(q=>q.n),V=[],A=a===ME?cvTag(ME):nk(a);
  if(P.p<=-.4)V.push(`Età media ${a===ME?"della rosa di "+A:"dei "+A}: ${f1(age)} anni. ${age>=27.5?"Tra due stagioni è una rosa da rifare":"Su questo almeno la pensiamo uguale"}`);
  if(P.p>=.6&&gio)V.push(`Conta solo la classifica: ${A} ${a===ME?"è":"sono"} ${p}° con ${st.w}-${st.l}. Il resto sono chiacchiere`);
  if(P.cash>=1.2)V.push(`${A} ${a===ME?"ha":"hanno"} ${s} crediti in cassa. ${s>=70?"Chi non spende non sbaglia":"Poi a febbraio, quando servono, non ci sono"}`);
  if((c==="MUS"||P.form>=.3)&&st.n)V.push(`${A}: ${f1(st.pf/st.n)} di media a turno in ${st.n} turni. I numeri sono quelli`);
  if(!V.length)V.push(gio?`${A} ${p}° in classifica. Vediamo tra un mese`:`Io aspetto di vedere il campo prima di parlare`);
  return V[Math.floor(rng("lnt",c,a,seed)*V.length)]}
/* la replica di carattere a chi ti ha punzecchiato */
const CVBACK={BEA:["Vieni a prenderteli, i miei lunghi.","Io sto bene nella mia tana. Tu?","Abbaiate pure, io ruggisco a fine turno."],TIG:["Ti ho già puntato.","Ridi adesso, poi ti porto via il migliore all'asta.","Le prede parlano tanto."],BDG:["Posso andare avanti tutto il giorno.","Tu ti stanchi, io no.","Ho detto no. E domani dico no di nuovo."],RAM:["Io intanto salgo.","Ne riparliamo in cima.","Piano piano vi passo tutti."],PEL:["Io ho pescato tre titolari gratis. Tu?","Ridi, ridi. Io butto la rete.","Il pesce grosso lo paghi, quello buono lo trovi."],WIZ:["Attento, che poi sparisce anche la tua classifica.","Era un trucco, e ci sei cascato.","Vuoi vedere una magia? Guarda il tuo saldo."],KNI:["Risolviamola sul campo, da gentiluomini.","Io non rispondo alle provocazioni. Rispondo ai turni.","L'onore non si compra con i crediti."],HOR:["Punto e scappo.","Ti ho fatto pagare 6 crediti in più e sono felice.","Bzz bzz. Ti pizzica?"],KAN:["Aspetta, da che parte stavo?","Io salto, tu resti lì.","Tra un mese ti do ragione. Forse."],COY:["Grazie per lo svincolato, a proposito.","Tu spendi, io raccolgo.","Sbaglia pure, sono qui apposta."],COU:["Non ho chiesto il tuo parere.","Io parlo poco e graffio.","Fate pure i vostri scambietti."],TOR:["Spostati.","Io carico, tu fai i conti.","Parla con le corna."],DRA:["Tra due anni vorrete tutti i miei.","Io ho il talento, voi le chiacchiere.","Le prime scelte non si regalano."],KRA:["Parla quanto vuoi, intanto la mia cassa cresce.","Fammi un'offerta invece di fare battute.","Ogni tua parola mi costa zero. Perfetto."],SCO:["Ridete pure della classifica. Io guardo il premio.","Il mio campionato si gioca al draft.","Più perdo, più incasso. Chi è il furbo?"],PAN:["Ci vediamo ai playoff, quando voi sarete senza crediti.","Io ho un piano. Tu hai una speranza.","A primavera ne riparliamo."],CON:["Almeno io tifo per i miei giocatori.","Tu hai un foglio di calcolo, io ho una squadra.","Il cuore non si misura in PDK."],FLA:["Grazie per avermelo venduto al minimo.","Io l'ho preso quando nessuno lo voleva.","Chi compra al picco paga il mio pranzo."],YET:["Io i miei non li tradisco per due crediti.","Scambiate, scambiate. Io resto qui.","La mia rosa è una famiglia."],TIT:["Io gioco per vincere adesso. Tu per cosa giochi?","Il secondo posto è il primo dei perdenti.","Risparmia tu. Io alzo trofei."],ORC:["Io costruisco. Voi inseguite il turno di domani.","Ne riparliamo tra due stagioni, con calma.","La fretta è nemica dei progetti seri."],COM:["Parlate, parlate. Io intanto compro stelle.","Lo spettacolo lo faccio io, voi guardate.","Chi vince ha sempre ragione."],BAR:["Ogni credito che non spreco è un credito che mi ritrovo a marzo.","Io i conti li so fare. Voi?","Si chiama gestione. Cercatela sul dizionario."],JAC:["Mentre scrivi ho già chiuso un'altra trattativa.","Chi dorme non piglia giocatori.","Io mi muovo, voi commentate."],FIR:["Senza un playmaker non si va da nessuna parte.","Il basket si gioca con la palla in mano alle guardie.","Tu guarda i centimetri, io guardo gli assist."],BIS:["Ho visto più stagioni io di tutti voi messi insieme.","I ragazzini fanno i numeri a novembre. I veterani ad aprile.","Calma. L'esperienza paga sempre."],GAT:["Chi prende i rimbalzi vince le partite.","Sotto canestro comando io.","Fatemi sapere quando trovate un centro vero."],MUS:["Portami i numeri, non le opinioni.","Il campione è piccolo. Aspettiamo altre dieci partite.","Statisticamente hai torto."],SHA:["Io aspetto. Prima o poi qualcuno sbaglia.","Le occasioni arrivano a chi sa guardare.","Sento odore di affare."],OWL:["Il potenziale non si vede dal tabellino di ieri.","Tra due anni mi darete ragione.","Io studio. Voi tifate."],RAT:["Una serata da 50 vale dieci serate normali.","Io voglio quelli che esplodono.","Noioso. Il prossimo."],COR:["All'arrembaggio. Chi si ferma è perduto.","Io uno scambio lo trovo sempre.","Le ali vincono le guerre."],ROA:["Veloci a parlare, lenti in campo.","Chi è in forma gioca. Fine.","Beep beep. Ci vediamo in classifica."],POL:["Io non ho fretta.","Preferisco non fare un affare che farne uno sbagliato.","Con calma. Sempre."],CUD:["Chi non rischia non vince.","Io punto tutto. Voi contate gli spiccioli.","Almeno io mi diverto."],RHI:["Mattone dopo mattone.","Dodici giocatori veri battono due stelle.","Io lavoro, voi sognate."]};
function cvBack(a,c,s){const R=roseNow(),gio=classifica().some(q=>q.n),F=[];if(gio&&pos(c)>pos(a))F.push(`Detto da chi è ${pos(c)}° in classifica. Io sono ${pos(a)}°`);if(saldo(c)<saldo(a)-20)F.push(`Con ${saldo(c)} crediti in cassa puoi solo guardare`);
  return pk((CVBACK[a]||["Vedremo."]).concat(F),"cvbk"+a,c,s)}
/* trova il giocatore di cui si sta parlando (il primo nome in grassetto che è in una rosa) */
function cvFindP(h){const own=cvOwn(),re=/<b>([^<]+)<\/b>/g;let m;while((m=re.exec(h))){const x=m[1];const n=Object.keys(own).find(k=>k===x||sur(k)===x);if(n)return n}return null}
/* LA RIPRESA: qualche minuto dopo un altro GM risponde citando il messaggio, e a volte chi è stato citato ribatte */
function cvEcho(k,M,s,t0){if(!M.length||rng("ech",s)>.68)return;const spk=M.map(x=>x[0]),c=altri(s+"e",...spk)[0];if(!c)return;const qi=rng("eq",s)<.6?0:M.length-1,Q=M[qi],a=Q[0],n=cvFindP(M.map(x=>x[1]).join(" "));
  const txt=n?lente(c,n,s):lenteT(c,a,s);if(!txt)return;const at=t0+70000+ritG(c,s,"e");sayAt("GRP",c,txt,at,{q:qOf(Q)});
  if(rng("ec2",s)<.55){const at2=at+ritG(a,s,"b");sayAt("GRP",a,cvBack(a,c,s),at2,{q:qOf([c,txt])});
    if(rng("ec3",s)<.3){const d=altri(s+"e3",a,c)[0];if(d){const x3=pk([`${cvTag(ME)} tu che dici? Chi ha ragione?`,`Io sto con ${nk(c)}. ${cvTag(ME)} tu?`,`Ecco, ci risiamo 😂 ${cvTag(ME)} mettili d'accordo tu`,`Popcorn 🍿`,`Vi leggo e imparo. O forse no`],"cvec3",s);sayAt("GRP",d,x3,at2+ritG(d,s,"d"),/bdtag me/.test(x3)?{tag:1}:{})}}}}

/* ---- NUOVI ARGOMENTI ---- */
Object.assign(CVT,{
 /* i colpi e i bidoni del draft: prezzo pagato contro valore di oggi */
 draft(s,D){const own=cvOwn(),L=[];ORD.forEach(t=>((G.ds&&G.ds.rose&&G.ds.rose[t])||[]).forEach(x=>{if(!Array.isArray(x)||!PL[x[0]]||x[1]<3||own[x[0]]!==t)return;L.push({n:x[0],t,p:x[1],r:mval(x[0])/x[1]})}));if(L.length<8)return null;
  const med=L.map(x=>x.r).sort((a,b)=>a-b)[Math.floor(L.length/2)]||1;L.forEach(x=>x.q=x.r/med);const good=rng("cv",s,"dg")<.55;
  const C2=L.filter(x=>!D["cvd"+x.n]&&(good?x.q>=1.45&&x.p>=8:x.q<=.62&&x.p>=25)).sort((a,b)=>good?b.q-a.q:a.q-b.q).slice(0,4);if(!C2.length)return null;const z=C2[Math.floor(rng("cv",s,"d2")*C2.length)],{n,t,p}=z,key="cvd"+n,a=altri(s+"d",t)[0],o=PL[n];if(!a)return null;
  if(good){if(t===ME)return{key,m:[[a,pk([`${cvTag(ME)} ripensavo al draft: ${cvP(n)} preso a ${p} crediti, oggi vale ${Math.round(o.D)}. Ci hai fregati tutti`,`Il colpo del draft? ${cvP(n)} a ${p} crediti. ${cvTag(ME)} quando l'hai chiamato nessuno ci credeva`],"cvd1",s)],[altri(s+"d3",a)[0],pk([`Dovevo rilanciare. Errore mio`,`A quel prezzo era un regalo, e noi a guardare 🙄`],"cvd2",s)]]};
   return{key,m:[[a,pk([`Ripensavo al draft: ${cvP(n)} preso dai ${nk(t)} per ${p} crediti. Oggi vale ${Math.round(o.D)} e fa ${f1(o.avg||0)} di media. Il colpo del draft è quello`,`${p} crediti per ${cvP(n)}. ${p} crediti! E oggi vale ${Math.round(o.D)}. Complimenti ai ${nk(t)}, lo dico a denti stretti`],"cvd3",s)],[t,pk([`E qualcuno rideva quando l'ho chiamato ${VE(t)}`,`${p} crediti spesi bene. Io il draft lo studio`,`Lo so. Per questo non è in vendita`],"cvd4",s)+cvTic(t,s)]]}}
  if(t===ME)return{key,m:[[a,pk([`${cvTag(ME)} posso dirlo? ${p} crediti al draft per ${cvP(n)}, oggi vale ${Math.round(o.D)} con ${f1(o.avg||0)} di media. Ti aspettavi di più, vero?`,`${cvTag(ME)} ${cvP(n)} a ${p} crediti… com'è andata?`],"cvd5",s)]]};
  return{key,m:[[a,pk([`Al draft i ${nk(t)} hanno speso ${p} crediti per ${cvP(n)}. Oggi vale ${Math.round(o.D)} e fa ${f1(o.avg||0)} di media. Si può dire che è andata male?`,`Bidone del draft finora: ${cvP(n)}, ${p} crediti dei ${nk(t)}. ${f1(o.avg||0)} di media in ${o.g.length} partite`],"cvd6",s)],[t,pk([`La stagione è lunga. Ne riparliamo ad aprile`,`Lo so. Non infierire`,`Ha giocato ${o.g.length} partite. Dategli tempo`,`Lo rifarei. Ci credo ancora`],"cvd7",s)]]}},
 /* giovani contro pronti subito: due GM con idee opposte, con i numeri delle loro rose */
 filosofia(s,D){const Y=BOT.filter(b=>TM[b].P.p<=-.4),O=BOT.filter(b=>TM[b].P.p>=.6);if(!Y.length||!O.length)return null;const y=Y[Math.floor(rng("cv",s,"fy")*Y.length)],o=O[Math.floor(rng("cv",s,"fo")*O.length)],key="cvfi"+y+o+effK();if(D[key])return null;
  const R=roseNow(),ey=etaM(R[y]||[]),eo=etaM(R[o]||[]),py=pos(y),po2=pos(o),gio=classifica().some(q=>q.n),ny=(R[y]||[]).filter(n=>PL[n]&&PL[n].age<=23).length;if(eo-ey<.8)return null;
  const m=[[y,pk([`Età media della mia rosa: ${f1(ey)} anni. Quella dei ${nk(o)}: ${f1(eo)}. Tra due stagioni ne riparliamo ${VE(y)}`,`${cvTag(o)} bella squadra, ma ${f1(eo)} anni di media. Io a ${f1(ey)} dormo tranquillo per cinque stagioni`],"cvfi1",s)],
   [o,gio?(po2<py?`Intanto io sono ${po2}° e tu ${py}°. I titoli si vincono adesso, non tra cinque anni`:`Oggi sono ${po2}°, vero. Ma i miei sanno come si vince quando conta`):`I trofei non chiedono la carta d'identità. Io gioco per vincere quest'anno ${VE(o)}`],
   [y,pk([`E quando i tuoi smettono cosa ti resta? Io ho ${ny} giocatori sotto i 24 anni`,`Ogni anno la stessa storia. Poi a giugno mi chiedi i miei giovani`],"cvfi3",s)]];
  if(rng("cv",s,"fi4")<.45){const d=altri(s+"fi",y,o)[0];if(d)m.push([d,`${cvTag(ME)} tu da che parte stai? Giovani o pronti subito?`])}return{key,m}},
 /* il pallino: un GM chiede in pubblico il giocatore che vuole da sempre */
 pupillo(s,D){if(effK()>NREG)return null;const b=altri(s+"p")[0];if(!b)return null;const own=cvOwn(),L=pupilli(b).filter(n=>own[n]&&own[n]!==b&&!D["cvpu"+b+n+effK()]);if(!L.length)return null;
  const n=L[Math.floor(rng("cv",s,"pu")*L.length)],t=own[n],key="cvpu"+b+n+effK(),o=PL[n];
  const ask=pk([`${cvTag(t)} te lo chiedo qui davanti a tutti: ${cvP(n)} è in vendita?`,`${cvTag(t)} ${cvP(n)} lo seguo da settimane (${f1(o.avg||0)} di media, ${o.age} anni). Dimmi un prezzo`,`Non è un segreto: ${cvP(n)} dei ${nk(t)} è il mio pallino. ${cvTag(t)} parliamone`],"cvpu1",s);
  if(t===ME){const c=altri(s+"p2",b)[0];return{key,m:[[b,ask],[c,pk([`Mettiti in fila, ${nk(b)}. ${cvP(n)} piace anche a me`,`${cvTag(ME)} non darglielo per due spicci, mi raccomando`,`Adesso le trattative si fanno in piazza? 😂`],"cvpu2",s)]]}}
  const inc=incedibile(t)===n,m=[[b,ask],[t,inc?pk([`${cvP(n)} non si tocca. È l'unico della mia rosa che non ha prezzo`,`Risposta breve: no. ${cvP(n)} è incedibile ${VE(t)}`,`Chiedimi chiunque altro. Lui no`],"cvpu3",s):vuoleCr(t)?`Se metti dei crediti sul piatto ti ascolto. Scrivimi in privato`:pk([`Tutti hanno un prezzo. Il suo è alto. Scrivimi`,`Dipende da cosa mi dai. Io non regalo niente`,`Ne parliamo in privato, non qui`],"cvpu4",s)]];
  if(rng("cv",s,"pu5")<.55)m.push([b,inc?pk([`Per ora. Io so aspettare`,`Tornerò alla carica, lo sai`],"cvpu5",s):pk([`Ti scrivo adesso`,`Preparati, arrivo con una proposta seria`],"cvpu6",s)]);return{key,m}},
 /* il commento a una mossa vera di mercato: scambio, asta vinta, trade speciale */
 affare(s,D){const now=Date.now(),M0=(G.mosse||[]).filter(m=>now-m.ts<5*864e5&&!D["cvaf"+m.id]&&["tr","asta","sp"].includes(m.tipo)).sort((a,b)=>b.ts-a.ts)[0];if(!M0)return null;const key="cvaf"+M0.id;
  if(M0.tipo==="tr"){const A=M0.a,B=M0.b,da=(M0.da||[]).filter(n=>PL[n]),ri=(M0.ricevi||[]).filter(n=>PL[n]);if(!da.length||!ri.length)return null;const cr=M0.cr||0,va=ri.reduce((x,n)=>x+mval(n),0),vb=da.reduce((x,n)=>x+mval(n),0)||1,g=(va-cr*CRP())/vb-1,c=altri(s+"af",A,B)[0];if(!c)return null;
   const win=g>0?A:B,lose=g>0?B:A,pari=Math.abs(g)<.05,rec=lose===A?ri:da;
   const m=[[c,`Scambio ${nk(A)}–${nk(B)}: ${da.map(cvP).join(", ")} per ${ri.map(cvP).join(", ")}${cr?` e ${Math.abs(cr)} crediti`:""}. ${pari?"Per i valori è pari: bravi tutti e due":`Per i valori ci guadagnano i ${nk(win)} (${Math.round(Math.abs(g)*100)}%)`}${win===ME&&!pari?`. ${cvTag(ME)} bel colpo`:lose===ME&&!pari?`. ${cvTag(ME)} sicuro di aver fatto bene?`:""}`]];
   if(lose!==ME&&!pari)m.push([lose,pk([`Io guardo al mio progetto, non al calcolatore: ${cvP(rec[0])} ha ${PL[rec[0]].age} anni e da me rende di più`,`I conti si fanno a fine anno. ${cvP(rec[0])} mi serviva${cvTic(lose,s)}`,`Lo rifarei domani`],"cvaf1",s)]);else if(win!==ME&&pari)m.push([win,pk([`Affare giusto per tutti e due. Così si fa mercato`,`Ci abbiamo messo due minuti. Con certa gente ci vogliono due settimane`],"cvaf2",s)]);return{key,m}}
  const t=M0.t;if(!PL[M0.in])return null;const c=altri(s+"af",t)[0];if(!c)return null;
  if(M0.tipo==="asta"){const m=[[c,`${t===ME?cvTag(ME)+" ha":"I "+nk(t)+" hanno"} vinto l'asta per ${cvP(M0.in)}: ${M0.cr} crediti più ${COMM} di commissione${M0.out&&PL[M0.out]?`, fuori ${cvP(M0.out)}`:""}. ${M0.cr>=25?"Cifra importante":"Prezzo onesto"}`]];
   if(t!==ME)m.push([t,pk([`Quando voglio uno lo prendo ${VE(t)}`,`Mi restano ${saldo(t)} crediti. Spesi bene`,`Lo seguivo da un po'. ${lente(t,M0.in,s).replace(/<[^>]+>/g,"")}`],"cvaf3",s)]);
   const d=altri(s+"af2",t,c)[0];if(d&&rng("cv",s,"af4")<.5)m.push([d,TM[d].P.cash>=1.2?`A quella cifra io passo. I crediti servono a febbraio`:pk([`A quella cifra io passo`,`Mossa giusta. Le aste si vincono, non si guardano`],"cvaf4",s)]);return{key,m}}
  const m=[[c,`Trade speciale ${t===ME?"di "+cvTag(ME):"dei "+nk(t)}: dentro ${cvP(M0.in)}${M0.out&&PL[M0.out]?`, fuori ${cvP(M0.out)}`:""} fino al turno ${kL(M0.fine)}. ${SP[M0.sp]?SP[M0.sp].cr:""} crediti`]];
  const d=altri(s+"af2",t,c)[0];if(d)m.push([d,TM[d].P.sp>=.5?`Mossa giusta: un turno si vince anche così`:`${SP[M0.sp]?SP[M0.sp].cr:"Tanti"} crediti per un prestito. Io li tengo in cassa`]);if(t!==ME&&rng("cv",s,"af5")<.6)m.push([t,pk([`Mi serviva adesso, non tra un mese`,`Ho un buco in rosa e non sto a guardare ${VE(t)}`],"cvaf5",s)]);return{key,m}},
 /* il sondaggio del turno */
 sondaggio(s,D){const key="cvso"+effK();if(D[key])return null;const st=classifica();if(!st.some(q=>q.n))return null;const a=altri(s+"so")[0];if(!a)return null;const lead=st[0],m=[[a,pk([`Sondaggio del turno ${kL(Math.min(NT,effK()))}: chi vince il titolo quest'anno? Risposte serie`,`Domanda secca: chi alza il trofeo a fine stagione?`,`Facciamo un gioco: un nome solo. Chi vince?`],"cvso1",s)]];
  altri(s+"so2",a).slice(0,2).forEach((b,i)=>{const p=pos(b),P=TM[b].P,sec=st[1];m.push([b,i&&p>2&&P.p<.6&&sec?(sec.t===b?`Tutti dicono il primo. Io dico me: sono 2° e arrivo`:`Troppo facile dire il primo. Occhio ${sec.t===ME?"a "+cvTag(ME):"ai "+nk(sec.t)}: ${sec.w}-${sec.l} e la rosa per arrivare in fondo`):p<=2?`Io. Sono ${p}° e non ho intenzione di scendere ${VE(b)}`:P.p>=.6?`Io, anche se adesso sono ${p}°. La squadra per vincere ce l'ho`:lead.t===ME?`Oggi dico ${cvTag(ME)}: ${lead.w}-${lead.l} e ${f1(lead.pf/Math.max(1,lead.n))} di media a turno`:`${nk(lead.t)}: ${lead.w}-${lead.l}, ${f1(lead.pf/Math.max(1,lead.n))} di media a turno. I numeri dicono loro`])});
  m.push([a,`${cvTag(ME)} e tu chi dici?`]);return{key,m}},
 /* il punto della situazione di un GM: cosa vuole fare da qui in avanti */
 obiettivo(s,D){if(effK()>NREG)return null;const b=altri(s+"ob")[0];if(!b)return null;const S=statoB(b);if(!S.p||!classifica().some(q=>q.n))return null;const key="cvob"+b+S.f+S.mom;if(D[key])return null;const R=(roseNow()[b]||[]).filter(n=>PL[n]),c=altri(s+"ob2",b)[0];if(!c)return null;
  if(S.f==="vende"){const inc=incedibile(b),v=R.filter(n=>PL[n].age>=27&&n!==inc&&!injOut2(n)).sort((x,y)=>val(y)-val(x))[0];if(!v)return null;
   return{key,m:[[b,`Punto della situazione: sono ${S.p}° e guardo già al prossimo anno. ${cvP(v)} (${PL[v].age} anni, ${f1(PL[v].avg||0)} di media) è sul mercato: voglio giovani o crediti`],[c,pk([`Interessante. Ti scrivo in privato`,`${cvP(v)} mi piace, ma dipende dal prezzo`,`Già molli? Coraggioso`,lente(c,v,s)],"cvob1",s)]]}}
  if(S.f==="compra"){const r=["G","F","C"].map(q=>({q,v:R.filter(n=>PL[n].r===q&&!injOut2(n)).sort((x,y)=>val(y)-val(x)).slice(0,QUOTE[q]).reduce((a,n)=>a+val(n),0)/QUOTE[q]})).sort((x,y)=>x.v-y.v)[0].q;
   return{key,m:[[b,`Sono ${S.p}° e quest'anno ci credo. Mi manca qualcosa tra ${RNP[r]==="ali"?"le ali":RNP[r]==="guardie"?"le guardie":"i centri"}: chi ha un giocatore pronto mi scriva. In cassa ho ${saldo(b)} crediti`],[c,pk([`Ho quello che ti serve. Preparati a pagare`,`Con ${saldo(b)} crediti non vai lontano`,`Tutti ci credono a questo punto dell'anno. Poi arrivano i playoff`],"cvob2",s)]]}}
  return null}
});

/* ============ SFOTTÒ: risate lunghe, il tabellino condiviso come una foto, e in privato chi propone un bidone viene preso in giro ============ */
const risata=(...k)=>{const a=["AH","HA","ah","AHAH","HAHA"][Math.floor(rng("ri1",...k)*5)],n=5+Math.floor(rng("ri2",...k)*9),p=["","","MU","BU","NO VABBÈ ","Oddio ","",""][Math.floor(rng("ri5",...k)*8)];return p+(a.repeat(n)+(rng("ri3",...k)<.5?a[0]:"")).slice(0,12+Math.floor(rng("ri6",...k)*22))+" "+["😂😂😂","🤣🤣🤣🤣","😂😭😂","💀💀💀","😭😭😭"][Math.floor(rng("ri4",...k)*5)]};
Object.assign(CVT,{
 /* la serata storta: parte la foto del tabellino e tutti ridono */
 flop(s,D){const d=cvNight();if(!d)return null;const own=cvOwn(),L=[];Object.keys(own).forEach(n=>{const x=PL[n].byD[d],o=PL[n];if(x&&x.min>=20&&o.avg>=18&&x.v<=o.avg*.55)L.push({n,t:own[n],x})});L.sort((a,b)=>a.x.v/PL[a.n].avg-b.x.v/PL[b.n].avg);
  const z=L.find(q=>!D["cvf"+d+q.n]);if(!z)return null;const{n,t,x}=z,o=PL[n],key="cvf"+d+n,a=altri(s+"f",t)[0];if(!a)return null;const b2=altri(s+"f2",t,a)[0],c=altri(s+"f3",t,a,b2)[0],fg=x.fga?`${x.fgm}/${x.fga} al tiro`:"",pc=Math.round((1-x.v/o.avg)*100),mn=Math.round(x.min);
  const m=[[a,`${risata(s,1)}<br>${cvTag(t)} guardate qua`,{k:"flop",x:{n,t,d}}]];
  m.push([a,pk([`${cvP(n)}: ${x.pts} punti in ${mn} minuti${fg?", "+fg:""}. <b>${f1(x.v)} PDK</b>. La media era ${f1(o.avg)}. ERA`,`${mn} minuti in campo per fare ${f1(x.v)} PDK. Meno ${pc}% sulla media. Ma è sceso in campo o ha mandato il cugino?`,`${f1(x.v)} PDK. ${cvP(n)}. Lo riscrivo perché non ci credo: ${f1(x.v)}`],"cvf",s)]);
  if(b2)m.push([b2,pk([`${risata(s,2)}`,`Sto piangendo ${risata(s,3)}`,`${x.pts} punti in ${mn} minuti. Io ne faccio di più al campetto sotto casa, e ho il ginocchio rotto`,`${fg?fg+". ":""}Ha tirato meglio mia nonna alla sagra ${risata(s,4)}`,`Questa me la salvo. Screenshot fatto 📸`,`MA CHE HA FATTO ${risata(s,5)}`],"cvf5",s)]);
  if(t!==ME)m.push([t,pk([`Ridete, ridete. Media stagionale ${f1(o.avg)}. Una serata storta capita`,`Molto divertente. Il tuo migliore quanto ha fatto, scusa?`,`Lo so, l'ho vista. Ho spento la tv al terzo quarto ${VE(t)}`,`Tanto conta il miglior PDK del turno. Ridete adesso che poi piangete`,`Vi odio tutti. Cordialmente`],"cvf2",s)+cvTic(t,s)]);
  else if(c)m.push([c,pk([`${cvTag(ME)} se lo vuoi vendere dopo stanotte… ti do un pacchetto di patatine 🍟`,`${cvTag(ME)} coraggio. Succede. A te più spesso, ma succede ${risata(s,6)}`,`${cvTag(ME)} hai già cambiato la foto profilo con una busta in testa?`],"cvf6",s)]);
  if(c&&t!==ME&&rng("cv",s,"f7")<.6)m.push([c,pk([`"Una serata storta capita" ${risata(s,7)}`,`${nk(t)}, se lo scambi adesso ti danno un pacchetto di patatine 🍟`,`🤡🤡🤡`,`Io l'avrei lasciato in tribuna. Ah no, conta il migliore del turno. Peccato per te che era questo`],"cvf8",s)]);
  return{key,m}},
 /* la batosta dell'ultimo turno chiuso */
 batosta(s,D){let k=Math.min(NT,curK());for(;k>=k0();k--){if(week(k).closed)break}if(k<k0())return null;const key="cvbt"+k;if(D[key])return null;const W=week(k);let best=null;pairs(k).forEach(p=>{const a=squadra(k,p[0],W).score,b=squadra(k,p[1],W).score;if(a==null||b==null)return;const d=Math.abs(a-b);if(!best||d>best.d)best={d,w:a>b?p[0]:p[1],l:a>b?p[1]:p[0],sw:Math.max(a,b),sl:Math.min(a,b)}});
  if(!best||best.d<35)return null;const{w,l,sw,sl,d}=best,c=altri(s+"bt",w,l)[0];if(!c)return null;const m=[[c,`Turno ${kL(k)}: ${nk(w)} ${f1(sw)} – ${f1(sl)} ${l===ME?cvTag(ME):nk(l)}. ${Math.round(d)} punti di scarto ${risata(s,"b1")}`]];
  if(w!==ME)m.push([w,pk([`${l===ME?cvTag(ME):cvTag(l)} tutto bene? Ti serve un abbraccio?`,`Non volevo infierire. Anzi sì ${VE(w)}`,`${Math.round(d)} punti. Al prossimo giro gioco con la panchina, così è più equilibrato`],"cvbt1",s)]);
  if(l!==ME)m.push([l,pk([`Avevo mezza squadra senza partite. Ne riparliamo al ritorno`,`Nessun commento. Passo e chiudo`,`Ridi pure. La classifica è lunga`],"cvbt2",s)]);else{const e=altri(s+"bt2",w,c)[0];if(e)m.push([e,pk([`${cvTag(ME)} ${Math.round(d)} punti… hai schierato i magazzinieri? ${risata(s,"b2")}`,`${cvTag(ME)} dai che la prossima va meglio. Peggio è difficile`],"cvbt3",s)])}
  return{key,m}}
});
/* in privato: la proposta che non gli va a genio. Ritorna la presa in giro, oppure "" se l'offerta è seria */
function sfotto(b,dai,ricevi,ev){if(!dai.length)return"";const P=TM[b].P,w=dai.slice().sort((x,y)=>fit(b,x)-fit(b,y))[0],o=PL[w];if(!o)return"";const X=`<b>${H(w)}</b>`,rf=ruoloFisso(b),gap=ev?ev.th-ev.gain:0,L=[],l5=o.g.length>=5?o.g.slice(-5).reduce((a,x)=>a+x.v,0)/5:null,K=["cvsf"+b,w,dai.join(),ricevi.join()];
  if(injOut2(w))L.push(`${X}? È in infermeria! Vuoi che gli paghi anche il fisioterapista? ${risata(...K,1)}`,`Mi offri uno con le stampelle. Tienitelo tu, e portagli le arance 🍊`);
  if(P.p<=-.2&&o.age>=30)L.push(`${X} ha ${o.age} anni. Io costruisco il futuro, non apro una casa di riposo 👴 ${risata(...K,2)}`,`${X}? Tra due anni gioca a bocce al circolo. Sto bidone tienitelo tu`,`${o.age} anni. Gli devo pagare anche la pensione? No grazie`);
  if(P.p>=.5&&((o.yr||9)<=1||o.age<=20))L.push(`${X}? È un bambino. Io voglio vincere adesso, non fare la baby-sitter 🍼`,`${X} ha ${o.age} anni. Richiamami quando ha la patente ${risata(...K,3)}`);
  if(rf&&o.r!==rf&&(P.role[o.r]||1)<1)L.push(`${X}? Lo sai che io guardo solo ${rf==="C"?"i centri":rf==="G"?"le guardie":"le ali"}. Sto bidone tienitelo tu 😂`,`${RN[o.r]}. Mi proponi ${o.r==="C"?"un centro":o.r==="G"?"una guardia":"un'ala"}. A ME. Hai sbagliato chat ${risata(...K,4)}`);
  if(P.form>=.3&&l5!=null&&l5<=o.avg*.9)L.push(`${X} nelle ultime 5 è a ${f1(l5)} di media. È più freddo del mio frigo 🧊 No`,`Mi rifili ${X} proprio adesso che non la mette più dentro? Furbo. Ma no`);
  if(P.cash>=1.3&&gap>.06)L.push(`${X} a quel prezzo? Sei un ladro. In giacca e cravatta, ma ladro 🎩`,`Ho rifatto i conti tre volte. Tutte e tre le volte mi stai rapinando`);
  if(b==="MUS"&&o.g.length)L.push(`${X}: ${f1(o.avg)} di media in ${o.g.length} partite. I numeri dicono bidone. Io ascolto i numeri`);
  if(gap>.14)L.push(`${risata(...K,5)} ${H(lista(dai))} per ${H(lista(ricevi))}? Sei un truffatore. Simpatico, ma truffatore`,`Ladro! 🚨 Chiamo la polizia della lega. ${H(ricevi[0])} per ${X}… ma ti senti quando parli?`,`Ho fatto vedere la tua offerta a mia nonna. Ride ancora ${risata(...K,6)}`,`Questa la incornicio. "Come provare a rapinare un GM", capitolo uno`,`No. E cancella il mio numero ${risata(...K,7)}`,`${X}? Me lo dovresti pagare tu per prenderlo`);
  else if(fit(b,w)<=-.06)L.push(`${X}? ${risata(...K,8)} No dai, serio: sto bidone tienitelo tu`,`Mi vuoi rifilare ${X}? Non sono nato ieri 😂`,`${X} non lo voglio nemmeno gratis. Proponimi qualcuno di serio`);
  if(!L.length)return"";return pk(L,"cvsf"+b,w,dai.join(),ricevi.join(),Date.now()%7)+(CVTIC[b]&&rng("sft",b,w)<.35?"<br>"+CVTIC[b][Math.floor(rng("sf2",b,w)*CVTIC[b].length)]:"")}

/* ============ PARLANO DA GM: ogni carattere ha i SUOI argomenti (in più, non al posto delle altre conversazioni) ============ */
const tmS=n=>{const o=PL[n],g=o.g,k=g.length,avg=o.avg||0,l5=k>=5?g.slice(-5).reduce((a,x)=>a+x.v,0)/5:null,mn=k?g.reduce((a,x)=>a+x.min,0)/k:0,bst=k?Math.max(...g.map(x=>x.v)):0,wst=k?Math.min(...g.map(x=>x.v)):0,sd=k>1?Math.sqrt(g.reduce((a,x)=>a+(x.v-avg)*(x.v-avg),0)/k):0;return{n,o,k,avg,l5,mn,bst,wst,sd}};
const tmOwn=()=>{const m=cvOwn();return Object.keys(m).filter(n=>PL[n]&&PL[n].g.length>=4).map(n=>Object.assign(tmS(n),{t:m[n]}))};
const tmMy=b=>(roseNow()[b]||[]).filter(n=>PL[n]&&PL[n].g.length>=4).map(tmS);
const tmTop=(L,f,i)=>L.slice().sort((x,y)=>f(y)-f(x))[i||0]||null;
const tmGl=t=>/^(s[^aeiou]|[aeiouy])/i.test(nk(t));const tmI=t=>(tmGl(t)?"gli ":"i ")+nk(t),tmII=t=>(tmGl(t)?"Gli ":"I ")+nk(t),tmDei=t=>(tmGl(t)?"degli ":"dei ")+nk(t),tmAi=t=>(tmGl(t)?"Agli ":"Ai ")+nk(t);
const tmDi=t=>t===ME?cvTag(ME):"i "+nk(t);
const RLN={G:"guardie",F:"ali",C:"centri"},RL1={G:"guardia",F:"ala",C:"centro"};
const TEMI={
 giovani(b,s){const M=tmMy(b).filter(z=>z.o.age<=23),z=tmTop(M,z=>z.avg);const age=etaM(roseNow()[b]||[]),old=ORD.filter(t=>t!==b).map(t=>[t,etaM(roseNow()[t]||[])]).sort((x,y)=>y[1]-x[1])[0],V=[];
  if(z)V.push({n:z.n,x:pk([`${cvP(z.n)} ha ${z.o.age} anni e fa già ${f1(z.avg)} di media. Tra due stagioni questa conversazione la rileggiamo`,`Progetto: ${cvP(z.n)}, ${z.o.age} anni, ${Math.round(z.mn)} minuti a sera. I minuti a quell'età valgono più dei punti`,`Io guardo la carta d'identità prima del tabellino: ${cvP(z.n)}, ${z.o.age} anni, ${f1(z.avg)} PDK. Ho detto tutto`],"cvtg"+b,s)});
  if(old)V.push({t:old[0],x:`Età media della mia rosa: ${f1(age)} anni. Quella ${old[0]===ME?"di "+cvTag(ME):tmDei(old[0])}: ${f1(old[1])}. Una dinastia non si costruisce coi trentenni`});
  const ro=tmOwn().filter(z=>z.t!==b&&z.o.age<=21),r=tmTop(ro,z=>radar(z.n).i);if(r)V.push({n:r.n,t:r.t,x:`${r.t!==ME?tmAi(r.t):cvTag(ME)}: ${cvP(r.n)} (${r.o.age} anni) io lo terrei stretto. Indice di crescita ${radar(r.n).i}/100. Se lo vendete, vendetelo a me`});return V},
 veterani(b,s){const M=tmMy(b).filter(z=>z.o.age>=30),z=tmTop(M,z=>z.avg),yo=ORD.filter(t=>t!==b).map(t=>[t,etaM(roseNow()[t]||[])]).sort((x,y)=>x[1]-y[1])[0],V=[];
  if(z)V.push({n:z.n,x:pk([`${cvP(z.n)}, ${z.o.age} anni, ${f1(z.avg)} di media. I ragazzini fanno i video, i veterani fanno i turni`,`${z.o.age} anni e ${Math.round(z.mn)} minuti a sera: ${cvP(z.n)} non salta una partita che conta. L'esperienza non si compra al draft`,`Ho visto passare cento promesse. ${cvP(z.n)} è ancora qui a ${f1(z.avg)} PDK`],"cvtv"+b,s)});
  if(yo)V.push({t:yo[0],x:`${yo[0]===ME?cvTag(ME):nk(yo[0])}, età media ${f1(yo[1])}: bella l'asilo nido. Ne riparliamo ai playoff, quando la palla scotta`});return V},
 numeri(b,s){const O=tmOwn(),V=[],c=tmTop(O.filter(z=>z.avg>=22&&z.k>=8),z=>-z.sd/z.avg),m=tmTop(O,z=>z.mn),e=tmTop(O.filter(z=>z.mn>=15),z=>z.avg/z.mn),f=tmTop(O.filter(z=>z.avg>=25&&z.k>=8),z=>z.sd/z.avg);
  if(c)V.push({n:c.n,t:c.t,x:`Dato del giorno: il più costante della lega è ${cvP(c.n)} (${nk(c.t)}). ${f1(c.avg)} di media, scarto ${f1(c.sd)}. Sai sempre cosa ti porta a casa`});
  if(e)V.push({n:e.n,t:e.t,x:`PDK al minuto, classifica della lega: primo ${cvP(e.n)} con ${(e.avg/e.mn).toFixed(2).replace(".",",")} (${f1(e.avg)} in ${Math.round(e.mn)}'). Se gli danno 5 minuti in più cambia tutto`});
  if(m)V.push({n:m.n,t:m.t,x:`${cvP(m.n)} gioca ${f1(m.mn)} minuti a sera, più di tutti tra quelli in rosa. I minuti sono l'unico numero che non mente`});
  if(f)V.push({n:f.n,t:f.t,x:`Occhio alla varianza: ${cvP(f.n)} va da ${f1(f.wst)} a ${f1(f.bst)}. La media (${f1(f.avg)}) da sola racconta metà della storia`});return V},
 conti(b,s){const M=tmMy(b),z=tmTop(M.filter(z=>z.o.q>0),z=>z.avg/z.o.q),O=tmOwn().filter(z=>z.t!==b&&z.o.q>=12),w=tmTop(O,z=>-z.avg/z.o.q),po=ORD.filter(t=>t!==b).map(t=>[t,saldo(t)]).sort((x,y)=>x[1]-y[1])[0],V=[];
  if(z)V.push({n:z.n,x:pk([`${cvP(z.n)}: listone ${z.o.q}, ${f1(z.avg)} di media. ${(z.avg/z.o.q).toFixed(1).replace(".",",")} PDK per credito. Questo è un investimento, il resto è shopping`,`Il mio miglior affare resta ${cvP(z.n)}: costa ${z.o.q} e rende ${f1(z.avg)}. Io i crediti li rispetto`],"cvtc"+b,s)});
  if(w)V.push({n:w.n,t:w.t,x:`${cvP(w.n)} (${nk(w.t)}): listone ${w.o.q} per ${f1(w.avg)} di media. A quel prezzo io avrei preso due giocatori`});
  if(po&&po[1]<saldo(b)-4)V.push({t:po[0],x:`Bilancio: io ho ${saldo(b)} crediti, ${po[0]===ME?cvTag(ME)+" ne ha":tmI(po[0])+" ne hanno"} ${po[1]}. A febbraio la cassa vale più di un titolare`});return V},
 stelle(b,s){const O=tmOwn(),z=tmTop(O,z=>z.bst),a=tmTop(O,z=>z.avg),m=tmTop(tmMy(b),z=>z.avg),V=[];
  if(z)V.push({n:z.n,t:z.t,x:`Il massimo della stagione resta ${f1(z.bst)} PDK di ${cvP(z.n)}. Sono queste le serate per cui si gioca. I gregari non riempiono i palazzetti`});
  if(m)V.push({n:m.n,x:pk([`${cvP(m.n)}: ${f1(m.avg)} di media, massimo ${f1(m.bst)}. Io voglio il nome sulla locandina, il resto si aggiusta`,`Si vince con le stelle. ${cvP(m.n)} a ${f1(m.avg)} PDK è il motivo per cui vi guardo dall'alto`],"cvts"+b,s)});
  if(a&&a.t!==b)V.push({n:a.n,t:a.t,x:`${a.t===ME?cvTag(ME):nk(a.t)}, ${cvP(a.n)} a ${f1(a.avg)} di media è il migliore della lega. Ditemi il prezzo: quando voglio un nome non guardo il conto`});return V},
 forma(b,s){const O=tmOwn().filter(z=>z.l5!=null&&z.avg>=15),h=tmTop(O,z=>z.l5/z.avg),c=tmTop(O,z=>-z.l5/z.avg),V=[];
  if(h&&h.l5>=h.avg*1.1)V.push({n:h.n,t:h.t,x:pk([`Il più caldo della lega: ${cvP(h.n)} (${nk(h.t)}), ${f1(h.l5)} nelle ultime 5 contro ${f1(h.avg)} di media. Queste strisce si cavalcano, non si studiano`,`${cvP(h.n)} +${Math.round((h.l5/h.avg-1)*100)}% nelle ultime 5. Chi ce l'ha se lo goda, chi non ce l'ha è in ritardo`],"cvtf"+b,s)});
  if(c&&c.l5<=c.avg*.9)V.push({n:c.n,t:c.t,x:`In caduta: ${cvP(c.n)} (${nk(c.t)}), ${f1(c.l5)} nelle ultime 5 contro ${f1(c.avg)} di media. ${TM[b].P.form<0?"È adesso che si compra, quando tutti scappano":"Io l'avrei già venduto la settimana scorsa"}`});return V},
 ruolo(b,s){const rf=ruoloFisso(b)||"C",M=tmMy(b).filter(z=>z.o.r===rf),z=tmTop(M,z=>z.avg),O=tmOwn().filter(z=>z.o.r===rf&&z.t!==b),q=tmTop(O,z=>z.avg),V=[],cnt=t=>(roseNow()[t]||[]).filter(n=>PL[n]&&PL[n].r===rf).length,few=ORD.filter(t=>t!==b).sort((x,y)=>cnt(x)-cnt(y))[0];
  if(z)V.push({n:z.n,x:pk([`Si parte sempre dalle ${RLN[rf]==="centri"?"fondamenta: i centri":RLN[rf]}. ${cvP(z.n)} ${f1(z.avg)} di media: la mia squadra gira intorno a lui`,`${cvP(z.n)}: ${f1(z.avg)} PDK. Chi dice che ${rf==="C"?"i lunghi non servono più":rf==="G"?"le guardie sono tutte uguali":"le ali sono ruoli di contorno"} non guarda le partite`],"cvtr"+b,s)});
  if(q)V.push({n:q.n,t:q.t,x:`${q.t===ME?cvTag(ME):nk(q.t)}: ${cvP(q.n)} è ${rf==="F"?"l'ala":rf==="G"?"la guardia":"il centro"} che mi manca. ${f1(q.avg)} di media. Fate un prezzo, per ${rf==="C"?"un centro":rf==="G"?"una guardia":"un'ala"} così pago`});
  if(few&&cnt(few)<=4)V.push({t:few,x:`${few===ME?cvTag(ME)+" ha":tmII(few)+" hanno"} ${cnt(few)} ${RLN[rf]} in rosa. ${cnt(few)}. Poi ci si chiede perché certe sere manca il titolare`});return V},
 occasioni(b,s){const m=cvOwn(),I=Object.keys(m).filter(n=>m[n]!==b&&PL[n]&&injOut2(n)&&(PL[n].avg||0)>=20).map(tmS),z=tmTop(I,z=>z.avg),F=liberi().filter(o=>o.g.length>=4).map(o=>tmS(o.n)),r=tmTop(F,z=>radar(z.n).i),V=[];
  if(z)V.push({n:z.n,t:m[z.n],x:pk([`${cvP(z.n)} è fermo e il suo valore scende ogni domenica. ${m[z.n]===ME?cvTag(ME):nk(m[z.n])}, quando ti stanchi di aspettarlo fammi un fischio`,`Sento odore di sangue: ${cvP(z.n)} infortunato, ${f1(z.avg)} di media quando gioca. È il momento di comprare, non di piangere`],"cvto"+b,s)});
  if(r&&radar(r.n).i>=50)V.push({n:r.n,x:`Tra i free agent c'è ${cvP(r.n)}: indice ${radar(r.n).i}/100, ${Math.round(r.mn)} minuti. Nessuno lo guarda. Io sì`});
  V.push({x:`Io la cassa la tengo per le occasioni: ${saldo(b)} crediti pronti. Un infortunio giusto e parte la trade speciale`});return V},
 botti(b,s){const O=tmOwn(),z=tmTop(O,z=>z.bst),m=tmTop(tmMy(b),z=>z.bst-z.avg),V=[],d=cvNight(),N=d?O.map(z=>({z,x:z.o.byD[d]})).filter(q=>q.x).sort((p,q)=>q.x.v-p.x.v)[0]:null;
  if(m)V.push({n:m.n,x:pk([`${cvP(m.n)}: media ${f1(m.avg)}, ma quando si accende fa ${f1(m.bst)}. Io gioco per quelle sere lì`,`Meglio uno che una volta fa ${f1(m.bst)} che uno che fa sempre ${f1(m.avg)}. ${cvP(m.n)} è il mio tipo di giocatore`],"cvtb"+b,s)});
  if(N&&N.x.v>=40)V.push({n:N.z.n,t:N.z.t,x:`${f1(N.x.v)} PDK di ${cvP(N.z.n)} ${cvD(d)}. Ecco, QUESTA è pallacanestro. Un turno così lo vinci da solo`});
  if(z)V.push({n:z.n,t:z.t,x:`Record stagionale ancora di ${cvP(z.n)}: ${f1(z.bst)}. Scommetto 5 crediti che entro fine mese qualcuno lo batte. Chi ci sta?`});return V},
 minuti(b,s){const dep=t=>(roseNow()[t]||[]).filter(n=>PL[n]&&PL[n].g.length>=4&&tmS(n).mn>=28).length,me=dep(b),lo=ORD.filter(t=>t!==b).sort((x,y)=>dep(x)-dep(y))[0],z=tmTop(tmMy(b),z=>z.mn),V=[];
  V.push({x:`Ho ${me} giocatori sopra i 28 minuti a sera. Una rosa si costruisce mattone su mattone, non con due nomi e undici comparse`});
  if(lo)V.push({t:lo,x:`${lo===ME?cvTag(ME)+" ha":tmII(lo)+" hanno"} ${dep(lo)} giocatori sopra i 28 minuti. Al primo infortunio crolla tutto`});
  if(z)V.push({n:z.n,x:`${cvP(z.n)}: ${f1(z.mn)} minuti di media. Niente fuochi d'artificio, ma c'è tutte le notti. È questo che vince i turni lunghi`});return V},
 mercato(b,s){const O=tmOwn().filter(z=>z.t!==b),up=tmTop(O,z=>trend(z.o)),V=[],nm=(G.mosse||[]).length;
  if(up&&trend(up.o)>=1.06)V.push({n:up.n,t:up.t,x:pk([`${cvP(up.n)} sta salendo di valore (${Math.round(up.o.D)}). ${up.t===ME?cvTag(ME):nk(up.t)}, si vende quando sale: fammi un prezzo`,`Valore di ${cvP(up.n)}: ${Math.round(up.o.D)} e cresce. Tra un mese costa il doppio. Io tratto oggi`],"cvtm"+b,s)});
  V.push({x:pk([`${nm} operazioni chiuse finora in lega. Poche. Qui dentro c'è gente che ha paura di premere un bottone`,`Ho ${saldo(b)} crediti e voglia di trattare. Chi ha un giocatore di troppo mi scriva in privato`,`Regola numero uno: nessuno è incedibile, è solo questione di prezzo. Ditemi il vostro`],"cvtm2"+b,s)});return V},
 fondo(b,s){const st=classifica(),gio=st.some(q=>q.n),p=pos(b),la=st[st.length-1],V=[],y=tmTop(tmMy(b).filter(z=>z.o.age<=22),z=>radar(z.n).i);
  V.push({x:gio?`Sono ${p}° e va benissimo così. Voi contate le vittorie, io conto le palline del prossimo draft`:`Io la stagione la guardo dal fondo: premi, giovani e prima scelta l'anno prossimo. Chi ride adesso poi mi chiama`});
  if(la&&la.t!==b&&gio)V.push({t:la.t,x:`${la.t===ME?cvTag(ME):nk(la.t)} ${la.t===ME?"è ultimo":"ultimi"}: attenzione che l'ultimo posto è mio. Non fatemi concorrenza`});
  if(y)V.push({n:y.n,x:`${cvP(y.n)}, ${y.o.age} anni: non mi serve che vinca oggi. Mi serve che tra un anno valga il triplo`});
  V.push({x:`Metto da parte: ${saldo(b)} crediti. Al draft dell'anno prossimo voglio essere quello con la cassa più piena`});return V},
 primavera(b,s){const k=effK(),left=Math.max(0,NREG-k+1),V=[],po=ORD.filter(t=>t!==b).map(t=>[t,saldo(t)]).sort((x,y)=>x[1]-y[1])[0];
  V.push({x:pk([`Mancano ${left} turni alla fine della regular season. Io ho ${saldo(b)} crediti fermi per le trade speciali dei playoff. I conti si fanno lì`,`Tutti a spendere adesso. Poi ad aprile si fa male il titolare e la speciale chi la paga? Io: ${saldo(b)} crediti`],"cvtp"+b,s)});
  if(po&&po[1]<saldo(b)-4)V.push({t:po[0],x:`${po[0]===ME?cvTag(ME)+" ha":tmII(po[0])+" hanno"} ${po[1]} crediti. Ai playoff, senza speciale, basta una caviglia e sei fuori`});return V},
 cuore(b,s){const O=tmOwn().filter(z=>z.t!==b),z=O.slice().sort((x,y)=>y.o.q-x.o.q)[Math.floor(rng("tmc",b,s)*Math.min(5,O.length))],m=tmTop(tmMy(b),z=>z.o.q),V=[];
  if(z)V.push({n:z.n,t:z.t,x:pk([`Lo dico: ${cvP(z.n)} è il mio giocatore preferito e non è nemmeno mio. ${z.t===ME?cvTag(ME):nk(z.t)}, trattatemelo bene`,`Io ${cvP(z.n)} lo guardo anche quando gioca contro di me. Certe cose non si spiegano coi numeri`],"cvtk"+b,s)});
  if(m)V.push({n:m.n,x:`${cvP(m.n)} potete offrirmi quello che volete. Non è una questione di valore, è una questione di cuore`});return V},
 fedele(b,s){const n=incedibile(b),V=[],nm=(G.mosse||[]).filter(m=>m.tipo==="tr"&&(m.a===b||m.b===b)).length,z=tmTop(tmMy(b),z=>z.avg);
  if(n)V.push({n,x:`${cvP(n)} resta qui finché ci sono io. Le squadre si fanno col tempo, non col mercato`});
  V.push({x:nm?`Ho fatto ${nm} scambi${nm===1?"o":""} e già mi sembrano troppi. I miei ragazzi li conosco uno per uno`:`Zero scambi fatti. E dormo benissimo. I miei ragazzi sanno che domani sono ancora qui`});
  if(z)V.push({n:z.n,x:`${cvP(z.n)} a ${f1(z.avg)} di media. L'ho preso al draft e lo porto fino in fondo. Si chiama fiducia`});return V},
 subito(b,s){const st=classifica(),gio=st.some(q=>q.n),p=pos(b),V=[],le=st[0];
  V.push({x:gio?`${p}° posto. ${p===1?"E resto lì":"Non mi basta"}. Il futuro è una scusa per chi perde adesso`:`Io gioco per vincere quest'anno. Poi l'anno prossimo gioco per vincere l'anno prossimo`});
  if(le&&le.t!==b&&gio)V.push({t:le.t,x:`${le.t===ME?cvTag(ME):nk(le.t)} in testa. Bene, mi piace avere qualcuno da andare a prendere`});
  V.push({x:`${saldo(b)} crediti in cassa sono ${saldo(b)} crediti sprecati. Io li uso: la cassa non alza trofei`});return V},
 pazienza(b,s){const z=tmTop(tmMy(b),z=>-Math.abs(trend(z.o)-1)),V=[],nm=(G.mosse||[]).length;
  V.push({x:pk([`${nm} operazioni in lega. Io aspetto. Chi ha fretta paga sempre di più`,`Domenica si aggiornano i valori. Prima di domenica non si muove niente, dopo si ragiona`,`La mossa migliore di oggi: nessuna. Costa zero e non sbagli mai`],"cvtz"+b,s)});
  if(z)V.push({n:z.n,x:`${cvP(z.n)}: valore ${Math.round(z.o.D)}, stabile da settimane. Niente picchi, niente crolli. È così che mi piace`});return V},
 talento(b,s){const O=tmOwn(),z=tmTop(O.filter(z=>z.o.age<=24&&z.t!==b),z=>z.o.q),m=tmTop(tmMy(b),z=>z.o.q),V=[];
  if(m)V.push({n:m.n,x:pk([`${cvP(m.n)} è un pezzo da collezione. Listone ${m.o.q}. Non mi interessa cosa fa stasera, mi interessa cosa è`,`Io compro talento puro. ${cvP(m.n)} oggi fa ${f1(m.avg)}, ma il talento prima o poi presenta il conto`],"cvtt"+b,s)});
  if(z)V.push({n:z.n,t:z.t,x:`${cvP(z.n)} (${z.o.age} anni, listone ${z.o.q}) mi manca in collezione. ${z.t===ME?cvTag(ME):nk(z.t)}, non vi chiedo se è in vendita: vi chiedo quanto`});return V}};
/* gli argomenti di ogni GM: i primi sono quelli più suoi */
const TEMGM={BEA:["ruolo","fedele","minuti"],TIG:["stelle","occasioni","botti"],BDG:["conti","pazienza","conti"],RAM:["minuti","numeri","pazienza"],PEL:["occasioni","mercato","forma"],WIZ:["mercato","mercato","talento"],KNI:["veterani","fedele","subito"],HOR:["botti","occasioni","mercato"],KAN:["forma","mercato","giovani"],COY:["conti","occasioni","forma"],COU:["fedele","talento","stelle"],TOR:["subito","stelle","botti"],ORC:["giovani","giovani","pazienza"],COM:["stelle","stelle","subito"],BAR:["conti","conti","numeri"],JAC:["forma","mercato","forma"],FIR:["ruolo","cuore","ruolo"],BIS:["veterani","veterani","subito"],GAT:["ruolo","ruolo","minuti"],MUS:["numeri","numeri","numeri","forma"],SHA:["occasioni","occasioni","mercato"],OWL:["giovani","talento","giovani"],RAT:["botti","botti","stelle"],COR:["mercato","ruolo","mercato"],ROA:["forma","ruolo","forma"],POL:["pazienza","pazienza","conti"],CUD:["botti","occasioni","botti"],RHI:["minuti","minuti","numeri"],DRA:["talento","talento","giovani"],KRA:["mercato","conti","mercato"],SCO:["fondo","fondo","giovani"],PAN:["primavera","primavera","conti"],CON:["cuore","cuore","stelle"],FLA:["forma","mercato","conti"],YET:["fedele","fedele","ruolo"],TIT:["subito","subito","stelle"]};
function temaDi(b,s){const L=TEMGM[b]||["numeri"],k=L[Math.floor(rng("tmk",b,s)*L.length)];let V=[];try{V=(TEMI[k](b,s)||[]).filter(z=>z&&z.x)}catch(e){V=[]}if(!V.length)return null;const z=V[Math.floor(rng("tmv",b,s)*V.length)];z.k=k;return z}
CVT.tema=function(s,D){if(!roseBase())return null;const C=CH();C.tmL=C.tmL||[];const B=BOT.slice().sort((x,y)=>rng("tmb",s,x)+(C.tmL.includes(x)?1:0)-rng("tmb",s,y)-(C.tmL.includes(y)?1:0));
  for(const b of B.slice(0,4)){const z=temaDi(b,s);if(!z)continue;const key="tm"+b+z.k+(z.n||z.t||"")+Math.floor(s/60);if(D[key])continue;C.tmL.push(b);if(C.tmL.length>Math.max(2,Math.floor(BOT.length/2)))C.tmL.shift();
    const m=[[b,z.x+cvTic(b,s)]],c=(z.t&&z.t!==ME&&z.t!==b&&BOT.includes(z.t)&&rng("tmr",s)<.6?[z.t]:altri(s+"tm",b))[0];
    if(c){let r="";try{r=z.t===c?(CVBACK[c]?pk(CVBACK[c],"cvtbk"+c,s):""):z.n?lente(c,z.n,s):(()=>{const w=temaDi(c,s+3);return w?pk(["Ognuno ha il suo metodo. ","Io invece guardo altro. ","Bella teoria. La mia: ","Rispetto, ma la penso diversamente. "],"cvtalt",s)+w.x:lenteT(c,b,s)})()}catch(e){}if(r)m.push([c,r]);
      const d=altri(s+"tm2",b,c)[0];if(d&&rng("tm3",s)<.4){let r2="";try{const z2=temaDi(d,s+1);r2=z.n?lente(d,z.n,s+7):z2?z2.x:""}catch(e){}if(r2)m.push([d,r2])}}
    return{key,m}}
  return null};


/* ============ CONVERSAZIONI CHE SI SEGUONO: i bot capiscono A CHI stai rispondendo (risposta diretta a un messaggio, tag, domanda che ti avevano fatto, discorso aperto) e rispondono a tono ============ */
function ctxBot(t0,re){const t=nrm(t0),C=CH(),L=C.th.GRP||[],now=Date.now(),pl=m=>String(m.txt||"").replace(/<[^>]+>/g,"");
  if(re&&re.f&&BOT.includes(re.f))return{b:re.f,q:re.t||"",how:"re"};
  if(C.conv&&C.conv.ask&&now-C.conv.ts<12*60000&&BOT.includes(C.conv.b))return{b:C.conv.b,q:C.conv.q||"",how:"ask"};
  const tg=BOT.filter(b=>t.includes(nrm(TM[b].nick))||t.includes(nrm(TM[b].nick).replace(/s$/,"")+" ")||(TM[b].city&&t.includes(nrm(TM[b].city))));
  if(tg.length){const b=tg[0],last=[...L].reverse().find(m=>m.f===b&&now-m.ts<40*60000);return{b,q:last?pl(last):"",how:"tag",tg}}
  const rec=L.filter(m=>BOT.includes(m.f)&&now-m.ts<25*60000),tagged=[...rec].reverse().find(m=>m.tag||/bdtag me/.test(m.txt||""));
  if(tagged)return{b:tagged.f,q:pl(tagged),how:"dom"};
  if(C.conv&&now-C.conv.ts<10*60000&&BOT.includes(C.conv.b))return{b:C.conv.b,q:C.conv.q||"",how:"conv"};
  const lastQ=rec.slice(-3).reverse().find(m=>/\?/.test(pl(m)));if(lastQ)return{b:lastQ.f,q:pl(lastQ),how:"q"};
  return null}
function rispCtx(b,q,t0,cx){const t=nrm(t0),P=TM[b].P,me=TM[ME].nick,s=Date.now()%9973,R=roseNow(),out=[],C=CH(),k=(...a)=>pk(...a);
  const giov=/giovan|futur|prospett|rookie|draft|ricostru|crescit|pazienz/.test(t),win=/vinc|subito|titol|veteran|pronti|adesso|quest anno|playoff|trofe/.test(t),
    si=/^(si|certo|ovvio|esatto|vero|giusto|d accordo|ok|assolutamente|concordo|magari)\b/.test(t)||/hai ragione|sono d accordo/.test(t),no=/^(no|macche|mai|ma va|non credo|ma quando|figurati|neanche)\b/.test(t)||/ti sbagli|non sono d accordo|sbagli/.test(t),
    sfo=/scars|bidon|ridicol|zitt|haha|ahah|perdent|fai pena|scandal|vergogn|pagliacc|scemo|stupid/.test(t)||/😂|🤣/.test(t0),dom=/\?/.test(t0),merc=/scamb|trade|vend|cerc|offr|cedo|cedi/.test(t),
    tengo=/teng|risparm|metto via|conserv/.test(t),spendo=/spend|investo|uso tutt/.test(t);
  let nomi=[];try{nomi=trovaNomi(t0,ORD.flatMap(x=>R[x]||[])).filter(n=>nrm(n).split(" ").some(w=>w.length>=4&&t.includes(w)))}catch(e){}
  const tmM=BOT.filter(x=>x!==b&&(t.includes(nrm(TM[x].nick))||(TM[x].city&&t.includes(nrm(TM[x].city)))));
  const tic=()=>CVTIC[b]&&rng("rct",b,s)<.4?" "+CVTIC[b][Math.floor(rng("rc2",b,s)*CVTIC[b].length)]:"";
  let x="",ask=null;
  if(nomi.length){const n=nomi[0],ow=ORD.find(z=>(R[z]||[]).includes(n)),f=ow===b?0:fit(b,n);
    x=ow===b?k([`${cvP(n)}? È mio, e sta bene dov'è. Se lo vuoi davvero, in privato e con un'offerta seria`,`Occhi giù da ${cvP(n)} 😤 A meno che tu non abbia qualcosa di grosso da darmi`,`${cvP(n)} me lo tengo stretto. Ma un prezzo ce l'hanno tutti: scrivimi`],"rcn1",b,s)
     :ow===ME?(f>.05?k([`${cvP(n)} mi piace parecchio. Il giorno che lo cedi, chiamami per primo`,`Su ${cvP(n)} hai ragione tu: è uno dei miei preferiti. Quanto vuoi?`,`${cvP(n)} lo prenderei domani. Scrivimi in privato`],"rcn2",b,s):f<-.05?k([`${cvP(n)}? Tienitelo pure, nel mio sistema non serve`,`Contento tu. A me ${cvP(n)} non dice niente`,`${cvP(n)}… de gustibus. Io punterei su altro`],"rcn3",b,s):k([`${cvP(n)} è un buon giocatore. Ma da qui a costruirci sopra ce ne passa`,`Ci sta. ${cvP(n)} fa il suo`,`${cvP(n)}? Onesto. Né più né meno`],"rcn4",b,s))
     :(()=>{if(ow&&ow!==b&&BOT.includes(ow))out.push([ow,k([`E resta dove sta 😏`,`Lo so, ce l'ho io ${VE(ow)}`,`Guardare ma non toccare`],"rcn6",ow,s)]);return f>.04?k([`Su ${cvP(n)} niente da dire: è un fenomeno. Beati i ${ow?TM[ow].nick:"free agent"}`,`${cvP(n)}? D'accordo con te. Lo vorrei anch'io`,`Vero. ${cvP(n)} sposta gli equilibri`],"rcn5",b,s):f<-.04?k([`${cvP(n)}? Sopravvalutato, secondo me`,`Mah. ${cvP(n)} fa numeri, ma io costruirei su altro`,`Non sono così convinto di ${cvP(n)}. Gusti`],"rcn7",b,s):k([`${cvP(n)} è forte, sì. Ma da solo non vince nessuno`,`Ci sta. ${cvP(n)} è tra i migliori, non l'unico`],"rcn8",b,s)})()}
  else if(tmM.length&&cx&&cx.how!=="tag"){const z=tmM[0],p=pos(z);x=p&&p<=3?k([`I ${TM[z].nick}? Hai ragione, adesso sono quelli da battere`,`${TM[z].nick}… sì, lassù fanno paura. Per ora`],"rct1",b,s):k([`I ${TM[z].nick}? Davvero? Io li vedo battibilissimi`,`${TM[z].nick}? Mah. Sulla carta forse, sul campo no`],"rct2",b,s);
    out.push([z,k([`Parlano di noi. Buon segno ${VE(z)}`,`Fai bene a tenerci d'occhio 😏`,`Presente. E prendo nota`],"rct3",z,s)])}
  else if(merc)x=k([`Di affari si parla in privato. Scrivimi lì e vediamo cosa hai 😉`,`Qui in gruppo ci sono troppe orecchie. In privato`,`Se è una proposta seria, scrivimi a parte`],"rcm",b,s);
  else if(giov)x=P.p<-.2?k([`Allora stiamo dalla stessa parte, ${me}. Vediamo chi ha i giovani migliori tra due anni`,`Bravo. La pazienza paga. Però i giovani buoni li voglio anch'io: occhio`,`Bene, uno che ragiona a lungo termine. Saremo rivali al draft allora`],"rcg1",b,s)
     :P.p>.4?k([`I giovani sono belli sulla carta. I titoli li vincono gli uomini fatti`,`Giovani? Perfetto, allora quest'anno il titolo me lo lasci 😏`,`Tu aspetta pure che crescano. Io intanto vinco`],"rcg2",b,s)
     :k([`Scelta che rispetto. Basta non restare giovani per sempre in fondo alla classifica`,`Ci sta. Io sto nel mezzo: un po' di futuro e un po' di presente`,`Giovani va bene, ma qualcuno che la metta dentro oggi ti serve`],"rcg3",b,s);
  else if(win)x=P.p>.4?k([`Finalmente uno che ragiona. Ci vediamo ai playoff allora`,`Bene, un avversario vero. Vediamo chi arriva in fondo`,`Così mi piaci. Ma il titolo è uno solo, e lo voglio io`],"rcw1",b,s)
     :P.p<-.2?k([`Vinci pure adesso. Tra due anni per rifare la squadra ti servirà un mutuo`,`Contento tu. I tuoi veterani tra un anno non li vorrò nemmeno gratis`,`Tutto e subito… poi mi dici com'è andata`],"rcw2",b,s)
     :k([`Tutti vogliono vincere subito. Poi a marzo si contano i superstiti`,`Vedremo. Tra il dire e il fare c'è di mezzo la classifica`,`Ambizioso. Mi piace, ma servono i fatti`],"rcw3",b,s);
  else if(tengo||spendo)x=(tengo?P.cash>1.1:P.cash<.95)?k([`Bravo, la penso uguale${tengo?": i crediti non si infortunano mai":": la cassa serve a vincere, non a fare la muffa"}`,`Siamo d'accordo. Raro, ma succede`],"rcc1",b,s):k([tengo?`Tienili pure sotto il materasso. Io li uso per vincere`:`Spendi, spendi. Poi quando ti si rompe un titolare vieni a chiedermi un prestito`,`Io farei l'opposto. Vedremo chi ha ragione`],"rcc2",b,s);
  else if(sfo)x=(CVBACK[b]?CVBACK[b][Math.floor(rng("rcs",b,s)*CVBACK[b].length)]:"Ridi, ridi.")+(rng("rcs2",b,s)<.4?" "+risata(b,s):"");
  else if(dom)x=/classific|posizion|punti|primo|ultimo/.test(t)?`Io sono ${pos(b)}°, tu ${pos(ME)}°. I conti falli tu ${VE(b)}`:/chi vince|favorit|titolo/.test(t)?k([`Io, ovviamente. Domanda di riserva?`,`Chi vince? Guarda il mio logo e hai la risposta`,`Dipende dagli infortuni. Ma se devo dire un nome: il mio`],"rcd1",b,s):/perche|come mai/.test(t)?k([`Perché è il mio modo di fare squadra, ${me}.${tic()}`,`Perché funziona. Guarda i numeri`,`Ognuno ha il suo metodo. Il mio è questo`],"rcd2",b,s):k([`Bella domanda.${tic()||" Ci penso e ti dico"}`,`Dipende. Tu cosa faresti al mio posto?`,`Te lo dico dopo il prossimo turno 😏`],"rcd3",b,s);
  else if(si)x=k([`Lo sapevo che eri uno sveglio`,`Vedi che quando vuoi ragioni? 😏`,`Bene, almeno su questo siamo d'accordo`,`Oh, finalmente qualcuno che mi capisce`],"rcsi",b,s);
  else if(no)x=k([`Liberissimo di sbagliare`,`Ne riparliamo a fine stagione e vediamo chi aveva ragione`,`No? Segnatelo, che poi te lo ricordo io`,`Va bene, resta della tua idea. Il campo dirà`],"rcno",b,s);
  else x=k([`Ricevuto, ${me}. Me lo segno`,`Ok, ti ho letto. Poi però parla il campo`,`Chiaro. Vedremo se i fatti ti danno ragione`,`Capito. Ne riparliamo dopo il prossimo turno`],"rcx",b,s)+tic();
  /* il discorso continua: a volte il bot rilancia con una domanda per te */
  const giro=(C.conv&&C.conv.b===b&&Date.now()-C.conv.ts<15*60000?C.conv.n:0)+1;
  if(giro<=2&&!merc&&!sfo&&rng("rcq",b,s)<.35){ask=k(["E il tuo incedibile chi è?","Tu chi temi di più in questa lega?","E con i crediti che fai: li tieni o li spendi?","Dimmi un giocatore che ruberesti a qualcuno qui dentro","Quest'anno punti a vincere o costruisci?"],"rcask",b,s,giro);x+=`<br>${cvTag(ME)} ${ask[0].toLowerCase()+ask.slice(1)}`}
  out.unshift([b,x,ask?{tag:1}:null]);
  /* un altro GM, di idee opposte, a volte si infila */
  if((giov||win)&&rng("rc3",s)<.4){const o=BOT.filter(z=>z!==b&&(giov?TM[z].P.p>.5:TM[z].P.p<-.2)).sort((a,c)=>rng("rc4",a,s)-rng("rc4",c,s))[0];if(o)out.push([o,giov?k([`${me}, lascia stare i ragazzini: qui si vince con gli adulti`,`Un altro che sogna il futuro. Io il presente me lo prendo`],"rco1",o,s):k([`${me} ha fretta. La fretta costa cara, in questa lega`,`Vincere subito… e poi? Io vi aspetto tra due anni`],"rco2",o,s)])}
  C.conv={b,ts:Date.now(),q:ask||x.replace(/<[^>]+>/g,""),ask:!!ask,n:giro};return out}
JOBS.grp=function(th,p){let t=Date.now(),L=null;try{const cx=ctxBot(p.t,p.re);if(cx)L=rispCtx(cx.b,cx.q,p.t,cx)}catch(e){console.error(e)}
  if(!L){parlaGruppo(p.t).forEach(([b,x],i)=>{if(i)t+=Math.max(2500,Math.round(ritG(b,t,i)/5));sayAt("GRP",b,x,t)});return}
  L.forEach(([b,x,o],i)=>{if(i)t+=Math.max(3000,Math.round(ritG(b,t,i)/5));sayAt("GRP",b,x,t,Object.assign(i?{}:{q:{f:ME,t:String(p.t).slice(0,90)}},o||{}))})};
/* @squadra scritto da te: evidenziato come un tag */
const tagMio=h=>h.replace(/@([A-Za-zÀ-ÿ]+)/g,(m,w)=>{const b=ORD.find(z=>nrm(TM[z].nick)===nrm(w)||nrm(TM[z].nick).replace(/s$/,"")===nrm(w));return b?`<i class="bdtag">@${TM[b].nick}</i>`:m});

const jn=n=>PL[n]&&PL[n].num?String(PL[n].num):num(n);
function maglia(t,n,v){return maglia0(t,jn(n),v)}
/* in casa la maglia chiara, in trasferta quella colorata (turno k) */
const kitK=(t,k)=>pairs(k||BDV.k||curK()).some(p=>p[1]===t)?"T":"C";
let JK=0;
function maglia0(t,n,v){const c=KIT[t]?Object.assign({nick:TM[t].nick},KIT[t][v==="T"?"T":"C"]):{bg:"#334155",fg:"#fff",trim:"#94a3b8",nick:"Free agent"},k="cdj"+(JK++),word=(c.nick||"").toUpperCase(),L=word.length,wfs=L<=6?17:L<=9?15:13,wlen=Math.min(74,Math.round(L*wfs*.62)),fs=n.length>1?38:44;
  const body="M38 6 C42 27 78 27 82 6 L98 12 C97 34 104 46 114 50 L112 126 Q60 137 8 126 L6 50 C16 46 23 34 22 12 Z",ol="#0a0f1f";
  return `<svg viewBox="0 0 120 146" aria-hidden="true"><defs><linearGradient id="${k}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".22" stop-color="#000" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity=".18"/><stop offset=".78" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient><linearGradient id="${k}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><linearGradient id="${k}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient><pattern id="${k}m" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill="#000" fill-opacity=".16"/></pattern><clipPath id="${k}c"><path d="${body}"/></clipPath><filter id="${k}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="${k}d" x="-20%" y="-10%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <ellipse cx="60" cy="136" rx="46" ry="5" fill="#000" opacity=".55" filter="url(#${k}d)"/><path d="${body}" fill="${c.bg}"/>
  <g clip-path="url(#${k}c)"><path d="M0 118 L120 118 L120 124 L0 124Z" fill="${c.trim}" opacity=".85"/><rect width="120" height="146" fill="url(#${k}m)"/><path d="M30 40 C36 70 34 100 40 132" stroke="#000" stroke-opacity=".25" stroke-width="5" fill="none" filter="url(#${k}b)"/><path d="M90 40 C84 72 88 100 82 132" stroke="#000" stroke-opacity=".2" stroke-width="5" fill="none" filter="url(#${k}b)"/><rect width="120" height="146" fill="url(#${k}s)"/><rect width="120" height="146" fill="url(#${k}v)"/></g>
  <path d="M38 6 C42 27 78 27 82 6" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/><path d="M39 6 C43 25 77 25 81 6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
  <path d="M22 12 C23 34 16 46 6 50 M98 12 C97 34 104 46 114 50" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/><path d="M22 12 C23 34 16 46 6 50 M98 12 C97 34 104 46 114 50" fill="none" stroke="url(#${k}n)" stroke-width="6" stroke-linecap="round"/>
  <g font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-style="italic"><text x="60" y="60" text-anchor="middle" font-style="normal" font-size="${wfs}" letter-spacing=".6" fill="${c.fg}" stroke="${c.trim}" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round" textLength="${wlen}" lengthAdjust="spacingAndGlyphs">${word}</text>
  <text x="61.5" y="106.5" font-size="${fs}" text-anchor="middle" fill="#000" fill-opacity=".45" filter="url(#${k}b)">${n}</text><text x="60" y="104" font-size="${fs}" text-anchor="middle" fill="${c.fg}" stroke="${ol}" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round">${n}</text><text x="60" y="104" font-size="${fs}" text-anchor="middle" fill="url(#${k}n)">${n}</text></g></svg>`}
async function magliaImg(t,p){let sv=maglia0(t,jn(p.n),kitK(t));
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
return campoScontro})(k=>week(k),(k,t,W)=>squadra(k,t,W),new Proxy({},{get:(o,t)=>TM[t]}),new Proxy({},{get:(o,t)=>{const R=roseAt(BDV.k||curK());return R&&R[t]?R[t].map(n=>[n,jn(n),PL[n]?PL[n].r:""]):undefined},ownKeys:()=>ORD,getOwnPropertyDescriptor:()=>({enumerable:true,configurable:true})}),(n,W)=>sett(n,W),magliaImg,logoImg,n=>PL[n]?PL[n].r:"",s=>s);



/* ============ STATO E VISTE ============ */
const BDV=window.BDV={tab:"home",sub:"turno",k:null,open:null,pl:null,sq:null,f:{q:""},tr:{b:null,dai:[],ricevi:[]},msg:null,fa:null,stat:"",nl:null};
const NAVB=[["home","Home"],["dr","Dreamers"],["tv","Dynasty TV"],["stat","Statistiche"],["gest","Centro gestione"],["draft","Draft"],["salvi","Salvataggi"],["trofei","Sala trofei"]];
const SUBT={turno:"Turno",cal:"Calendario",cla:"Classifica",po:"Playoff"};
const NSEL=()=>BDV.pl||BDV.sq?"":BDV.open?"dr":SUBT[BDV.tab]?"dr":BDV.tab==="calc"?"merc":BDV.tab;
const HDR=(t,sub)=>`<h2><span class="t"><span>${t}</span></span>${sub||""}</h2>`;
const nomeB=n=>{const p=String(n).split(" ");return p.length>1?p[0][0]+". "+p.slice(1).join(" "):n};
const nbaN=c=>(TV.teams[c]||[c])[0];
const nbaS=c=>{const x=TV.teams[c];return x?x[0].split(" ").slice(-1)[0]:c};
const nbaLg=c=>{try{return tvLogo(c,"bdnl")}catch(e){return`<b>${H(c)}</b>`}};
const pdkBx=v=>typeof pdkB==="function"?pdkB(v,v==null?null:f1(v)):`<span class="pdkx ${lvl(v)}"><b>${f1(v)}</b></span>`;
const kNow=()=>Math.max(curK(),k0());
let LASTSIM=0;
function vista(){let W0=null;try{const w0=document.querySelector(".bdwa.thr .bdwbody");if(w0)W0={y:w0.scrollTop,bot:w0.scrollHeight-w0.scrollTop-w0.clientHeight<140,th:w0.dataset.th}}catch(e){}try{document.body.classList.add("dreamfs");document.documentElement.classList.add("dreamfs")}catch(e){}liveKick();try{if(qFlush())gSave()}catch(e){console.error(e)}
  try{rebuild()}catch(e){console.error(e)}
  if(G&&G.base&&Date.now()-LASTSIM>60000){LASTSIM=Date.now();try{nuovaStagione();simula()}catch(e){console.error(e)}try{chatTick()}catch(e){console.error(e)}}
  if(G&&G.base&&BDV.tab==="fa"&&!BDV.pl)CH().seen.LIVE=Date.now();
  if(SUBT[BDV.tab])BDV.sub=BDV.tab;
  setTimeout(()=>{try{const n=document.querySelector(".bdroom .cdnav"),b=n&&(n.querySelector('[aria-expanded="true"]')||n.querySelector('[aria-pressed="true"]'));if(b)n.scrollLeft=Math.max(0,b.offsetLeft-(n.clientWidth-b.offsetWidth)/2)}catch(e){}},0);
  if(BDV.gm)setTimeout(()=>{try{const w=document.querySelector(".bdgmw"),p=w&&w.firstChild,b=document.querySelector('.bdroom .cdnav [data-cd="gmenu"]');if(!p||!b)return;const W=w.getBoundingClientRect(),r=b.getBoundingClientRect(),wd=Math.max(r.width,190);p.style.minWidth=wd+"px";p.style.left=Math.max(0,Math.min(r.left-W.left+r.width/2-wd/2,W.width-wd))+"px"}catch(e){}},0);
  const DTH=typeof CNT!=="undefined"&&CNT?0:(typeof DR!=="undefined"?DR.th:0);
  let body="";try{body=BDV.tab==="salvi"||!SAVE&&BDV.tab!=="reg"?vSalvi():!N&&BDV.tab!=="reg"?vNuova():BDV.pl?vPlayer(BDV.pl):BDV.sq&&roseBase()?vSquadra(BDV.sq):BDV.open?vDuel():({home:vHome,chat:vChat,turno:vTurno,cal:vCal,cla:vCla,po:vPO,stat:vStat,fa:vFA,merc:vMerc,calc:()=>{BDV.tab="stat";BDV.stat="val";return stValori()},tv:vTVb,cassa:vCassa,trofei:vTrofei2,draft:vDraft,reg:vReg,gest:vGest}[BDV.tab]||vHome)()}catch(e){console.error(e);body=`<div class="cempty">Errore: ${H(e.message)}</div>`}
  const of=G&&ME?(G.offerte||[]).filter(o=>o.stato==="aperta").length:0,ast=G&&G.base?unreadLive():0,chu=G&&G.base?unreadAll():0,toast=G&&G.base?toastHtml():"";
  setTimeout(()=>{try{const l=document.querySelector(".bdwa:not(.thr)");document.body.classList.toggle("bdchatbg",!!l&&cur==="bdream");document.documentElement.classList.toggle("bdchatbg",!!l&&cur==="bdream");if(l){const pr=l.closest(".bdroom"),ex=pr?document.documentElement.scrollHeight-(pr.getBoundingClientRect().bottom+scrollY):0;l.style.minHeight=Math.max(200,innerHeight-(l.getBoundingClientRect().top+scrollY)-Math.max(0,ex))+"px"}}catch(e){}},0);
  setTimeout(()=>{try{if(BDV.tab==="chat"&&BDV.th&&!BDV.pl&&!BDV.sq){const w=document.querySelector(".bdwbody");if(w){if(BDV.scrollChat===true||!W0||W0.bot||W0.th!==BDV.th)w.scrollTop=w.scrollHeight;else w.scrollTop=W0.y;chatFit()}}}catch(e){}},0);
  return`<div class="drroom cdroom bdroom"${DTH?` data-th="${DR_BASE_TH[DTH]}"`:""}${DTH>5?` data-col="1"`:""}><div class="bdtop"><div class="bdtopb"><img class="bdrl" data-cd="reload" role="button" tabindex="0" title="Aggiorna" aria-label="Aggiorna la pagina" src="img/98cb6dfa2b36.webp" alt=""><b>Lega Bot</b></div><div class="bdtopr">${G&&G.base&&ME?`<button class="bdtb${["merc","fa"].includes(BDV.tab)&&!BDV.pl&&!BDV.sq&&!BDV.open?" on":""}" data-cd="tab" data-k="fa" aria-label="Trade: trade live, mercato e storico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h14.5M15 4.5l4 4-4 4M20 15.5H5.5M9 11.5l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${of+ast?`<i>${of+ast}</i>`:""}</button><button class="bdtb${BDV.tab==="chat"&&!BDV.pl&&!BDV.sq&&!BDV.open?" on":""}" data-cd="tab" data-k="chat" aria-label="Chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5v-3.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 10h8M8 13.3h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>${chu?`<i class="g">${chu}</i>`:""}</button>`:""}<button class="bdtb bk" data-cd="exit" aria-label="Torna a Dreamers"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>
  <div class="cdnav" role="tablist">${NAVB.filter(x=>x[0]!=="draft"||!(G&&G.base)).map(([k,l])=>k==="gest"&&N?`<button role="tab" data-cd="gmenu" aria-haspopup="true" aria-expanded="${!!BDV.gm}" aria-pressed="${NSEL()===k||!!BDV.gm}"><span>${l}<i class="car">▾</i></span></button>`:`<button role="tab" data-cd="tab" data-k="${k==="dr"?(BDV.sub||"turno"):k}" aria-pressed="${NSEL()===k}"><span>${l}${k==="merc"&&of?` <i class="bdbub">${of}</i>`:k==="fa"&&ast?` <i class="bdbub">${ast}</i>`:k==="chat"&&chu?` <i class="bdbub g">${chu}</i>`:""}</span></button>`).join("")}</div>${BDV.gm?`<div class="bdgmw"><div class="bdgmn" role="menu">${[["roster","Roster"],["med","Centro medico"],["reg","Regolamento"]].map(([k,l])=>`<button data-cd="gmgo" data-k="${k}" aria-selected="${BDV.tab==="gest"&&(BDV.gs||"roster")===k&&!BDV.pl&&!BDV.sq&&!BDV.open}"><span>${l}</span></button>`).join("")}</div></div>`:""}
  ${!BDV.pl&&!BDV.open&&!BDV.sq&&SUBT[BDV.tab]?`<div class="drhd"><span class="drlogo">LEGA BOT</span><small>Dreamers contro i GM bot · stagione ${H(G?G.cfg.season:"")} · anno ${G?G.cfg.anno:1}</small></div><div class="drtabs cdsub">${Object.entries(SUBT).map(([k,l])=>`<button data-cd="tab" data-k="${k}" aria-pressed="${BDV.tab===k}">${l}</button>`).join("")}</div>`:""}
  ${toast}${BDV.msg&&!(BDV.tab==="home"&&G&&G.base&&!BDV.pl&&!BDV.sq&&!BDV.open)?`<div class="cdmsg ${BDV.msg.ok?"ok":"ko"}">${BDV.msg.t}</div>`:""}${body}
  ${G&&G.base&&BDV.tab==="chat"&&!BDV.pl&&!BDV.sq&&!BDV.open?"":`<div class="drfoot"><button class="drrul drrulb" data-cd="${N?"greg":"tab"}" data-k="reg">📜 Regolamento</button></div>
  <p class="note cdnote">Partite e PDK veri della NBA (Dynasty TV, ${H(TV.upd||"")}). Turni, punteggi, mercato, aste e trade speciali come nel Dreamers originale; gli altri GM sono bot.</p>`}</div>`}

/* ---------- salvataggi ---------- */
function vSalvi(){const x=SV();
  return`${HDR(x.list.length?"Scegli la partita":"Lega Bot",`<em>${x.list.length} ${x.list.length===1?"salvataggio":"salvataggi"}</em>`)}
  ${x.list.length?`<button class="cdbtn" data-cd="svnew" style="margin-bottom:10px">＋ Nuova partita</button><h4 class="drplh">Continua un salvataggio<span>${x.list.length}</span></h4>`:""}
  <p class="note cdsvn">Ogni salvataggio è una dinastia a sé, salvata su questo telefono: scegli quante squadre (da 4 a 16) e quale guidare, fai il draft a crediti contro i GM bot e la lega va avanti da sola con le partite NBA vere, anno dopo anno.</p>
  <div class="cdsvl">${x.list.slice().reverse().map(y=>{const g=ls(gKey(y.id))||{cfg:{}},io=g.cfg&&g.cfg.io,ok=io&&T16[io],on=SAVE&&SAVE.id===y.id;
    const st=!ok?"Lega da creare":!g.base?(g.ds?`Draft in corso`:"Draft da fare"):`${g.cfg.teams.length} squadre · anno ${g.cfg.anno} · stagione ${H(g.cfg.season)}${(g.storia||[]).length?` · ${(g.storia||[]).filter(s=>s.ordine[0]===io).length} 🏆`:""}`;
    return`<div class="cdsv${on?" on":""}" style="--tc:${ok?TM[io].bg:"#475569"}">${ok?lg(io):`<span class="cdsvq">?</span>`}<div class="cdsvi"><b>${H(y.nome)}</b><small>${ok?TM[io].name+" · ":""}${st}</small><small>creata il ${new Date(y.ts).toLocaleDateString("it-IT")}</small></div>
      <div class="cdsvb">${on?`<button data-cd="tab" data-k="home">Continua ›</button>`:`<button data-cd="svgo" data-id="${y.id}">Gioca ›</button>`}<button class="alt" data-cd="svren" data-id="${y.id}">Rinomina</button><button class="alt del" data-cd="svdel" data-id="${y.id}">Elimina</button></div></div>`}).join("")||`<div class="cempty">Nessuna dinastia: creane una per iniziare.</div>`}</div>
  ${x.list.length?"":`<button class="cdbtn" data-cd="svnew">＋ Nuova partita</button>`}`}

/* ---------- nuova lega: quante squadre e chi sei ---------- */
function vNuova(){const C=BDV.nl||(BDV.nl={n:8,io:null,sel:[],auto:true});C.sel=C.sel.filter(t=>t!==C.io);if(C.sel.length>C.n-1)C.sel=C.sel.slice(0,C.n-1);
  if(C.auto){const pool=ALL.filter(t=>t!==C.io&&!C.sel.includes(t)).sort((a,b)=>hash(G.cfg.seed+a)-hash(G.cfg.seed+b));while(C.sel.length<C.n-1&&pool.length)C.sel.push(pool.shift());C.auto=false}
  const tot=(C.io?1:0)+C.sel.length;
  return`<div class="cdcta"><b>Nuova lega · ${H(SAVE.nome)}</b><span>Scegli quante franchigie (da 4 a 16, sempre pari, tra le 24 disponibili: con 4 o 6 solo regular season, da 8 in su le prime 8 vanno ai playoff), poi tocca la tua squadra: le altre le guidano i GM bot, ognuno col suo carattere. Tocca una squadra bot per toglierla o rimetterla.</span></div>
  <div class="bdnn"><button data-cd="nln" data-d="-2"${C.n<=4?" disabled":""}>−</button><div><b>${C.n}</b><small>squadre</small></div><button data-cd="nln" data-d="2"${C.n>=16?" disabled":""}>＋</button></div>
  <input type="range" class="bdnr" min="4" max="16" step="2" value="${C.n}" data-bdn="1" aria-label="Numero di squadre">
  <div class="cdsq bdsq">${ALL.map(t=>{const me=t===C.io,on=me||C.sel.includes(t);return`<div class="cdsqc${me?" me":""}${on?"":" off"}" style="--tc:${TM[t].bg}"><div class="cdsqh">${lg(t)}<div><b>${TM[t].name}</b><small><i>${TM[t].gm}</i>: ${TM[t].stile}.</small></div></div>
    <div class="bdsqb"><button data-cd="nlio" data-t="${t}">${me?"✔ Sei tu":"Gioca con loro"}</button>${me?"":`<button class="alt" data-cd="nlt" data-t="${t}">${on?"In lega · togli":"Fuori · aggiungi"}</button>`}</div></div>`}).join("")}</div>
  <button class="cdbtn" data-cd="nlgo"${C.io&&tot===C.n?"":" disabled"}>${!C.io?"Prima scegli la tua squadra":tot<C.n?`Aggiungi ancora ${C.n-tot} ${C.n-tot===1?"squadra":"squadre"}`:`Crea la lega a ${C.n} e vai al draft ›`}</button>`}

function needRose(){return`<div class="cdcta"><b>Le rose non ci sono ancora</b><span>Prima si fa il Draft a crediti: ${N} franchigie, ${BUDGET} crediti a testa per ${NROSA} posti (5 guardie, 5 ali, 3 centri); i crediti che avanzano si perdono. Dopo il draft ogni franchigia ha ${CASSA0} crediti in cassa e la lega parte dal turno in corso.</span><button data-cd="tab" data-k="draft">Vai al Draft ›</button></div>`}
function card(k,a,b,W){const A=squadra(k,a,W),B=squadra(k,b,W),wa=W.closed&&A.score>=B.score,wb=W.closed&&B.score>A.score;
  const sc=(T,O)=>T.score==null||O.score==null?"":W.closed?(T.score>=O.score?"sgold":"slost"):W.started&&T.score!==O.score?(T.score>O.score?"slead":"strail"):"";
  const row=(T,w,O)=>`<div class="drr tint ${w?"w":""} ${sc(T,O)}" style="--tc:${TM[T.t].bg};--tf:${tf(T.t)}">${lg(T.t)}<span class="drn"><b>${TM[T.t].name}${T.t===ME?" · tu":""}</b><small>${W.closed?(T.played<10?`${T.played}/10 · ${10-T.played} a zero`:"10/10"):T.played+"/10 titolari finora"}</small></span><em>${f1(T.score)}</em></div>`;
  return`<button class="drm" data-cd="open" data-k="${k}" data-a="${a}" data-b="${b}">${row(A,wa,B)}${row(B,wb,A)}<span class="drst ${W.closed?"":"live"}"></span></button>`}
const nn=W=>{const f=dIt(W.start)+" – "+dIt(W.end);return W.closed?`${f} · turno chiuso`:W.started?`${f} · ${W.nights} su ${W.len} notti`:`${f} · da giocare`};

/* ============ HOME ============ */
const kOf=d=>{const i=TURNI.findIndex(t=>t[0]<=d&&d<=t[1]);return i>=0?i+1:kNow()};
function infermeria(k){const R=roseAt(k),by={};if(!R)return by;ORD.forEach(t=>{by[t]=[];R[t].forEach(n=>{let x=null;try{x=INJ[n]}catch(e){}if(x)by[t].push({n,st:x.stato==="out"?"out":"q",x,nba:PL[n]?PL[n].nba:""})})});return by}
const bxRow=(n,x)=>[n,x.tit?1:0,String(Math.round(x.min)),x.pts,0,0,x.reb,x.ast,x.stl,x.blk,x.to,0,x.fgm,x.fga,x.tpm,x.tpa,x.ftm,x.fta];
function notti(){const a=TURNI[Math.max(0,k0()-1)][0],b=TURNI[NT-1][1];return DAYS.filter(d=>d>=a&&d<=b)}
function nottePres(D){const o=oggiUS();return D.filter(d=>d<=o).reverse().find(d=>(TV.days[d]||[]).some(g=>g[5]==="F"||g[5]==="L"))||D[0]}
function hRighe(d){const k=kOf(d),R=roseAt(Math.max(k,k0())),out=[];if(!R)return out;
  ORD.forEach(t=>R[t].forEach(n=>{const o=PL[n];if(!o)return;const g=gOf(o.nba,d);if(!g)return;const casa=g[1]===o.nba,opp=(casa?"vs ":"@ ")+(casa?g[0]:g[1]),x=o.byD[d],st=gSt(g);
    out.push({n,t,o,opp,x,st,p:x?x.v:null,lv:st==="L"||(x&&x.lv),ora:oraIt(g)})}));
  return out.sort((a,b)=>(b.lv-a.lv)||((b.p??-99)-(a.p??-99))||a.ora.localeCompare(b.ora))}
function hNotte(){const D=notti();if(!D.length)return`<p class="hmvu">Nessuna partita in calendario.</p>`;if(!BDV.hd||!D.includes(BDV.hd))BDV.hd=nottePres(D);const d=BDV.hd,i=D.indexOf(d);
  let L=hRighe(d);const owns=[...new Set(L.map(x=>x.t))];if(BDV.hso&&!owns.includes(BDV.hso))BDV.hso=null;if(BDV.hso)L=L.filter(x=>x.t===BDV.hso);
  const live=L.some(x=>x.lv);
  const nav=`<div class="hmh hmnv"><button type="button" class="hmar" data-cd="hd" data-d="-1" ${i<=0?"disabled":""} aria-label="Notte precedente">‹</button><span class="hmnt"><b>NOTTE DEL ${d.slice(8,10)}/${d.slice(5,7)}</b>${live?' <em class="hmtg">LIVE</em>':""}</span><button type="button" class="hmar" data-cd="hd" data-d="1" ${i>=D.length-1?"disabled":""} aria-label="Notte successiva">›</button></div>`;
  const head=`<div class="hmh"><span><button type="button" class="hso${BDV.hso?" on":""}" data-cd="hso">${BDV.hso?TM[BDV.hso].nick.toUpperCase():"TUTTE LE SQUADRE"}</button></span><span><button type="button" class="hso${BDV.hso?"":" on"}" data-cd="hsoall">${L.length} ${L.length===1?"GIOCATORE":"GIOCATORI"}</button></span></div>`;
  const row=x=>{const own=`<i class="hmo">${badgeT(x.t)}</i>`,nm=`<span class="plk" data-cd="pl" data-n="${H(x.n)}">${H(x.n)}</span>`;
    if(x.x){const mn=Math.round(+x.x.min||0),mc=mn>=30?" mg":mn<=20?" mr":"",bx=typeof snBoxR==="function"&&x.x.fga!=null?snBoxR(bxRow(x.n,x.x)).replace(/<em class="bxt">.*?<\/em>/,""):"";
      return`<div class="hmp lvx" data-cd="pl" data-n="${H(x.n)}" role="link" tabindex="0"><div class="lvh">${x.lv?'<i class="hmd"></i>':""}${own}${nm}${pdkBx(x.p)}</div><small class="lvs">${H(x.opp)} · ${x.lv?`<b class="hmc">Live</b>`:"Finale"} · <span class="mnb${mc}">${mn} min</span></small>${bx}</div>`}
    const sub=x.st==="S"?`${H(x.opp)} · 🕐 ${x.ora}`:x.st==="P"?`${H(x.opp)} · rinviata`:x.st==="L"?`${H(x.opp)} · <b class="hmc">Live</b> · non ancora in campo`:`${H(x.opp)} · Finale · non ha giocato`;
    return`<div class="hmp" data-cd="pl" data-n="${H(x.n)}" role="link" tabindex="0"><span class="hmn">${own}${nm}<small>${sub}</small></span>${x.st==="S"?`<span class="hmv"><small>MEDIA</small>${pdkBx(x.o.avg)}</span>`:pdkBx(null)}</div>`};
  return`${nav}${head}<div class="hmscroll">${L.length?L.map(row).join(""):`<p class="hmvu">Nessun giocatore delle rose in campo questa notte.</p>`}</div>`}
function hTurno(){let k=BDV.hk||kNow();k=Math.max(k0(),Math.min(NT,k));const W=week(k),stt=W.closed?"FINALE":W.started?"LIVE":"DA GIOCARE";
  const head=`<div class="hmh hmnv"><button type="button" class="hmar" data-cd="hk" data-d="-1" ${k<=k0()?"disabled":""} aria-label="Turno precedente">‹</button><span class="hmnt"><b>TURNO ${kL(k)}</b><small>${nn(W)}</small></span><button type="button" class="hmar" data-cd="hk" data-d="1" ${k>=NT?"disabled":""} aria-label="Turno successivo">›</button></div>`;
  const P=pairs(k);const rows=P.map(([a,b])=>{const A=squadra(k,a,W),B=squadra(k,b,W),has=W.started&&A.score!=null&&B.score!=null,la=has&&A.score>B.score,lb=has&&B.score>A.score,d=has?Math.abs(A.score-B.score):null;
    return`<div class="hmp hmrs" data-cd="open" data-k="${k}" data-a="${a}" data-b="${b}" role="link" tabindex="0"><span class="hmtm"><i class="hmrl">${badgeT(a)}</i><small>${TM[a].nick}</small></span><span class="hmsc">${d!=null?`<small class="hmsd">scarto ${f1(d)}</small>`:""}<b class="${la?"w":lb?"l":""}">${has?f1(A.score):"–"}</b><em>–</em><b class="${lb?"w":la?"l":""}">${has?f1(B.score):"–"}</b><small class="hmact">${stt==="LIVE"?'<span class="hmlv">LIVE</span>':stt==="FINALE"?"finale":"dal "+dIt(W.start)}</small></span><span class="hmtm"><i class="hmrl">${badgeT(b)}</i><small>${TM[b].nick}</small></span></div>`}).join("");
  const rp=riposa(k);
  return`${head}<div class="hmscroll">${rows||`<p class="hmvu">Nessuna sfida in questo turno.</p>`}${rp.length&&P.length?`<p class="hmvu">${isPO(k)?"Fuori dai playoff in questo turno":"Riposa"}: ${rp.map(t=>TM[t].nick).join(", ")}</p>`:""}</div>`}
function hCla(){const st=classifica(),ld=st[0]?st[0].w:0,P=po();
  const rows=st.map((x,i)=>`<div class="hmp hmcl" data-cd="team" data-t="${x.t}" role="link" tabindex="0"><span class="hmps">${i+1}</span><i class="hmrl">${badgeT(x.t)}</i><span class="hmn">${TM[x.t].nick}${x.t===ME?" · tu":""}<small>${P.champ===x.t?"🏆 campione":!x.n?"stagione da iniziare":i===0?"in testa":`a ${ld-x.w} ${ld-x.w===1?"vittoria":"vittorie"} dalla vetta`}</small></span><span class="hmwl"><b>${x.w}</b><b class="l">${x.l}</b><b class="a">${x.avg==null?"—":f1(x.avg)}</b></span></div>`).join("");
  return`<div class="hmh"><span>CLASSIFICA LEGA BOT</span><span>V · P · MEDIA</span></div><div class="hmscroll">${rows}</div>`}
function hSfide(){const k=kNow(),W=week(k),P=pairs(k).slice(),st=classifica(),RK={};st.forEach((x,i)=>RK[x.t]=i);
  const P0=P.map(x=>x.slice());P.forEach((x,i)=>{if(RK[x[1]]<RK[x[0]])P[i]=[x[1],x[0]]});P.sort((x,y)=>Math.min(RK[x[0]],RK[x[1]])-Math.min(RK[y[0]],RK[y[1]]));
  const fin=W.closed;
  const CL=P.map(([a,b])=>{const A=squadra(k,a,W),B=squadra(k,b,W),has=W.started,wa=has&&A.score>B.score,wb=has&&B.score>A.score;let pw=50;
    if(W.closed)pw=A.score>B.score?100:A.score<B.score?0:50;else{const pa=proiez(k,a,W),pb=proiez(k,b,W);if(pa!=null&&pb!=null){const left=Math.max(.15,1-W.nights/W.len);pw=Math.round(100/(1+Math.exp(-(pa-pb)/(40*left+8))))}}
    const bar=W.started?`<span class="hsxpw"><s style="width:${pw}%;background:${TM[a].bg}">${pw>=25?`<b>${pw}%</b>`:""}</s><s style="width:${100-pw}%;background:${TM[b].bg}">${100-pw>=25?`<b>${100-pw}%</b>`:""}</s></span>`:`<span class="hsxt">DA GIOCARE</span>`,pr=P0.find(p=>p.includes(a));
    return`<button class="hsxc${a===ME||b===ME?" me":""}" data-cd="open" data-k="${k}" data-a="${pr[0]}" data-b="${pr[1]}" aria-label="${TM[a].nick} contro ${TM[b].nick}"><span class="hsxr${wa?" w":""}"><span class="hsxl">${badgeT(a)}</span><em>${has?f1(A.score):"–"}</em></span><span class="hsxr${wb?" w":""}"><span class="hsxl">${badgeT(b)}</span><em>${has?f1(B.score):"–"}</em></span>${bar}</button>`}),cells=CL.join("");
  const by=infermeria(k),op=BDV.ij&&by[BDV.ij]&&by[BDV.ij].length?BDV.ij:null;
  const chip=t=>{const L=by[t]||[],o=L.filter(x=>x.st==="out").length,n=L.length;return`<button type="button" class="ijb${op===t?" on":""}${n?"":" z"}" data-cd="ij" data-t="${t}" aria-label="Infortunati ${TM[t].nick}: ${n}"><i class="ijamb">🚑</i><span class="${o?"o":n?"q":"zz"}">${n}</span></button>`};
  const dd=op?`<div class="ijd"><div class="h"><img src="${logoUrl(op)}" alt="">${TM[op].nick.toUpperCase()} · ${by[op].length} ${by[op].length===1?"INFORTUNATO":"INFORTUNATI"}</div>${by[op].map(x=>`<div class="ijp" data-cd="pl" data-n="${H(x.n)}" role="link">${H(x.n)}<span class="s ${x.st==="out"?"o":"q"}">${x.st==="out"?"OUT":"DUB"}</span><small>${H(x.nba)}${x.x.note?" · "+H(x.x.note):x.x.tipo?" · "+H(x.x.tipo):""}</small></div>`).join("")}</div>`:"";
  return`<div class="hsxh"><span>Lega Bot · Turno ${kL(k)} · ${fase(k)} · ${W.started?`${W.nights}/${W.len} notti`:`dal ${dIt(W.start)}`}</span>${fin?`<span class="hsxfin">Finale</span>`:""}</div>${CL.length?(()=>{const C=P.length<=4?P.length:Math.ceil(P.length/2),out=[];for(let i=0;i<P.length;i+=C){const pp=P.slice(i,i+C),pad=C-pp.length;out.push(`<div class="bdhrow" style="--hc:${C}"><div class="ijw"><div class="ijr">${pp.map(pr=>`<span class="ijpair">${pr.map(chip).join("")}</span>`).join("")}${"<span></span>".repeat(pad)}</div>${op&&pp.some(pr=>pr.includes(op))?dd:""}</div><div class="hsxg">${CL.slice(i,i+C).join("")}${'<span class="hsxc bdvuoto"></span>'.repeat(pad)}</div></div>`)}return out.join("")})():`<p class="hmvu">Nessuna sfida in questo turno.</p>`}`}
function hCerca(q){q=String(q||"").trim().toLowerCase();if(q.length<2)return"";const R=roseAt(kNow()),own=n=>R?ORD.find(t=>R[t].includes(n)):null;
  const L=LIST.filter(o=>o.n.toLowerCase().includes(q)||nbaN(o.nba).toLowerCase().includes(q)).sort((a,b)=>val(b.n)-val(a.n)).slice(0,8);
  return L.length?`<div class="cdlist">${L.map(o=>{const t=own(o.n);return`<button class="cdrow" data-cd="pl" data-n="${H(o.n)}"><span class="cdj">${maglia(t||"FA",o.n)}</span><span class="cdnm"><b>${H(o.n)}</b><small>${RS[o.r]} · ${H(o.nba)} · ${o.age} anni</small><small class="cdow">${t?`${lg(t,"s")} ${TM[t].nick}`:'<i class="cdfa">FREE AGENT</i>'}</small></span><span class="pdkx ${lvl(val(o.n))}"><b>${f1(val(o.n))}</b></span></button>`}).join("")}</div>`:`<div class="cempty">Nessun giocatore trovato.</div>`}
function newsTxt(x){return`<div class="cdnw">${x.t&&T16[x.t]?lg(x.t,"s"):'<i style="font-style:normal;flex:none">📰</i>'}<span>${H(x.txt)} <small>· ${dIt(x.d)}</small></span></div>`}
function vHome(){if(!roseBase())return needRose()+vHomeInfo();
  const st=classifica(),pg=BDV.hpg||0,PGN=["Risultati","Turno","Classifica"];let body="";try{body=[hNotte,hTurno,hCla][pg]()}catch(e){console.error(e);body=`<p class="hmvu">Non disponibile.</p>`}
  const live=pg===0&&/hmd/.test(body),NW=(G.news||[]).slice(0,6),of=(G.offerte||[]).filter(o=>o.stato==="aperta"),me=st.findIndex(x=>x.t===ME);
  return`<div class="hbar cdhbar"><label class="hsrch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><input class="bdhq" type="search" placeholder="Cerca giocatore o squadra NBA" autocomplete="off" aria-label="Cerca giocatore" value="${H(BDV.hq||"")}"></label><button class="hdrm" data-cd="tab" data-k="fa" aria-label="Free agent">🔨</button><button class="hdrm" data-cd="tab" data-k="turno" aria-label="Apri il turno">🏀</button></div>
  <div id="bdhres">${hCerca(BDV.hq)}</div>
  <div class="hn6 top cdhn" style="--tc:${TM[ME].bg}"><div class="hmrail" style="--rc:${N<=8?N:Math.ceil(N/2)}">${st.map(x=>`<button class="hrl" data-cd="team" data-t="${x.t}" style="--tc:${TM[x.t].bg}" aria-label="${TM[x.t].name} ${x.w}-${x.l}">${badgeT(x.t)}<small>${x.w}-${x.l}</small></button>`).join("")}</div>
  <div class="hmmain"><div class="hmqrow hsxf">${hSfide()}</div>
  <div class="hmcard m all hmmulti${live?" live":""}"><div class="hmtabs" role="tablist">${PGN.map((n,i)=>`<button type="button" class="hmtab${i===pg?" on":""}" data-cd="hpg" data-k="${i}" role="tab" aria-selected="${i===pg}">${n}</button>`).join("")}</div><div class="hmcar"><div class="hmtrk"><div class="hmslot">${body}</div></div></div></div>
  <div class="hmcard s"><div class="hmh"><span>NOTIZIE DELLA LEGA</span><span></span></div>${NW.length?`<div class="cdnews">${NW.map(newsTxt).join("")}</div>`:`<p class="hmvu">Ancora nessuna notizia.</p>`}</div></div></div>`}
function vHomeInfo(){return`<div class="cdinfo">${ORD.map(t=>`<div class="cdbot${t===ME?" me":""}">${lg(t)}<div><b>${TM[t].name}${t===ME?" · tu":""}</b><small>${t===ME?"GM: tu":`GM bot · ${TM[t].gm}: ${TM[t].stile}.`}</small></div></div>`).join("")}</div>`}

/* ============ PAGINA SQUADRA ============ */
function vSquadra(t){const c=TM[t],st=classifica(),pos=st.findIndex(x=>x.t===t),me=st[pos],kc=kNow();let k=BDV.sqk||kc;k=Math.max(k0(),Math.min(NT,k));
  const W=week(k),T=squadra(k,t,W),p=pairs(k).find(x=>x.includes(t)),o=p?(p[0]===t?p[1]:p[0]):null,O=o?squadra(k,o,W):null,kit=BDV.sqkit||(p&&p[1]===t?"T":"C");
  const lum=h=>{const n=parseInt(h.slice(1),16);return(0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255},shade=(h,q)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(v*(1-q)).toString(16).padStart(2,"0");return"#"+f(n>>16)+f(n>>8&255)+f(n&255)};
  const has=typeof segD==="function",numS=v=>{const txt=v==null?"---,-":f1(v),[ip,dp]=txt.split(",");return has?[...ip.padStart(3," ")].map(segD).join("")+`<span class="sgdot"></span>`+segD(dp||"-"):txt};
  const live=!W.closed&&W.started,stt=W.closed?"fin":live?"live":"wait";
  const lead=O&&W.started&&T.score!==O.score?(T.score>O.score?"a":"b"):"",sc=lum(c.bg)>=.33?c.bg:`color-mix(in srgb,${c.bg} 62%,#fff)`;
  const gioc=tt=>{const S=squadra(k,tt,W);let done=0,tot=0;S.top.forEach(x=>{if(!x)return;sett(x.n,W).forEach(y=>{if(!y||y.st==="P")return;tot++;if(y.fin)done++})});return`<span class="lbmg"><i>${done}/${tot}</i><b>${S.played}/10</b></span>`};
  const arr=d=>`<button class="lbma" type="button" data-cd="sqk" data-d="${d}" aria-label="${d<0?"Turno precedente":"Turno successivo"}"${(d<0?k<=k0():k>=NT)?" disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d<0?"M15 5l-7 7 7 7":"M9 5l7 7-7 7"}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const tab=`<h2 class="lbmh"><span></span><span class="lbmw">${arr(-1)}${o?`<span class="lbm ${stt}" style="--sc:${sc}" data-cd="open" data-k="${k}" data-a="${p[0]}" data-b="${p[1]}" role="button" tabindex="0"><span class="lbml">${badgeT(t)}</span>${gioc(t)}<span class="lbmn${lead==="b"?" dim":""}">${numS(W.started?T.score:null)}</span><span class="lbmx"></span><span class="lbmn${lead==="a"?" dim":""}">${numS(W.started?O.score:null)}</span>${gioc(o)}<span class="lbml">${badgeT(o)}</span></span>`:`<span class="lbm wait" style="--sc:${sc}"><span class="lbml">${badgeT(t)}</span><span class="lbmn">${numS(W.started?T.score:null)}</span><span class="lbmx"></span><small style="color:#fff;padding:0 8px">${isPO(k)?"fuori dai playoff":"riposa"}</small></span>`}${arr(1)}</span><button type="button" class="cdkbtn" data-cd="sqkit" aria-label="Cambia maglia: ora ${kit==="T"?"trasferta":"casa"}"><span class="cdkbj">${maglia0(t,"",kit)}</span><small>${kit==="T"?"Trasf.":"Casa"}</small></button></h2>
    <p class="lbmcap${k===kc&&!W.closed?" lbmnt":""}">Turno ${kL(k)} · ${fase(k)} · ${nn(W)}${k!==kc?` · <button type="button" data-cd="sqk0">torna al turno attuale ›</button>`:""}</p>`;
  const DC=(typeof DLS!=="undefined"&&DLS)||{},col=v=>({v:DC.pV,g:DC.pG,y:DC.pY,r:DC.pR})[lvl(v)]||null;
  const pcd=(x,cl)=>{if(!x)return`<span class="pcd na"><b>Posto vuoto</b></span>`;const GG2=sett(x.n,W).map((y,i)=>y?{...y,nt:i+1}:null).filter(Boolean);
    const big=cl==="cap"||cl==="half"?x.f:x.e,fin=GG2.length&&GG2.every(y=>y.fin)&&!GG2.some(y=>y.lv);
    const h=x.e==null?`<span class="pcd na"><b>${x.cal?"Media":x.inj?"Infortunato":GG2.length?"In attesa":"Nessuna partita"}</b></span>`:`<span class="pcd ${lvl(x.e)}${cl==="cap"?" cap":""}${fin?" lk":""}"><b>${f1(big)}</b></span>`;
    if(!GG2.length)return h;return`<span class="gw">${h}<span class="gd gbar">${GG2.map(y=>{const cc=y.v!=null?col(y.v):null;return`<i class="${y.lv?"lv":y.fin?(y.v!=null?"ok":"ng"):""}"${cc&&(y.fin||y.lv)?` style="--gc:${cc}"`:""}>${(y.lv||y.fin)&&y.v!=null?f1(y.v):y.fin&&!y.lv?"NG":y.st==="P"?"RINV":"N"+y.nt}</i>`}).join("")}</span></span>`};
  const sur=n=>typeof drSur==="function"?drSur(n):n.split(" ").slice(1).join(" ")||n;
  const gioca=(x,cl)=>{if(!x)return`<span class="pj"></span><span class="pnm">—</span>${pcd(null)}`;const r=(PL[x.n]||{}).r||"F";return`<span class="pj">${maglia(t,x.n,kit)}${cl==="cap"?'<i class="pjc" title="Capitano ×1,5">C</i>':""}</span><span class="pnm ${r}"><i>${RS[r]}</i><b class="pn">${H(sur(x.n))}</b></span>${pcd(x,cl)}`};
  const apron=shade(c.bg,.18),astk=shade(c.bg,.55),aL=Math.max(c.city.length,c.nick.length),afs=Math.min(7.2,(35-(aL-1)*.5)/(aL*.49)),TX=11,ay=(8+afs*.43).toFixed(2);
  const court=`<svg class="cbg" viewBox="0 0 100 128.8" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="bdwood" x1="0" x2="1"><stop offset="0" stop-color="#b9793f"/><stop offset=".5" stop-color="#dba567"/><stop offset="1" stop-color="#b9793f"/></linearGradient><radialGradient id="bdshine" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
    <rect width="100" height="128.8" fill="${apron}"/><g transform="translate(0,9.785) scale(1,1.0358)"><rect x="3" y="6" width="94" height="106" fill="url(#bdwood)"/><rect x="3" y="6" width="94" height="106" fill="url(#bdshine)"/><rect x="34" y="6" width="32" height="38" fill="${c.bg}" fill-opacity=".38"/>
    <g fill="none" stroke="#fff" stroke-opacity=".92" stroke-width=".6"><path d="M3 6H97M3.3 6V112M96.7 6V112M3 111.7H97"/><rect x="34" y="6" width="32" height="38"/><path d="M39 44A11 11 0 0 0 61 44"/><path d="M39 44A11 11 0 0 1 61 44" stroke-dasharray="1.6 1.3"/><path d="M7 6V20A43 43 0 0 0 93 20V6"/><circle cx="50" cy="112" r="11"/></g></g>
    <g font-family="CourtBlock,Impact,Arial Narrow,sans-serif" font-size="${afs.toFixed(2)}" letter-spacing=".5" fill="#fff" stroke="${astk}" stroke-width=".45" stroke-linejoin="round" paint-order="stroke"><text x="${(50-TX).toFixed(2)}" y="${ay}" text-anchor="end">${c.city.toUpperCase()}</text><text x="${(50+TX).toFixed(2)}" y="${ay}" text-anchor="start">${c.nick.toUpperCase()}</text></g>
    <image href="${logoUrl(t)}" x="40.5" y=".3" width="19" height="15.4" preserveAspectRatio="xMidYMid meet"/></svg>`;
  const q=T.top.slice(0,5).filter(Boolean),ROWY={C:27.6,F:55.8,G:83.2},XS={C:[33,67],G:[33,67],F:[21,79]},XN={1:[50],3:[18,50,82],4:[11,37,63,89],5:[9,29,50,71,91]},KS=n=>n<=3?1:n===4?.7:.55,FILA={C:[],F:[],G:[]};
  q.forEach(x=>FILA[(PL[x.n]||{}).r||"F"].push(x));const P_={};["G","F","C"].forEach(r=>{const l=FILA[r],n=l.length;l.forEach((x,i)=>P_[x.n]=[n===2?XS[r][i]:XN[n]?XN[n][i]:(i+1)/(n+1)*100,ROWY[r],KS(n)])});
  const onC=q.map(x=>`<button class="cpl dr" data-cd="pl" data-n="${H(x.n)}" style="left:${P_[x.n][0]}%;top:${P_[x.n][1]}%;--k:${P_[x.n][2]}">${gioca(x,x===T.top[0]?"cap":"full")}</button>`).join("");
  const cardP=(x,cl)=>x?`<button class="dpc ${cl}" data-cd="pl" data-n="${H(x.n)}">${gioca(x,cl)}</button>`:`<div class="dpc ${cl}">${gioca(null,cl)}</div>`;
  const fuori=(roseAt(k)[t]||[]).filter(n=>spFuoriB(n,t,k));
  const panca=`<div class="dpan"><div class="dpsix"><h5 aria-label="6° uomo"><small>100% PDK</small></h5>${cardP(T.top[5],"six")}</div><div class="dphalf"><h5 aria-label="Panchina"><small>50% PDK</small></h5><div class="dpg">${[6,7,8,9].map(i=>cardP(T.top[i],"half")).join("")}</div></div></div>`+((tl=>tl.length?`<div class="dpan dptr"><div class="dphalf"><h5 aria-label="Tribuna"><small>Tribuna · non conta</small></h5><div class="dpg">${tl.map(x=>cardP(x,"trib")).join("")}</div></div></div>`:"")([...T.trib,...T.wait]));
  const cr={};(G.ds&&G.ds.rose&&G.ds.rose[t]||[]).forEach(x=>{if(Array.isArray(x))cr[x[0]]=x[1]});
  const R=(roseAt(k)[t]||[]).slice().sort((a,b)=>["G","F","C"].indexOf(PL[a].r)-["G","F","C"].indexOf(PL[b].r)||val(b)-val(a)),lst=R.reduce((s,n)=>s+(PL[n]?PL[n].q:0),0);
  const head=`<div class="teamhead" style="background:linear-gradient(115deg,${c.bg} 0%,color-mix(in srgb,${c.bg} 70%,#000) 100%);color:#fff;border-bottom:4px solid ${c.trim}"><img class="hlogo" src="${logoUrl(t)}" alt=""><div><h3>${c.nick}</h3><p>${c.city}</p></div><div class="hstats"><div class="rec">${me.w}-${me.l}<small>RECORD</small></div></div></div>`;
  const tit=(G.storia||[]).filter(s=>s.ordine[0]===t).length;
  const mov=(G.cassa||[]).filter(x=>x.t===t),ent=mov.filter(x=>x.v>0).reduce((a,x)=>a+x.v,0),usc=mov.filter(x=>x.v<0).reduce((a,x)=>a-x.v,0);
  const info=`<div class="cassa clink bdcassa" data-cd="cassa" data-t="${t}" role="button" tabindex="0" aria-label="Apri la cassa"><div class="csal"><small>Cassa</small><b>${saldo(t)}<i>cr</i></b><em>Disponibili</em></div>
  <div class="ctab"><span></span><span>Entrate</span><span>Uscite</span><span class="rl p">Stagione</span><b class="${ent?"p":"z"}">${ent?"+"+ent:"—"}</b><b class="${usc?"n":"z"}">${usc?"−"+usc:"—"}</b><span class="rl">Listone</span><b class="z" style="grid-column:span 2">${Math.round(lst)} cr</b></div>
  <div class="cgo">Registro e bilancio ›</div></div>${t!==ME?`<p class="note cdgm">GM bot ${H(c.gm)}: ${H(c.stile)}.</p>`:""}`;
  return`<button class="gback" data-cd="sqx">‹ Indietro</button>${head}${info}${tab}
  <div class="court" style="--tc:${c.bg};border-color:${shade(c.bg,.45)};border-left:0;border-right:0">${court}${onC}</div>${panca}
  ${fuori.length?`<p class="note">Fuori per trade speciale (restano in rosa, non giocano): ${fuori.map(H).join(", ")}.</p>`:""}
  <h4 class="drplh">Rosa · ${R.length} giocatori<span></span></h4><div class="cdlist cdsqr">${R.map(n=>{const o=PL[n];return`<button class="cdrow" data-cd="pl" data-n="${H(n)}"><span class="cdj">${maglia(t,n)}</span><span class="cdnm"><b>${H(n)}${injOut2(n)?" 🚑":""}${spFuoriB(n,t,k)?" ⛔":""}</b><small>${RN[o.r]} · ${H(o.nba)} · ${o.age} anni · listone ${o.q}${cr[n]?` · draft ${cr[n]} cr`:""}</small></span><span class="pdkx ${lvl(val(n))}"><b>${f1(val(n))}</b></span><span class="cdv">${f1(o.avg)}<small>${o.g.length} p.</small></span></button>`}).join("")}</div>
  ${t!==ME&&roseBase()&&effK()<=NREG?`<button class="cdbtn alt" data-cd="trb" data-t="${t}" data-go="1">🔁 Proponi uno scambio ai ${c.nick}</button>`:""}`}

/* ============ DREAMERS: turno, calendario, classifica, playoff ============ */
function vTurno(){if(!roseBase())return needRose();if(BDV.k==null)BDV.k=kNow();const k=Math.max(k0(),Math.min(NT,BDV.k)),W=week(k);BDV.k=k;const P=pairs(k),rp=riposa(k);
  return`<div class="drnav"><button data-cd="wk" data-d="-1" ${k<=k0()?"disabled":""}>‹</button><div><b>Turno ${kL(k)}</b><small>${fase(k)} · ${nn(W)}</small></div><button data-cd="wk" data-d="1" ${k>=NT?"disabled":""}>›</button></div>
  <div class="drms">${P.map(([a,b])=>card(k,a,b,W)).join("")||`<div class="cempty">${isPO(k)?"Tabellone dei playoff non ancora definito.":"Nessuna sfida."}</div>`}</div>
  ${rp.length&&P.length?`<p class="note">${isPO(k)?"Non giocano in questo turno":"Riposa"}: ${rp.map(t=>TM[t].name).join(", ")}.</p>`:""}
  <p class="note">Ogni turno gioca tutta la rosa: i 10 giocatori ordinati per miglior PDK del turno (4 guardie, 4 ali, 2 centri; almeno un centro, un'ala e una guardia tra i 5 in campo). Il migliore è capitano ×1,5, dal 2° al 6° punteggio pieno, dal 7° al 10° metà; gli altri 3 in tribuna.</p>`}
function vCal(){if(!roseBase())return needRose();const ck=kNow();
  return`<div class="drcals">${TURNI.map((t,i)=>{const k=i+1;if(k<k0())return"";const w=week(k),P=pairs(k);return`<button class="drcal ${k===ck?"cur":""}" data-cd="go" data-k="${k}"><span class="drck"><b>${kL(k)}</b><small>${w.len} notti${isPO(k)?" · PO":""}<span class="drcd">${dIt(t[0])}<i></i>${dIt(t[1])}</span></small></span><span class="drcp">${P.map(([a,b])=>{const A=w.closed?squadra(k,a,w).score:null,B=w.closed?squadra(k,b,w).score:null;return`<i class="drcm"><span class="h tint ${w.closed&&A>=B?"w":""}" style="--tc:${TM[a].bg}">${lg(a,"s")}<b>${TM[a].nick}</b></span><em>${w.closed?`${f1(A)}–${f1(B)}`:"vs"}</em><span class="a tint ${w.closed&&B>A?"w":""}" style="--tc:${TM[b].bg}"><b>${TM[b].nick}</b>${lg(b,"s")}</span></i>`}).join("")||`<i class="drcm"><em>${isPO(k)?"playoff da definire":"—"}</em></i>`}</span></button>`}).join("")}</div>
  <p class="note">I turni del Dreamers originale: ${NPO(N)?`regular season fino al turno ${kL(NREG)} (${dIt(TURNI[NREG-1][1])}), poi playoff: fase 1 turni ${kL(NREG+1)}-${kL(NREG+5)}, fase 2 turni ${kL(NREG+6)}-${kL(NT)} (fino al ${dIt(TURNI[NT-1][1])}).`:`con ${N} squadre non ci sono playoff: regular season fino all'ultimo turno, il ${kL(NT)} (${dIt(TURNI[NT-1][1])}).`} Girone all'italiana ripetuto dal primo turno della lega${N%2?"; con un numero dispari di squadre ogni turno una riposa":""}.</p>`}
function vCla(){const st=classifica(),ld=st[0]?st[0].w:0,P=po(),npo=Math.min(N,8);
  return`<h4 class="drplh" style="margin-top:0">Classifica<span></span></h4><div class="drcla">${st.map((x,i)=>{const f=x.f.slice(-5);return`${P.npo&&i===4?`<div class="bdcut">playoff · tabellone 5°-8° posto</div>`:P.npo&&i===8?`<div class="bdcut out">fuori dai playoff · si giocano il ${9}°-${N}° posto</div>`:""}<div class="drcr tint ${i<1?"lead":""}" style="--tc:${TM[x.t].bg};--tf:${tf(x.t)};cursor:pointer" data-cd="team" data-t="${x.t}" role="button"><span class="drpos">${i+1}</span>${lg(x.t,"l")}<div class="drci"><b>${TM[x.t].name}${x.t===ME?" · tu":""}</b><small>${x.n?`${x.n} turni giocati · ${f1(x.pf)} fatti`:"nessun turno giocato"}</small><span class="drfm">${f.length?f.map(r=>`<i class="${r}">${r}</i>`).join(""):'<em>forma —</em>'}</span></div><div class="drcwl"><b>${x.w}<small>V</small></b><b class="l">${x.l}</b><b class="avg">${x.avg==null?"—":f1(x.avg)}<small>MEDIA</small></b>${i>0&&ld>x.w?`<em>−${ld-x.w} V</em>`:""}</div></div>`}).join("")}</div>
  ${P.champ?`<div class="cdcta win"><b>🏆 Campione ${H(G.cfg.season)}: ${TM[P.champ].name}</b><span>${P.npo?"Ha vinto la finale playoff.":"Prima in classifica alla fine della regular season."}</span></div>`:""}
  <p class="note">Vittoria = punteggio di turno più alto (a parità vince chi gioca in casa, il primo nome). Classifica per percentuale di vittorie, poi vittorie, poi media punti. ${P.npo?`Dopo il turno ${kL(NREG)} le prime 8 vanno ai playoff come in Dreamers: 1ª-4ª per il titolo, 5ª-8ª per il 5° posto${N>8?`; le altre ${N-8} restano fuori e si giocano tra loro le ultime posizioni`:""}.`:`Con ${N} squadre non ci sono playoff: il titolo va alla prima in classifica dopo l'ultimo turno.`}</p>`}
function vPO(){if(!roseBase())return needRose();const P=po(),st=classifica();
  const ser=s=>{const sc=x=>s.w[x]||0,cl=x=>s.done?(s.win===x?"w":"l"):"";return`<div class="bdser"><small>${H(s.lab)} · turni ${kL(s.k1)}-${kL(s.k2)}</small><div class="bdsr ${cl(s.a)}" data-cd="team" data-t="${s.a}">${lg(s.a,"s")}<b>${TM[s.a].nick}</b><em>${sc(s.a)}</em></div><div class="bdsr ${cl(s.b)}" data-cd="team" data-t="${s.b}">${lg(s.b,"s")}<b>${TM[s.b].nick}</b><em>${sc(s.b)}</em></div>${s.gare.length?`<div class="bdgare">${s.gare.map(g=>`<span class="${g.w===s.a?"a":"b"}">T${kL(g.k)} ${f1(g.A)}–${f1(g.B)}</span>`).join("")}</div>`:""}</div>`};
  if(!P.npo)return`${HDR("Playoff",`<em>solo regular season</em>`)}<div class="cdcta"><b>Con ${N} squadre non ci sono playoff</b><span>Si gioca solo la regular season fino al turno ${kL(NT)}: il titolo va alla prima in classifica. I playoff partono dalle leghe a 8 squadre.</span></div>${P.champ?`<div class="cdcta win"><b>🏆 ${TM[P.champ].name} campioni ${H(G.cfg.season)}</b><span>Premi di fine anno già in cassa: guarda la Sala trofei.</span></div>`:""}`;
  return`${HDR("Playoff",`<em>${P.regFin?"regular season finita":`dopo il turno ${kL(NREG)}`}</em>`)}
  ${P.champ?`<div class="cdcta win"><b>🏆 ${TM[P.champ].name} campioni ${H(G.cfg.season)}</b><span>Premi di fine anno già in cassa: guarda la Sala trofei.</span></div>`:""}
  ${P.groups.map((g,gi)=>{const S=P.S.filter(s=>s.g===gi);return`${gi===2?`<div class="bdcut out">fuori dai playoff: ${N-8} squadre si giocano le ultime posizioni</div>`:""}<h4 class="drplh">${tabNome(gi,g.length)}<span></span></h4>
    <div class="bdseed">${g.map((t,i)=>`<span>${gi*4+i+1}. ${lg(t,"s")}${TM[t].nick}</span>`).join("")}</div>${S.map(ser).join("")||`<p class="note">${g.length===1?"Un posto solo: niente serie.":"Le serie partono dopo la regular season."}</p>`}`}).join("")}
  <p class="note">${P.regFin?"":"Tabelloni provvisori, con la classifica di oggi. "}Serie al meglio delle 5 (vince chi arriva a 3): fase 1 = semifinali 1ª-4ª e 2ª-3ª (turni ${kL(NREG+1)}-${kL(NREG+5)}), fase 2 = finali per il 1° e il 3° posto (turni ${kL(NREG+6)}-${kL(NT)}). A parità di punteggio in una gara vince la testa di serie migliore.</p>`}

/* ============ DUELLO ============ */
function vDuel(){const[k,a,b]=BDV.open,W=week(k),A=squadra(k,a,W),B=squadra(k,b,W);BDV.k=k;
  const pa=W.closed?null:proiez(k,a,W),pb=W.closed?null:proiez(k,b,W);let pw=50;if(W.closed)pw=A.score>B.score?100:A.score<B.score?0:50;else if(pa!=null&&pb!=null){const left=Math.max(.15,1-W.nights/W.len);pw=Math.round(100/(1+Math.exp(-(pa-pb)/(40*left+8))))}
  const cardP=(x,t,slot)=>{if(!x)return`<div class="du du-vuoto"><span>Posto vuoto</span><b>${W.closed?"0,0":""}</b></div>`;const o=PL[x.n]||{r:"",nba:""},S=sett(x.n,W),gi=S.filter(Boolean),fatte=gi.filter(y=>y.fin).length;
    const wk=S.map(y=>{if(!y)return"";const gg=GG[wd(y.d)];if(y.v!=null)return`<span class="duw dug ${lvl(y.v)}${y.lv?" lv":""}" title="${H(y.opp)}"><i>${gg}</i><b>${f1(y.v)}</b></span>`;if(y.st==="P")return`<span class="duw dun0" title="${H(y.opp)} · rinviata"><i>${gg}</i><b>RINV</b></span>`;if(y.fin||y.ng)return`<span class="duw dun0" title="${H(y.opp)} · non ha giocato"><i>${gg}</i><b>NG</b></span>`;return`<span class="duw duu${y.lv?" lv":""}" title="${H(y.oppN)} · ${y.ora}"><i>${gg}</i><b>${H(y.opp)}</b></span>`}).join("");
    const dfin=gi.length>0&&fatte===gi.length&&!gi.some(y=>y.lv),cp=x.cal?"media":x.e==null?(W.closed?"NG":x.inj?"infort.":"attesa"):"";
    return`<div class="du ${slot} ru-${o.r||"x"}${dfin?" fin":""}" data-rn="${RN[o.r]||""}"><div class="duh"><div class="dul"><span class="duj" data-cd="pl" data-n="${H(x.n)}" role="link" style="cursor:pointer">${maglia(t,x.n,t===b?"T":"C")}</span><span class="dufl"></span></div><div class="dur"><div class="dun"><b title="${H(x.n)}">${H(typeof duNm==="function"?duNm(x.n):nomeB(x.n))}</b><small>${RS[o.r]||""} · ${H(o.nba)}</small></div>
      <div class="dus"><span style="color:#fff!important;-webkit-text-fill-color:#fff!important" class="pdkx ${slot==="cap"&&x.f!=null?"dugold":x.e==null?"na":lvl(x.e)} dubig"><b>${(slot==="cap"||slot==="half")&&x.f!=null?f1(x.f):x.e==null?"—":f1(x.e)}</b>${cp?`<i>${cp}</i>`:""}</span></div></div></div>
      <div class="duwk">${wk||`<span class="duw none"><i>${x.cal?"punteggio medio":"nessuna partita"}</i></span>`}</div><div class="duf">${fatte}/${gi.length} partite giocate</div></div>`};
  const sez=[["cap","Capitano ×1,5",0,1],["full","Punteggio pieno",1,6],["half","Panchina · ½",6,10]];let r1="",r2="";
  for(const[cl,lab,i0,i1]of sez){let h="";for(let i=i0;i<i1;i++){const x=A.top[i],y=B.top[i];if(!x&&!y)continue;h+=`<div class="durow">${cardP(x,a,cl)}<span class="duslot ${cl}">${cl==="cap"?"C":cl==="half"?"½":i+1}</span>${cardP(y,b,cl)}</div>`}if(h){const z=`<div class="dusec ${cl}">${lab}</div>${h}`;if(cl==="half")r2+=z;else r1+=z}}
  const TA=[...A.trib,...A.wait],TB=[...B.trib,...B.wait];let r3="";for(let i=0;i<Math.max(TA.length,TB.length);i++)r3+=`<div class="durow">${TA[i]?cardP(TA[i],a,"trib"):"<div></div>"}<span class="duslot trib">T</span>${TB[i]?cardP(TB[i],b,"trib"):"<div></div>"}</div>`;
  const zona=(h,z,t)=>h?`<section class="duz z-${z}"><div class="duzt"${z==="campo"?` data-cd="campo" role="button" style="cursor:pointer" title="Apri la visuale campo"`:""}><span>${t}</span></div>${h}</section>`:"";
  const ld=A.score!=null&&B.score!=null&&A.score!==B.score?(A.score>B.score?a:b):null;
  const tm=(t,T,pj,r)=>`<div class="dut${r?" r":""}${ld===t?" lead":""}"><span class="dulg">${lg(t)}</span><div><b>${f1(T.score)}</b><small>${pj!=null?`proiez. ${f1(pj)}`:`${T.played}/10 titolari`}</small></div></div>`;
  const nv=d=>{const k2=k+d;return k2>=k0()&&k2<=NT&&pairs(k2).some(p=>p.includes(a))};
  return`<div class="dutop"><button class="gback" data-cd="close">‹ Turno ${kL(k)}</button><button class="shbtn dunav first" data-cd="duk" data-d="-1"${nv(-1)?"":" disabled"}>‹</button><button class="shbtn dunav" data-cd="duk" data-d="1"${nv(1)?"":" disabled"}>›</button><button class="shbtn cdcampo" data-cd="campo" title="Visuale campo">🏀</button></div>
  <div class="dustrip">${pairs(k).map(([x,y])=>{const sx=squadra(k,x,W).score,sy=squadra(k,y,W).score,l=sx!=null&&sy!=null&&sx!==sy?(sx>sy?x:y):null;return`<button class="dumini${x===a&&y===b?" on":""}" data-cd="open" data-k="${k}" data-a="${x}" data-b="${y}"><span class="${l===x?"w":""}">${lg(x)}<b>${f1(sx)}</b></span><span class="${l===y?"w":""}">${lg(y)}<b>${f1(sy)}</b></span></button>`}).join("")}</div>
  <div class="duhd">${tm(a,A,pa,0)}<span class="duvs">VS</span>${tm(b,B,pb,1)}<div class="dunm"><span>${TM[a].nick}</span><span>${TM[b].nick}</span></div><div class="dubar"><i style="width:${pw}%"></i></div><div class="dupct"><span>${pw}% ${W.closed?"":"vittoria"}</span><span>${100-pw}%</span></div></div>
  ${zona(r1,"campo","In campo")}${zona(r2,"panch","Panchina")}${zona(r3,"trib","Tribuna · non conta")}
  <p class="note">Le caselle sono le notti del turno (date USA): colorata = partita giocata con il suo PDK; tratteggiata = da giocare (avversario, @ = in trasferta); NG = non ha giocato; RINV = rinviata. Chi non ha partite nel turno vale la sua media PDK. Tocca «In campo» o 🏀 per la visuale campo.</p>`}

/* ============ GIOCATORE ============ */
function vPlayer(n){const o=PL[n];if(!o)return`<button class="gback" data-cd="plx">‹ Indietro</button><div class="cempty">Giocatore non trovato.</div>`;
  const kE=Math.min(NT,effK()),R=roseBase()?roseAt(kE):null;let t=null;if(R)for(const x of ORD)if(R[x].includes(n))t=x;
  const nx=[];for(let i=0;i<21&&nx.length<6;i++){const d=dAdd(oggiUS(),i),g=gOf(o.nba,d);if(g&&g[5]!=="F"){const casa=g[1]===o.nba;nx.push(`<div class="cdgl"><span>${GG[wd(d)]} ${dIt(d)}</span><b>${casa?"vs":"@"} ${H(nbaN(casa?g[0]:g[1]))}</b><em>${g[5]==="L"?"LIVE":oraIt(g)}</em></div>`)}}
  const A=(G&&G.aste||[]).find(x=>x.n===n&&x.stato==="open"),inj=(()=>{try{return INJ[n]}catch(e){return null}})();
  let az="";if(R&&effK()<=NREG){if(!t&&!A&&liberi().some(x=>x.n===n))az=`<div class="cdrow2"><button class="cdbtn" data-cd="fachiama" data-n="${H(n)}">🔨 Chiama all'asta</button><button class="cdbtn alt" data-cd="spnew" data-n="${H(n)}">⭐ Trade speciale</button></div>`;else if(A)az=`<button class="cdbtn" data-cd="tab" data-k="fa">🔨 È all'asta: vai alle aste ›</button>`;else if(t&&t!==ME)az=`<button class="cdbtn" data-cd="trwith" data-n="${H(n)}" data-t="${t}">🔁 Proponi uno scambio ai ${TM[t].nick}</button>`}
  const OP=origProf(n,t),bar=`<div class="bdplb" style="--tc:${t?TM[t].bg:"#334155"}">${t?`${lg(t,"s")}<b>${TM[t].name}${t===ME?" · tu":""}</b>`:'<i class="cdfa">FREE AGENT</i>'}<span>listone <b>${o.q}</b> · valore <b>${Math.round(o.D)}</b>${vDelta(n)}</span></div>`;
  return`<button class="gback" data-cd="plx">‹ Indietro</button>
  ${OP?"":`  <div class="cdph" style="--tc:${t?TM[t].bg:"#334155"}"><span class="cdj big">${maglia(t||"FA",n)}</span><div><b>${H(n)}</b><small>${RN[o.r]} · ${H(nbaN(o.nba))} · ${o.age} anni${inj?` · 🚑 ${inj.stato==="out"?"OUT":"in dubbio"}`:""}</small><small>${t?`${lg(t,"s")} ${TM[t].name}`:"<i class=\"cdfa\">FREE AGENT</i>"} · listone <b>${o.q}</b> cr · valore Dreamers <b>${Math.round(o.D)}</b>${vDelta(n)}</small></div></div>
  <div class="cdkpi"><div><b>${f1(val(n))}</b><small>Valore DR</small></div><div><b>${f1(o.avg)}</b><small>Media PDK</small></div><div><b>${f1(o.best)}</b><small>Migliore</small></div><div><b>${o.g.length}</b><small>Partite</small></div></div>`}${bar}
  ${az}${BDV.fa&&BDV.fa.n===n?vChiama(n):""}${BDV.spn===n?vSpBox(n):""}
  ${(()=>{const op=OP;return op?`<div class="bdorig">${op}</div>`:`  <h4 class="drplh">Prossime partite<span></span></h4>${nx.join("")||`<div class="cempty">Nessuna partita nelle prossime 3 settimane.</div>`}
  <h4 class="drplh">Partite della stagione<span></span></h4><div class="cdlog"><div class="cdlgh"><span>Data</span><span>Avv.</span><span>MIN</span><span>PT</span><span>RB</span><span>AS</span><span>PDK</span></div>${o.g.slice().reverse().map(x=>`<div class="cdlgr"><span>${dIt(x.d)}</span><span>${x.wl?x.wl==="W"?"V ":"S ":""}${H(x.opp)}</span><span>${Math.round(x.min)}</span><span>${x.pts}</span><span>${x.reb}</span><span>${x.ast}</span><span class="pdkx ${lvl(x.v)}"><b>${f1(x.v)}</b>${x.lv?"<i>live</i>":""}</span></div>`).join("")||`<div class="cempty">Nessuna partita giocata.</div>`}</div>`})()}`}

/* ============ FREE AGENT: aste e trade speciali ============ */
const mieiTaglio=()=>{const R=roseNow(),L=(R[ME]||[]);return L.filter(n=>!spFuoriB(n,ME,effK()))};
const quoteOk=L=>{const c=cntR(L);return c.G>=QUOTE.G&&c.F>=QUOTE.F&&c.C>=QUOTE.C};
const chiude=()=>{const m=oraITmin(),o=oggiIT();return m<17*60?`oggi alle 20:30`:`domani (${dIt(dAdd(o,1))}) alle 20:30`};
function vChiama(n){const o=PL[n],mb=minBid(n),L=mieiTaglio(),s=saldo(ME),max=s-COMM;
  if(max<mb)return`<div class="cdmsg ko">Ti servono almeno ${COMM+mb} crediti (${COMM} di commissione + offerta minima ${mb}): in cassa ne hai ${s}.</div>`;
  const cut=BDV.fa.cut,bid=Math.max(mb,Math.min(max,BDV.fa.bid||mb));
  return`<div class="cdfa-box bdcall"><b>Chiami all'asta ${H(n)} (${RN[o.r]}, listone ${o.q})</b><small>1) Dichiara chi svincoli se vinci (la rosa resta di ${NROSA}):</small>
  ${L.slice().sort((x,y)=>val(x)-val(y)).map(x=>{const ok=quoteOk(L.filter(z=>z!==x).concat(n));return`<button class="cdnr${cut===x?" on":""}" data-cd="facut" data-out="${H(x)}"${ok?"":" disabled"}><span>${RS[PL[x].r]} · ${H(x)}</span><small>VAL ${f1(val(x))} · media ${f1(PL[x].avg)}${ok?"":" · lasceresti scoperto il ruolo"}</small><em>${cut===x?"✔":"svincola"}</em></button>`}).join("")}
  <small>2) La tua offerta (minimo ${mb} = listone arrotondato per difetto). Se vinci paghi ${COMM} di commissione + l'offerta.</small>
  <div class="cdbids">${[0,2,5,10].map(x=>mb+x).filter(v=>v<=max).map(v=>`<button data-cd="fabid" data-v="${v}" class="${v===bid?"on":""}">${v}</button>`).join("")}<input type="number" class="cdin" id="bdbidv" min="${mb}" max="${max}" value="${bid}"></div>
  <button class="cdbtn" data-cd="fago"${cut?"":" disabled"}>Chiama all'asta ${H(n)} · ${COMM}+offerta</button><button class="cdnr cdnx" data-cd="firmax"><span>Annulla</span></button>
  <small>Chiamata ora: l'asta si chiude ${chiude()}. I GM bot rispondono subito: rilancio o X.</small></div>`}
function vSpBox(n){const o=PL[n],L=(roseNow()[ME]||[]).filter(x=>!spFuoriB(x,ME,effK())),s=saldo(ME),sel=BDV.spo||null,tp=BDV.spt||30;
  return`<div class="cdfa-box bdcall"><b>Trade speciale: entra ${H(n)} (${RN[o.r]})</b><small>Chi esce? Resta in rosa ma non gioca fino alla fine della speciale (di solito un infortunato).</small>
  ${L.slice().sort((x,y)=>(injOut2(y)-injOut2(x))||val(x)-val(y)).map(x=>`<button class="cdnr${sel===x?" on":""}" data-cd="spout" data-out="${H(x)}"><span>${RS[PL[x].r]} · ${H(x)}${injOut2(x)?" 🚑":""}</span><small>VAL ${f1(val(x))}</small><em>${sel===x?"✔":"esce"}</em></button>`).join("")}
  <div class="cdbids">${[30,40,50].map(x=>`<button data-cd="sptp" data-v="${x}" class="${tp===x?"on":""}"${s<SP[x].cr?" disabled":""}>${x}<small>${x===50?"stagione":SP[x].dur+" turni"}</small></button>`).join("")}</div>
  <button class="cdbtn" data-cd="spgo"${sel&&s>=SP[tp].cr?"":" disabled"}>Attiva la speciale ${tp} · ${SP[tp].cr} cr</button><button class="cdnr cdnx" data-cd="firmax"><span>Annulla</span></button>
  <small>In cassa: ${s} cr. Vale dal turno ${kL(Math.min(NT,effK()))}. Un giocatore chiamato all'asta non si può prendere con una speciale (e viceversa).</small></div>`}
const ioAr=(n,o)=>`<span class="bdio2">${n?`<i class="in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${n}</i>`:""}${o?`<i class="out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13M6 12l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${o}</i>`:""}</span>`;
function feedTxt(t){const h=H(t);let m;
  if(m=h.match(/^(.*chiamano all'asta) (.+) \(offerta (\d+) cr, tagliano (.+)\)$/))return`${m[1]} · offerta ${m[3]} cr${ioAr(m[2],m[4])}`;
  if(m=h.match(/^(.*vincono l'asta): (.+) per (\d+ cr \(.*?\)), svincolato (.+) · (dal turno .+)$/))return`${m[1]} · ${m[3]} · ${m[5]}${ioAr(m[2],m[4])}`;
  if(m=h.match(/^(.*Trade speciale .*?): dentro (.+), fuori (.+) (fino al turno .+)$/))return`${m[1]} · ${m[4]}${ioAr(m[2],m[3])}`;
  if(m=h.match(/^(.*?):? ?(finita la speciale, )?svincolato (.+)$/))return`${m[1]}${m[2]?": finita la speciale":""}${ioAr("",m[3])}`;
  return h}
function astaCard(A){const[lt,lv]=astaTop(A),o=PL[A.n],mine=A.da===ME||A.bids.some(b=>b[0]===ME),open=A.stato==="open";
  const io=open&&ME&&lt!==ME&&!A.x.includes(ME),cut=A.cut[ME],L=mieiTaglio();
  const by={};A.bids.forEach(([t,v])=>by[t]=v);
  return`<div class="bdast${open?"":" done"}${lt===ME?" lead":""}" style="--tc:${TM[lt].bg}"><div class="bdah"><span class="cdj">${maglia(open?"FA":A.win||"FA",A.n)}</span><div><b data-cd="pl" data-n="${H(A.n)}">${H(A.n)}</b><small>${RN[o.r]} · ${H(o.nba)} · VAL ${f1(val(A.n))} · listone ${o.q}</small><small>chiamato dai ${TM[A.da].nick} · ${open?`chiude ${A.close===oggiIT()?"oggi":dIt(A.close)} alle 20:30`:A.stato==="nulla"?"annullata":`vinto dai ${TM[A.win].nick}`}</small></div><div class="bdtop">${lg(lt,"s")}<b>${lv}</b><small>cr</small></div></div>
  <div class="bdiol">${(open?ORD.filter(t=>by[t]&&!A.x.includes(t)&&A.cut[t]).sort((a,b)=>by[b]-by[a]):A.win&&A.cut[A.win]?[A.win]:[]).map(t=>`<div class="bdior${t===lt?" lt":""}">${lg(t,"s")}<b>${TM[t].nick}${t===ME?" · tu":""}</b>${ioAr(H(nomeB(A.n)),H(nomeB(A.cut[t])))}<em>${by[t]||lv} cr</em></div>`).join("")}</div>
  ${A.why?`<small class="cdhint bdwhy">${TM[A.da].nick}: «${H(A.why)}»</small>`:""}<div class="bdbids">${ORD.map(t=>{const v=by[t],x=A.x.includes(t);return`<span class="${t===lt?"lt":x?"x":v?"":"z"}" style="--tc:${TM[t].bg}">${badgeT(t)}<b>${t===lt?v:x?"X":v||"·"}</b></span>`}).join("")}</div>
  ${io?`${cut?`<div class="cdbids">${[1,2,5,10].map(d=>lv+d).filter(v=>COMM+v<=saldo(ME)).map(v=>`<button data-cd="farl" data-id="${A.id}" data-v="${v}">${v}<small>+${v-lv}</small></button>`).join("")}<button class="x" data-cd="fax" data-id="${A.id}">X</button></div><small class="cdhint">Se vinci svincoli ${H(cut)} · paghi ${COMM}+offerta.</small>`:`<small class="cdhint">Per rilanciare dichiara prima chi svincoli:</small><div class="bdcuts">${L.filter(x=>quoteOk(L.filter(z=>z!==x).concat(A.n))).sort((x,y)=>val(x)-val(y)).slice(0,8).map(x=>`<button data-cd="facut2" data-id="${A.id}" data-out="${H(x)}">${H(nomeB(x))}</button>`).join("")}<button class="x" data-cd="fax" data-id="${A.id}">X</button></div>`}`:open&&lt===ME?`<small class="cdhint">Sei in testa. Se nessuno rilancia, alle 20:30 è tuo (svincoli ${H(A.cut[ME]||"")}).</small>`:open&&A.x.includes(ME)?`<small class="cdhint">Hai messo X.</small>`:""}</div>`}
function vFA(){if(!roseBase())return needRose();const k=effK(),aperte=(G.aste||[]).filter(a=>a.stato==="open"),chiuse=(G.aste||[]).filter(a=>a.stato!=="open").slice(-10).reverse();
  const myR=roseNow()[ME]||[],myAct=G.mosse.filter(m=>m.tipo==="sp"&&m.t===ME&&m.fine>=kNow()),extra=myR.length-NROSA-myAct.length;
  const mercato=k<=NREG,FAL=liberi().filter(o=>o.g.length).sort((a,b)=>val(b.n)-val(a.n)),q=(BDV.faq||"").toLowerCase(),fr=BDV.far||"";
  const LL=FAL.filter(o=>(!fr||o.r===fr)&&(!q||o.n.toLowerCase().includes(q)||String(o.nba).toLowerCase().includes(q))).slice(0,40);
  const FEED=(G.news||[]).filter(x=>LIVET.includes(x.tipo)).slice(0,BDV.feedN||25);
  return`${msBar("fa")}${HDR("Trade live",`<em>cassa ${saldo(ME)} cr</em>`)}
  ${extra>0?`<div class="cdcta"><b>Hai ${myR.length} giocatori: svincolane ${extra}</b><span>La tua trade speciale è finita e il giocatore che era fuori è tornato: la rosa deve tornare a ${NROSA}.</span><div class="bdcuts">${myR.filter(x=>quoteOk(myR.filter(z=>z!==x))).sort((x,y)=>val(x)-val(y)).map(x=>`<button data-cd="rel" data-out="${H(x)}">Svincola ${H(nomeB(x))}</button>`).join("")}</div></div>`:""}
  <h4 class="drplh" style="margin-top:0">Aste in corso · ${aperte.length}<span></span></h4>${aperte.map(astaCard).join("")||`<div class="cempty">Nessuna asta aperta.</div>`}
  <h4 class="drplh">In diretta dal mercato<span></span></h4><div class="bdfeed">${FEED.map(x=>`<div class="bdfi ${x.tipo}">${x.t&&T16[x.t]?lg(x.t,"s"):"<i>📰</i>"}<span>${feedTxt(x.txt)}</span><small>${dRome(x.ts)===oggiIT()?hhmm(x.ts):dIt(dRome(x.ts))+" "+hhmm(x.ts)}</small></div>`).join("")||`<div class="cempty">Ancora nessuna mossa: quando un GM chiama un'asta, rilancia o attiva una speciale lo vedi qui.</div>`}</div>${(G.news||[]).filter(x=>LIVET.includes(x.tipo)).length>FEED.length?`<button class="cdbtn alt" data-cd="feedmore">Mostra altro</button>`:""}
  ${myAct.length?`<h4 class="drplh">Le tue trade speciali<span></span></h4><div class="cdnews">${myAct.map(m=>`<div class="cdnw">⭐<span>Speciale ${m.sp}: dentro <b>${H(m.in)}</b>, fuori ${H(m.out)} · turni ${kL(m.k)}-${kL(m.fine)}</span></div>`).join("")}</div>`:""}
  ${mercato?`<h4 class="drplh">Chiama un free agent<span></span></h4>
  <div class="cdfil"><input class="cdq bdfaq" type="search" placeholder="Cerca free agent o squadra NBA" value="${H(BDV.faq||"")}"><label class="cdsel"><select data-bdf="far">${[["","Tutti i ruoli"],["G","Guardie"],["F","Ali"],["C","Centri"]].map(([v,l])=>`<option value="${v}"${fr===v?" selected":""}>${l}</option>`).join("")}</select></label></div>
  <div class="cdlist">${LL.map(o=>`<div class="cdrow bdfar"><span class="cdj">${maglia("FA",o.n)}</span><span class="cdnm" data-cd="pl" data-n="${H(o.n)}"><b>${H(o.n)}${injOut2(o.n)?" 🚑":""}</b><small>${RS[o.r]} · ${H(o.nba)} · ${o.age} anni · media ${f1(o.avg)} · listone ${o.q}</small></span><span class="pdkx ${lvl(val(o.n))}"><b>${f1(val(o.n))}</b></span><span class="bdfab"><button data-cd="fachiama" data-n="${H(o.n)}" data-here="1">🔨 ${minBid(o.n)}</button><button class="alt" data-cd="spnew" data-n="${H(o.n)}" data-here="1">⭐</button></span></div>${BDV.fa&&BDV.fa.n===o.n&&BDV.fa.here?vChiama(o.n):""}${BDV.spn===o.n&&BDV.sph?vSpBox(o.n):""}`).join("")||`<div class="cempty">Nessun free agent con questi filtri.</div>`}</div>`:`<div class="cdmsg">Mercato chiuso: aste FA e speciali si fanno fino alla fine della regular season (turno ${kL(NREG)}).</div>`}
  ${chiuse.length?`<h4 class="drplh">Aste chiuse<span></span></h4>${chiuse.map(astaCard).join("")}`:""}
  <p class="note">Regolamento Dreamers: per chiamare un free agent paghi ${COMM} cr di commissione più l'offerta (minimo = listone arrotondato per difetto) e dichiari prima chi svincoli. Se chiami entro le 17:00 l'asta si chiude alle 20:30 dello stesso giorno, dopo le 17 alle 20:30 del giorno dopo. Tutti i GM rilanciano o mettono X. Trade speciali: 30 (${SP[30].dur} turni, ${SP[30].cr} cr), 40 (${SP[40].dur} turni, ${SP[40].cr} cr), 50 (tutta la stagione, ${SP[50].cr} cr); chi esce resta in rosa ma non gioca fino alla scadenza. Le mosse valgono dal turno ${kL(Math.min(NT,k))}.</p>`}

/* ============ MERCATO: scambi ============ */
const msBar=ms=>{let o=0,a=0;try{o=(G.offerte||[]).filter(x=>x.stato==="aperta").length;a=unreadLive()}catch(e){}return`<div class="drtabs cdsub bdms">${[["fa","Trade live",a],["merc","Mercato",o],["sto","Storico",0]].map(([k,l,n])=>`<button data-cd="ms" data-k="${k}" aria-pressed="${ms===k}">${l}${n?` <i class="bdbub">${n}</i>`:""}</button>`).join("")}</div>`};
function vMerc(){if(!roseBase())return needRose();const ms=BDV.ms==="sto"?"sto":"merc";
  return`${msBar(ms)}${ms==="sto"?vStorico():vMerc0()}`}
function vMerc0(){if(!BOT.includes(BDV.tr.b))BDV.tr={b:BOT[0],dai:[],ricevi:[]};const k=effK(),aperto=k<=NREG;
  const R=roseNow(),T=BDV.tr,b=T.b,my=(R[ME]||[]),his=(R[b]||[]);T.dai=T.dai.filter(n=>my.includes(n));T.ricevi=T.ricevi.filter(n=>his.includes(n));
  const of=(G.offerte||[]).filter(o=>o.stato==="aperta");
  const ok=T.dai.length>0&&stessiRuoli(T.dai,T.ricevi)&&quoteOk(my.filter(n=>!T.dai.includes(n)).concat(T.ricevi)),c=ok?compens(ME,b,T.dai,T.ricevi):null;
  const lst=(L,sel,w)=>L.slice().sort((x,y)=>"GFC".indexOf(PL[x].r)-"GFC".indexOf(PL[y].r)||val(y)-val(x)).map(n=>`<button class="cdpick${sel.includes(n)?" on":""}" data-cd="trp" data-w="${w}" data-n="${H(n)}"><span>${RS[PL[n].r]}</span><b>${H(n)}</b><em>${Math.round(dv(n))}<small> · ${PL[n].q}</small></em></button>`).join("");
  const qa=T.dai.reduce((s,n)=>s+PL[n].q,0),qb=T.ricevi.reduce((s,n)=>s+PL[n].q,0);
  const ofc=o=>{const cc=compens(o.b,ME,o.da,o.ricevi);return`<div class="bdofc" style="--tc:${TM[o.b].bg}"><div class="cdrsh">${lg(o.b,"s")}<b>${TM[o.b].name}</b><em>scade ${dIt(o.scade)}</em></div><p>Ti danno <b>${o.da.map(H).join(", ")}</b>${o.cr>0?` + ${o.cr} cr`:""} · chiedono <b>${o.ricevi.map(H).join(", ")}</b>${o.cr<0?` + ${-o.cr} cr`:""}${cc?` · ${cc.da===ME?"paghi":"incassi"} ${cc.v} cr di compensazione`:""}</p><div class="cdrow2"><button class="cdbtn" data-cd="ofok" data-id="${o.id}">Accetta</button><button class="cdbtn alt" data-cd="ofno" data-id="${o.id}">Rifiuta</button><button class="cdbtn alt" data-cd="cht" data-t="${o.b}">💬 Chat</button></div></div>`};
  const tr=G.mosse.filter(m=>m.tipo==="tr").slice().reverse();
  return`${of.length?`<h4 class="drplh" style="margin-top:0">Proposte dei bot · ${of.length}<span></span></h4>${of.map(ofc).join("")}`:""}
  ${aperto?`<h4 class="drplh"${of.length?"":' style="margin-top:0"'}>Proponi uno scambio<span></span></h4>
  <div class="cdbots bdbots">${BOT.map(t=>`<button data-cd="trb" data-t="${t}" aria-pressed="${t===b}">${lg(t,"s")}${TM[t].nick}</button>`).join("")}</div>
  <p class="note cdgm">${H(TM[b].gm)} dei ${TM[b].nick}: ${H(TM[b].stile)}. Cassa ${saldo(b)} cr. Parte dai valori Dreamers (Statistiche → Valori lega) e chiede un vantaggio che va da −5% a +12% secondo progetto, gusti, bisogni e trattativa.${(pu=>pu.length?` I suoi pallini: <b>${H(lista(pu))}</b>.`:"")(pupilli(b))}${(i=>i?` Incedibile: <b>${H(i)}</b>.`:"")(incedibile(b))} In chat ${ritTxt(b)}. Regola dei ruoli: guardia per guardia, ala per ala, centro per centro.</p>
  <div class="cdtr"><div><h5>Dai (${TM[ME].nick})</h5>${lst(my,T.dai,"d")}</div><div><h5>Ricevi (${TM[b].nick})</h5>${lst(his,T.ricevi,"r")}</div></div>
  <div class="cdtrv">${T.dai.length||T.ricevi.length?(ok?(()=>{const A=T.dai.reduce((s,n)=>s+mval(n),0),B=T.ricevi.reduce((s,n)=>s+mval(n),0),d=Math.abs(A-B)/Math.max(A,B,1);return`Valori Dreamers: dai <b>${T.dai.reduce((s,n)=>s+Math.round(dv(n)),0)}</b> (${Math.round(A)} punti), ricevi <b>${T.ricevi.reduce((s,n)=>s+Math.round(dv(n)),0)}</b> (${Math.round(B)} punti) · squilibrio <b>${Math.round(d*100)}%</b>${d>=.02?` a favore ${A>B?"loro":"tuo"} · per pareggiare circa ${Math.round(Math.abs(A-B)/CRP()/5)*5} crediti`:""}`})():"Stesso numero di giocatori dalle due parti e stessi ruoli (regola dei ruoli)."):"Tocca i giocatori da dare e da ricevere."}</div>
  <button class="cdbtn" data-cd="trgo"${ok?"":" disabled"}>Tratta in chat con i ${TM[b].nick} ›</button>`:`<div class="cdmsg">Mercato chiuso fino alla prossima stagione (si scambia fino alla fine della regular season).</div>`}
  <h4 class="drplh">Scambi della lega<span></span></h4>${tr.length?`<div class="cdnews">${tr.map(m=>`<div class="cdnw">${lg(m.a,"s")}<span><b>${TM[m.a].nick}–${TM[m.b].nick}</b>: ai ${TM[m.b].nick} ${m.da.map(H).join(", ")}; ai ${TM[m.a].nick} ${m.ricevi.map(H).join(", ")}${m.comp?` · ${TM[m.comp.da].nick} pagano ${m.comp.v} cr`:""} <small>· turno ${kL(m.k)}</small></span></div>`).join("")}</div>`:`<div class="cempty">Ancora nessuno scambio.</div>`}
  <h4 class="drplh">Tutte le mosse<span></span></h4>${(G.news||[]).filter(x=>["asta","sp","rel","tr"].includes(x.tipo)).length?`<div class="cdnews">${G.news.filter(x=>["asta","sp","rel","tr"].includes(x.tipo)).slice(0,40).map(newsTxt).join("")}</div>`:`<div class="cempty">Nessuna mossa.</div>`}
  <p class="note">Regolamento Dreamers: la differenza di listone tra quello che dai e quello che ricevi può arrivare a ${SOGLIA_LIST} cr; oltre, chi risparmia listone paga all'altro 10 volte l'eccedenza. Gli scambi valgono dal turno ${kL(Math.min(NT,k))}. I bot si scambiano anche tra loro e il lunedì ti fanno proposte.</p>`}

/* ============ CASSA ============ */
function vCassa(){if(!roseBase())return needRose();const L=ORD.map(t=>({t,s:saldo(t)})).sort((a,b)=>b.s-a.s),M=G.cassa.filter(x=>x.t===(BDV.ct||ME)).slice().reverse(),ct=BDV.ct||ME;
  return`<button class="gback" data-cd="team" data-t="${ct}">‹ ${TM[ct].nick}</button>${HDR("Cassa",`<em>crediti delle franchigie</em>`)}<div class="drcla">${L.map((x,i)=>`<div class="drcr tint${x.t===ct?" lead":""}" style="--tc:${TM[x.t].bg};--tf:${tf(x.t)};cursor:pointer" data-cd="ct" data-t="${x.t}" role="button"><span class="drpos">${i+1}</span>${lg(x.t,"l")}<div class="drci"><b>${TM[x.t].name}${x.t===ME?" · tu":""}</b><small>${x.t===ME?"GM: tu":H(TM[x.t].gm)}</small></div><div class="drcwl"><b class="avg">${x.s}<small>CR</small></b></div></div>`).join("")}</div>
  <h4 class="drplh">Movimenti · ${TM[ct].nick}<span></span></h4><div class="cdnews">${M.map(x=>`<div class="cdnw"><span>${H(x.c)} <small>· ${dIt(x.d)}</small></span><em class="${x.v>=0?"pos":"neg"}">${x.v>=0?"+":""}${x.v}</em></div>`).join("")||`<div class="cempty">Nessun movimento.</div>`}</div>
  <p class="note">Dopo il draft ogni franchigia parte con ${CASSA0} cr (i crediti del draft avanzati si perdono). Si spendono per aste FA (${COMM} di commissione + offerta), trade speciali (30/40/50) e compensazioni degli scambi; a fine anno arrivano i premi: regular season (più crediti a chi arriva dietro, da ${premioRS(1,N)} a ${premioRS(N,N)}) ${NPO(N)?" e playoff":""}.</p>`}

/* ============ SALA TROFEI ============ */
function vTrofei(){const S=(G.storia||[]).slice().reverse(),cnt={};(G.storia||[]).forEach(s=>{cnt[s.ordine[0]]=(cnt[s.ordine[0]]||0)+1});const P=roseBase()?po():null;
  return`${HDR("Sala trofei",`<em>${H(SAVE.nome)}</em>`)}
  ${P&&!P.champ?`<div class="cdcta"><b>Stagione ${H(G.cfg.season)} in corso · anno ${G.cfg.anno}</b><span>${roseBase()?`In testa: ${TM[classifica()[0].t].name}. ${P.npo?`Il campione si decide nella finale playoff (turni ${kL(NREG+6)}-${kL(NT)}).`:`Niente playoff: vince chi è primo dopo il turno ${kL(NT)}.`}`:"Prima il draft."}</span></div>`:""}
  <h4 class="drplh">Albo d'oro<span></span></h4>${S.length?S.map(s=>`<div class="bdalbo" style="--tc:${TM[s.ordine[0]].bg}">${lg(s.ordine[0])}<div><b>${H(s.season)} · ${TM[s.ordine[0]].name}</b><small>anno ${s.anno} · ${s.ordine.length>=8?"finale contro":"2°"} ${TM[s.ordine[1]].nick} · 3° ${TM[s.ordine[2]]?TM[s.ordine[2]].nick:"—"} · 1° in regular season: ${TM[s.rs].nick}</small></div><em>🏆</em></div>`).join(""):`<div class="cempty">Ancora nessun titolo assegnato: il primo campione arriva alla fine di questa stagione.</div>`}
  <h4 class="drplh">Bacheca<span></span></h4><div class="sqpklist">${ORD.slice().sort((a,b)=>(cnt[b]||0)-(cnt[a]||0)).map(t=>`<div class="sqpk" data-cd="team" data-t="${t}" role="button"><span class="sqpkw" style="--tc:${TM[t].bg}">${badgeT(t)}</span><span class="sqpkn"><b>${TM[t].nick}${t===ME?" · tu":""}</b><small>${(G.storia||[]).filter(s=>s.rs===t).length} primi posti in regular season</small></span><i>${"🏆".repeat(cnt[t]||0)||"—"}</i></div>`).join("")}</div>`}

/* ============ STATISTICHE ============ */
const wedgeT=t=>`<span class="wedge" style="--tc:${TM[t].bg}">${badgeT(t)}</span>`;
const fShort=n=>{const p=String(n).trim().split(/\s+/);return p.length<2?n:p[0][0]+"."+p.slice(1).join(" ")};
const trendP=o=>{const v=o.g.map(x=>x.v);if(v.length<5)return null;const l4=v.slice(-4).reduce((a,b)=>a+b,0)/4,pr=v.slice(0,-4),pm=pr.reduce((a,b)=>a+b,0)/pr.length;return pm?(l4/pm-1)*100:null};
const effC=e=>e==null?'<span class="ev na">—</span>':`<span class="ev ${e<.8?"r":e<=1.1?"y":"g"}"><i></i>${(Math.round(e*100)/100).toLocaleString("it-IT",{minimumFractionDigits:2})}</span>`;
function ownerOf(){const R=roseBase()?roseAt(kNow()):null;return n=>{if(!R)return null;for(const t of ORD)if(R[t].includes(n))return t;return null}}
function stValori(){if(!roseBase())return needRose();clState();return`<button class="gback" data-cd="stat" data-k="">‹ Statistiche</button>${HDR("Valori lega",`<em>${H(valAgg().slice(0,5))}</em>`)}${tkBot()}${clList()}`}
function vStat(){const s=BDV.stat;if(s==="pl")return stGioc();if(s==="sq")return stSqPick();if(s==="sqt")return stSquadra(BDV.stt||ME);if(s==="val")return stValori();
  return`<button class="effbig pl" data-cd="stat" data-k="pl"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Giocatori</span><i>›</i></button>
  <button class="effbig sq" data-cd="stat" data-k="sq"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v5.5c0 4.6-3.2 8-8 9.5-4.8-1.5-8-4.9-8-9.5V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Squadre</span><i>›</i></button>
  <button class="effbig val" data-cd="stat" data-k="val"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16M8 15l4-5 3 3 5-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Valori lega</span><i>›</i></button>
  ${statTools()}<div class="snemb">${roseBase()?stNotte():""}</div>`}
function stNotte(){const o=oggiUS(),Nn=notti().filter(d=>d<=o&&hRighe(d).some(x=>x.x));if(!Nn.length)return`${HDR("Statistiche notte")}<p class="note">Nessuna partita registrata.</p>`;
  if(!BDV.snd||!Nn.includes(BDV.snd))BDV.snd=Nn[Nn.length-1];const d=BDV.snd,i=Nn.indexOf(d),m=BDV.snm||"box",E=m==="eff",B=m==="box";
  const L=hRighe(d).filter(x=>x.x).map(x=>({...x,e:+x.x.min?x.x.v/ +x.x.min:0})),vv=x=>E?x.e:x.p;L.sort((a,b)=>vv(b)-vv(a));
  const cl=v=>E?(v<.8?"pr":v<=1.1?"py":v<1.5?"pg":"pv"):(v<20?"pr":v<30?"py":v<40?"pg":"pv"),fv=v=>E?(Math.round(v*100)/100).toLocaleString("it-IT",{minimumFractionDigits:2}):f1(v);
  const MM=["","gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],tot=L.reduce((a,x)=>a+vv(x),0);
  const rows=L.map((x,k)=>{const mn=Math.round(+x.x.min||0),mc=mn>=30?" mg":mn<=20?" mr":"";const bx=B&&typeof snBoxR==="function"?snBoxR(bxRow(x.n,x.x)):"";
    return`<div class="snrow${B?" bxm":""}" data-cd="pl" data-n="${H(x.n)}" role="link">${wedgeT(x.t)}<div class="sninfo"><b><i>${k+1}</i>${H(x.n)}</b><small>${H(x.opp)} · <span class="mnb${mc}">${mn} min</span>${B?"":` · ${x.x.pts} pt ${x.x.reb} rb ${x.x.ast} as`}${x.lv?' · <b class="hmc">LIVE</b>':""}</small>${bx}</div><span class="snp ${cl(vv(x))}">${fv(vv(x))}</span></div>`}).join("");
  return`${HDR("Statistiche notte",`<em>${L.length} giocatori</em>`)}
  <div class="sndate"><button data-cd="snd" data-d="-1" aria-label="Notte precedente"${i<=0?" disabled":""}>‹</button><div><b>Notte del ${+d.slice(8)} ${MM[+d.slice(5,7)]}</b><small>data USA · media ${L.length?fv(tot/L.length):"—"} ${E?"eff.":"PDK"}</small></div><button data-cd="snd" data-d="1" aria-label="Notte successiva"${i>=Nn.length-1?" disabled":""}>›</button></div>
  <div class="snsw"><button data-cd="snm" data-k="pdk" aria-pressed="${!E&&!B}">PDK</button><button data-cd="snm" data-k="eff" aria-pressed="${E}">Eff.</button><button data-cd="snm" data-k="box" aria-pressed="${B}">Box</button></div>
  <div class="snlist">${rows||'<p class="note">Nessun giocatore delle rose in campo.</p>'}</div>`}
const F0=()=>({src:"",cr:0,min:0,mav:1,r:"GFC",eta:0,nba:"",dt:""});
function stNotti(){const o=oggiUS(),S=new Set();LIST.forEach(p=>p.g.forEach(x=>{if(x.d<=o)S.add(x.d)}));return[...S].sort()}
function stNotLab(v,NI){const n=NI.length;if(v>=n)return`tutta la stagione · ${n} notti`;const d=NI[n-v];return`${v===1?"ultima notte":"ultime "+v+" notti"} · dal ${+d.slice(8)}/${+d.slice(5,7)}`}
function stGioc(){if(!BDV.F)BDV.F=F0();const F=BDV.F,q=(BDV.f.q||"").toLowerCase(),own=ownerOf(),BX=!!BDV.fbx,sr=BDV.srt||{k:"pdk",d:-1};
  const lib=new Set(roseBase()&&effK()<=NREG?liberi().map(o=>o.n):[]);
  const NI=stNotti(),Nn=NI.length,v=Math.max(1,Math.min(Nn,BDV.fnot||Nn)),d0=Nn?NI[Nn-v]:"",full=v>=Nn;
  let L=LIST.filter(o=>o.g.length);
  if(F.src==="sq")L=L.filter(o=>own(o.n));else if(F.src==="fa")L=L.filter(o=>!own(o.n));
  if(F.r!=="GFC")L=L.filter(o=>F.r.includes(o.r));if(F.eta)L=L.filter(o=>o.age!=null&&o.age<F.eta);if(F.nba)L=L.filter(o=>o.nba===F.nba);if(F.dt)L=L.filter(o=>own(o.n)===F.dt);
  if(q)L=L.filter(o=>(o.n+" "+o.nba+" "+nbaN(o.nba)).toLowerCase().includes(q));
  const S=o=>{let g=o.g.filter(x=>x.d>=d0);if(F.min&&!F.mav)g=g.filter(x=>(+x.min||0)>=F.min);const n=g.length;if(!n)return null;const mn=g.reduce((a,x)=>a+(+x.min||0),0),pk=g.reduce((a,x)=>a+x.v,0),sum=k=>g.reduce((a,x)=>a+(+x[k]||0),0)/n;
    let cr=null;if(full)cr=trendP(o);else if(n>=2&&o.g.length>=4&&o.avg>0)cr=(pk/n/o.avg-1)*100;
    return{pg:n,min:mn/n,pdk:pk/n,eff:mn?pk/mn:null,cr,pt:sum("pts"),rb:sum("reb"),as:sum("ast"),st:sum("stl"),bl:sum("blk"),tp:sum("tpm"),val:val(o.n),q:o.q}};
  let D=L.map(o=>({o,s:S(o)})).filter(x=>x.s);if(F.min&&F.mav)D=D.filter(x=>x.s.min>=F.min);if(F.cr)D=D.filter(x=>x.s.cr>0);
  D.sort((a,b)=>((a.s[sr.k]??-1e9)-(b.s[sr.k]??-1e9))*sr.d||b.s.pdk-a.s.pdk);const tot=D.length;D=D.slice(0,BDV.flim||150);
  const n1=x=>(Math.round(x*10)/10).toLocaleString("it-IT",{minimumFractionDigits:1});
  const cols=BX?[["pg","PG"],["pt","PT"],["rb","RB"],["as","AS"],["st","ST"],["bl","BL"],["tp","3P"],["pdk","PDK"]]:[["pg","PG"],["min","Min"],["pdk","PDK"],["eff","Eff."],["cr","Cresc."],["q","List."]];
  const cell=(k,s)=>k==="pdk"?`<td class="fapdk">${pdkBx(s.pdk)}</td>`:k==="eff"?`<td>${effC(s.eff)}</td>`:k==="cr"?`<td class="fagr ${s.cr==null?"":s.cr>=0?"up":"dn"}">${s.cr==null?"—":(s.cr>=0?"▲ +":"▼ −")+Math.abs(Math.round(s.cr))+"%"}</td>`:k==="pg"||k==="q"?`<td>${s[k]}</td>`:`<td>${n1(s[k])}</td>`;
  const rows=D.map(({o,s},i)=>{const t=own(o.n),li=lib.has(o.n),aperto=BDV.fa&&BDV.fa.n===o.n&&BDV.fa.st;
    return`<tr class="farow${aperto?" cdfaon":""}" data-cd="pl" data-n="${H(o.n)}"><td class="fark">${i+1}</td><td class="fanm"><b>${H(fShort(o.n))}</b><small>${t?`<span class="cdtl">${badgeT(t)}</span>${TM[t].nick}`:'<i class="cdfa">FA</i>'} · ${RS[o.r]} · ${H(o.nba)} · ${o.age}</small>${li?`<button class="cdfab" data-cd="fachiama" data-n="${H(o.n)}" data-st="1" aria-expanded="${!!aperto}">🔨 Asta</button>`:""}</td>${cols.map(([k])=>cell(k,s)).join("")}</tr>${aperto?`<tr class="cdfatr"><td colspan="${cols.length+2}">${vChiama(o.n)}</td></tr>`:""}`}).join("");
  const ch=(k,val0,lab,on)=>`<button class="fach" data-cd="ff" data-k="${k}" data-v="${val0}" aria-pressed="${on}">${on?"✓ ":""}${lab}</button>`;
  const fN=(F.src?1:0)+(F.cr?1:0)+(F.min?1:0)+(F.r!=="GFC"?1:0)+(F.eta?1:0)+(F.nba?1:0)+(F.dt?1:0);
  const NBA=Object.keys(TV.teams).sort(),cal=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const pf=d=>d?`${+d.slice(8)}/${+d.slice(5,7)}`:"—";
  return`<button class="gback" data-cd="stat" data-k="">‹ Statistiche</button>${HDR("Giocatori",`<em>${tot} giocatori</em>`)}
  <div class="faqrow"><input class="vtq cdq" type="search" placeholder="🔍 Cerca giocatore o squadra NBA" autocomplete="off" aria-label="Cerca giocatore" value="${H(BDV.f.q||"")}"><button class="csgo" data-cd="ff" data-k="src" data-v="${F.src==="fa"?"":"fa"}" aria-pressed="${F.src==="fa"}">${F.src==="fa"?"✓ ":""}Free agent</button></div>
  <div class="fabar"><button class="perbtn" data-cd="fnot0"><span>Periodo</span><b>${cal}${pf(d0)} → ${pf(NI[Nn-1])}</b></button><button class="fafil${fN?" on":""}" data-cd="fopen" aria-expanded="${!!BDV.fopen}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Filtri${fN?` <i>${fN}</i>`:""}</button></div>
  ${Nn?`<div class="fanot"><span>Ultime notti</span><input type="range" min="1" max="${Nn}" step="1" value="${v}" data-cfr="not" aria-label="Ultime notti da considerare" style="--gv:${Math.round((v-1)/Math.max(1,Nn-1)*100)}%"><b id="cdnotv">${stNotLab(v,NI)}</b></div>`:""}
  ${BDV.fopen?`<div class="fapan"><div class="fapl">Origine</div><div class="fapr">${[["","Tutti"],["sq","Solo nelle rose"],["fa","Solo free agent"]].map(([x,l])=>ch("src",x,l,F.src===x)).join("")}</div>
  <div class="fapl">Crescita</div><div class="fapr">${ch("cr","1",full?"Solo in crescita (ultime 4 partite)":"Solo in crescita nel periodo scelto",!!F.cr)}</div>
  <div class="fapl">Minutaggio minimo</div><div class="fapr famin"><input type="range" min="0" max="40" step="1" value="${F.min}" data-cfr="min" aria-label="Minuti minimi per partita"><b id="cdminv">${F.min?`almeno ${F.min} min${F.mav?" di media":""}`:"tutte le partite"}</b></div><div class="fapr">${ch("mav","1","Conta la media minuti del periodo (non le singole partite)",!!F.mav)}</div>
  <div class="fapl">Ruoli</div><div class="fapr">${[["G","Guardie"],["F","Ali"],["C","Centri"]].map(([x,l])=>ch("r",x,l,F.r.includes(x))).join("")}</div>
  <div class="fapl">Età</div><div class="fapr"><label class="grsel faetasel"><select data-cfs="eta" aria-label="Età"><option value="0">Tutte le età</option>${[21,22,23,24,25,27,30].map(x=>`<option value="${x}"${F.eta===x?" selected":""}>Sotto i ${x} anni</option>`).join("")}</select></label></div>
  <div class="fapl">Squadra</div><div class="fapr two"><label class="grsel"><span>NBA</span><select data-cfs="nba"><option value="">Tutte</option>${NBA.map(x=>`<option value="${x}"${x===F.nba?" selected":""}>${H(nbaN(x))}</option>`).join("")}</select></label><label class="grsel"><span>Lega Bot</span><select data-cfs="dt"><option value="">Tutte</option>${ORD.map(t=>`<option value="${t}"${t===F.dt?" selected":""}>${TM[t].nick}</option>`).join("")}</select></label></div>
  <button class="fareset" data-cd="freset">Azzera i filtri</button></div>`:""}
  <div class="fbxrow"><span class="fbxt"><button data-cd="fbx" data-k="1" aria-pressed="${BX}">Box</button><button data-cd="fbx" data-k="0" aria-pressed="${!BX}">PDK</button></span>${BX?'<span class="fbxm">Stats medie a partita</span>':""}</div>
  <div class="tbl-wrap"><table class="fatbl${BX?" fabxt":""}"><thead><tr><th>#</th><th>Giocatore</th>${cols.map(([k,l])=>`<th class="fasrt${sr.k===k?" on":""}" data-cd="srt" data-k="${k}" role="button">${l}${sr.k===k?(sr.d<0?" ▼":" ▲"):""}</th>`).join("")}</tr></thead><tbody>${rows||`<tr><td colspan="${cols.length+2}" class="note">Nessun giocatore con questi filtri.</td></tr>`}</tbody></table></div>
  ${tot>D.length?`<button class="cdbtn alt" data-cd="fmore">Mostra altri (${tot-D.length})</button>`:""}
  <p class="note">Medie a partita del periodo scelto (NBA, stagione ${H(G.cfg.season)}). <b>List.</b> = quotazione di listone. <b>🔨 Asta</b> sui free agent: dichiari chi svincoli e la tua offerta, poi i GM bot rilanciano o mettono X.</p>`}
function stSqPick(){return`<button class="gback" data-cd="stat" data-k="">‹ Statistiche</button>${HDR("Squadre",`<em>scegli una squadra</em>`)}<div class="sqpklist">${ORD.map(t=>{const c=TM[t];return`<div class="sqpk" data-cd="stt" data-t="${t}" role="button" tabindex="0"><span class="sqpkw" style="--tc:${c.bg}">${badgeT(t)}</span><span class="sqpkn"><b>${c.nick}</b><small>${c.city}</small></span><i>›</i></div>`}).join("")}</div><div style="height:22px"></div>`}
function stSquadra(t){if(!roseBase())return needRose();{const h=origSq(t);if(h)return h}const c=TM[t],kc=kNow();let k=BDV.stk||kc;k=Math.max(k0(),Math.min(NT,k));const W=week(k),R=roseAt(k)[t],tc=`style="--tc:${c.bg}"`;
  const pj=proiez(k,t,W),st=classifica().find(x=>x.t===t);let ng=0;R.forEach(n=>sett(n,W).forEach(y=>{if(y&&y.st!=="P")ng++}));
  const inj=(infermeria(kc)[t]||[]).length;let sn=0,sp=0;R.forEach(n=>{const o=PL[n];if(!o)return;const v=o.g.map(x=>x.v);if(v.length>=5){sn+=v.slice(-4).reduce((a,b)=>a+b,0)/4;const pr=v.slice(0,-4);sp+=pr.reduce((a,b)=>a+b,0)/pr.length}});const tp=sp?(sn/sp-1)*100:null,tcl=tp==null?"":tp>=1?"up":tp<=-1?"dn":"";
  let rec=null;for(let j=k0();j<=NT;j++){const Wj=week(j);if(!Wj.closed)continue;const p=pairs(j).find(x=>x.includes(t));if(!p)continue;const v=squadra(j,t,Wj).score,o=p[0]===t?p[1]:p[0];if(!rec||v>rec.v)rec={v,j,o}}
  const hero=`<div class="pvh pvv4" ${tc}><div class="pvt"><div class="pvn"><span class="pvbx ${st.n&&pj!=null&&pj>=st.pf/st.n?"up":"dn"}"><b>${pj==null?"—":Math.round(W.closed?squadra(k,t,W).score:pj)}</b><i></i></span></div><div class="pvx"><small>${W.closed?"Punteggio":"Previsione"} · turno ${kL(k)}</small><p class="pvs">${W.closed?"turno chiuso":`<strong>${ng}</strong> partite NBA nel turno`} · conta la migliore di ogni giocatore</p></div></div></div>`;
  const k3=`<div class="esqk esqk3" ${tc}><div class="${inj?"bad":""}"><small>Infortunati</small><b>${inj}</b><em>${inj?"in infermeria":"tutti disponibili"}</em></div><div><small>Partite turno</small><b>${ng}</b><em>T${kL(k)} · ${dIt(W.start)}–${dIt(W.end)}</em></div><div class="${tcl}"><small>Trend squadra</small><b>${tp==null?"—":(tp>=1?"▲ +":tp<=-1?"▼ −":"= ")+(Math.round(Math.abs(tp)*10)/10).toLocaleString("it-IT")+"%"}</b><em>ultime 4 partite</em></div></div>`;
  const k2=`<div class="esqk esqk2" ${tc}><div><small>Media a turno</small><b>${st.n?f1(st.pf/st.n):"—"}</b><em>${st.n} turni giocati</em></div><div><small>Record a turno</small><b><span class="rcbx">${rec?f1(rec.v):"—"}</span></b><em>${rec?`turno ${kL(rec.j)} · vs ${TM[rec.o].nick}`:"nessun turno chiuso"}</em></div></div>`;
  const ps=R.slice().sort((a,b)=>((PL[b]||{}).avg??-99)-((PL[a]||{}).avg??-99)),GG3={};ps.forEach(n=>GG3[n]=sett(n,W).filter(y=>y&&y.st!=="P"));const nmax=Math.max(1,...ps.map(n=>GG3[n].length));
  const rows=ps.map(n=>`<tr class="plink" data-cd="pl" data-n="${H(n)}"><td class="pnm">${H(n)} <span class="plgo">›</span><small>${H(PL[n].nba)}</small></td>${Array.from({length:nmax},(_,i)=>{const y=GG3[n][i];return`<td class="gcell">${y?(y.v!=null?`<span class="gv ${lvl(y.v)}${y.lv?" gvlive":""}">${f1(y.v)}</span>`:`<span class="gv na">${y.fin?"NG":"—"}</span>`)+`<small class="gd">${H(y.opp)}</small>`:""}</td>`}).join("")}</tr>`).join("");
  return`<button class="gback esqback" data-cd="stat" data-k="sq">‹ Squadre</button><div class="chips">${ORD.map(x=>`<button class="chip" data-cd="stt" data-t="${x}" aria-pressed="${x===t}">${badgeT(x)}${TM[x].nick}</button>`).join("")}</div>
  <div class="esqhead" style="background:linear-gradient(115deg,${c.bg} 0%,color-mix(in srgb,${c.bg} 60%,#000) 100%);color:#fff;border-bottom:4px solid ${c.trim}">${badgeT(t)}<div class="esqt"><small>${c.name}</small><h3>${c.nick}</h3></div></div>
  <div class="esqs v4">${hero}${k3}${k2}</div>
  <div class="drnav"><button data-cd="stk" data-d="-1" ${k<=k0()?"disabled":""}>‹</button><div><b>Turno ${kL(k)}</b><small>${nn(W)}</small></div><button data-cd="stk" data-d="1" ${k>=NT?"disabled":""}>›</button></div>
  <div class="tbl-wrap esqwrap"><table class="ptbl esqtbl esqg"><thead><tr><th>Giocatore</th>${Array.from({length:nmax},(_,i)=>`<th class="gcol"><b>${i+1}ª</b></th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`}

/* ============ DRAFT ============ */
function roseTab(R,B){return`<div class="cdrose">${ORD.map(t=>{const L=R[t]||[];return`<div class="cdrs${t===ME?" me":""}" style="--tc:${TM[t].bg}"><div class="cdrsh">${lg(t,"s")}<b>${TM[t].nick}${t===ME?" · tu":""}</b>${B?`<em>${B[t]} cr · ${NROSA-L.length} posti</em>`:""}</div>${["G","F","C"].map(r=>`<div class="cdrsr"><i>${RS[r]}</i>${L.filter(x=>PL[x[0]]&&PL[x[0]].r===r).map(x=>`<span>${H(nomeB(x[0]))}${x[1]!=null?` <b>${x[1]}</b>`:""}</span>`).join("")}</div>`).join("")}</div>`}).join("")}</div>`}
function prezziTab(){const P=prezzi();const L=dPool().sort((a,b)=>P[b.n]-P[a.n]).slice(0,30);return`<h4 class="drplh">I più cari (stima con ${N} squadre)<span></span></h4><div class="cdnews">${L.map(o=>`<div class="cdnw"><span><b>${H(o.n)}</b> ${RS[o.r]} · ${H(o.nba)} · ${o.age} anni · VAL ${f1(val(o.n))}</span><em>~${P[o.n]} cr</em></div>`).join("")}</div>`}
function vDraft(){DS=G.ds;if(G.base)return`<div class="cdcta win"><b>Draft fatto</b><span>Le rose sono in gioco dal turno ${kL(k0())}. Ogni franchigia è partita con ${CASSA0} crediti in cassa.</span><button data-cd="tab" data-k="home">Vai alla Home ›</button></div>${roseTab(G.ds?G.ds.rose:Object.fromEntries(ORD.map(t=>[t,G.base[t].map(n=>[n,null])])),null)}`;
  if(DS&&!DS.done&&!DS.cur){dNext();dSave()}
  if(!DS)return`<div class="cdcta"><b>Draft a crediti · ${N} franchigie</b><span>${BUDGET} crediti a testa per ${NROSA} posti: 5 guardie, 5 ali, 3 centri (ogni turno giocano i 10 migliori 4-4-2, gli altri 3 vanno in tribuna). A turno ogni squadra chiama un giocatore e parte l'asta da 1 credito: i bot rilanciano da soli fino al loro prezzo massimo segreto (valore del giocatore per il loro carattere, crediti che restano, scarsità del ruolo). Tu rilanci con i tasti o lasci. I crediti che avanzano alla fine si perdono: dopo il draft ognuno ha ${CASSA0} crediti in cassa.</span><span class="cdtu">${lg(ME,"s")} Giochi con i <b>${TM[ME].name}</b></span><button data-cd="dstart">Inizia il draft ›</button></div>${vHomeInfo()}${prezziTab()}`;
  if(DS.done)return`<div class="cdcta win"><b>Draft finito!</b><span>Tutte le ${N} rose sono complete. I crediti avanzati si perdono e ogni franchigia riceve ${CASSA0} crediti in cassa; la lega parte dal turno in corso.</span><button data-cd="dfine">Inizia il campionato ›</button></div>${roseTab(DS.rose,DS.bud)}<div class="cdrow2"><button class="cdbtn alt" data-cd="dundo">Annulla l'ultima</button><button class="cdbtn alt" data-cd="dreset">Rifai il draft da capo</button></div>`;
  const c=DS.cur;let top="";
  if(c&&c.chiama===ME){const pres=dPres(),fr=BDV.dr||"",av=dPool().filter(o=>!pres.has(o.n)&&dNeed(ME,o.r)&&(!fr||o.r===fr)).sort((a,b)=>prezzi()[b.n]-prezzi()[a.n]).slice(0,80);
    top=`<div class="cdauc"><b>Tocca a te chiamare un giocatore</b><small>Scegli chi mettere all'asta (si parte da 1 credito). Ti mancano: ${["G","F","C"].map(r=>`${RN[r]} ${DQ[r]-DS.rose[ME].filter(x=>PL[x[0]].r===r).length}`).join(" · ")} · hai ${DS.bud[ME]} cr (massimo ${dCap(ME)} su un giocatore)</small></div>
    <div class="cdfil"><label class="cdsel"><select data-bdf="dr">${[["","Tutti i ruoli"],["G","Guardie"],["F","Ali"],["C","Centri"]].map(([v,l])=>`<option value="${v}"${fr===v?" selected":""}>${l}</option>`).join("")}</select></label></div>
    <div class="cdlist">${av.map(o=>`<button class="cdrow" data-cd="dcall" data-n="${H(o.n)}"><span class="cdj">${maglia("FA",o.n)}</span><span class="cdnm"><b>${H(o.n)}${injOut2(o.n)?" 🚑":""}</b><small>${RS[o.r]} · ${H(o.nba)} · ${o.age} anni · media ${f1(o.avg)} · valore ${Math.round(o.D)}${vDelta(o.n)}</small></span><span class="pdkx ${lvl(val(o.n))}"><b>${f1(val(o.n))}</b></span><span class="cdv">~${prezzi()[o.n]}<small>cr</small></span></button>`).join("")}</div>`}
  else if(c&&c.n){const o=PL[c.n],can=c.lead!==ME&&dNeed(ME,o.r)&&dCap(ME)>c.p&&dSlots(ME)>0,mx=dCap(ME);
    top=`<div class="cdauc live"><small>All'asta · chiamato dai ${TM[c.da].nick}</small><div class="cdauch"><span class="cdj big">${maglia("FA",c.n)}</span><div><b>${H(c.n)}</b><small>${RN[o.r]} · ${H(nbaN(o.nba))} · ${o.age} anni · media ${f1(o.avg)} · VAL ${f1(val(c.n))} · dinastia ${Math.round(o.D)} · stima ~${prezzi()[c.n]} cr</small></div></div>
    <div class="cdsteps">${(c.steps||[]).map(([t,p])=>`<span>${lg(t,"s")}${TM[t].nick} <b>${p}</b></span>`).join("")}</div>
    <div class="cdlead">${lg(c.lead)}<b>${c.p} crediti</b><small>offerta più alta: ${TM[c.lead].name}</small></div>
    ${c.lead===ME?`<div class="cdbids"><button data-cd="dok">Aggiudicato a te per ${c.p} ✔</button></div><small class="cdhint">Nessun bot rilancia oltre ${c.p}.</small>`:can?`<div class="cdbids">${[1,2,5,10].filter(x=>c.p+x<=mx).map(x=>`<button data-cd="dbid" data-v="${c.p+x}">${c.p+x}<small>+${x}</small></button>`).join("")}<input type="number" class="cdin" id="bddbid" min="${c.p+1}" max="${mx}" placeholder="${c.p+1}–${mx}"><button data-cd="dbidv">Offri</button></div><button class="cdbtn alt" data-cd="dpass">Lascio ai ${TM[c.lead].nick} per ${c.p}</button>`:`<button class="cdbtn" data-cd="dpass">Avanti (non puoi offrire)</button>`}</div>`}
  const ult=DS.log.slice(-6).reverse(),fatti=ORD.reduce((a,t)=>a+DS.rose[t].length,0);
  return`${top}${ult.length?`<div class="cdnews">${ult.map(([n,t,p])=>`<div class="cdnw">${lg(t,"s")}<span><b>${H(n)}</b> ai ${TM[t].nick} per <b>${p}</b></span></div>`).join("")}</div>`:""}
  <p class="note">${fatti}/${NROSA*N} giocatori assegnati.</p>${roseTab(DS.rose,DS.bud)}<div class="cdrow2"><button class="cdbtn alt" data-cd="dfill">Completa in automatico</button><button class="cdbtn alt" data-cd="dundo">Annulla l'ultima</button><button class="cdbtn alt" data-cd="dreset">Ricomincia</button></div>`}

/* ============ REGOLAMENTO ============ */
function vReg(){return`<div class="drrs cdreg"><h4>Lega Bot · regolamento</h4>${regLega()}
<p><b>Cos'è</b>: il Dreamers giocato da solo contro i GM bot, con i giocatori e le partite vere della NBA. Ogni salvataggio è una dinastia: si gioca stagione dopo stagione con le stesse franchigie, i premi di fine anno e la sala trofei.</p>
<p><b>Franchigie</b>: da 4 a 16, sempre in numero pari, scelte quando crei la lega. Tu ne guidi una, le altre i GM bot: ognuno ha il suo carattere (progetto vincente o ricostruzione, gusti di ruolo, amore per le stelle, forma del momento, età, voglia di spendere e di fare mercato, propensione alle trade speciali).</p>
<p><b>Draft a crediti</b>: ${BUDGET} crediti a testa per ${NROSA} posti (5 guardie, 5 ali, 3 centri). A turno ogni squadra chiama un giocatore, l'asta parte da 1 credito. I crediti che avanzano a fine draft si perdono; dopo il draft ogni franchigia ha ${CASSA0} crediti in cassa. La lega parte dal turno in corso (o dal prossimo, se quello in corso è già iniziato).</p>
<p><b>Turni e punteggio</b> (come Dreamers): i turni del Dreamers originale. Ogni giocatore vale il suo MIGLIOR PDK del turno (formula Dunkest). Titolari 4 guardie, 4 ali, 2 centri: il migliore è capitano ×1,5, dal 2° al 6° pieni, dal 7° al 10° metà; tra i 5 in campo almeno un centro, un'ala e una guardia. Chi non ha partite nel turno vale la sua media PDK; chi ha partite ma non gioca vale 0. Gli altri 3 in tribuna.</p>
<p><b>Classifica e playoff</b>: sfide dirette a girone all'italiana fino al turno ${kL(NREG)}; vittoria a chi fa di più (a parità chi gioca in casa). Le squadre sono sempre pari. Con 4 o 6 squadre si gioca solo la regular season (fino all'ultimo turno) e vince la prima. Da 8 in su le prime 8 vanno ai playoff come in Dreamers (tabellone 1ª-4ª per il titolo, 5ª-8ª per il 5° posto), serie al meglio delle 5: fase 1 semifinali, fase 2 finali; chi arriva dal 9° posto in giù resta fuori e si gioca le ultime posizioni in tabelloni propri. Il campione è chi vince la finale del tabellone 1ª-4ª.</p>
<p><b>Free agent</b>: per chiamare un free agent si pagano ${COMM} crediti di commissione più l'offerta; offerta minima = quotazione di listone arrotondata per difetto; prima di offrire si dichiara chi si svincola. Chiamata entro le 17:00: l'asta chiude alle 20:30 dello stesso giorno; dopo le 17: alle 20:30 del giorno dopo. Tutti i GM rilanciano o mettono X. Un giocatore non può essere insieme all'asta e in una trade speciale.</p>
<p><b>Trade speciali</b>: 30 (${SP[30].dur} turni, ${SP[30].cr} cr), 40 (${SP[40].dur} turni, ${SP[40].cr} cr), 50 (tutta la stagione, ${SP[50].cr} cr). Entra un free agent, chi esce resta in rosa ma non gioca fino alla scadenza; finita la speciale la rosa torna a ${NROSA} con uno svincolo.</p>
<p><b>Scambi</b>: stessi valori del calcolatore Dreamers (aggiornati la domenica); ogni giocatore che esce deve tornare con uno dello stesso ruolo, i crediti servono a pareggiare. I GM bot pensano alla loro franchigia: chiedono un vantaggio dal −5% al +10% secondo progetto, classifica, momento della stagione, cassa e gusti (chi ha bisogno di crediti svende un po', chi è in corsa da metà anno paga di più un giocatore pronto e lascia un giovane sotto prezzo). Coefficiente giovani 🌱: chi è al 1° o 2° anno NBA e già produce vale più del valore Dreamers, nel draft e negli scambi. Prezzi del draft: più squadre ci sono, più costano le stelle.</p>
<p><b>Premi di fine anno</b>: regular season (più crediti a chi arriva dietro) e playoff per piazzamento finale; la tabella con i premi di questa lega è in cima. Con la stagione NBA nuova la dinastia riparte con le rose di fine anno e le casse.</p></div>`}

/* ============ LIVE: ogni minuto rilegge i dati live dell'app e ridisegna ============ */
let LTIMER=null;
let QTIMER=null,QSIG="";
/* ogni 2 secondi: escono i messaggi in coda (ognuno coi suoi tempi) e si aggiorna il «sta scrivendo…» */
function qKick(){if(QTIMER)return;QTIMER=setInterval(()=>{if(cur!=="bdream"){clearInterval(QTIMER);QTIMER=null;return}if(!G||!G.base||!ME)return;let ch=false;try{ch=qFlush()}catch(e){}const sig=BDV.tab==="chat"&&BDV.th&&!BDV.pl&&!BDV.sq?String(typing(BDV.th)||""):"";if(!ch&&sig===QSIG)return;QSIG=sig;if(ch)gSave();
  const a=document.activeElement,isIn=a&&a.id==="bdchin",v=isIn?a.value:null;if(BDV.comp||(a&&a.closest&&a.closest(".bdroom")&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&!isIn))return;
  const y=scrollY,bot=innerHeight+scrollY>=document.body.scrollHeight-140;BDV.scrollChat=bot;render();if(!(bot&&BDV.tab==="chat"&&BDV.th))scrollTo(0,y);setTimeout(()=>{BDV.scrollChat=undefined},60);
  if(isIn){const n=document.getElementById("bdchin");if(n){n.value=v;try{n.focus({preventScroll:true});n.setSelectionRange(v.length,v.length)}catch(e){}}}},2000)}
function liveKick(){qKick();if(LTIMER)return;LTIMER=setInterval(()=>{if(cur!=="bdream"){clearInterval(LTIMER);LTIMER=null;return}const s0=SIG;try{rebuild()}catch(e){}let cc=false;try{if(G&&G.base&&ME)cc=chatTick()}catch(e){}if((SIG!==s0||cc)&&!document.querySelector(".bdroom input:focus,.bdroom select:focus")&&!BDV.comp){const y=scrollY,bot=innerHeight+scrollY>=document.body.scrollHeight-80;BDV.scrollChat=bot;render();if(!(bot&&BDV.tab==="chat"&&BDV.th))scrollTo(0,y);BDV.scrollChat=undefined}},60000)}

/* ============ AZIONI ============ */
const rr=(top)=>{const y=scrollY;render();scrollTo(0,top?0:y)};
/* il bot "sta scrivendo…" e poi risponde */
function botScrive(th,fn){BDV.typing=th;BDV.scrollChat=true;setTimeout(()=>{BDV.typing=null;try{fn()}catch(e){console.error(e)}gSave();if(cur==="bdream"){BDV.scrollChat=true;rr(false)}},900+Math.floor(Math.random()*900))}
function toastHtml(){const C=CH();let best=null;Object.keys(C.th).forEach(th=>{if(BDV.tab==="chat"&&BDV.th===th)return;const s=C.seen[th]||0;(C.th[th]||[]).forEach(m=>{if(m.f!==ME&&m.f!=="sys"&&m.ts>s&&m.ts>(BDV.toastTs||0)&&(!best||m.ts>best.m.ts))best={th,m}})});
  if(!best||Date.now()-best.m.ts>10*60000&&BDV.toastTs)return"";if(BDV.toastOff===best.m.ts)return"";BDV.toastTs=best.m.ts;return`<div class="bdtoast" data-ts="${best.m.ts}" data-cd="cht" data-t="${best.th}" role="button"><span class="bdav">${badgeT(best.m.f)}</span><div><b>${best.th==="GRP"?"Gruppo · ":""}${TM[best.m.f].nick}</b><small>${H(plain(best.m.k==="poster"?"📋 Locandina del turno":best.m.txt||"🔁 Proposta di scambio")).slice(0,80)}</small></div></div>`}
document.addEventListener("input",e=>{if(cur!=="bdream")return;const t=e.target;
  if(t.classList.contains("bdhq")){BDV.hq=t.value;const r=document.getElementById("bdhres");if(r)r.innerHTML=hCerca(t.value);return}
  if(t.classList.contains("bdfaq")){BDV.faq=t.value;clearTimeout(BDV._fq);BDV._fq=setTimeout(()=>{rr(false);const x=document.querySelector(".bdfaq");if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},350);return}
  if(t.classList.contains("cdq")&&t.classList.contains("vtq")){BDV.f.q=t.value;clearTimeout(BDV._sq);BDV._sq=setTimeout(()=>{rr(false);const x=document.querySelector(".bdroom .vtq");if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},350);return}
  if(t.dataset.bdn){if(BDV.nl){BDV.nl.n=Math.max(4,Math.min(16,Math.round(+t.value/2)*2));BDV.nl.auto=true}rr(false);return}
  const fr=t.closest("[data-cfr]");if(fr){const v=+fr.value;if(fr.dataset.cfr==="not"){const NI=stNotti(),l=document.getElementById("cdnotv");fr.style.setProperty("--gv",Math.round((v-1)/Math.max(1,NI.length-1)*100)+"%");if(l)l.textContent=stNotLab(v,NI)}else{const l=document.getElementById("cdminv");if(l)l.textContent=v?`almeno ${v} min`:"tutte le partite"}}});
document.addEventListener("keydown",e=>{if(cur!=="bdream"||e.key!=="Enter")return;if(e.target&&e.target.id==="bdchin"){e.preventDefault();const b=document.querySelector(".bdwin [data-cd=chsend]");if(b)b.click()}});
document.addEventListener("change",e=>{if(cur!=="bdream")return;const t=e.target,fs=t.closest("[data-cfs]"),fr=t.closest("[data-cfr]"),bf=t.closest("[data-bdf]");
  if(bf){BDV[bf.dataset.bdf]=bf.value;rr(false);return}
  if(fs||fr){if(!BDV.F)BDV.F=F0();if(fs)BDV.F[fs.dataset.cfs]=fs.dataset.cfs==="eta"?+fs.value:fs.value;else if(fr.dataset.cfr==="not")BDV.fnot=+fr.value;else BDV.F.min=+fr.value;BDV.fa=null;rr(false)}});
document.addEventListener("click",e=>{if(cur!=="bdream")return;const b=e.target.closest("[data-cd]");if(!b||!b.closest(".bdroom")){if(BDV.gm){BDV.gm=0;rr(false)}return}const d=b.dataset,a=d.cd;let top=true;BDV.msg=null;
  if(a==="gmenu"){BDV.gm=!BDV.gm;rr(false);return}
  if(a==="gmgo"){BDV.gm=0;BDV.tab="gest";BDV.gs=d.k;BDV.open=null;BDV.pl=null;BDV.fa=null;BDV.spn=null;BDV.sq=null;BDV.tvIn=0;rr(true);return}
  BDV.gm=0;
  if(a==="exit"){cur="home";try{document.body.classList.remove("bdchatbg");document.documentElement.classList.remove("bdchatbg")}catch(e){}if(SV().list.length)BDV.tab="salvi";BDV.pl=null;BDV.open=null;BDV.sq=null;BDV.th=null;try{document.body.classList.remove("dreamfs");document.documentElement.classList.remove("dreamfs")}catch(_){}render();scrollTo(0,0);return}
  if(a==="reload"){try{gSave();const o={};Object.keys(BDV).forEach(k=>{if(["typing","toastTs","msg","scrollChat"].includes(k))return;try{const j=JSON.stringify(BDV[k]);if(j&&j.length<20000)o[k]=BDV[k]}catch(e){}});sessionStorage.setItem("bd_reload",JSON.stringify({t:Date.now(),y:scrollY,o}));if(window.__dlSave)window.__dlSave()}catch(e){}b.classList.add("spin");setTimeout(()=>location.reload(),350);return}
  if(a==="trs"){BDV.trs=d.k;top=false}else if(a==="ms"){if(d.k==="fa")BDV.tab="fa";else{BDV.tab="merc";BDV.ms=d.k}top=false}else if(a==="cassa"){BDV.ct=d.t;BDV.sq=null;BDV.tab="cassa"}
  else if(a==="otool"){try{if(d.k==="trend"){TRN.from="bdream";cur="trend";render();scrollTo(0,0)}else if(d.k==="cup"){window.BD_RET=Date.now();cur="effcup";render();scrollTo(0,0)}else{window.BD_RET=0;cur="efficienza";render();const x=document.querySelector("[data-colgo]");if(x)x.click();window.BD_RET=Date.now()}}catch(e){console.error(e)}return}
  else if(a==="gs"){BDV.gs=d.k;top=false}else if(a==="gt"){BDV.gt=d.t;top=false}else if(a==="greg"){BDV.tab="gest";BDV.gs="reg";BDV.open=null;BDV.pl=null;BDV.sq=null}
  else if(a==="tab"){if(d.k!=="tv")BDV.tvIn=0;if(d.k==="stat"&&BDV.tab==="stat")BDV.stat="";if(d.k==="chat"&&BDV.tab==="chat")BDV.th=null;BDV.tab=d.k;BDV.open=null;BDV.pl=null;BDV.fa=null;BDV.spn=null;BDV.sq=null}
  else if(a==="hpg"){BDV.hpg=+d.k;top=false}
  else if(a==="hd"){const D=notti(),i=D.indexOf(BDV.hd)+ +d.d;if(D[i])BDV.hd=D[i];top=false}
  else if(a==="hk"){BDV.hk=Math.max(k0(),Math.min(NT,(BDV.hk||kNow())+ +d.d));top=false}
  else if(a==="hso"){const R=hRighe(BDV.hd||oggiUS()),own=ORD.filter(t=>R.some(x=>x.t===t));if(!own.length)return;const i=own.indexOf(BDV.hso);BDV.hso=own[(i+1)%own.length];top=false}
  else if(a==="hsoall"){BDV.hso=null;top=false}
  else if(a==="ij"){BDV.ij=BDV.ij===d.t?null:d.t;top=false}
  else if(a==="team"){BDV.sq=d.t;BDV.sqkit=null;BDV.sqk=null;BDV.pl=null;BDV.open=null}
  else if(a==="sqx"){BDV.sq=null;BDV.sqkit=null}
  else if(a==="sqkit"){const k=Math.max(k0(),Math.min(NT,BDV.sqk||kNow())),p=pairs(k).find(x=>x.includes(BDV.sq)),c0=BDV.sqkit||(p&&p[1]===BDV.sq?"T":"C");BDV.sqkit=c0==="T"?"C":"T";top=false}
  else if(a==="sqk"){BDV.sqk=Math.max(k0(),Math.min(NT,(BDV.sqk||kNow())+ +d.d));top=false}
  else if(a==="sqk0"){BDV.sqk=null;top=false}
  else if(a==="svnew"){svNuovo();BDV.tab="home";BDV.nl=null;BDV.msg={ok:1,t:`Nuova dinastia creata: <b>${H(SAVE.nome)}</b>. Scegli quante squadre e chi guidare.`}}
  else if(a==="svgo"){usaSalvo(d.id);BDV.tab="home";BDV.nl=null;LASTSIM=0;if(SAVE)BDV.msg={ok:1,t:`Stai giocando: <b>${H(SAVE.nome)}</b>.`}}
  else if(a==="svren"){const x=SV(),y=x.list.find(z=>z.id===d.id);if(!y)return;const n=prompt("Nome del salvataggio",y.nome);if(!n||!n.trim())return;y.nome=n.trim().slice(0,40);ls(LD_SAVES,x);if(SAVE&&SAVE.id===y.id)SAVE.nome=y.nome;top=false}
  else if(a==="svdel"){const x=SV(),y=x.list.find(z=>z.id===d.id);if(!y||!confirm(`Eliminare «${y.nome}»? La dinastia (draft, stagioni, cassa e trofei) si cancella per sempre.`))return;try{localStorage.removeItem(gKey(y.id))}catch(_){}x.list=x.list.filter(z=>z.id!==y.id);if(x.cur===y.id)x.cur=null;ls(LD_SAVES,x);if(SAVE&&SAVE.id===y.id)usaSalvo(null);top=false}
  else if(a==="nln"){BDV.nl.n=Math.max(4,Math.min(16,Math.round((BDV.nl.n+ +d.d)/2)*2));BDV.nl.auto=true;top=false}
  else if(a==="nlio"){const C=BDV.nl;if(C.sel.includes(d.t))C.auto=true;C.io=d.t;C.sel=C.sel.filter(t=>t!==d.t);top=false}
  else if(a==="nlt"){const C=BDV.nl,i=C.sel.indexOf(d.t);if(i>=0)C.sel.splice(i,1);else{C.sel.push(d.t);if(C.sel.length>C.n-1)C.sel.shift()}top=false}
  else if(a==="nlgo"){const C=BDV.nl;if(!C||!C.io||C.sel.length!==C.n-1||C.n%2)return;const T=[C.io,...C.sel].sort((x,y)=>hash(G.cfg.seed+"o"+x)-hash(G.cfg.seed+"o"+y));G.cfg.teams=T;G.cfg.io=C.io;G.cfg.n=T.length;setOrd();prezzi.c=null;SC=null;RC={};POC=null;gSave();BDV.nl=null;BDV.tab="draft";BDV.tr={b:BOT[0],dai:[],ricevi:[]};BDV.msg={ok:1,t:`Lega creata: ${N} franchigie, tu sei i <b>${TM[ME].name}</b>. Ora il draft.`}}
  else if(a==="wk"){BDV.k=Math.max(k0(),Math.min(NT,(BDV.k||kNow())+ +d.d));top=false}
  else if(a==="go"){BDV.k=+d.k;BDV.tab="turno"}
  else if(a==="open"){BDV.open=[+d.k,d.a,d.b];BDV.pl=null;BDV.sq=null}
  else if(a==="close"){BDV.open=null;BDV.tab="turno"}
  else if(a==="duk"){const[k]=BDV.open,k2=k+ +d.d;if(k2<k0()||k2>NT)return;const p=pairs(k2).find(p=>p.includes(BDV.open[1]));if(!p)return;BDV.open=[k2,p[0],p[1]]}
  else if(a==="campo"){if(BDV.open){const[k,x,y]=BDV.open;BDV.k=k;CAMPO(k,x,y)}return}
  else if(a==="pl"){BDV.pl=d.n;BDV.fa=null;BDV.spn=null}
  else if(a==="plx"){BDV.pl=null;BDV.fa=null;BDV.spn=null}
  else if(a==="stat"){BDV.stat=d.k;BDV.flim=null}
  else if(a==="stt"){BDV.stat="sqt";BDV.stt=d.t;BDV.stk=null}
  else if(a==="stk"){BDV.stk=Math.max(k0(),Math.min(NT,(BDV.stk||kNow())+ +d.d));top=false}
  else if(a==="snd"){const o=oggiUS(),Nn=notti().filter(x=>x<=o&&hRighe(x).some(y=>y.x)),i=Nn.indexOf(BDV.snd)+ +d.d;if(Nn[i])BDV.snd=Nn[i];top=false}
  else if(a==="snm"){BDV.snm=d.k;top=false}
  else if(a==="fbx"){BDV.fbx=d.k==="1";top=false}
  else if(a==="fmore"){BDV.flim=(BDV.flim||150)+150;top=false}
  else if(a==="srt"){const sr=BDV.srt||{k:"pdk",d:-1};BDV.srt=sr.k===d.k?{k:d.k,d:-sr.d}:{k:d.k,d:-1};top=false}
  else if(a==="ff"){if(!BDV.F)BDV.F=F0();const F=BDV.F,k=d.k,v=d.v;BDV.fa=null;if(k==="src")F.src=v;else if(k==="cr")F.cr=F.cr?0:1;else if(k==="mav")F.mav=F.mav?0:1;else if(k==="r"){let r=F.r.includes(v)?F.r.replace(v,""):F.r+v;F.r="GFC".split("").filter(x=>r.includes(x)).join("")||"GFC"}top=false}
  else if(a==="fopen"){BDV.fopen=!BDV.fopen;top=false}
  else if(a==="freset"){BDV.F=F0();BDV.fnot=null;BDV.f.q="";BDV.fa=null;top=false}
  else if(a==="fnot0"){BDV.fnot=null;top=false}
  /* aste */
  else if(a==="fachiama"){e.stopPropagation();BDV.spn=null;BDV.fa=BDV.fa&&BDV.fa.n===d.n?null:{n:d.n,cut:null,bid:null,here:!!d.here,st:!!d.st};top=false}
  else if(a==="firmax"){BDV.fa=null;BDV.spn=null;top=false}
  else if(a==="facut"){if(BDV.fa)BDV.fa.cut=d.out;top=false}
  else if(a==="fabid"){if(BDV.fa)BDV.fa.bid=+d.v;top=false}
  else if(a==="fago"){const F=BDV.fa;if(!F||!F.cut)return;const inp=document.getElementById("bdbidv"),v=Math.floor(+(inp&&inp.value)||F.bid||minBid(F.n)),mb=minBid(F.n);
    if(effK()>NREG||!liberi().some(o=>o.n===F.n))return;if(v<mb){BDV.msg={ok:0,t:`L'offerta minima per ${H(F.n)} è ${mb}.`};rr(false);return}if(saldo(ME)<COMM+v){BDV.msg={ok:0,t:`Crediti insufficienti: servono ${COMM+v} cr.`};rr(false);return}
    const A=astaApri(F.n,ME,F.cut,v,true);const[lt,lv]=astaTop(A);BDV.fa=null;BDV.tab="fa";BDV.pl=null;BDV.msg=A.stato==="done"?{ok:1,t:`✅ Nessun GM rilancia, tutti hanno messo X: <b>${H(A.n)}</b> è tuo per ${lv} cr (+${COMM} di commissione). Ufficiale dal turno ${kL(effK())}: è già in rosa e nello Storico.`}:A.stato==="nulla"?{ok:0,t:`Asta per <b>${H(A.n)}</b> annullata.`}:{ok:1,t:lt===ME?`🔨 Asta aperta per <b>${H(A.n)}</b>: nessun bot rilancia, sei in testa a ${lv}. Chiude ${A.close===oggiIT()?"oggi":dIt(A.close)} alle 20:30.`:`🔨 Asta aperta per <b>${H(A.n)}</b>: i ${TM[lt].nick} rilanciano a ${lv}. Rilancia o metti X.`}}
  else if(a==="facut2"){const A=G.aste.find(x=>x.id===d.id);if(!A||A.stato!=="open")return;A.cut[ME]=d.out;gSave();top=false}
  else if(a==="farl"){const A=G.aste.find(x=>x.id===d.id),v=+d.v;if(!A||A.stato!=="open"||!A.cut[ME]||A.x.includes(ME))return;if(astaScaduta(A)){astaChiudi(A);gSave();rr(false);return}if(v<=astaTop(A)[1]||saldo(ME)<COMM+v)return;
    A.bids.push([ME,v,Date.now()]);A.x=A.x.filter(t=>t===ME);BOT.forEach(t=>{if(A.max[t]==null){const m=astaMax(t,A.n);A.max[t]=m.max;if(m.out)A.cut[t]=m.out}});astaGuerra(A);const[lt,lv]=astaTop(A);const uf=astaUff(A);if(uf)RC={};gSave();BDV.msg=uf&&A.stato==="done"?{ok:1,t:`✅ Tutti hanno messo X: <b>${H(A.n)}</b> è tuo per ${lv} cr (+${COMM} di commissione). Ufficiale dal turno ${kL(effK())}, lo trovi in rosa e nello Storico.`}:lt===ME?{ok:1,t:`Sei in testa a ${lv} per <b>${H(A.n)}</b>: tutti gli altri hanno messo X.`}:{ok:0,t:`I ${TM[lt].nick} rilanciano a ${lv} per <b>${H(A.n)}</b>.`};top=false}
  else if(a==="fax"){const A=G.aste.find(x=>x.id===d.id);if(!A||A.stato!=="open")return;if(!A.x.includes(ME))A.x.push(ME);if(astaUff(A)){RC={};BDV.msg={ok:1,t:A.stato==="done"?`Tutti hanno messo X: <b>${H(A.n)}</b> va ai ${TM[A.win].nick} per ${A.cr} cr. È nello Storico.`:`Asta per <b>${H(A.n)}</b> annullata.`}}gSave();top=false}
  else if(a==="rel"){const L=roseNow()[ME]||[];if(!L.includes(d.out)||L.length-G.mosse.filter(m=>m.tipo==="sp"&&m.t===ME&&m.fine>=kNow()).length<=NROSA)return;if(!confirm(`Svincolare ${d.out}?`))return;G.mosse.push({id:"m"+Date.now().toString(36),tipo:"rel",t:ME,out:d.out,k:effK(),ts:Date.now()});news(`${TM[ME].nick}: svincolato ${d.out}`,ME,"rel");RC={};gSave();top=false}
  /* speciali */
  else if(a==="spnew"){e.stopPropagation();BDV.fa=null;BDV.spn=BDV.spn===d.n?null:d.n;BDV.sph=!!d.here;BDV.spo=null;BDV.spt=30;top=false}
  else if(a==="spout"){BDV.spo=d.out;top=false}
  else if(a==="sptp"){BDV.spt=+d.v;top=false}
  else if(a==="spgo"){const n=BDV.spn,out=BDV.spo,tp=BDV.spt||30;if(!n||!out||effK()>NREG||!liberi().some(o=>o.n===n)||!(roseNow()[ME]||[]).includes(out))return;const r=attivaSp(ME,n,out,tp);BDV.spn=null;BDV.msg=r.ok?{ok:1,t:`⭐ Trade speciale ${tp} attiva: dentro <b>${H(n)}</b>, fuori ${H(out)} (turni ${kL(r.k)}-${kL(r.fine)}).`}:{ok:0,t:`Speciale non attivata: ${r.motivo}.`};top=false}
  /* scambi */
  else if(a==="trwith"){BDV.tr={b:d.t,dai:[],ricevi:[d.n]};BDV.pl=null;BDV.tab="merc"}
  else if(a==="trb"){BDV.tr={b:d.t,dai:[],ricevi:[]};if(d.go){BDV.sq=null;BDV.tab="merc"}else top=false}
  else if(a==="trp"){const L=d.w==="d"?BDV.tr.dai:BDV.tr.ricevi,i=L.indexOf(d.n);if(i>=0)L.splice(i,1);else L.push(d.n);top=false}
  else if(a==="trgo"){const T=BDV.tr;BDV.tab="chat";BDV.th=T.b;BDV.comp={dai:T.dai.slice(),ricevi:T.ricevi.slice(),cr:0};BDV.sq=null}
  else if(a==="ofok"||a==="ofno"){const o=(G.offerte||[]).find(x=>x.id===d.id);if(!o||o.stato!=="aperta")return;if(a==="ofno"){o.stato="rifiutata";relNo(o.b);say(o.b,ME,"No grazie 🙅");job(o.b,"no",{id:o.id});gSave();top=false}
    else{const R=roseNow();if(!o.da.every(n=>(R[o.b]||[]).includes(n))||!o.ricevi.every(n=>(R[ME]||[]).includes(n))||effK()>NREG){o.stato="scaduta";BDV.msg={ok:0,t:"Proposta non più valida: le rose sono cambiate."};gSave();rr(false);return}
      const r=eseguiScambio(o.b,ME,o.da,o.ricevi,o.cr||0);o.stato=r.ok?"accettata":"scaduta";if(r.ok){say(o.b,ME,"Accetto 🤝");job(o.b,"ok",{id:o.id,n:o.ricevi[0]})}BDV.msg=r.ok?{ok:1,t:`✅ Scambio fatto con i ${TM[o.b].nick}: arrivano ${o.da.map(H).join(", ")}${o.cr>0?` e ${o.cr} crediti`:""}. Vale dal turno ${kL(r.k)}.`}:{ok:0,t:r.motivo};gSave();top=false}}
  else if(a==="ofmod"){const o=(G.offerte||[]).find(x=>x.id===d.id);if(!o)return;BDV.comp={dai:o.ricevi.slice(),ricevi:o.da.slice(),cr:-(o.cr||0)};top=false;BDV.scrollChat=true}
  else if(a==="cht"){BDV.tab="chat";BDV.th=d.t;BDV.comp=null;BDV.pl=null;BDV.sq=null;BDV.open=null}
  else if(a==="chx"){BDV.th=null;BDV.comp=null;BDV.rep=null}
  else if(a==="feedmore"){BDV.feedN=(BDV.feedN||25)+25;top=false}
  else if(a==="chcomp"){BDV.comp=BDV.comp?null:{dai:[],ricevi:[],cr:0};top=false}
  else if(a==="chp"){const L=d.w==="d"?BDV.comp.dai:BDV.comp.ricevi,i=L.indexOf(d.n);if(i>=0)L.splice(i,1);else L.push(d.n);BDV.scrollChat=false;top=false}
  else if(a==="chcr"){BDV.comp.cr=Math.max(-Math.min(50,saldo(BDV.th)),Math.min(saldo(ME),BDV.comp.cr+ +d.d));BDV.scrollChat=false;top=false}
  else if(a==="chgo"){const b2=BDV.th,T=BDV.comp;if(!T||!T.dai.length||T.dai.length!==T.ricevi.length)return;say(b2,ME,"",{k:"prop",x:{dai:T.dai.slice(),ricevi:T.ricevi.slice(),cr:T.cr}});BDV.comp=null;const P={dai:T.dai.slice(),ricevi:T.ricevi.slice(),cr:T.cr};
    job(b2,"prop",P);gSave();top=false}
  else if(a==="chq"){const b2=BDV.th,q=d.q;say(b2,ME,q==="cerca"?"Che cerchi?":q==="vendi"?"Chi vendi?":"Fammi un'offerta");
    job(b2,"q",{q});gSave();top=false}
  else if(a==="chsend"){const inp=document.getElementById("bdchin"),t0=(inp&&inp.value||"").trim();if(!t0)return;const th=BDV.th;
    if(th!=="GRP"){const it=intentoOff(th,t0);const el=it&&document.querySelector(`[data-cd="${it.a}"][data-id="${it.id}"]`);if(el){el.click();return}}
    const rp=BDV.rep&&BDV.rep.th===th?BDV.rep:null;BDV.rep=null;say(th,ME,tagMio(H(t0)),rp?{q:{f:rp.f,t:rp.t}}:{});job(th,th==="GRP"?"grp":"txt",{t:t0,re:rp&&rp.f!==ME?{f:rp.f,t:rp.t}:null});gSave();top=false;BDV.scrollChat=true}
  else if(a==="chrep"){const th=BDV.th,m=(CH().th[th]||[]).find(z=>z.id===d.id);if(!m||m.f==="sys")return;BDV.rep={th,id:m.id,f:m.f,t:(plain(m.txt)||(m.k==="poster"?"Locandina del turno":m.k==="flop"?"Flop della notte":"Proposta di scambio")).slice(0,90)};const v=(document.getElementById("bdchin")||{}).value||"";rr(false);const i=document.getElementById("bdchin");if(i){i.value=v;try{i.focus({preventScroll:true})}catch(e){}}return}
  else if(a==="chrepx"){BDV.rep=null;top=false;BDV.scrollChat=false}
  else if(a==="chtag"){const i=document.getElementById("bdchin");if(i&&TM[d.t]){const tg="@"+TM[d.t].nick+" ";if(!i.value.includes(tg))i.value=(i.value&&!/\s$/.test(i.value)?i.value+" ":i.value)+tg;try{i.focus({preventScroll:true})}catch(e){}}return}
  else if(a==="ct"){BDV.ct=d.t;top=false}
  /* draft */
  else if(a==="dstart"){if(!ME)return;DS=dNuovo();G.ds=DS;dNext();dSave()}
  else if(a==="dreset"){if(!confirm("Ricominciare il draft da capo?"))return;DS=null;G.ds=null;gSave()}
  else if(a==="dcall"){if(!DS||!DS.cur||DS.cur.chiama!==ME||!PL[d.n]||!dNeed(ME,PL[d.n].r)||dSlots(ME)<=0)return;DS.cur={n:d.n,p:1,lead:ME,da:ME,steps:[[ME,1]]};dWar();dSave()}
  else if(a==="dbid"||a==="dbidv"){const v=a==="dbid"?+d.v:+(document.getElementById("bddbid")||{}).value;const c=DS&&DS.cur;if(!c||!c.n||!dNeed(ME,PL[c.n].r)||dSlots(ME)<=0||!v||v<=c.p||v>dCap(ME))return;c.p=v;c.lead=ME;c.steps=[[ME,v]];dWar();dSave();top=false}
  else if(a==="dok"||a==="dpass"){dAss();dNext();dSave()}
  else if(a==="dfill"){if(!confirm("Completo io il draft per te: il computer prende i migliori giocatori che ti mancano, offrendo fino alla stima di mercato. Vuoi?"))return;let g=0;
    const myMax=n=>{const sl=dSlots(ME),per=(DS.bud[ME]-sl)/Math.max(1,sl)+1;const q=Math.min(3,Math.max(.5,per/23));return Math.min(dCap(ME),Math.round(prezzi()[n]*2+4),Math.max(1,Math.round(prezzi()[n]*(q>1?Math.pow(q,1.1):Math.sqrt(q)))))};
    while(!DS.done&&g<2000){g++;const c=DS.cur;if(!c){dNext();continue}
      if(c.chiama===ME){const pres=dPres(),o=dPool().filter(x=>!pres.has(x.n)&&dNeed(ME,x.r)).sort((x,y)=>mval(y.n)-mval(x.n))[0];if(!o){DS.done=true;break}DS.cur={n:o.n,p:1,lead:ME,da:ME,steps:[]};dWar();continue}
      let h=0;while(c.lead!==ME&&dNeed(ME,PL[c.n].r)&&dSlots(ME)>0&&myMax(c.n)>c.p&&h<80){h++;c.p=c.p+1;c.lead=ME;dWar()}
      dAss();dNext()}dSave()}
  else if(a==="dundo"){const H0=DS&&DS.hist||[];if(!H0.length)return;const z=H0.pop();Object.assign(DS,z,{hist:H0,done:false});dSave();top=false}
  else if(a==="dfine"){if(!DS||!DS.done)return;dChiudi();LASTSIM=0;BDV.tab="home";BDV.msg={ok:1,t:`🏀 La lega parte dal turno ${kL(k0())}! Ogni franchigia ha ${CASSA0} crediti in cassa.`}}
  else return;
  e.preventDefault();rr(top)});

/* notifica dei messaggi: si toglie trascinandola verso l'alto (o di lato) */
(()=>{if(window.__bdSw)return;window.__bdSw=1;let el=null,y0=0,x0=0,dy=0,dx=0;
  document.addEventListener("touchstart",e=>{const t=e.target.closest&&e.target.closest(".bdtoast");if(!t)return;el=t;y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=dx=0;el.style.animation="none";el.style.transition="none"},{passive:true});
  document.addEventListener("touchmove",e=>{if(!el)return;dy=e.touches[0].clientY-y0;dx=e.touches[0].clientX-x0;const up=Math.min(0,dy),side=Math.abs(dx)>Math.abs(dy)*1.5?dx:0;el.style.transform=`translate(${side}px,${up}px)`;el.style.opacity=String(Math.max(.2,1-Math.max(-up,Math.abs(side))/140))},{passive:true});
  const fine=()=>{if(!el)return;const t=el;el=null;const side=Math.abs(dx)>Math.abs(dy)*1.5&&Math.abs(dx)>60;if(dy<-28||side){BDV.toastOff=+t.dataset.ts||BDV.toastTs;BDV.swTs=Date.now();t.style.transition="transform .18s ease-in,opacity .18s";t.style.transform=side?`translate(${dx>0?120:-120}%,0)`:"translate(0,-160%)";t.style.opacity="0";setTimeout(()=>{try{t.remove()}catch(e){}},200)}else{t.style.transition="transform .15s";t.style.transform="";t.style.opacity=""}};
  document.addEventListener("touchend",fine,{passive:true});document.addEventListener("touchcancel",fine,{passive:true});
  document.addEventListener("click",e=>{if(BDV.swTs&&Date.now()-BDV.swTs<450&&e.target.closest&&e.target.closest(".bdtoast")){e.stopPropagation();e.preventDefault()}},true)})();

/* chat a tutto schermo: segue la tastiera del telefono (l'altezza è quella della parte visibile) */
function chatFit(){try{const el=document.querySelector(".bdwa.thr"),vv=window.visualViewport;if(!el||!vv)return;el.style.height=vv.height+"px";el.style.top=vv.offsetTop+"px";el.style.bottom="auto"}catch(e){}}
try{if(window.visualViewport&&!window.__bdVV){window.__bdVV=1;const f=()=>{const el=document.querySelector(".bdwa.thr");if(!el)return;const w=el.querySelector(".bdwbody"),bot=w&&w.scrollHeight-w.scrollTop-w.clientHeight<160;chatFit();if(w&&bot)w.scrollTop=w.scrollHeight};visualViewport.addEventListener("resize",f);visualViewport.addEventListener("scroll",f)}}catch(e){}


/* ============ VISTE CHAT (stile WhatsApp) ============ */
const hhmm=ts=>new Intl.DateTimeFormat("it-IT",{timeZone:"Europe/Rome",hour:"2-digit",minute:"2-digit"}).format(new Date(ts));
const dRome=ts=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Rome"}).format(new Date(ts));
const dLab=ts=>{const d=dRome(ts),o=oggiIT();return d===o?"Oggi":d===dAdd(o,-1)?"Ieri":`${GGL[wd(d)]} ${dIt(d)}`};
const plain=s=>String(s||"").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&quot;/g,'"');
const thName=th=>th==="GRP"?"Lega Bot 🏀 · gruppo":TM[th].name;
function posterCard(k){const W=week(k),st=classifica(),rec={};st.forEach((x,i)=>rec[x.t]=`${x.w}-${x.l} · ${i+1}°`);const P=pairs(k);
  return`<div class="bdpost" data-cd="go" data-k="${k}" role="button"><div class="bdposth"><small>LEGA BOT · ${H(fase(k)).toUpperCase()}</small><b>TURNO ${kL(k)}</b><em>${dIt(W.start)} – ${dIt(W.end)}</em></div>${P.map(([a,b])=>`<div class="bdpostm${a===ME||b===ME?" me":""}"><span style="--tc:${TM[a].bg}">${badgeT(a)}<b>${TM[a].nick}</b><small>${rec[a]||""}</small></span><i>VS</i><span style="--tc:${TM[b].bg}">${badgeT(b)}<b>${TM[b].nick}</b><small>${rec[b]||""}</small></span></div>`).join("")}${riposa(k).length&&P.length?`<div class="bdpostr">riposa: ${riposa(k).map(t=>TM[t].nick).join(", ")}</div>`:""}</div>`}
function tradeCard(dai,ricevi,cr,b,lab){/* dai = di Francesco, ricevi = del bot, cr = crediti di Francesco al bot */const c=compens(ME,b,dai,ricevi);
  const side=(L,t)=>`<div class="bdtcs"><small>${t===ME?"Dai":"Ricevi"}</small>${L.map(n=>`<span data-cd="pl" data-n="${H(n)}"><i>${RS[PL[n].r]}</i>${H(n)}<em>valore ${Math.round(dv(n))}</em></span>`).join("")}${(t===ME?cr>0:cr<0)?`<span class="cr">💰 ${Math.abs(cr)} crediti</span>`:""}</div>`;
  return`<div class="bdtc"><div class="bdtch">🔁 ${lab}</div><div class="bdtcb">${side(dai,ME)}<b>⇄</b>${side(ricevi,b)}</div>${c?`<div class="bdtcn">Listone: ${c.da===ME?"paghi tu":"pagano loro"} ${c.v} cr di compensazione</div>`:""}</div>`}
function offCard(o){const st=o.stato,io=o.chi==="cnt"?"Controproposta":"Proposta di scambio";
  return`${tradeCard(o.ricevi,o.da,-(o.cr||0),o.b,io)}${st==="aperta"?`<div class="bdtcact"><button data-cd="ofok" data-id="${o.id}">✔ Accetta</button><button class="alt" data-cd="ofno" data-id="${o.id}">✖ Rifiuta</button><button class="alt" data-cd="ofmod" data-id="${o.id}">✏️ Modifica</button></div>`:`<div class="bdtcst ${st}">${st==="accettata"?"✔ Accettata":st==="rifiutata"?"✖ Rifiutata":st==="sostituita"?"↻ Sostituita da una nuova proposta":"Scaduta"}</div>`}`}
/* il tabellino della serata storta, condiviso come una foto */
function flopCard(x){const o=PL[x.n],g=o&&o.byD[x.d];if(!g)return"";const c=TM[x.t],pc=o.avg?Math.round((1-g.v/o.avg)*100):0;
  return`<div class="bdflop" style="--tc:${c.bg}"><div class="bdflh"><span>📸 Tabellino</span><em>${dIt(x.d)} · ${H(String(g.opp||""))}</em></div><div class="bdflb"><span class="cdj">${maglia(x.t,x.n)}</span><div><b>${H(x.n)}</b><small>${c.nick} · media ${f1(o.avg)}</small></div><strong>${f1(g.v)}<small>PDK</small></strong></div>
  <div class="bdfls"><span><b>${g.pts}</b>PT</span><span><b>${g.reb}</b>RB</span><span><b>${g.ast}</b>AS</span>${g.fga?`<span><b>${g.fgm}/${g.fga}</b>TIRO</span>`:""}<span><b>${Math.round(g.min)}'</b>MIN</span></div><div class="bdflx">−${pc}% sulla sua media</div><i class="bdflst">FLOP</i></div>`}
function bolla(th,m,prev){const mine=m.f===ME,grp=th==="GRP",sys=m.f==="sys";let body=m.txt||"";
  if(m.k==="poster")body=`${m.txt?`<p>${m.txt}</p>`:""}${posterCard(m.x.k)}`;
  else if(m.k==="offer"||m.k==="cnt"){const o=(G.offerte||[]).find(z=>z.id===m.x.id);body=`<p>${m.txt}</p>${o?offCard(o):""}`}
  else if(m.k==="flop")body=`${m.txt?`<p>${m.txt}</p>`:""}${flopCard(m.x)}`;
  else if(m.k==="prop")body=`${m.txt?`<p>${m.txt}</p>`:""}${tradeCard(m.x.dai,m.x.ricevi,m.x.cr,th,"La tua proposta")}`;
  else body=`<p>${body}</p>`;
  if(m.q&&m.q.t)body=`<div class="bdq" style="--qc:${m.q.f===ME?"#22c55e":shade0(TM[m.q.f].trim,-.1)}"><b>${m.q.f===ME?"Tu":TM[m.q.f].nick}</b><span>${H(m.q.t)}</span></div>`+body;
  const same=prev&&prev.f===m.f&&m.ts-prev.ts<5*60000&&dRome(prev.ts)===dRome(m.ts);
  if(sys)return`<div class="bdsys">${body}</div>`;
  return`<div class="bdmsg${mine?" me":""}${same?" cont":""}">${grp&&!mine&&!same?`<span class="bdav">${badgeT(m.f)}</span>`:grp&&!mine?`<span class="bdav"></span>`:""}<div class="bdbub2" data-cd="chrep" data-id="${m.id}">${grp&&!mine&&!same?`<b class="bdfrom" data-cd="chtag" data-t="${m.f}" style="color:${shade0(TM[m.f].trim,-.15)}">${TM[m.f].nick} <small>· ${H(TM[m.f].gm)}</small></b>`:""}${body}<i class="bdts">${hhmm(m.ts)}${mine?" ✓✓":""}</i></div></div>`}
function vChat(){const C=CH();if(BDV.th)return vThread(BDV.th);
  const T=["GRP",...BOT].map(th=>{const L=C.th[th]||[],l=L[L.length-1];return{th,l,u:unread(th),tg:L.some(m=>m.tag&&m.ts>(C.seen[th]||0)),ts:l?l.ts:0}}).sort((a,b)=>(a.th==="GRP"?-1:b.th==="GRP"?1:0)||b.ts-a.ts);
  return`<div class="bdwa"><div class="bdwah"><b>Chat</b><small>${unreadAll()?`${unreadAll()} non letti`:"tutto letto"}</small></div>
  ${T.map(x=>`<div class="bdwar" data-cd="cht" data-t="${x.th}" role="button"><span class="bdwav${x.th==="GRP"?" grp":""}">${x.th==="GRP"?`<span class="bdgrpic">${ORD.slice(0,4).map(t=>badgeT(t)).join("")}</span>`:badgeT(x.th)}</span><div class="bdwai"><b>${H(thName(x.th))}</b><small>${x.l?`${x.l.f===ME?"Tu: ":x.th==="GRP"&&x.l.f!=="sys"?TM[x.l.f].nick+": ":""}${H(plain(x.l.k==="poster"?"📋 Locandina del turno":x.l.k==="offer"||x.l.k==="cnt"?"🔁 "+plain(x.l.txt):x.l.k==="prop"?"🔁 Proposta di scambio":x.l.txt)).slice(0,70)}`:x.th==="GRP"?"Il gruppo di tutta la lega":H(TM[x.th].gm+" · "+TM[x.th].stile).slice(0,70)}</small></div><div class="bdwat"><small${x.u?' class="u"':""}>${x.l?(dRome(x.ts)===oggiIT()?hhmm(x.ts):dIt(dRome(x.ts))):""}</small>${x.u?`<span class="bdwau">${x.tg?`<i class="tg">@</i>`:""}<i>${x.u}</i></span>`:""}</div></div>`).join("")}</div>`}
function vThread(th){const C=CH(),L=C.th[th]||[];C.seen[th]=Date.now();
  let h="",pd="";L.forEach((m,i)=>{const d=dRome(m.ts);if(d!==pd){h+=`<div class="bddate"><span>${dLab(m.ts)}</span></div>`;pd=d}h+=bolla(th,m,L[i-1])});
  const TY=typing(th);if(TY)h+=`<div class="bdmsg">${th==="GRP"&&TY!=="…"?`<span class="bdav">${badgeT(TY)}</span>`:""}<div class="bdbub2 typ"><span></span><span></span><span></span></div></div>`;
  const grp=th==="GRP",b=th;
  let comp="";if(!grp&&BDV.comp){const R=roseNow(),T=BDV.comp,my=(R[ME]||[]),his=(R[b]||[]);T.dai=T.dai.filter(n=>my.includes(n));T.ricevi=T.ricevi.filter(n=>his.includes(n));
    const lst=(L2,sel,w)=>L2.slice().sort((x,y)=>"GFC".indexOf(PL[x].r)-"GFC".indexOf(PL[y].r)||val(y)-val(x)).map(n=>`<button class="cdpick${sel.includes(n)?" on":""}" data-cd="chp" data-w="${w}" data-n="${H(n)}"><span>${RS[PL[n].r]}</span><b>${H(n)}</b><em>${f1(val(n))}<small> · ${PL[n].q}</small></em></button>`).join("");
    const ok=T.dai.length&&T.dai.length===T.ricevi.length;
    comp=`<div class="bdcomp"><div class="bdcomph"><b>🔁 Proposta ai ${TM[b].nick}</b><button data-cd="chcomp">✕</button></div><div class="cdtr"><div><h5>Dai</h5>${lst(my,T.dai,"d")}</div><div><h5>Ricevi</h5>${lst(his,T.ricevi,"r")}</div></div>
    <div class="bdcr"><button data-cd="chcr" data-d="-5">−5</button><div><b>${T.cr>0?`Metti tu ${T.cr} cr`:T.cr<0?`Chiedi ${-T.cr} cr`:"Nessun credito"}</b><small>cassa: tu ${saldo(ME)} · loro ${saldo(b)}</small></div><button data-cd="chcr" data-d="5">+5</button></div>
    <button class="cdbtn" data-cd="chgo"${ok?"":" disabled"}>${ok?"Invia la proposta":"Stesso numero di giocatori dalle due parti"}</button></div>`}
  return`<div class="bdwa thr"><div class="bdwth"><button data-cd="chx" aria-label="Indietro">‹</button><span class="bdwav${grp?" grp":""}">${grp?`<span class="bdgrpic">${ORD.slice(0,4).map(t=>badgeT(t)).join("")}</span>`:badgeT(th)}</span><div><b>${H(thName(th))}</b><small>${grp?(TY&&TY!=="…"?`${TM[TY].nick} sta scrivendo…`:ORD.map(t=>t===ME?"Tu":TM[t].nick).join(", ")):TY?"sta scrivendo…":`${H(TM[th].gm)} · ${ritTxt(th)} · cassa ${saldo(th)} cr`}</small></div>${grp?"":`<button class="bdwtb" data-cd="team" data-t="${th}" aria-label="Rosa">👥</button>`}</div>
  <div class="bdwbody" data-th="${th}">${h||`<div class="bdsys">Nessun messaggio. ${grp?"Scrivi qualcosa al gruppo!":"Fai una domanda o manda una proposta."}</div>`}</div>
  ${comp}${!grp&&!BDV.comp?`<div class="bdchips"><button data-cd="chq" data-q="cerca">Che cerchi?</button><button data-cd="chq" data-q="vendi">Chi vendi?</button><button data-cd="chq" data-q="offri">Fammi un'offerta</button><button data-cd="chcomp" class="hi">🔁 Proponi scambio</button></div>`:""}
  ${BDV.rep&&BDV.rep.th===th?`<div class="bdrep"><div><b>↩ Rispondi a ${BDV.rep.f===ME?"te stesso":H(TM[BDV.rep.f].nick)}</b><span>${H(BDV.rep.t)}</span></div><button data-cd="chrepx" aria-label="Annulla risposta">✕</button></div>`:""}
  <div class="bdwin"><input id="bdchin" type="text" placeholder="${BDV.rep&&BDV.rep.th===th?"Scrivi la risposta":"Scrivi un messaggio"}" autocomplete="off" maxlength="300"><button data-cd="chsend" aria-label="Invia">➤</button></div></div>`}

/* ============ CALCOLATORE SCAMBI (stessi valori e stessa formula del Dreamers originale) + striscia degli aggiornamenti ============ */
let TKC={k:"",h:""};
const nmShort=n=>{try{if(typeof tvShort==="function")return tvShort(n)}catch(e){}const p=String(n).split(" ");return p.length>1?p[0][0]+". "+p.slice(1).join(" "):n};
const valAgg=()=>{try{return VALORI_AGG}catch(e){return""}};
/* striscia che scorre: l'ultimo aggiornamento della domenica (chi sale e chi scende) */
function tkBot(){const key=new Date().toISOString().slice(0,13);if(TKC.k===key)return TKC.h;let h="";
  try{const S=valStorico(Date.now()),w=S.weeks.find(x=>x.ch.length);if(w){const L=w.ch.slice().sort((a,b)=>b.p-a.p),it=x=>`<span class="bdtki ${x.b>x.a?"su":"giu"}"><b>${H(nmShort(x.n))}</b><em>${x.a}→${x.b}</em><i>${x.b>x.a?"▲ +":"▼ "}${x.p}%</i></span>`,row=L.map(it).join("");
    h=`<div class="bdtk" role="marquee" aria-label="Valori aggiornati"><span class="bdtkl">VALORI<small>dom ${w.date.slice(0,5)}</small></span><div class="bdtkv"><div class="bdtkt" style="animation-duration:${Math.max(25,L.length*3)}s">${row}${row}</div></div></div>`}}catch(e){}
  TKC={k:key,h};return h}
const gTag=n=>{const o=PL[n];return o&&o.gv>1.005?`<i class="bdgv" title="Coefficiente giovani: valore Dreamers ${Math.round(o.D0)}">🌱 +${Math.round((o.gv-1)*100)}%</i>`:""};
const vDelta=n=>gTag(n)+vDelta0(n);const vDelta0=n=>{try{const a=VAL_MAN[n],b=VALORI[n]&&VALORI[n][1];if(a==null||b==null||a===b)return"";const p=Math.round((b/a-1)*100);return p?`<i class="bdvd ${p>0?"su":"giu"}">${p>0?"▲ +":"▼ "}${p}%</i>`:""}catch(e){return""}};
function clState(){const C=BDV.cl||(BDV.cl={tab:"calc",a:ME,b:BOT[0],pa:[],pb:[],ca:0,cb:0});if(!ORD.includes(C.a))C.a=ME;if(!ORD.includes(C.b)||C.b===C.a)C.b=ORD.find(t=>t!==C.a);const R=roseNow();C.pa=C.pa.filter(n=>(R[C.a]||[]).includes(n));C.pb=C.pb.filter(n=>(R[C.b]||[]).includes(n));return C}
function clRes(C){const A=C.pa.reduce((s,n)=>s+mval(n),0)+C.ca*CRP(),B=C.pb.reduce((s,n)=>s+mval(n),0)+C.cb*CRP();if(!A&&!B)return"";
  const mx=Math.max(A,B)||1,d=Math.abs(A-B)/mx,fav=A>B?C.b:C.a,give=A>B?C.a:C.b,cr=Math.round(Math.abs(A-B)/CRP()/5)*5,pa=A/(A+B||1)*100;
  const lab=d<.10?"Trade equilibrata":d<.40?`Ci guadagnano: ${TM[fav].nick}`:`Grande truffa · ci perdono: ${TM[give].nick}`,cls=d<.10?"ok":d<.40?"mid":"bad";
  const ruoli=C.pa.length&&C.pb.length?stessiRuoli(C.pa,C.pb):null,cp=C.pa.length&&C.pb.length?compens(C.a,C.b,C.pa,C.pb):null;
  let gm="";const bot=C.a===ME&&BOT.includes(C.b)?C.b:null;
  if(bot&&C.pa.length&&C.pb.length){let r=null;try{r=valuta(bot,C.pa,C.pb,C.ca-C.cb)}catch(e){}
    if(r)gm=`<div class="bdclgm ${r.ok?"ok":r.cnt?"mid":"bad"}">${badgeT(bot)}<span><b>${H(TM[bot].gm)}:</b> ${r.ok?"così accetterebbe ✅":r.cnt?"farebbe una controproposta ↔️ <small>"+plain(r.txt)+"</small>":"rifiuterebbe ❌ <small>"+plain(r.txt)+"</small>"}</span></div>`}
  return`<div class="bdclres ${cls}"><div class="bdclbar"><i style="width:${pa.toFixed(1)}%;background:${TM[C.a].bg}"></i><i style="width:${(100-pa).toFixed(1)}%;background:${TM[C.b].bg}"></i></div>
   <div class="bdclnum"><span><b>${Math.round(A)}</b><small>punti dati · ${TM[C.a].nick}</small></span><span><b>${Math.round(B)}</b><small>punti dati · ${TM[C.b].nick}</small></span></div>
   <b class="bdclv">${lab}</b><small>Squilibrio ${Math.round(d*100)}%${d>=.10&&cr?` · per pareggiare servono circa ${cr} crediti in più da ${TM[fav].nick}`:""}</small>
   ${ruoli===false?`<p class="bdclw">⚠️ Regola dei ruoli non rispettata: ogni giocatore che esce deve tornare con uno dello stesso ruolo.</p>`:C.pa.length!==C.pb.length&&(C.pa.length||C.pb.length)?`<p class="bdclw">⚠️ Serve lo stesso numero di giocatori dalle due parti.</p>`:""}
   ${cp?`<p class="bdcln">Listone: ${TM[cp.da].nick} pagano ${cp.v} crediti di compensazione.</p>`:""}${gm}
   ${bot&&ruoli&&effK()<=NREG?`<button class="cdbtn" data-cl="go">💬 Proponi in chat · ${TM[bot].nick}</button>`:""}</div>`}
function clCard(C,s){const t=s==="a"?C.a:C.b,sel=s==="a"?C.pa:C.pb,cr=s==="a"?C.ca:C.cb,R=roseNow(),L=(R[t]||[]).slice().sort((x,y)=>"GFC".indexOf(PL[x].r)-"GFC".indexOf(PL[y].r)||dv(y)-dv(x));
  return`<div class="bdclc" style="--tc:${TM[t].bg}"><div class="cdbots bdbots">${ORD.filter(x=>x!==(s==="a"?C.b:C.a)).map(x=>`<button data-cl="t" data-s="${s}" data-t="${x}" aria-pressed="${x===t}">${lg(x,"s")}${x===ME?"Tu":TM[x].nick}</button>`).join("")}</div>
   <h5>${TM[t].name} dà</h5>${L.map(n=>`<button class="cdpick${sel.includes(n)?" on":""}" data-cl="p" data-s="${s}" data-n="${H(n)}"><span>${RS[PL[n].r]}</span><b>${H(nmShort(n))}${vDelta(n)}</b><em>${Math.round(dv(n))}<small> · ${Math.round(mval(n))} pt</small></em></button>`).join("")}
   <div class="bdcr"><button data-cl="c" data-s="${s}" data-d="-5">−5</button><div><b>${cr} crediti</b><small>${cr?Math.round(cr*CRP())+" punti":"aggiungi crediti"}</small></div><button data-cl="c" data-s="${s}" data-d="5">+5</button></div></div>`}
function clList(){const R=roseNow(),own={};ORD.forEach(t=>(R[t]||[]).forEach(n=>own[n]=t));const q=nrm(BDV.cl.q||"");
  const all=LIST.filter(o=>own[o.n]||o.g.length>=3).sort((a,b)=>b.D-a.D).filter(o=>own[o.n]||o.D>=500);
  const row=(o,i)=>{const t=own[o.n];return`<button class="bdvr" data-cd="pl" data-n="${H(o.n)}" data-q="${H(nrm(o.n+" "+(t?TM[t].nick:"free agent")))}"><span class="bdvk">${i+1}</span>${t?badgeT(t):`<span class="bdvfa">FA</span>`}<span class="bdvn"><b>${H(o.n)}</b><small>${RS[o.r]} · ${t?TM[t].nick:"free agent"} · ${o.age} anni</small></span><span class="bdvv"><b>${Math.round(o.D)}</b><small>valore${vDelta(o.n)}</small></span><span class="bdvv pt"><b>${Math.round(mval(o.n))}</b><small>punti trade</small></span></button>`};
  return`<input id="bdclq" class="bdhq" style="margin:8px 0;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:inherit;font-size:15px" type="search" placeholder="🔍 Cerca giocatore o squadra" autocomplete="off" value="${H(BDV.cl.q||"")}"><div class="bdvl">${all.map(row).join("")}</div>
  <p class="note">Valori Dreamers al ${H(valAgg())}: gli stessi dell'app originale, aggiornati da soli ogni domenica alle 18:00 (massimo ±15% a settimana). I free agent non in lista hanno il valore stimato dall'app. 🌱 = coefficiente giovani della lega bot: chi è al 1° o 2° anno NBA vale più del valore Dreamers (fino a +60% per un rookie che già produce), perché in una dinastia sono i più cercati. Punti trade = (valore/1000)<sup>${(()=>{try{return VAL_EXP}catch(e){return 1.4}})()}</sup> × 1000.</p>`}
function vCalc(){if(!roseBase())return needRose();const C=clState();
  return`${msBar("calc")}<h4 class="drplh" style="margin-top:0">Calcolatore scambi<span>${H(valAgg().slice(0,5))}</span></h4>${tkBot()}
  <div class="cdbots bdclt"><button data-cl="tab" data-k="calc" aria-pressed="${C.tab==="calc"}">2 squadre</button><button data-cl="tab" data-k="list" aria-pressed="${C.tab==="list"}">Valori lega</button></div>
  ${C.tab==="list"?clList():`<div id="bdclres">${clRes(C)}</div><div class="bdclg">${clCard(C,"a")}${clCard(C,"b")}</div><button class="cdbtn alt" data-cl="reset">Azzera</button>
  <p class="note">Stessa formula del calcolatore Dreamers: ogni giocatore vale (valore/1000)<sup>${(()=>{try{return VAL_EXP}catch(e){return 1.4}})()}</sup> × 1000 punti trade, 1 credito = ${CRP().toFixed(2).replace(".",",")} punti (300 crediti ≈ un giocatore da 1150). Sotto il 10% di differenza la trade è equilibrata, fino al 40% c'è un vincitore, oltre è una grande truffa. I GM bot partono da questi valori e li correggono solo con il loro progetto (età, ruolo preferito, forma). Valori al ${H(valAgg())}.</p>`}`}
document.addEventListener("click",e=>{if(cur!=="bdream")return;const b=e.target.closest("[data-cl]");if(!b||!b.closest(".bdroom"))return;const d=b.dataset,a=d.cl,C=clState();
  if(a==="tab")C.tab=d.k;else if(a==="t"){if(d.s==="a"){C.a=d.t;C.pa=[]}else{C.b=d.t;C.pb=[]}}
  else if(a==="p"){const L=d.s==="a"?C.pa:C.pb,i=L.indexOf(d.n);if(i>=0)L.splice(i,1);else L.push(d.n)}
  else if(a==="c"){const k=d.s==="a"?"ca":"cb",t=d.s==="a"?C.a:C.b;C[k]=Math.max(0,Math.min(saldo(t),C[k]+ +d.d))}
  else if(a==="reset"){C.pa=[];C.pb=[];C.ca=0;C.cb=0}
  else if(a==="go"){BDV.tab="chat";BDV.th=C.b;BDV.comp={dai:C.pa.slice(),ricevi:C.pb.slice(),cr:C.ca-C.cb};BDV.scrollChat=true;render();return}
  const y=scrollY;render();scrollTo(0,y)});
document.addEventListener("input",e=>{if(cur!=="bdream"||e.target.id!=="bdclq")return;const q=nrm(e.target.value);if(BDV.cl)BDV.cl.q=e.target.value;document.querySelectorAll(".bdvr").forEach(r=>{r.style.display=!q||r.dataset.q.includes(q)?"":"none"})});

/* ============ DYNASTY TV dentro la Lega Bot: la stessa schermata dell'app (partite NBA, tabellini) e sotto gli scontri diretti della Lega Bot ============ */
function botTvDr(d){try{if(!roseBase())return"";let k=TURNI.findIndex(x=>d>=x[0]&&d<=x[1])+1,nx=false;if(k<1){k=TURNI.findIndex(x=>x[0]>d)+1;nx=true}if(k>=1&&k<k0()){k=k0();nx=true}if(k<1||k>NT)return"";const W=week(k),P=pairs(k);if(!P.length)return"";
  const sur=n=>{const p=n.replace(/\s+(Jr\.?|II|III|IV)$/i,"").split(" ");return p.length>1?p.slice(1).join(" "):p[0]};
  const row=(T,t,w)=>`<div class="tvt${w?" win":""}"><span class="drtvl" style="--tc:${TM[t].bg}">${badgeT(t)}</span><span class="tvnm"><b>${TM[t].nick}</b><small>${T.played}/10 titolari${W.closed?"":" finora"}</small></span><span class="tvsc">${W.started?f1(T.score):""}</span></div>`;
  const cards=P.map(([a,b])=>{const A=squadra(k,a,W),B=squadra(k,b,W),wa=W.started&&A.score>B.score,wb=W.started&&B.score>A.score;
    const cap=[[A,a],[B,b]].map(([T,t])=>{const c=(T.top||[]).find(x=>x&&x.cap&&x.e!=null);return c?`<b>${H(sur(c.n))}</b> (${TM[t].nick}) ${pdkBx(c.e)}`:""}).filter(Boolean).join(" · ");
    return`<button class="tvg drtvg${a===ME||b===ME?" bdme":""}" data-cd="open" data-k="${k}" data-a="${a}" data-b="${b}" aria-label="${TM[a].nick} contro ${TM[b].nick}"><div class="tvteams">${row(A,a,wa)}${row(B,b,wb)}</div>
      <div class="tvst">${W.closed?`<b>Finale</b><small>turno ${kL(k)} · sfida ›</small>`:W.started?`<b class="pre">In corso</b><small>${W.nights}/${W.len} notti · sfida ›</small>`:`<b class="pre">Da giocare</b><small>dal ${dIt(W.start)} · sfida ›</small>`}</div>
      ${cap?`<div class="tvtop"><span>Capitani: ${cap}</span></div>`:""}</button>`}).join("");
  return`<h4 class="drplh bdtvh">Lega Bot<span>${nx?"Prossimo turno":"Turno"} ${kL(k)} · ${nn(W)}</span></h4><div class="tvlist">${cards}</div>`}catch(e){console.error(e);return""}}
function vTVb(){let h="";const o=window.tvDreamers,o2=window.tvOwn,OW={};try{const R=roseNow();ORD.forEach(t=>(R[t]||[]).forEach(n=>OW[nz(n)]=t))}catch(e){}
  try{window.tvOwn=n=>{const t=OW[nz(n)];return`<span class="tvown">${t?`<span class="tvob bdtvo">${badgeT(t)}</span>`:""}</span>`};window.tvDreamers=botTvDr;TVS.dr=null;if(BDV.tvIn)TVS.out=0;BDV.tvIn=1;h=vTV0()}catch(e){console.error(e);h=`<div class="cempty">Dynasty TV non disponibile.</div>`}finally{window.tvDreamers=o;window.tvOwn=o2}return`<div class="bdtv">${h}</div>`}
document.addEventListener("click",e=>{if(cur!=="bdream"||BDV.tab!=="tv")return;const z=e.target.closest(".bdtv");if(!z)return;let T,ks;try{T=TVD();ks=Object.keys(T.days).sort()}catch(_){return}
  const nav=e.target.closest("[data-tvnav]"),day=e.target.closest("[data-tvd]"),gm=e.target.closest("[data-tvg]"),bk=e.target.closest("[data-tvback]"),sd=e.target.closest("[data-tvside]");
  const again=()=>{try{tvBoxes(TVS.d).then(c=>{if(c&&cur==="bdream"&&BDV.tab==="tv"){const y=scrollY;render();scrollTo(0,y)}}).catch(()=>{})}catch(_){}};
  if(nav){const i=ks.indexOf(TVS.d)+ +nav.dataset.tvnav;if(i>=0&&i<ks.length){TVS.d=ks[i];render();again()}return}
  if(day){TVS.d=day.dataset.tvd;render();again();return}
  if(gm){TVS.g=gm.dataset.tvg;TVS.side="a";render();scrollTo(0,0);return}
  if(bk){TVS.g=null;TVS.dr=null;render();scrollTo(0,0);return}
  if(sd){TVS.side=sd.dataset.tvside;const y=scrollY;render();scrollTo(0,y)}});

/* ============ CENTRO GESTIONE (come nell'app originale): Roster · Centro medico · Regolamento ============ */
const injSt=n=>{try{const x=INJ[n];if(x&&x.stato&&x.stato!=="ok")return x}catch(e){}return injOut2(n)?{stato:"out",tipo:"",rientro:""}:null};
const INJL={out:["OUT","#ef4444"],dubbio:["IN DUBBIO","#f59e0b"],prob:["PROBABILE","#22c55e"],gtd:["IN DUBBIO","#f59e0b"]};
function gRoster(){const R=roseNow();if(!ORD.includes(BDV.gt))BDV.gt=ME||ORD[0];const t=BDV.gt,L=R[t]||[],st=classifica(),p=st.findIndex(x=>x.t===t),x=st[p],k=effK();
  const row=n=>{const o=PL[n],ij=injSt(n),sp=spFuoriB(n,t,k);return`<button class="bdvr bdgr" data-cd="pl" data-n="${H(n)}"><span class="bdvk">${RS[o.r]}</span><span class="cdj">${maglia(t,n)}</span><span class="bdvn"><b>${H(n)}${ij?` <i class="bdgij" style="background:${(INJL[ij.stato]||INJL.out)[1]}">${(INJL[ij.stato]||INJL.out)[0]}</i>`:""}${sp?` <i class="bdgij" style="background:#64748b">FUORI · SPECIALE</i>`:""}</b><small>${H(o.nba)} · ${o.age} anni${o.yr&&o.yr<=2?` · ${o.yr}° anno NBA`:""} · listone ${o.q}</small></span><span class="bdvv"><b>${Math.round(o.D)}</b><small>valore${vDelta(n)}</small></span><span class="bdvv pt"><b>${o.avg==null?"—":f1(o.avg)}</b><small>PDK medi</small></span></button>`};
  const tot=L.reduce((a,n)=>a+dv(n),0);
  return`<div class="cdbots bdbots bdgtm">${ORD.map(z=>`<button data-cd="gt" data-t="${z}" aria-pressed="${z===t}">${lg(z,"s")}${z===ME?"Tu":TM[z].nick}</button>`).join("")}</div>
  <div class="bdgh" style="--tc:${TM[t].bg}">${lg(t,"l")}<div><b>${TM[t].name}${t===ME?" · tu":""}</b><small>${t===ME?"La tua franchigia":H(TM[t].gm)+": "+H(TM[t].stile)}</small><small>${x&&x.n?`${p+1}° · ${x.w}-${x.l} · media ${f1(x.avg)}`:"stagione da iniziare"} · cassa <b>${saldo(t)} cr</b> · valore rosa <b>${Math.round(tot)}</b></small></div></div>
  ${["G","F","C"].map(r=>{const Q=L.filter(n=>PL[n].r===r).sort((a,b)=>dv(b)-dv(a));return`<h4 class="drplh">${RN[r]==="Ala"?"Ali":RN[r]==="Guardia"?"Guardie":"Centri"}<span>${Q.length}</span></h4><div class="bdvl">${Q.map(row).join("")}</div>`}).join("")}
  <div class="cdrow2"><button class="cdbtn alt" data-cd="team" data-t="${t}">📋 Formazione e turni</button>${t!==ME&&k<=NREG?`<button class="cdbtn" data-cd="cht" data-t="${t}" data-go="1">💬 Scrivi al GM</button>`:""}</div>`}
function gMedico(){const R=roseNow(),k=effK();const B=ORD.map(t=>({t,L:(R[t]||[]).map(n=>({n,ij:injSt(n)})).filter(z=>z.ij).sort((a,b)=>dv(b.n)-dv(a.n))})).filter(z=>z.L.length).sort((a,b)=>(a.t===ME?-1:b.t===ME?1:0)||b.L.length-a.L.length);
  const tot=B.reduce((a,z)=>a+z.L.length,0);
  return`<div class="cdcta"><b>🏥 Centro medico · ${tot} giocatori fermi o in dubbio</b><span>Infortuni veri della NBA, aggiornati dall'app. Con un titolare fuori puoi attivare una trade speciale (30 / 40 / 50 crediti) dalla scheda di un free agent.</span></div>
  ${B.map(z=>`<h4 class="drplh">${lg(z.t,"s")} ${TM[z.t].nick}${z.t===ME?" · tu":""}<span>${z.L.length}</span></h4><div class="bdvl">${z.L.map(({n,ij})=>{const c=INJL[ij.stato]||INJL.out;return`<button class="bdvr bdgm" data-cd="pl" data-n="${H(n)}"><span class="bdvk">${RS[PL[n].r]}</span><span class="bdvn"><b>${H(n)} <i class="bdgij" style="background:${c[1]}">${c[0]}</i></b><small>${H(PL[n].nba)}${ij.tipo?" · "+H(ij.tipo):""}</small><small>${H(ij.rientro||"rientro da definire")}</small></span><span class="bdvv"><b>${PL[n].avg==null?"—":f1(PL[n].avg)}</b><small>PDK medi</small></span></button>`}).join("")}</div>`).join("")||`<div class="cempty">Nessun infortunato nelle rose della lega.</div>`}`}
function vGest(){const s=BDV.gs||"roster",T=[["roster","Roster"],["med","Centro medico"],["reg","Regolamento"]];
  return`${HDR("Centro gestione",`<em>${N} squadre · anno ${G.cfg.anno}</em>`)}<div class="drtabs cdsub">${T.map(([k,l])=>`<button data-cd="gs" data-k="${k}" aria-pressed="${s===k}">${l}</button>`).join("")}</div>
  ${s==="reg"?vReg():!roseBase()?needRose():s==="med"?gMedico():gRoster()}`}
/* la regola e i premi DI QUESTA LEGA, secondo il numero di squadre */
function regLega(){if(!N)return"";const po=NPO(N),out=N-8;
  const fmt=!po?`<b>${N} squadre: solo regular season.</b> Girone all'italiana ripetuto fino all'ultimo turno (il ${kL(NT)}); niente playoff: è campione chi è primo in classifica alla fine.`
    :N===8?`<b>8 squadre: come il Dreamers originale.</b> Regular season fino al turno ${kL(NREG)}, poi playoff a due tabelloni: 1ª-4ª per il titolo, 5ª-8ª per il 5° posto.`
    :`<b>${N} squadre: 8 ai playoff, ${out} fuori.</b> Regular season fino al turno ${kL(NREG)}. Le prime 8 fanno i playoff come in Dreamers (1ª-4ª per il titolo, 5ª-8ª per il 5° posto). Le altre ${out} restano fuori e si giocano tra loro le ultime posizioni: ${out===2?"una serie 9ª contro 10ª":out===4?"un tabellone 9ª-12ª":out===6?"un tabellone 9ª-12ª e una serie 13ª contro 14ª":"due tabelloni, 9ª-12ª e 13ª-16ª"}.`;
  const rows=Array.from({length:N},(_,i)=>{const p=i+1,a=premioRS(p,N),b=premioPO(p,N);return`<tr${po&&p===9?' class="cut"':""}><td>${p}°</td><td>${a}</td>${po?`<td>${b||"—"}</td>`:""}</tr>`}).join("");
  return`<div class="bdregl"><h5>Questa lega · ${N} squadre</h5><p>${fmt}${po?` Serie al meglio delle 5: fase 1 semifinali (turni ${kL(NREG+1)}-${kL(NREG+5)}), fase 2 finali (turni ${kL(NREG+6)}-${kL(NT)}).`:""}</p>
  <p><b>Premi di fine anno</b> (crediti in cassa per la stagione dopo). La filosofia è quella del Dreamers: il premio di regular season cresce per chi arriva dietro, così chi è in fondo può ricostruire${N>8?`; dal 9° posto in giù sale di 100 crediti a posizione`:""}.${po?` Il premio playoff va per piazzamento finale: niente ai primi tre (hanno già vinto sul campo), poi chi vince il suo tabellone prende di più.`:" Senza playoff c'è solo questo premio."}</p>
  <table class="bdregt"><thead><tr><th>Posto</th><th>Regular season</th>${po?"<th>Playoff</th>":""}</tr></thead><tbody>${rows}</tbody></table>
  ${po&&N>8?`<p class="note">La riga tratteggiata separa le 8 dei playoff da chi resta fuori.</p>`:""}</div>`}

/* ============ COME DREAMERS: profilo giocatore originale, storico trade, sala trofei, strumenti delle Statistiche ============ */
/* il profilo ORIGINALE dell'app (grafico, confronto, segui, medie, partita per partita), con la squadra della Lega Bot al posto di quella vera */
function origProf(n,t){try{let rt=null;for(const k in ROSTER)if(ROSTER[k].some(p=>p[0]===n)){rt=k;break}let h="";
    if(rt){const T=TEAMS[rt],sv={nick:T.nick,name:T.name,city:T.city,bg:T.bg,fg:T.fg,trim:T.trim},c=t?TM[t]:null;
      Object.assign(T,c?{nick:c.nick,name:c.name,city:c.city,bg:c.bg,fg:c.fg||"#fff",trim:c.trim}:{nick:"Free agent",name:"Free agent · Lega Bot",city:"Free agent",bg:"#334155",fg:"#fff",trim:"#94a3b8"});
      try{curTeam=rt;curPlayer=n;gFrom="bdream";h=vGiocatore()}finally{Object.assign(T,sv)}}
    else if(typeof FA!=="undefined"&&FA.some(y=>y[0]===n)){faP=n;faFrom="bdream";h=vFAP()}
    if(!h||/Giocatore non trovato/.test(h))return"";
    h=h.replace(/<button class="gback"[^>]*>[\s\S]*?<\/button>/,"");
    /* la maglia è quella della franchigia della Lega Bot */
    h=h.replace(/<div class="gjer">[\s\S]*?<\/div>\s*<div class="gtit">/,`<div class="gjer bdgjer">${maglia(t||"FA",n)}</div><div class="gtit">`).replace(/<div class="rookie">Slot Rookie<\/div>/,"");return h}catch(e){console.error(e);return""}}
/* ---- STORICO TRADE (stessa grafica di «Storico trade» dell'originale): scambi, aste free agent, trade speciali, svincoli ---- */
function vStorico(){const s=BDV.trs||"tutte",M=(G.mosse||[]).slice().sort((a,b)=>b.ts-a.ts).filter(m=>s==="tutte"?true:s==="rel"?(m.tipo==="rel"||m.tipo==="fa"):m.tipo===s);
  const dd=m=>{const d=new Date(m.ts);return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")};
  const pl=L=>L.map(n=>`<span data-cd="pl" data-n="${H(n)}" role="link">${H(sur(n))}<i class="bdstv">${Math.round(dv(n))}</i></span>`).join("");
  const crS=(v,neg)=>v?`<span class="tcr2">${neg?"−":"+"}${v} cr</span>`:"";
  const arw=d=>d==="in"?`<i class="tar in" title="Entra"><svg viewBox="0 0 16 12" aria-hidden="true"><path d="M15 6H3M7 1.5 2.2 6 7 10.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`:d==="out"?`<i class="tar out" title="Esce"><svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h12M9 1.5 13.8 6 9 10.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`:"";
  const cell=(t,lab,d,inner)=>`<div class="tc"><span class="bdstw" style="--tc:${TM[t].bg}" data-cd="team" data-t="${t}">${badgeT(t)}</span><div class="tct"><small>${TM[t].nick}${t===ME?" (tu)":""}${lab?" · "+lab:""}</small><div class="trc tdir">${arw(d)}<div>${inner}</div></div></div></div>`;
  const rows=M.map(m=>{let tipo="Scambio",a="",b="";
    if(m.tipo==="tr"){const cr=m.cr||0;a=cell(m.a,"riceve","in",pl(m.ricevi)+crS(cr<0?-cr:0,false));b=cell(m.b,"riceve","in",pl(m.da)+crS(cr>0?cr:0,false))}
    else if(m.tipo==="asta"){tipo="Asta"+(m.nb?` · ${m.nb} offert${m.nb===1?"a":"e"}`:"");a=cell(m.t,"acquista","in",pl([m.in])+crS((m.cr||0)+COMM,true));b=cell(m.t,"svincola","out",pl([m.out]))}
    else if(m.tipo==="sp"){tipo="Speciale";a=cell(m.t,"entra","in",pl([m.in])+crS(SP[m.sp]?SP[m.sp].cr:0,true));b=cell(m.t,"esce · speciale "+m.sp,"out",pl([m.out]))}
    else if(m.tipo==="rel"||m.tipo==="fa"){tipo="Svincolo";const O=Array.isArray(m.out)?m.out:[m.out];a=cell(m.t,m.in?"prende":"svincola",m.in?"in":"out",pl(m.in?[m.in]:O));b=m.in?cell(m.t,"svincola","out",pl(O)):`<div class="tc"></div>`}
    else return"";
    return`<div class="tr3"><div class="tty3"><span>${tipo} · ${dd(m)}</span></div>${a}${b}<div class="trshc"><small class="bdstk">${(m.k||k0())>kNow()?"dal ":""}T${kL(m.k||k0())}</small></div></div>`}).join("");
  return`<div class="gdmsw" role="tablist">${[["tutte","Tutte"],["tr","Scambi"],["asta","Aste"],["sp","Speciali"],["rel","Svincoli"]].map(([k,l])=>`<button data-cd="trs" data-k="${k}" role="tab" aria-selected="${s===k}">${l}</button>`).join("")}</div>
  ${HDR("Trade Alert",`<em>Operazioni chiuse · ${M.length}</em>`)}${rows?`<div class="tbl-wrap ttab">${rows}</div>`:`<div class="cempty">${s!=="tutte"?"Ancora niente in questa categoria.":"Ancora nessuna operazione: scambi, aste e speciali compaiono qui appena si chiudono."}</div>`}
  <p class="note">Tutto lo storico della dinastia: scambi (con i crediti), aste dei free agent (offerta + ${COMM} di commissione), trade speciali e svincoli. Il numero accanto al nome è il valore di oggi; T = turno in cui l'operazione è valida.</p>`}
/* ---- SALA TROFEI (stessa grafica dell'originale): classifica competenza + una tabella per ogni anno ---- */
function vTrofei2(){const S=G.storia||[],P=roseBase()?po():null,pts=p=>N-p+1,med=p=>p<=3?`<span class="medal m${p}">${p}</span>`:p;
  const tmc=t=>`<div class="tmcell"><span class="bdstw sm" style="--tc:${TM[t].bg}">${badgeT(t)}</span><div><b>${TM[t].nick}${t===ME?" · tu":""}</b><small>${TM[t].city}</small></div></div>`;
  const tot=ORD.map(t=>{const p=S.map(s=>s.ordine.indexOf(t)+1);return{t,p,pt:p.reduce((a,x)=>a+(x?pts(x):0),0),tit:p.filter(x=>x===1).length,rs:S.filter(s=>s.rs===t).length}});
  tot.sort((a,b)=>{if(b.pt!==a.pt)return b.pt-a.pt;for(let k=1;k<=N;k++){const d=b.p.filter(x=>x===k).length-a.p.filter(x=>x===k).length;if(d)return d}for(let i=S.length-1;i>=0;i--)if(a.p[i]!==b.p[i])return a.p[i]-b.p[i];return ORD.indexOf(a.t)-ORD.indexOf(b.t)});
  const yrs=S.map(s=>`<th class="c" title="Anno ${s.anno}">A${s.anno}</th>`).join("");
  const rows=tot.map((x,i)=>`<tr class="${i===0&&S.length?"lead":""}" data-cd="team" data-t="${x.t}"><td class="rk">${S.length?med(i+1):i+1}</td><td class="tm">${tmc(x.t)}</td>${x.p.map(q=>`<td class="yr">${q?pts(q):"–"}<small>${q?q+"°":""}</small></td>`).join("")}<td class="ttl">${x.tit?`<b style="color:var(--gold)">${x.tit}</b>`:"–"}</td><td class="ttl">${x.rs?`<b style="color:var(--gold)">${x.rs}</b>`:"–"}</td><td class="pt">${x.pt}</td></tr>`).join("");
  const seasons=S.slice().reverse().map(s=>`<section class="gmseason">${HDR("Anno "+s.anno,`<em>${H(s.season)} · Campione: ${TM[s.ordine[0]].nick} · Regular season: ${TM[s.rs].nick}</em>`)}
   <div class="tbl-wrap"><table class="ssn" style="min-width:0"><tbody>${s.ordine.map((t,i)=>`<tr><td class="rk">${med(i+1)}</td><td class="tm">${tmc(t)}</td><td class="pt">+${pts(i+1)} pt</td></tr>`).join("")}</tbody></table></div></section>`).join("");
  return`<div class="sala-oro bdsala"><div class="s3go bds3">✦ Sala trofei · ${H(SAVE.nome)} ✦<small>${P&&!P.champ?`Stagione ${H(G.cfg.season)} in corso · anno ${G.cfg.anno}${roseBase()?` · in testa ${TM[classifica()[0].t].nick}`:""}`:"I titoli della dinastia"}</small></div>${HDR("Classifica competenza")}
  <div class="tbl-wrap"><table class="gmh"><thead><tr><th>#</th><th>Squadra</th>${yrs}<th class="c" title="Titoli">🏆</th><th class="c" title="Coppe regular season">RS</th><th>Pt</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="note">A1, A2… = punti in ogni anno (sotto il piazzamento). 🏆 = titoli vinti${NPO(N)?" (playoff)":""}. RS = primi posti in regular season (non danno punti). Ogni stagione: ${N} punti al 1°, ${N-1} al 2° e così via fino a 1 punto all'ultimo. A parità di punti conta chi ha più titoli, poi più secondi posti e così via; poi il piazzamento nella stagione più recente.${S.length?"":" Il primo anno entra in classifica alla fine di questa stagione."}</p>
  ${seasons}</div>`}
/* ---- strumenti delle Statistiche dell'originale (College, Efficienza Cup, Trend): si aprono quelli veri e «indietro» riporta nella Lega Bot ---- */
function statTools(){return`<button class="effbig col" data-cd="otool" data-k="college"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9.5L12 5l9.5 4.5L12 14z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 11.5v4.2c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.2M21.5 9.5v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>College</span><i>›</i></button>
  <div class="effpair2"><button class="cupbtn" data-cd="otool" data-k="cup"><svg class="cupt" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Efficienza Cup</span><i>›</i></button><button class="trbtn" data-cd="otool" data-k="trend"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8M15 7h6v6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Calcola il trend</span><i>›</i></button></div>`}
try{if(!VIEWS.__bdEff){const E0=VIEWS.efficienza;VIEWS.__bdEff=1;VIEWS.efficienza=function(){if(window.BD_RET&&Date.now()-window.BD_RET<36e5){window.BD_RET=0;cur="bdream";return VIEWS.bdream()}window.BD_RET=0;return E0.apply(this,arguments)}}}catch(e){}

/* ---- STATISTICHE · SQUADRA: la pagina «effsquadra» dell'originale (previsione con dettaglio, valore squadra con le percentuali, periodo, filtri, statistiche avanzate) con la rosa della Lega Bot ---- */
function origSq(t){const K=x=>"bd"+x,W=window,sv={drForm:W.drForm,drTeamData:W.drTeamData,badge:W.badge,valAt:W.valAt,spFuori:W.spFuori};let h="";
  try{const R=(roseNow()[t]||[]).filter(n=>PL[n]),st=classifica().find(x=>x.t===t)||{n:0,pf:0};let rec=null;
    for(let j=k0();j<=NT;j++){const Wj=week(j);if(!Wj.closed)continue;const p=pairs(j).find(x=>x.includes(t));if(!p)continue;const v=squadra(j,t,Wj).score,o=p[0]===t?p[1]:p[0];if(!rec||v>rec.v)rec={v,j,o}}
    ORD.forEach(x=>{const c=TM[x];TEAMS[K(x)]={nick:c.nick,name:c.name,city:c.city,bg:c.bg,fg:"#fff",txt:"#fff",trim:c.trim}});
    ROSTER[K(t)]=R.map(n=>[n,0,PL[n].r,PL[n].nba,PL[n].q]);
    W.drForm=()=>({[K(t)]:{t:R.slice(),r:[]}});W.spFuori=()=>false;
    W.drTeamData=()=>({S:{n:st.n,pf:st.pf,w:st.w,l:st.l},recG:rec?{pf:rec.v,g:kL(rec.j),opp:K(rec.o)}:null});
    W.badge=(k,cls)=>String(k).startsWith("bd")&&T16[String(k).slice(2)]?badgeT(String(k).slice(2)):sv.badge(k,cls);
    W.valAt=(n,ts)=>{const v=sv.valAt(n,ts);return v==null?v:v*((PL[n]&&PL[n].gv)||1)};
    effSq=K(t);effSqPick=false;h=vEffSquadra()}
  catch(e){console.error(e);h=""}
  finally{Object.assign(W,sv);ORD.forEach(x=>{delete TEAMS[K(x)]});delete ROSTER[K(t)];try{effSq=null}catch(e){}}
  if(!h||/Squadra non trovata/.test(h))return"";
  h=h.replace(/<button class="gback[^>]*>[\s\S]*?<\/button>/,"").replace(/<div class="chips">[\s\S]*?<\/div>/,"").replace(/<div class="esqctl">[\s\S]*?<\/div>/,"")
    .replace(/data-plt="[^"]*" data-pln="/g,'data-cd="pl" data-n="').replace(/turni Dreamers/g,"turni giocati");
  return`<button class="gback esqback" data-cd="stat" data-k="sq">‹ Squadre</button><div class="chips">${ORD.map(x=>`<button class="chip" data-cd="stt" data-t="${x}" aria-pressed="${x===t}">${badgeT(x)}${TM[x].nick}</button>`).join("")}</div><div class="bdesq">${h}</div>`}
try{document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".bdesq [data-esqm],.bdesq [data-esqfil],.bdesq [data-esqrole],.bdesq [data-esqreset],.bdesq [data-esqadv],.bdesq [data-esqmet]");if(!b||cur!=="bdream")return;e.preventDefault();const d=b.dataset;
    if(d.esqm){const rg=espMonth(ESP.sz,+d.esqm);ESP.da=rg.da;ESP.a=rg.a}else if(d.esqfil)esqFOpen=!esqFOpen;
    else if(d.esqrole){const v=d.esqrole,n=esqRole.includes(v)?esqRole.replace(v,""):esqRole+v;esqRole=n?"GFC".split("").filter(q=>n.includes(q)).join(""):"GFC"}
    else if(d.esqreset){esqRole="GFC";esqMet="pdk";esqAdv=false}else if(d.esqadv!=null)esqAdv=!!+d.esqadv;else if(d.esqmet)esqMet=d.esqmet;
    const y=scrollY;render();scrollTo(0,y)});
  document.addEventListener("change",e=>{const z=e.target.closest&&e.target.closest(".bdesq select[data-esqsz]");if(!z||cur!=="bdream"||!z.value)return;ESP.sz=z.value;const rg=perSzRange(z.value);ESP.da=rg[0];ESP.a=rg[1];const y=scrollY;render();scrollTo(0,y)})}catch(e){}

try{if(!document.getElementById("bdcss")){const st=document.createElement("style");st.id="bdcss";st.textContent=('.cdroom h2.lbmh{grid-template-columns:minmax(0,1fr) max-content minmax(0,1fr)!important}.cdroom h2.lbmh>.lbmw{width:auto!important;max-width:none;flex:none!important;margin:0!important;justify-self:center}.cdroom h2.lbmh>span:first-child:empty{display:block;min-width:0}.cdroom h2.lbmh>.cdkbtn{justify-self:end;display:flex;flex-direction:column;align-items:center;gap:1px;padding:3px 6px 4px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#141b36;color:#c4b5fd;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent}.cdroom .cdkbtn .cdkbj{display:block;width:28px;height:30px}.cdroom .cdkbtn .cdkbj svg{width:100%;height:100%;display:block}.cdroom .cdkbtn small{font-size:9px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;line-height:1}.cdroom .cdkbtn:active{transform:scale(.93)}.cdroom .cdsvbar{display:flex;align-items:center;gap:8px;width:100%;margin:0 0 10px;padding:9px 12px;border-radius:12px;border:1px solid rgba(167,139,250,.35);background:linear-gradient(100deg,rgba(124,58,237,.22),rgba(124,58,237,.06));color:inherit;font-family:inherit;cursor:pointer;text-align:left}.cdroom .cdsvbar b{flex:1;font-size:14px;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cdroom .cdsvbar em{font-style:normal;font-size:12px;font-weight:700;color:#c4b5fd}.cdroom .cdsvl{display:flex;flex-direction:column;gap:10px;margin:10px 0 14px}.cdroom .cdsv{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center;padding:12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-left:5px solid var(--tc)}.cdroom .cdsv.on{background:color-mix(in srgb,var(--tc) 18%,transparent);border-color:color-mix(in srgb,var(--tc) 60%,transparent)}.cdroom .cdsvi{min-width:0;display:flex;flex-direction:column;gap:2px}.cdroom .cdsvi b{font-size:16px;font-weight:800}.cdroom .cdsvi small{font-size:12px;opacity:.75}.cdroom .cdsvq{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#475569;color:#fff;font-weight:900;font-size:20px}.cdroom .cdsvb{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}.cdroom .cdsvb button{flex:1;min-width:80px;padding:8px 10px;border-radius:10px;border:0;background:#7c3aed;color:#fff;font-family:inherit;font-weight:800;font-size:13px;cursor:pointer}.cdroom .cdsvb button.alt{background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(255,255,255,.15)}.cdroom .cdsvb button.del{color:#fca5a5}.cdroom .dpan.dptr{display:block;opacity:.85;margin-top:8px}.cdroom .dpan.dptr .dphalf{width:100%;max-width:none}.cdroom .dpan.dptr .dpg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cdroom .duz.z-trib .du{opacity:.75}.cdroom .fanm .cdfab{display:inline-flex;align-items:center;gap:3px;margin-top:4px;padding:3px 9px;border-radius:999px;border:0;background:#16a34a;color:#fff;font-family:inherit;font-weight:800;font-size:10.5px;line-height:1.2;letter-spacing:.02em;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.2)}.cdroom .fanm .cdfab[aria-expanded=true]{background:#475569}.cdroom tr.cdfaon td{background:color-mix(in srgb,#16a34a 10%,transparent)}.cdroom tr.cdfatr td{padding:6px 4px 10px;white-space:normal;text-align:left}.cdroom tr.cdfatr .cdfa-box{margin:0}.cdroom .cdnr.cdnx{justify-content:center;opacity:.8}.cdroom .faqrow .csgo[aria-pressed=true]{background:#16a34a;color:#fff;border-color:#16a34a}.cdtl .badge{width:16px!important;height:16px!important;display:inline-block;vertical-align:-3px;margin-right:3px}\n.cdroom .cdsrch{margin:0 0 10px}\n.cdroom .cdsrch input{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:12px;border:1px solid rgba(196,181,253,.3);background:rgba(15,8,40,.6);color:#fff;font-size:15px}\n.cdroom .farow{cursor:pointer}\n.cdroom .snrow{cursor:pointer}\n.cdroom .chip .badge{width:20px;height:20px;display:inline-block}\n.cdroom .esqhead .badge{width:64px;height:64px;display:inline-block}\n.cdnav{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;margin:4px -16px 14px;padding:8px 16px;position:sticky;top:0;z-index:6;background:rgba(10,6,30,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}\n.cdnav::-webkit-scrollbar{display:none}\n.cdnav button{flex:0 0 auto;background:rgba(30,20,70,.65);border:1px solid rgba(196,181,253,.25);color:#e9ddff;font-family:var(--display,Barlow Condensed,sans-serif);font-style:italic;font-weight:800;font-size:14px;letter-spacing:.03em;text-transform:uppercase;padding:9px 12px;cursor:pointer;transform:skewX(-14deg);white-space:nowrap}\n.cdnav button>span{display:inline-block;transform:skewX(14deg)}\n.cdnav button[aria-pressed=true]{background:linear-gradient(180deg,#a855f7,#6d28d9);color:#fff;border-color:transparent;box-shadow:0 4px 14px rgba(168,85,247,.5)}\n.cdroom .drtabs.cdsub{grid-template-columns:repeat(3,1fr)}\n.cdsqi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;margin:10px 0 14px;border-radius:14px;overflow:hidden;border:1px solid color-mix(in srgb,var(--tc) 55%,transparent);background:color-mix(in srgb,var(--tc) 45%,transparent)}\n.cdsqi>div{background:rgba(10,14,30,.86);padding:9px 6px;text-align:center;display:flex;flex-direction:column;gap:2px;min-width:0}\n.cdsqi small{font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}\n.cdsqi b{font:800 italic 19px var(--display,Barlow Condensed,sans-serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.cdsqi b i{font-size:12px;opacity:.6}\n.cdsqi .g b{font-size:13px;white-space:normal;line-height:1.1}\n.cdsqr .cdnm{text-align:left}\n.cdroom .cpl{cursor:pointer}\n.cdroom .cdhn.top .hmrail{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important}\n.cdroom .cdhn .hrl small{font-size:12px!important}\n.cdroom .cdhn .hsxg{grid-template-columns:repeat(var(--hc,4),1fr)!important}\n.cdroom .cdhn .ijr{grid-template-columns:repeat(var(--hc,4),minmax(0,1fr))!important}\n.cdroom .cdhn .hsxl .badge{width:44px!important;height:44px!important}\n.cdroom .cdhbar{margin:4px 0 12px}\n.cdroom .cdhres{margin:-4px 0 12px}\n.cdroom .ijp{cursor:pointer}\n.cdsq{display:grid;gap:12px;margin:12px 0}\n.cdsqc{border-radius:16px;padding:12px;background:linear-gradient(140deg,color-mix(in srgb,var(--tc) 55%,transparent),var(--cdb) 75%);border:1px solid var(--cdl)}\n.cdsqc.me{box-shadow:0 0 0 2px #facc15 inset}\n.cdsqh{display:flex;gap:10px;align-items:center}\n.cdsqh .drlg{flex:none}\n.cdsqh b{font-size:17px;display:block}\n.cdsqh small{display:block;opacity:.85;font-size:12px;line-height:1.35;margin-top:2px}\n.cdkit{display:flex;justify-content:center;gap:26px;margin:10px 0 8px}\n.cdkit>span{display:flex;flex-direction:column;align-items:center;gap:2px}\n.cdkj{display:block;width:64px;height:78px}\n.cdkj svg{width:100%;height:100%;display:block}\n.cdkit small{font-size:10px!important;opacity:.75;text-transform:uppercase;letter-spacing:.1em}\n.cdsqc>button{width:100%;padding:11px;border-radius:12px;border:0;background:#facc15;color:#111;font-weight:800;font-size:15px}\n.cdsqc.me>button{background:rgba(255,255,255,.14);color:#fff}\n.cdsqc>button:disabled{opacity:.45}\n.cdbot.me{box-shadow:0 0 0 2px #facc15 inset}\n.cdbot .cdkit{justify-content:flex-start;gap:14px;margin:6px 0 0}\n.cdbot .cdkj{width:44px;height:54px}\n.cdtu{display:flex!important;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}\n.cdtu .cdbtn{margin:0!important;padding:5px 10px!important;font-size:12px!important}\n.cdroom{--cdl:rgba(196,181,253,.18);--cdb:rgba(12,8,32,.72);color:#eef2f8}\n.cdroom .cdtabs{grid-template-columns:repeat(3,1fr)!important}.cdroom .cdsub{grid-template-columns:repeat(3,1fr)!important;margin-top:2px}\n.cdmsg{margin:8px 0 12px;padding:10px 12px;border-radius:12px;background:rgba(250,204,21,.12);border:1px solid rgba(250,204,21,.35);font-size:13.5px;line-height:1.35}.cdmsg.ok{background:rgba(74,222,128,.12);border-color:rgba(74,222,128,.4)}.cdmsg.ko{background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.4)}\n.cdcta{display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:16px;margin:6px 0 14px;background:linear-gradient(135deg,rgba(124,58,237,.35),rgba(12,8,32,.8));border:1px solid rgba(196,181,253,.35)}.cdcta.win{background:linear-gradient(135deg,rgba(245,180,0,.3),rgba(12,8,32,.85));border-color:rgba(253,230,138,.5)}\n.cdcta b{font:800 italic 20px var(--display,system-ui);letter-spacing:.02em}.cdcta span{font-size:13.5px;line-height:1.4;opacity:.9}.cdcta button,.cdbtn{border:0;border-radius:12px;padding:11px 14px;font:800 italic 15px var(--display,system-ui);letter-spacing:.03em;color:#fff;background:linear-gradient(180deg,#f43f5e,#be123c);cursor:pointer;text-transform:uppercase}\n.cdbtn{display:block;width:100%;margin:10px 0}.cdbtn.alt{background:rgba(255,255,255,.08);border:1px solid var(--cdl);font-size:13px}.cdbtn[disabled]{opacity:.4}\n.cdrow2{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cdrow2 .cdbtn{margin:8px 0;padding:10px 6px;font-size:11.5px}\n.cdnav{grid-template-columns:1fr!important}\n.cdnight{margin:0 0 10px;padding:8px 10px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl)}.cdnight>b{display:block;font:800 italic 13px var(--display,system-ui);text-transform:uppercase;letter-spacing:.05em;color:#c4b5fd;margin-bottom:4px}\n.cdnr{display:flex;align-items:center;gap:8px;width:100%;padding:7px 4px;border:0;border-top:1px solid rgba(255,255,255,.06);background:none;color:#eef2f8;text-align:left;cursor:pointer;font-size:13.5px}.cdnr:first-of-type{border-top:0}.cdnr span{flex:1;min-width:0;font-weight:700}.cdnr small{opacity:.75;font-size:12px}.cdnr em{font-style:normal;font-weight:800;color:#fcd34d;min-width:52px;text-align:right}\n.cdnews{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}.cdnw{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl);font-size:13px;line-height:1.35}.cdnw span{flex:1}.cdnw em{font-style:normal;font-weight:800;color:#fcd34d}.cdnw small{opacity:.7}\n.cdinfo{display:flex;flex-direction:column;gap:8px;margin:14px 0}.cdbot{display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;background:var(--cdb);border:1px solid var(--cdl)}.cdbot .drlg{width:46px;height:46px;flex:none}.cdbot .badge{width:46px!important;height:46px!important}.cdbot b{display:block;font:800 italic 16px var(--display,system-ui)}.cdbot small{font-size:12.5px;opacity:.85;line-height:1.35}\n.cdroom .drlg.s{width:20px!important;height:20px!important;flex:0 0 20px!important;display:inline-block!important;vertical-align:middle;grid-row:auto!important}.cdow{display:flex!important;align-items:center;gap:4px}.cdroom .drlg.s .badge{width:20px!important;height:20px!important}\n.cdfil{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}.cdsel select,.cdq,.cdin{width:100%;padding:9px 10px;border-radius:10px;border:1px solid var(--cdl);background:#120c2c;color:#fff;font:600 13px system-ui}.cdq{grid-column:1/-1}\n.cdlist{display:flex;flex-direction:column;gap:5px}.cdlh{display:grid;grid-template-columns:1fr 58px 52px 46px;gap:6px;padding:0 8px;font:800 10.5px system-ui;letter-spacing:.06em;opacity:.6}\n.cdrow{display:grid;grid-template-columns:34px 1fr 58px 52px 46px;align-items:center;gap:6px;width:100%;padding:6px 8px;border-radius:12px;border:1px solid var(--cdl);background:var(--cdb);color:#eef2f8;text-align:left;cursor:pointer}\n.cdrow .cdrk{font:800 italic 16px var(--display,system-ui);text-align:center;opacity:.8}\n.cdj{display:block;width:34px;height:42px}.cdj svg{width:100%;height:100%}.cdj.big{width:70px;height:86px;flex:none}\n.cdnm{min-width:0}.cdnm b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cdnm small{display:block;font-size:11.5px;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cdow{opacity:1!important;font-weight:700}\n.cdfa{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.06em;padding:1px 5px;border-radius:6px;background:rgba(74,222,128,.18);color:#86efac}\n.cdv{font-weight:800;font-size:14px;text-align:center}.cdv small{display:block;font-size:10.5px;opacity:.6;font-weight:600}\n.cdroom .pdkx{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:48px;padding:4px 6px;border-radius:10px;font-weight:800}.cdroom .pdkx i{font-style:normal;font-size:9.5px;opacity:.8}\n.cdph{display:flex;gap:12px;align-items:center;padding:12px;border-radius:16px;margin:8px 0;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 55%,transparent),rgba(12,8,32,.85));border:1px solid var(--cdl)}.cdph>div>b{display:block;font:800 italic 22px var(--display,system-ui)}.cdph small b{font:inherit;font-weight:800}.cdph small .drlg{display:inline-block;vertical-align:middle}.cdph small{display:block;font-size:12.5px;opacity:.9;margin-top:2px}\n.cdkpi{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.cdkpi div{padding:9px 4px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl);text-align:center}.cdkpi b{display:block;font:800 italic 20px var(--display,system-ui)}.cdkpi small{font-size:10.5px;opacity:.7}\n.cdgl{display:grid;grid-template-columns:78px 1fr auto;gap:8px;padding:7px 10px;border-bottom:1px solid rgba(255,255,255,.06);font-size:13.5px}.cdgl em{font-style:normal;color:#fcd34d;font-weight:800}\n.cdlog{border-radius:12px;overflow:hidden;border:1px solid var(--cdl)}.cdlgh,.cdlgr{display:grid;grid-template-columns:44px 1fr 30px 30px 30px 30px 58px;gap:4px;align-items:center;padding:6px 8px;font-size:12.5px}.cdlgh{font-weight:800;font-size:10.5px;opacity:.6;background:rgba(255,255,255,.04)}.cdlgr{border-top:1px solid rgba(255,255,255,.06)}.cdlgr span:nth-child(2){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.cdfa-box{display:flex;flex-direction:column;gap:2px;padding:10px;border-radius:12px;background:rgba(74,222,128,.08);border:1px solid rgba(74,222,128,.35);margin:6px 0}.cdfa-box>small{opacity:.75;font-size:11.5px;margin-top:4px}\n.cdgame{margin:0 0 10px;border-radius:14px;background:var(--cdb);border:1px solid var(--cdl);overflow:hidden}.cdgame.lv{border-color:rgba(248,113,113,.6)}\n.cdgh{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;padding:9px 10px;background:rgba(255,255,255,.04)}.cdtm{display:flex;align-items:center;gap:6px;min-width:0}.cdtm:last-child{justify-content:flex-end;text-align:right}.cdtm img{width:26px;height:26px;object-fit:contain;flex:none}.cdtm b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85}.cdtm em{font:800 italic 19px var(--display,system-ui);font-style:normal;opacity:.75}.cdtm.w b,.cdtm.w em{opacity:1;color:#fff}\n.cdst{font:800 11.5px system-ui;padding:3px 8px;border-radius:8px;background:rgba(255,255,255,.08);white-space:nowrap}.cdgame.lv .cdst{background:#dc2626}\n.cdbx{padding:4px 8px 8px}.cdbe{opacity:.65;font-size:12px}.cdbr{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto;column-gap:8px;width:100%;padding:6px 4px;border:0;border-top:1px solid rgba(255,255,255,.06);background:none;color:#eef2f8;text-align:left;cursor:pointer}.cdbr.me{background:rgba(163,230,53,.07)}.cdbn{display:flex;align-items:center;gap:6px;font-size:13.5px}.cdbs{grid-row:2;font-size:11.5px;opacity:.75}.cdbr .pdkx{grid-row:1/3;grid-column:2}\n.cdsq{padding:10px;border-radius:14px;margin-bottom:10px;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 40%,transparent),rgba(12,8,32,.85));border:1px solid var(--cdl)}.cdsqh{display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center}.cdsqh .drlg{grid-row:1/3}.cdsqh b{font:800 italic 16px var(--display,system-ui)}.cdsqh small{font-size:12px;opacity:.8}\n.cdbars{display:flex;align-items:flex-end;gap:4px;height:70px;margin:10px 0 16px}.cdbars i{flex:1;background:linear-gradient(180deg,#fcd34d,#f59e0b);border-radius:4px 4px 0 0;position:relative;min-height:3px}.cdbars em{position:absolute;bottom:-15px;left:0;right:0;text-align:center;font-style:normal;font-size:9.5px;opacity:.7}.cdcap{font-size:12px;opacity:.85}\n.cdbots{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px}.cdbots button{display:flex;align-items:center;justify-content:center;gap:5px;padding:9px 4px;border-radius:12px;border:1px solid var(--cdl);background:var(--cdb);color:#fff;font:800 italic 14px var(--display,system-ui)}.cdbots button[aria-pressed="true"]{background:linear-gradient(180deg,#f43f5e,#be123c)}\n.cdtr{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cdtr h5{margin:4px 0 6px;font:800 italic 13px var(--display,system-ui);text-transform:uppercase;letter-spacing:.05em;color:#c4b5fd}\n.cdpick{display:grid;grid-template-columns:18px 1fr auto;gap:4px;align-items:center;width:100%;margin-bottom:4px;padding:7px 6px;border-radius:10px;border:1px solid var(--cdl);background:var(--cdb);color:#eef2f8;font-size:12px;text-align:left;cursor:pointer}.cdpick span{opacity:.6;font-weight:800}.cdpick b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cdpick em{font-style:normal;font-weight:800;color:#fcd34d}.cdpick.on{background:rgba(244,63,94,.28);border-color:#f43f5e}\n.cdtrv{margin:10px 0 0;padding:10px;border-radius:12px;background:var(--cdb);border:1px solid var(--cdl);font-size:13px;line-height:1.4}.cdtrv .pos{color:#4ade80}.cdtrv .neg{color:#f87171}\n.cdauc{padding:12px;border-radius:16px;margin:6px 0 10px;background:var(--cdb);border:1px solid var(--cdl)}.cdauc>b{display:block;font:800 italic 18px var(--display,system-ui)}.cdauc>small{display:block;font-size:12.5px;opacity:.8;margin-top:3px}.cdauc.live{border-color:#f43f5e;background:linear-gradient(160deg,rgba(244,63,94,.22),rgba(12,8,32,.9))}\n.cdauch{display:flex;gap:10px;align-items:center;margin:8px 0}.cdauch b{display:block;font:800 italic 21px var(--display,system-ui)}.cdauch small{font-size:12px;opacity:.85}\n.cdsteps{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.cdsteps span{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:8px;background:rgba(255,255,255,.07);font-size:12px}.cdsteps b{color:#fcd34d}\n.cdlead{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;padding:10px;border-radius:12px;background:rgba(0,0,0,.25);margin:8px 0}.cdlead .drlg{grid-row:1/3}.cdlead b{font:800 italic 26px var(--display,system-ui);color:#fcd34d}.cdlead small{font-size:12px;opacity:.85}\n.cdbids{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.cdbids button{flex:1;min-width:58px;padding:9px 4px;border:0;border-radius:11px;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;font:800 italic 18px var(--display,system-ui)}.cdbids button small{display:block;font-size:10px;opacity:.85}.cdbids .cdin{flex:2;min-width:110px}.cdhint{display:block;opacity:.7;font-size:12px;margin-top:4px}\n.cdrose{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}.cdrs{padding:8px;border-radius:12px;background:linear-gradient(160deg,color-mix(in srgb,var(--tc) 35%,transparent),rgba(12,8,32,.9));border:1px solid var(--cdl);font-size:11.5px}.cdrsh{display:flex;align-items:center;gap:5px;margin-bottom:4px}.cdrsh b{font:800 italic 14px var(--display,system-ui);flex:1}.cdrsh em{font-style:normal;font-size:10.5px;opacity:.85}\n.cdrsr{display:flex;flex-wrap:wrap;gap:3px;align-items:center;margin:2px 0}.cdrsr i{font-style:normal;font-weight:800;opacity:.55;width:12px}.cdrsr span{padding:1px 5px;border-radius:6px;background:rgba(255,255,255,.08)}.cdrsr span b{color:#fcd34d}\n.cdprompt{width:100%;min-height:90px;margin:6px 0;border-radius:10px;background:#0b0820;color:#c4b5fd;border:1px solid var(--cdl);font:12px ui-monospace,monospace;padding:8px}\n.cdgm{margin:2px 0 8px!important}.cdreg p{font-size:13.5px;line-height:1.45}.cdmini .drcr{padding-top:6px;padding-bottom:6px}.cdnote{margin-top:10px}')+'\n'+'.bdroom .bdbub{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#ef4444;color:#fff;font:800 11px/1 system-ui;font-style:normal;margin-left:3px}\n.bdnn{display:flex;align-items:center;justify-content:center;gap:18px;margin:12px 0 4px}.bdnn button{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:800 24px/1 system-ui}.bdnn button:disabled{opacity:.3}.bdnn div{text-align:center}.bdnn b{display:block;font:900 44px/1 "Barlow Condensed",Impact,sans-serif;color:#fff}.bdnn small{opacity:.7}\n.bdnr{width:100%;margin:6px 0 12px;accent-color:#a78bfa}\n.bdsq .cdsqc.off{opacity:.42;filter:saturate(.4)}.bdsqb{display:flex;gap:6px;margin-top:8px}.bdsqb button{flex:1}.bdsqb button.alt{background:rgba(255,255,255,.08)!important;color:#e2e8f0!important;border:1px solid rgba(255,255,255,.2)!important}\n.bdof{display:block;width:100%;text-align:left;border:0;cursor:pointer}\n.bdhq3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px}.bdhq3 button{padding:9px 4px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;font-weight:700;font-size:12.5px}\n.bdcut{margin:8px 2px 4px;font:700 11px/1.2 system-ui;letter-spacing:.06em;text-transform:uppercase;opacity:.6;border-top:1px dashed rgba(255,255,255,.3);padding-top:6px}\n.bdseed{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.bdseed span{display:inline-flex;align-items:center;gap:4px;padding:3px 8px 3px 4px;border-radius:999px;background:rgba(255,255,255,.08);font-weight:700;font-size:12.5px}\n.bdser{border-radius:14px;padding:8px 10px;margin:8px 0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}.bdser>small{display:block;opacity:.7;font-size:11.5px;margin-bottom:4px}\n.bdsr{display:flex;align-items:center;gap:8px;padding:5px 2px;cursor:pointer}.bdsr b{flex:1}.bdsr em{font:900 22px/1 "Barlow Condensed",Impact,sans-serif;font-style:normal}.bdsr.w em{color:#4ade80}.bdsr.l{opacity:.55}\n.bdgare{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.bdgare span{font-size:11px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.07)}\n.bdcall .cdnr.on,.bdroom .cdbids button.on{outline:2px solid #4ade80;background:rgba(74,222,128,.15)!important}.bdcall .cdnr:disabled{opacity:.35}\n.bdast{border-radius:14px;padding:10px;margin:8px 0;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 30%,#0f172a),#0f172a);border:1px solid rgba(255,255,255,.14)}.bdast.lead{border-color:#4ade80}.bdast.done{opacity:.75}\n.bdah{display:flex;align-items:center;gap:10px}.bdah .cdj{width:44px;flex:none}.bdah>div:nth-child(2){flex:1;min-width:0}.bdah b{display:block;font-size:15px;cursor:pointer}.bdah small{display:block;opacity:.75;font-size:11.5px}\n.bdtop{display:flex;flex-direction:column;align-items:center;min-width:54px}.bdtop b{font:900 28px/1 "Barlow Condensed",Impact,sans-serif}.bdtop small{opacity:.7;font-size:10px}\n.bdbids{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 4px}.bdbids span{display:inline-flex;align-items:center;gap:3px;padding:2px 7px 2px 2px;border-radius:999px;background:rgba(255,255,255,.08);font-size:12px}.bdbids span .badge{width:20px;height:20px}.bdbids span.lt{background:#16a34a;color:#fff}.bdbids span.x{opacity:.5;text-decoration:line-through}.bdbids span.z{opacity:.4}\n.bdroom .cdbids button.x,.bdcuts button.x{background:#7f1d1d!important;color:#fff!important}\n.bdcuts{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.bdcuts button{padding:6px 9px;border-radius:9px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font-weight:700;font-size:12px}\n.bdfar{display:grid!important;grid-template-columns:40px 1fr auto auto;align-items:center;gap:8px}.bdfar .cdnm{cursor:pointer;min-width:0}.bdfab{display:flex;gap:4px}.bdfab button{padding:7px 9px;border-radius:9px;border:0;background:#7c3aed;color:#fff;font-weight:800;font-size:12.5px}.bdfab button.alt{background:#a16207}\n.bdofc{border-radius:14px;padding:10px;margin:8px 0;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 35%,#0f172a),#0f172a);border:1px solid rgba(255,255,255,.15)}.bdofc p{margin:6px 0;font-size:13.5px}\n.bdalbo{display:flex;align-items:center;gap:10px;padding:10px;margin:6px 0;border-radius:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 40%,#1c1917),#1c1917);border:1px solid #d4af37}.bdalbo>div{flex:1}.bdalbo small{display:block;opacity:.75;font-size:12px}.bdalbo em{font-size:26px;font-style:normal}\n.bdroom .cdrs.me{outline:2px solid #fcd34d}.bdroom .em.pos,.bdroom em.pos{color:#4ade80}.bdroom em.neg{color:#f87171}\n.bdnl{display:inline-block;width:18px;height:18px;vertical-align:middle}\n.bdroom .bdbub.g{background:#25d366;color:#04210f}\n.bdwa{margin:0 -12px;background:#0b141a;min-height:60vh;border-radius:0}.bdwah{display:flex;align-items:baseline;justify-content:space-between;padding:14px 16px 8px}.bdwah b{font:800 22px/1 system-ui;color:#e9edef}.bdwah small{color:#8696a0}\n.bdwar{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid #1f2c34;cursor:pointer}.bdwar:active{background:#202c33}\n.bdwav{width:48px;height:48px;flex:none;border-radius:50%;background:#202c33;display:grid;place-items:center;overflow:hidden}.bdwav .badge{width:44px;height:44px}.bdwav.grp{background:#1f2c34}\n.bdgrpic{display:grid;grid-template-columns:1fr 1fr;width:44px;height:44px}.bdgrpic .badge{width:22px!important;height:22px!important}\n.bdwai{flex:1;min-width:0}.bdwai b{display:block;color:#e9edef;font-size:15.5px;font-weight:600}.bdwai small{display:block;color:#8696a0;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.bdwat{display:flex;flex-direction:column;align-items:flex-end;gap:5px}.bdwat small{color:#8696a0;font-size:11.5px}.bdwat small.u{color:#25d366}.bdwat i{font-style:normal;min-width:20px;height:20px;border-radius:10px;background:#25d366;color:#0b141a;font:700 12px/20px system-ui;text-align:center;padding:0 5px}\n.bdwa.thr{background:#0b141a url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'80\' height=\'80\'%3E%3Cg fill=\'none\' stroke=\'%23ffffff\' stroke-opacity=\'.035\' stroke-width=\'2\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'9\'/%3E%3Cpath d=\'M50 55h20M60 45v20\'/%3E%3Cpath d=\'M55 15l10 10M65 15l-10 10\'/%3E%3C/g%3E%3C/svg%3E")}\n.bdwth{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:8px 10px;background:#202c33}.bdwth>button{background:none;border:0;color:#e9edef;font-size:28px;line-height:1;padding:0 4px}.bdwth .bdwav{width:40px;height:40px}.bdwth .bdwav .badge{width:38px;height:38px}.bdwth>div{flex:1;min-width:0}.bdwth b{display:block;color:#e9edef;font-size:16px}.bdwth small{display:block;color:#8696a0;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bdwth .bdwtb{font-size:20px}\n.bdwbody{padding:8px 10px 10px;display:flex;flex-direction:column;gap:2px}\n.bddate{text-align:center;margin:10px 0 6px}.bddate span{background:#182229;color:#8696a0;font-size:12px;padding:5px 10px;border-radius:8px}\n.bdsys{align-self:center;background:#182229;color:#8696a0;font-size:12.5px;padding:6px 10px;border-radius:8px;margin:6px 0;text-align:center}\n.bdmsg{display:flex;align-items:flex-end;gap:6px;margin-top:6px;max-width:100%}.bdmsg.cont{margin-top:1px}.bdmsg.me{justify-content:flex-end}\n.bdmsg .bdav{width:28px;height:28px;flex:none}.bdmsg .bdav .badge{width:28px;height:28px}\n.bdbub2{position:relative;max-width:82%;background:#202c33;color:#e9edef;border-radius:10px;padding:6px 9px 18px;font-size:14.5px;line-height:1.35;box-shadow:0 1px 1px rgba(0,0,0,.3)}.bdmsg.me .bdbub2{background:#005c4b}\n.bdmsg:not(.cont):not(.me) .bdbub2{border-top-left-radius:2px}.bdmsg.me:not(.cont) .bdbub2{border-top-right-radius:2px}\n.bdbub2 p{margin:0;white-space:pre-wrap;word-wrap:break-word}.bdbub2 p b{color:#fff}.bdfrom{display:block;font-size:12.5px;margin-bottom:2px}.bdfrom small{color:#8696a0;font-weight:400}\n.bdts{position:absolute;right:8px;bottom:3px;font-style:normal;font-size:10.5px;color:#8696a0}.bdmsg.me .bdts{color:#9fd8c9}\n.bdbub2.typ{padding:12px 14px;display:flex;gap:4px}.bdbub2.typ span{width:7px;height:7px;border-radius:50%;background:#8696a0;animation:bdtyp 1s infinite}.bdbub2.typ span:nth-child(2){animation-delay:.15s}.bdbub2.typ span:nth-child(3){animation-delay:.3s}@keyframes bdtyp{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}\n.bdpost{margin-top:6px;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#1e1b4b,#0f172a 60%,#3b0764);border:1px solid rgba(255,255,255,.15);cursor:pointer;min-width:240px}\n.bdposth{text-align:center;padding:10px 8px 8px;background:linear-gradient(90deg,#be123c,#7c3aed)}.bdposth small{display:block;font-size:10px;letter-spacing:.12em;opacity:.85}.bdposth b{display:block;font:900 italic 30px/1 "Barlow Condensed",Impact,sans-serif;letter-spacing:.04em}.bdposth em{font-style:normal;font-size:12px;opacity:.9}\n.bdpostm{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px;padding:7px 8px;border-top:1px solid rgba(255,255,255,.08)}.bdpostm.me{background:rgba(250,204,21,.1)}.bdpostm>span{display:flex;flex-direction:column;align-items:center;text-align:center}.bdpostm .badge{width:38px;height:38px}.bdpostm b{font:800 italic 14px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase}.bdpostm small{font-size:10.5px;color:#a5b4fc}.bdpostm i{font:900 italic 18px "Barlow Condensed",Impact,sans-serif;color:#facc15}\n.bdpostr{text-align:center;font-size:11px;color:#a5b4fc;padding:4px 0 8px}\n.bdtc{margin-top:6px;border-radius:10px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.12);overflow:hidden;min-width:240px}.bdtch{font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:5px 8px;background:rgba(255,255,255,.06)}\n.bdtcb{display:grid;grid-template-columns:1fr auto 1fr;gap:4px;padding:6px;align-items:center}.bdtcb>b{color:#facc15;font-size:18px}.bdtcs small{display:block;font-size:10.5px;color:#8696a0;text-transform:uppercase}.bdtcs span{display:block;font-size:12.5px;font-weight:600;padding:2px 0;cursor:pointer}.bdtcs span i{font-style:normal;opacity:.6;margin-right:3px}.bdtcs span em{display:block;font-style:normal;font-weight:400;font-size:10.5px;color:#8696a0}.bdtcs span.cr{color:#fde047}\n.bdtcn{font-size:11px;color:#8696a0;padding:0 8px 6px}.bdtcact{display:flex;gap:6px;padding:6px}.bdtcact button{flex:1;padding:8px 4px;border-radius:8px;border:0;background:#25d366;color:#0b141a;font-weight:800;font-size:12.5px}.bdtcact button.alt{background:#2a3942;color:#e9edef}\n.bdtcst{padding:6px 8px;font-size:12px;font-weight:700;color:#8696a0}.bdtcst.accettata{color:#25d366}.bdtcst.rifiutata{color:#f87171}\n.bdchips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px 2px;scrollbar-width:none}.bdchips button{flex:none;padding:7px 12px;border-radius:16px;border:1px solid #2a3942;background:#1f2c34;color:#e9edef;font-size:13px}.bdchips button.hi{background:#005c4b;border-color:#00a884}\n.bdwin{position:sticky;bottom:0;display:flex;gap:8px;padding:8px 10px 12px;background:#0b141a}.bdwin input{flex:1;min-width:0;border:0;border-radius:22px;background:#2a3942;color:#e9edef;padding:11px 16px;font-size:15px;outline:none}.bdwin button{width:44px;height:44px;border-radius:50%;border:0;background:#00a884;color:#fff;font-size:18px}\n.bdcomp{margin:6px 10px;border-radius:14px;background:#111b21;border:1px solid #2a3942;padding:8px}.bdcomph{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.bdcomph button{background:none;border:0;color:#8696a0;font-size:18px}\n.bdcr{display:flex;align-items:center;gap:10px;margin:8px 0}.bdcr button{width:48px;height:40px;border-radius:10px;border:1px solid #2a3942;background:#1f2c34;color:#e9edef;font-weight:800}.bdcr div{flex:1;text-align:center}.bdcr b{display:block;color:#fde047}.bdcr small{color:#8696a0;font-size:11.5px}\n.bdtoast{position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:9999;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(32,44,51,.97);color:#e9edef;box-shadow:0 8px 24px rgba(0,0,0,.5);animation:bdtoast 6s forwards;cursor:pointer}.bdtoast .bdav{width:36px;height:36px;flex:none}.bdtoast .bdav .badge{width:36px;height:36px}.bdtoast b{display:block;font-size:14px}.bdtoast small{display:block;font-size:13px;color:#cbd5e1}\n@keyframes bdtoast{0%{transform:translateY(-120%);opacity:0}8%,85%{transform:none;opacity:1}100%{transform:translateY(-120%);opacity:0;visibility:hidden}}\n.bdfeed{display:flex;flex-direction:column;gap:4px}.bdfi{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.05);border-left:3px solid #64748b}.bdfi.asta{border-left-color:#a855f7}.bdfi.sp{border-left-color:#f59e0b}.bdfi.tr{border-left-color:#22c55e}.bdfi.rel{border-left-color:#ef4444}.bdfi span{flex:1;font-size:13px}.bdfi small{font-size:11px;opacity:.6;white-space:nowrap}\n.bdtk{display:flex;align-items:stretch;margin:6px 0 10px;border-radius:10px;overflow:hidden;border:1px solid #8b5cf6;background:#1b1035}.bdtkl{flex:none;display:flex;flex-direction:column;justify-content:center;padding:4px 9px;background:linear-gradient(180deg,#8b5cf6,#5b21b6);color:#fff;font:800 11px/1.1 system-ui;letter-spacing:.05em}.bdtkl small{font-weight:600;font-size:9px;opacity:.85;letter-spacing:0}\n.bdtkv{flex:1;overflow:hidden;min-width:0}.bdtkt{display:inline-flex;white-space:nowrap;animation:bdtkmv 40s linear infinite}@keyframes bdtkmv{to{transform:translateX(-50%)}}\n.bdtki{display:inline-flex;gap:6px;align-items:baseline;padding:8px 12px;border-right:1px solid rgba(139,92,246,.3);font-size:13px;color:#fff}.bdtki em{font-style:normal;opacity:.8;font-size:12px}.bdtki i{font-style:normal;font-weight:800}.bdtki.su i{color:#4ade80}.bdtki.giu i{color:#f87171}\n.bdvd{font-style:normal;font-size:10.5px;font-weight:800;margin-left:5px}.bdvd.su{color:#4ade80}.bdvd.giu{color:#f87171}\n.bdclt{margin-bottom:8px}.bdclg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.bdclc{min-width:0;border-radius:12px;padding:8px 6px;background:rgba(255,255,255,.04);border-top:3px solid var(--tc)}.bdclc h5{margin:8px 2px 4px;font-size:12px;text-transform:uppercase;letter-spacing:.04em}.bdclc .cdbots{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.bdclc .cdpick{width:100%}.bdclc .bdcr button{width:38px;height:34px}\n.bdclres{border-radius:12px;padding:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);text-align:center}.bdclres.ok{border-color:#22c55e}.bdclres.mid{border-color:#f59e0b}.bdclres.bad{border-color:#ef4444}\n.bdclbar{display:flex;height:8px;border-radius:4px;overflow:hidden;margin-bottom:8px}.bdclbar i{display:block}.bdclnum{display:grid;grid-template-columns:1fr 1fr;gap:6px}.bdclnum b{display:block;font:800 22px/1 "Barlow Condensed",system-ui}.bdclnum small{font-size:11px;opacity:.7}\n.bdclv{display:block;margin-top:8px;font:800 italic 20px/1.1 "Barlow Condensed",system-ui;text-transform:uppercase}.bdclres.ok .bdclv{color:#4ade80}.bdclres.mid .bdclv{color:#fbbf24}.bdclres.bad .bdclv{color:#f87171}.bdclres>small{display:block;opacity:.8;margin-top:2px}\n.bdclw{margin:8px 0 0;color:#fbbf24;font-size:12.5px}.bdcln{margin:6px 0 0;font-size:12px;opacity:.8}.bdclgm{display:flex;gap:8px;align-items:center;text-align:left;margin-top:8px;padding:8px;border-radius:10px;background:rgba(0,0,0,.25);font-size:12.5px}.bdclgm .badge{width:32px;height:32px;flex:none}.bdclgm small{display:block;opacity:.75;margin-top:2px}.bdclres .cdbtn{margin-top:8px;width:100%}\n.bdvl{display:flex;flex-direction:column;gap:3px}.bdvr{display:grid;grid-template-columns:26px 30px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:6px 8px;border:0;border-radius:10px;background:rgba(255,255,255,.05);color:inherit;text-align:left}.bdvr .badge{width:30px;height:30px}.bdvk{font-size:11px;opacity:.6;text-align:center}.bdvfa{width:30px;height:30px;border-radius:50%;background:#334155;display:grid;place-items:center;font:800 10px system-ui}\n.bdvn{min-width:0}.bdvn b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bdvn small{font-size:11px;opacity:.65}.bdvv{text-align:right}.bdvv b{display:block;font:800 17px/1 "Barlow Condensed",system-ui;color:#fde047}.bdvv.pt b{color:#93c5fd}.bdvv small{font-size:9.5px;opacity:.65}\n.cdroom.bdroom .cdhn.top .hmrail{grid-template-columns:repeat(var(--rc,8),minmax(0,1fr))!important;gap:5px!important}.cdroom.bdroom .cdhn .hrl small{font-size:9.5px!important}\n.bdtv{margin:0 -4px}.bdtv .tvg.bdme{outline:2px solid rgba(250,204,21,.55)}.bdtvh{margin-top:18px}.bdtv .drtvl .badge{width:100%;height:100%}\n.bdtvo{display:inline-block;width:26px;height:26px}.bdtvo .badge{width:26px;height:26px;display:block}\n\n.bdgv{font-style:normal;font-size:10.5px;font-weight:800;margin-left:5px;color:#86efac;white-space:nowrap}\n.bdcut.out{color:#fca5a5;opacity:.85}\n.bdtag{font-style:normal;font-weight:700;color:#53bdeb}.bdtag.me{color:#0b141a;background:#25d366;border-radius:5px;padding:0 4px}\n.bdwau{display:flex;gap:4px;align-items:center}.bdwat i.tg{background:transparent;color:#25d366;border:1.5px solid #25d366;line-height:17px;height:20px;box-sizing:border-box}\n.bdgr{grid-template-columns:20px 34px minmax(0,1fr) auto auto}.bdgr .cdj{width:34px}.bdgm{grid-template-columns:20px minmax(0,1fr) auto}.bdvn small{display:block}\n.bdgij{font-style:normal;font:800 9px/1 system-ui;letter-spacing:.04em;color:#fff;border-radius:4px;padding:2px 5px;vertical-align:middle;white-space:nowrap}\n.bdgh{display:flex;gap:10px;align-items:center;margin:10px 0;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 55%,#0b1020),rgba(255,255,255,.04))}.bdgh b{font-size:16px}.bdgh small{display:block;opacity:.85;font-size:12px;margin-top:2px}.bdgtm{margin-top:8px}\n.bdregl{margin:8px 0 14px;padding:12px;border-radius:14px;border:1px solid rgba(250,204,21,.35);background:rgba(250,204,21,.06)}.bdregl h5{margin:0 0 6px;font-size:15px;color:#facc15;text-transform:uppercase;letter-spacing:.05em}\n.bdregt{width:100%;table-layout:fixed;border-collapse:collapse;margin-top:8px;font-size:14px}.bdregt th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;opacity:.7;text-align:right;padding:4px 6px}.bdregt th:first-child,.bdregt td:first-child{text-align:left;font-weight:800}.bdregt td{text-align:right;padding:5px 6px;border-top:1px solid rgba(255,255,255,.08);font-weight:700}.bdregt tr.cut td{border-top:2px dashed #fca5a5}\n.bdroom .bdregl table.bdregt{min-width:0!important;width:100%!important}.bdroom .bdregt td,.bdroom .bdregt th{padding:5px 6px!important}\n.bdhrow+.bdhrow{margin-top:6px}.bdhrow .hsxc.bdvuoto{background:transparent!important;border:0!important;pointer-events:none}\n.bdstw{display:inline-grid;place-items:center;width:44px;min-height:44px;align-self:stretch;background:linear-gradient(135deg,var(--tc),color-mix(in srgb,var(--tc) 55%,#000));flex:none}.bdstw .badge,.bdstw svg,.bdstw img{width:36px;height:36px}.bdstw.sm{width:40px;min-height:40px;border-radius:8px}.bdstv{font-style:normal;font-size:10px;opacity:.6;margin-left:5px;font-weight:700}.bdstk{opacity:.6;font-size:10px;font-weight:800}\n.bdsala .tmcell{display:flex;align-items:center;gap:8px}.bds3{display:block;text-align:center}.bdorig{margin-top:10px}.bdorig .gback{display:none}\n.bdplb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0;padding:8px 12px;border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 50%,#0b1020),rgba(255,255,255,.04));font-size:13px}.bdplb span{margin-left:auto;opacity:.9}.bdgjer svg{width:100%;height:auto;display:block}\n.bdorig .gjer.bdgjer{width:92px!important;max-width:92px;flex:none}.bdorig .gjer.bdgjer svg{width:92px!important;height:auto!important}\n.bdroom .drexit{display:none!important}.bdtop{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 10px) 16px 8px}.bdtopb{display:flex;align-items:center;gap:12px}.bdtopb img{width:42px;height:42px;border-radius:22%;object-fit:cover}.bdtopb b{font-family:var(--display);font-style:italic;font-weight:800;font-size:23px;letter-spacing:.01em;text-transform:uppercase;line-height:.9;color:#fff}\n.bdbk{width:48px;height:28px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;padding:0;cursor:pointer}.bdbk svg{width:18px;height:18px}\n.cdroom.bdroom>.bdtop{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;justify-content:space-between!important;align-items:center!important;width:100%!important;box-sizing:border-box;margin:0!important;text-align:left}.cdroom.bdroom>.bdtop .bdtopb{flex:none}.cdroom.bdroom>.bdtop .bdbk{flex:none;margin:0!important}\n.cdroom.bdroom{padding-top:calc(env(safe-area-inset-top,0px) + 12px)!important}.cdroom.bdroom>.bdtop{padding:0 0 10px!important}\n\n.bdio2{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:3px}.bdio2 i{display:inline-flex;align-items:center;gap:3px;font-style:normal;font-weight:800;font-size:13px;white-space:nowrap}.bdio2 svg{width:14px;height:14px;flex:none}.bdio2 .in{color:#4ade80}.bdio2 .out{color:#f87171}\n.bdiol{display:grid;gap:5px;margin:10px 0 4px}.bdior{display:grid;grid-template-columns:auto auto 1fr auto;align-items:center;gap:7px;padding:6px 9px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);font-size:12.5px}.bdior.lt{border-color:rgba(74,222,128,.55);background:rgba(74,222,128,.08)}.bdior>.badge,.bdior>span:first-child{width:22px;height:22px}.bdior>b{font-weight:800;white-space:nowrap}.bdior .bdio2{margin:0;justify-content:flex-end;min-width:0}.bdior>em{font-style:normal;font-weight:800;white-space:nowrap}\n.bdesq .vsq>summary.esqk3{grid-template-columns:1.15fr 1fr 1fr!important}.bdesq .vsq>summary b{font-size:clamp(17px,5.4vw,22px)!important;overflow:visible!important;text-overflow:clip!important;white-space:nowrap}.bdesq .vsq>summary em{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.bdtoast{top:calc(env(safe-area-inset-top,0px) + 76px)!important;left:12px!important;right:12px!important;gap:13px!important;padding:15px 16px!important;border-radius:18px!important;background:#16212b!important;border:2px solid #25d366;box-shadow:0 14px 40px rgba(0,0,0,.75)!important}\n.bdtoast .bdav,.bdtoast .bdav .badge{width:52px!important;height:52px!important}\n.bdtoast b{font-size:18px!important;font-weight:800;color:#fff;margin-bottom:3px}.bdtoast small{font-size:16.5px!important;line-height:1.3;color:#f1f5f9!important}\n.bdtopr{display:flex;align-items:center;gap:9px;flex:none}\n.bdtb{position:relative;width:44px;height:44px;flex:none;margin:0!important;padding:0;border-radius:14px;display:grid;place-items:center;cursor:pointer;color:#fff;border:1px solid rgba(167,139,250,.45);background:linear-gradient(160deg,rgba(124,58,237,.42),rgba(49,23,110,.55));box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 6px 14px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent;transition:transform .12s}\n.bdtb:active{transform:scale(.93)}.bdtb svg{width:23px;height:23px}\n.bdtb.on{border-color:#c4b5fd;background:linear-gradient(160deg,#8b5cf6,#5b21b6);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 0 2px rgba(196,181,253,.25),0 6px 16px rgba(124,58,237,.5)}\n.bdtb.bk{border-color:rgba(254,202,202,.5);background:linear-gradient(160deg,#f43f5e,#b91c1c);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 6px 16px rgba(225,29,72,.45)}\n.bdtb>i{position:absolute;top:-6px;right:-6px;min-width:19px;height:19px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#ef4444;color:#fff;font:800 11.5px/19px Barlow,system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px #0f0a24}\n.bdtb>i.g{background:#22c55e;color:#04210f}\n.bdms .bdbub{margin-left:4px}\n.bdq{display:block;margin:0 0 5px;padding:5px 8px;border-left:3px solid var(--qc,#a78bfa);border-radius:6px;background:rgba(0,0,0,.24);font-size:12.5px;line-height:1.25;max-width:100%;overflow:hidden}\n.bdq b{display:block;font-size:12px;color:var(--qc,#a78bfa);margin-bottom:1px}.bdq span{display:block;opacity:.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.bdrl{cursor:pointer;transition:transform .35s}.bdrl.spin{transform:rotate(360deg)}\n.bdflop{position:relative;margin-top:6px;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--tc) 55%,#0b1020),#0b1020 75%);border:1px solid rgba(255,255,255,.14);min-width:230px;max-width:290px}\n.bdflh{display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:rgba(0,0,0,.35);font:800 10.5px/1 Barlow,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#e2e8f0}.bdflh em{font-style:normal;opacity:.75}\n.bdflb{display:grid;grid-template-columns:auto 1fr auto;gap:9px;align-items:center;padding:10px}.bdflb .cdj{width:40px;height:50px}.bdflb b{display:block;font-size:15px;line-height:1.15;color:#fff}.bdflb small{font-size:11.5px;opacity:.75}\n.bdflb strong{font:900 30px/1 "Barlow Condensed",Impact,sans-serif;font-style:italic;color:#f87171;text-align:right}.bdflb strong small{display:block;font:800 9.5px/1.2 Barlow,sans-serif;letter-spacing:.1em;font-style:normal;color:#fca5a5;opacity:1}\n.bdfls{display:flex;gap:4px;padding:0 10px 9px}.bdfls span{flex:1;text-align:center;padding:5px 2px;border-radius:8px;background:rgba(255,255,255,.07);font:700 9px/1.2 Barlow,sans-serif;letter-spacing:.06em;color:#cbd5e1}.bdfls b{display:block;font-size:15px;color:#fff;letter-spacing:0}\n.bdflx{padding:6px 10px;background:rgba(239,68,68,.2);color:#fecaca;font:800 12px/1 Barlow,sans-serif;text-align:center;letter-spacing:.04em}\n.bdflst{position:absolute;left:50%;top:3px;transform:translateX(-50%) rotate(-7deg);padding:1px 7px;border:2.5px solid #ef4444;border-radius:5px;color:#ef4444;font:900 14px/1 "Barlow Condensed",Impact,sans-serif;letter-spacing:.12em;font-style:normal;opacity:.85;background:rgba(11,16,32,.55)}\n\n.bdtoast{touch-action:none;user-select:none;-webkit-user-select:none}\n.bdtoast::after{content:"";position:absolute;left:50%;bottom:4px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:rgba(255,255,255,.28)}\n\n.bdtb{width:37.5px!important;height:37.5px!important;border-radius:12px!important}\n.bdtb svg{width:19.5px!important;height:19.5px!important}\n.bdtb.bk{order:-1}\n.bdtopr{gap:8px!important}\n.bdtb>i{top:-6px;right:-6px;min-width:17px;height:17px;font-size:10.5px;line-height:17px;padding:0 4px}\n\n.bdwa.thr{position:fixed!important;left:0;right:0;top:0;bottom:0;z-index:9000;margin:0!important;min-height:0!important;display:flex;flex-direction:column;background-color:#0b141a;overflow:hidden}\n.bdwa.thr .bdwth{position:static!important;flex:none;padding-top:calc(env(safe-area-inset-top,0px) + 27px)!important}\n.bdwa.thr .bdwbody{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}\n.bdwa.thr .bdchips{flex:none}\n.bdwa.thr .bdcomp{flex:0 1 auto;max-height:55%;overflow-y:auto;-webkit-overflow-scrolling:touch}\n.bdwa.thr .bdwin{position:static!important;flex:none;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 10px)!important}\n.bdwa.thr #bdchin{font-size:16px}\n\n.bdwa:not(.thr){margin-bottom:0!important;padding-bottom:env(safe-area-inset-bottom,0px)}\n.bdroom:has(.bdwa:not(.thr)){padding-bottom:0!important;margin-bottom:0!important}\n\nhtml.bdchatbg,body.bdchatbg{background:#0b141a!important}\nbody.bdchatbg .bdroom{padding-bottom:0!important;margin-bottom:0!important}\n\n.bdrep{flex:none;display:flex;align-items:center;gap:8px;margin:4px 10px 0;padding:7px 10px;border-left:4px solid #25d366;border-radius:10px;background:#1f2c34;color:#e9edef}\n.bdrep>div{flex:1;min-width:0}.bdrep b{display:block;font-size:13px;color:#25d366}.bdrep span{display:block;font-size:13px;color:#aebac1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.bdrep button{flex:none;width:30px;height:30px;border-radius:50%;border:0;background:#2a3942;color:#e9edef;font-size:14px;margin:0;padding:0}\n.bdbub2[data-cd=chrep]{cursor:pointer;-webkit-tap-highlight-color:rgba(255,255,255,.08)}.bdfrom[data-cd=chtag]{cursor:pointer}\n\n.bdgmw{position:sticky;top:54px;z-index:8;height:0;margin-top:-12px;margin-bottom:12px}.bdgmw .bdgmn{position:absolute;top:0}.bdroom .cdnav i.car{font-style:normal;margin-left:5px;font-size:.8em;opacity:.8}.bdgmn{grid-template-columns:1fr!important;z-index:30;left:0;min-width:190px;display:grid;gap:2px;padding:6px;background:linear-gradient(180deg,#1b1440,#0f0a2a);border:1px solid rgba(255,255,255,.14);border-top:3px solid #ff2e4d;border-radius:0 0 12px 12px;box-shadow:0 16px 34px rgba(0,0,0,.6)}\n.bdgmn button{display:block;width:100%;background:none;border:0;color:#dfe5f5;font-family:var(--display);font-style:italic;font-weight:800;font-size:17px;letter-spacing:.06em;text-transform:uppercase;padding:11px 14px;text-align:left;cursor:pointer;border-radius:8px}\n.bdgmn button[aria-selected="true"]{color:#0a0f1f;background:var(--gold,#ffc233)}\n';document.head.appendChild(st)}}catch(e){}
initData();try{usaSalvo(SV().cur)}catch(e){console.error(e)}
let BDRL=null;try{BDRL=JSON.parse(sessionStorage.getItem("bd_reload")||"null");sessionStorage.removeItem("bd_reload");if(BDRL&&Date.now()-BDRL.t>30000)BDRL=null}catch(e){BDRL=null}
try{if(BDRL&&BDRL.o){Object.assign(BDV,BDRL.o);setTimeout(()=>{try{if(cur==="bdream"){BDV.scrollChat=false;render();scrollTo(0,BDRL.y||0);setTimeout(()=>{scrollTo(0,BDRL.y||0);BDV.scrollChat=undefined},120)}}catch(e){}},80)}else if(SV().list.length)BDV.tab="salvi"}catch(e){}
try{if(!window.__bdSaveW&&window.__dlSave){window.__bdSaveW=1;const s0=window.__dlSave;const bdS=()=>{try{if(cur==="bdream"){const o={};Object.keys(BDV).forEach(k=>{if(["typing","toastTs","msg","scrollChat"].includes(k))return;try{const j=JSON.stringify(BDV[k]);if(j&&j.length<20000)o[k]=BDV[k]}catch(e){}});sessionStorage.setItem("bd_reload",JSON.stringify({t:Date.now(),y:scrollY,o}))}}catch(e){}};window.__dlSave=()=>{bdS();return s0()}}}catch(e){}
VIEWS.bdream=vista;window.BDREAM={get G(){return G},PL,LIST,week,squadra,classifica,roseAt,po,pairs,val,bv,mval,prezzi,tradeEval,astaMax,simula,simGiorno,sched,curK,effK,k0,BOT:()=>BOT,ORD:()=>ORD,ME:()=>ME,saldo,liberi,crv,minBid,chatTick,offertaBot,valuta,CH,hot,parla,parlaGruppo,soglia,dv,stessiRuoli,scambioBot,fase:faseB,crvS,trovaNomi,trovaCr,cvRun,cvTick,CVT,statoB,vuoleCr,pupilli,incedibile,qFlush,ritG,ritD,typing,lente,lenteT,job,sayAt,ctxBot,rispCtx,JOBS,logoSvg,ALL,TM,metaCr,scout,radar,ora,resaSq,novita,dDraft,giorniDa,astaApri,astaUff,roseNow,kNow,temaDi,TEMGM,CVT};
if(cur==="bdream")render();
})();
