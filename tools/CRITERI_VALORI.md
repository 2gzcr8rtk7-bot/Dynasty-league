# Criteri valori e prezzi — taratura con Francesco

Registro delle regole date da Francesco per la "pagella" a stelline dei giocatori
(Calcolatore scambi → Valori lega). Le stelline servono a calcolare **valore** e **prezzo**,
che sono due cose diverse:

- **Valore** = quanto il giocatore pesa nel fanta (produzione, continuità). La giovinezza conta poco.
  Es. Sabonis, 30 anni ma ~40 PDK medi in carriera → valore molto alto.
- **Prezzo** (crediti) = quanto lo si paga davvero. Risente molto di più della giovinezza.
  Es. Sabonis si prende con ~450 cr; Kessler, giovanissimo e con meno PDK, costa cifre simili.

## Categorie (stelline 0–5, mezze stelle)
| Categoria | Colore | Regola |
|---|---|---|
| PDK | oro | `stelle` (uguali in liste e pagella, dal 26/10/2026): PDK aggiornato (stagione in corso pesata min(60%, partite/10) + stagione di riferimento), scala graduale 20 =0 · 24 =1 · 27 =2 · 30 =3 · 40 =4 · 50 =5 |
| Rookie | azzurro | +1 stella aggiuntiva per il rookie della stagione |
| Giovinezza | verde | 18-19 =5 · 20-21 =4½ · 22-23 =4 · 24-25 =3½ · 26-27 =3 · 28-29 =2½ · 30-31 =2 · 32-33 =1½ · 34-35 =1 · 36+ =½ |
| Infortuni | rosso | vedi sotto (più stelle = più sano) |
| Minutaggio | arancione | da definire con Francesco |
| Efficienza | viola | da definire con Francesco |
| Spazio in squadra | rosa | da definire con Francesco |

## Infortuni (26/10/2026)
Giudizi di Francesco: Ingram ½ · Zion 1 · Davis 1½–2 · Jokić 5 · Sabonis 3½–4 (rotto l'anno scorso, prima come Jokić:
pesa il recente ma conta la carriera) · Curry 2–3 · Dončić 2½–3.
- Chi salta ~20 partite ogni anno → 1–1½; ~30 ogni anno → ½. Un infortunio ogni tanto capita a tutti → da 3 in su.
- Proposta di regola: media partite saltate per stagione sulle ultime 5 stagioni (82 a stagione):
  ≤11 →5 · 13 →4½ · 16 →4 · 19 →3½ · 22 →3 · 26 →2½ · 30 →2 · 35 →1½ · 45 →1 · oltre →½.
  Infortunio attuale serio (Achille, crociato, frattura, rientro >3 settimane) −1. Fuori breve per un episodio casuale (caviglia storta, contusione, malattia): nessuno sconto (Francesco 01/11: capita a tutti).
- (916, 01/11) Infortuni RICORRENTI nella stagione: INJ_EPI + lista INFORTUNI → injRic: 2 episodi −½ solo se uno è serio o stessa zona; 3 episodi −½ (−1 se due seri o stessa zona); 4+ −1 (−1½ stessa zona). I GM si stufano di chi si rompe spesso.
- **Peso su valore e prezzo NON lineare**: tra 2½ e 3½ stelle conta poco (gli infortuni sono un po' casuali).
  Conta davvero agli estremi: 4–5 stelle = premio (Jokić vs Dončić: entrambi ~50 PDK, ma Jokić le gioca tutte e
  lo si sente tantissimo nel prezzo); 1–2 stelle = sconto forte (Ingram in vendita a ~10–20 crediti).
  Si sente più sul prezzo che sul valore.
- Precisazione (26/10): da 2½ in giù il prezzo inizia a scendere leggermente rispetto a un 4–5 stelle; tra 3, 3½ e 4
  è quasi la stessa cosa (piccolo premio a chi ne ha di più). Curva proposta (moltiplicatore sul **prezzo**;
  sul **valore** metà effetto):
  | stelle | 5 | 4½ | 4 | 3½ | 3 | 2½ | 2 | 1½ | 1 | ½ |
  |---|---|---|---|---|---|---|---|---|---|---|
  | prezzo | +20% | +10% | +4% | +2% | 0 | −6% | −15% | −30% | −50% | −80% |

## Minutaggio (26/10/2026)
Esempi di Francesco: Amen Thompson ~36 min (spesso 38) e Maxey = 5 stelle · ~5 min = 1 · 7–10 min = 1½ · 20–22 min = 3 · 25 min = 3½.
Fasce (minuti medi, corrette da Francesco): ≥36 =5 · 34 =4½ · 31 =4 · 29 =3½ · 25 =3 · 20 =2½ · 15 =2 · 7 =1½ · 4 =1 · meno =½.
Peso sul valore/prezzo:
- Conta soprattutto per i giocatori con PDK medio-bassi.
- Per chi ha tanti PDK il minutaggio conta poco (conta il PDK). Anzi: tanti PDK con pochi minuti = tanta efficienza
  e margine di crescita se i minuti aumentano → semmai un segnale positivo.
- Per i giovani (prime 2 stagioni NBA) i minuti contano molto meno: conta di più l'efficienza.

## Efficienza (26/10/2026)
- Serve a capire il **talento** dei giovani: con pochi minuti dice come renderebbe con tanti minuti.
- Peso: **grosso al 1° anno**; 2° e 3° anno scende un po' ma conta ancora; **dal 4° anno in poi quasi zero**
  (giocatore già esploso: contano PDK e il resto).
- Soglia "sufficiente, preannuncia un buon giocatore" al 1° anno (PDK al minuto): **guardie 0,60 · ali 0,66 · centri 0,75**.
- **Due categorie distinte** (precisazione 26/10):
  1. **Efficienza giovani** (solo 1°–3° anno NBA): peso pesantissimo finché il giocatore è nei primi 3 anni, poi non vale più.
     Esempio Francesco: Knueppel al 1° anno 24 PDK in 31 min, ~0,78 PDK/min (guardia) = **4 stelle**.
     Scala proposta: soglia di ruolo = 3 stelle, ogni +15% = +½ stella
     (guardie 0,60 =3 · 0,69 =3½ · 0,78 =4 · 0,87 =4½ · 0,96+ =5; sotto: 0,51 =2½ · 0,42 =2 …; ali da 0,66, centri da 0,75 in proporzione).
  2. **Efficienza esperti** (dal 4° anno): scala da giocatore affermato (Jokić ~1,60 = 5 stelle). Serve solo **insieme al
     minutaggio**: tanti PDK, efficienza alta ma minuti non al massimo (es. 28) = quando i minuti saliranno i PDK cresceranno
     → segnale di crescita. Con minutaggio già pieno conta poco.
     Scala (corretta da Francesco: 0,75 = 2½; efficienza 1 = "ottimo", almeno 4 — 33 min per 33 PDK):
     0,50 =1 · 0,58 =1½ · 0,67 =2 · 0,75 =2½ · 0,83 =3 · 0,92 =3½ · 1,00 =4 · 1,15 =4½ · 1,30+ =5.

## Spazio in squadra (26/10/2026)
Gerarchia nella propria squadra NBA:
- 5 stelle = numero 1 della squadra (Jokić, Dončić)
- 4 = numero 2 · 3 = numero 3
- 2 = titolare ma non tra i principali (4°–6° giocatore, anche sesto uomo)
- 1 = panchina, nelle rotazioni ma non principale (tipico dei rookie)
- ½ = fondo delle rotazioni (es. Allen Graves, rookie, ~9° uomo)
Calcolo automatico: ordine dei giocatori della squadra NBA per PDK medi + 0,3 × minuti medi (ultime 10 partite).
Fonte principale: Dunkest, tutta la squadra NBA, scritta dal Claude dei report in `spazio-data.js` (regola 7 di NOTE_SVILUPPO).
Se la squadra manca: solo i giocatori della lega della stessa squadra NBA. Francesco corregge i casi dubbi.
Interazione con età ed efficienza (26/10/2026):
- Lo spazio va letto **in rapporto all'età**: a 18–19 anni è normale avere poco spazio; averne tanto è clamoroso.
  Es. Boozer, numero 1 di Memphis a 19 anni = 5 stelle di spazio + età → fa esplodere valore e prezzo.
- Per i giovani poco spazio **non deve penalizzare troppo** (è normale partire dalla panchina), soprattutto se
  l'efficienza giovani e l'età sono ottime: sono segnali che lo spazio arriverà.
- Proposta di calcolo: spazio "atteso" per età (18–19 ≈1 · 20–21 ≈1½ · 22–23 ≈2½ · 24+ nessuna attesa).
  Sorpresa = spazio − atteso. Sorpresa positiva → premio forte su valore e prezzo, tanto più grande quanto più è giovane.
  Sorpresa negativa da giovane → penalità dimezzata, e annullata se l'efficienza giovani è ≥3½.
  Dai 24 anni lo spazio conta così com'è.

## Anni NBA
Si contano dalla stagione in cui il giocatore è entrato in NBA (1° anno = stagione d'ingresso).
Aggiornamenti infortuni (26/10/2026):
- Rookie senza storia → 3 stelle (neutro: non sposta né valore né prezzo).
- Voto del GM: **Dončić 3** (ha sempre qualche problema ogni anno).
- Il recente conta più della storia: un problema nella prima stagione non deve pesare se poi è stato sano.
  Regola: ultime 2 stagioni sane (≤15 partite saltate ciascuna) → almeno 3½; ultima stagione sana e 2 delle ultime 3 sane
  → almeno 3 (es. Holmgren: 0 partite al 1° anno, poi 82 · 32 · 69 → 3).
- Fonte partite 2021/22–2023/24: memoria di Claude (possibile scarto di qualche partita); 2024/25–2025/26: dati dell'app.
- Infortunio attuale (correzione Francesco): conta **quanto resta fuori**, non il solo fatto di essere fuori.
  Assenze di giorni o settimane (Flagg, Knueppel, Banchero…) **non toccano** la stella. Si toglie 1 stella solo per
  assenze lunghe (rientro stimato a 2 mesi o più, stagione finita) o infortuni gravi tipo Achille / crociato (es. Ingram).

## Stelline graduali (26/10/2026)
Per le categorie misurabili le stelle si riempiono in proporzione (es. Wembanyama, 22,8 anni → Giovinezza 4,3), con
interpolazione lineare tra i punti delle fasce: PDK (20→0 · 24→1 · 27→2 · 30→3 · 40→4 · 50→5), Giovinezza (età
esatta: 20→5 · 22→4½ · 24→4 · … · 38→½ · 40→0), Minutaggio, Efficienza giovani (3 + ½ ogni +15% sulla soglia di ruolo),
Efficienza esperti, Infortuni (partite saltate medie). Spazio in squadra resta a gradini (è una gerarchia).
Voto del GM: Ingram Infortuni ½.

## Risposte di Francesco sulle discrepanze (26/10/2026)
- **Il valore serve a equilibrare le trade** senza falsare i campionati: chi non ha ancora dati utili (pochi PDK) non deve
  avere un valore troppo alto, anche se è una promessa. Il **prezzo** invece paga la promessa.
- **Promesse giovani (Queen, Harper, Dybantsa)**: prezzo alto per **posizione al draft** (Dybantsa pick 1) e per come hanno
  performato al 1° anno, cioè **efficienza giovani** e statistiche complete (Harper playmaker che altrove esploderebbe;
  Queen centro "alla Şengün" con tante statistiche e tanta efficienza). Nei giovani **efficienza e draft fanno il prezzo**.
  → serve un fattore **draft** (posizione della scelta) per i primi 3 anni, e più peso all'efficienza giovani sul prezzo.
- **Età all'ingresso in NBA** (nuovo criterio): un rookie arrivato al draft a 22–23 anni (Coward, Lendeborg) non va
  confrontato con i rookie di 19 anni ma con i giocatori della sua età (Daniels, Wembanyama, Jalen Johnson): ha molto meno
  "appeal" da promessa anche con buoni numeri. → Il premio rookie/promessa (stella rookie, efficienza giovani, draft) si
  riduce con l'età all'ingresso: proposta 19 anni = pieno · 20 = 85% · 21 = 65% · 22 = 40% · 23+ = 20%.
  In più Coward è una **guardia** (ruolo che vale meno).
- **Maluach**: promessa per analisi visiva, numeri non ancora a supporto, molto grezzo → valore e prezzo restano un voto
  del GM finché i numeri non arrivano.
- **Effetto superstar / potenziale (Giannis)**: per i giocatori che spostano gli equilibri del campionato (Giannis, Sabonis,
  Shai) il prezzo si basa sul **potenziale di PDK** (es. Giannis ~43 medi), non solo sulla media dell'ultima stagione:
  un calo dovuto a motivi di campo/contesto non abbassa il prezzo. Per loro l'età pesa poco sul prezzo (Giannis 31 anni).
  → Nel modello: PDK di riferimento = max(media attuale, miglior media delle ultime 3 stagioni) per chi ha superato 40 PDK;
  penalità età attenuata sopra quella soglia.
- **Tetto al premio promessa (Boozer, valore 1499 / prezzo 820)**: l'entusiasmo per un giovane va contenuto. Il premio
  giovane/rookie/draft non deve mai portarlo alla pari con un giocatore già affermato che sposta gli equilibri, altrimenti
  diventa scambiabile 1:1 con lui. → Nel modello: il premio promessa si applica con un tetto (rendimenti decrescenti);
  valore e prezzo di un giocatore senza PDK da affermato (<40 di media in carriera) restano sotto quelli dei
  giocatori affermati da 40+ PDK.
- **Tetto di crescita / potenziale proiettato (Clingan)**: la giovinezza vale solo se c'è margine di crescita. Clingan a
  Portland è il 4° per spazio (Lillard, Morant, Avdija) e, molto grosso e poco atletico, non crescerà nei minuti: giocherà
  più o meno sempre quelli, con efficienza simile → tetto realistico ~33 PDK, nessun potenziale esplosivo.
  → Nel modello: si stima un **PDK potenziale** (tetto) per i giovani, limitato da gerarchia in squadra, minuti
  sostenibili (fisico/atletismo) ed efficienza attuale; il premio giovinezza si applica in proporzione al margine
  (tetto − PDK attuale), non all'età da sola. Il tetto è un dato del GM quando serve un giudizio visivo.
- **Infortuni dei rookie (Mikel Brown Jr.)**: la stellina infortuni neutra 3 vale solo per i rookie senza storia. Se
  l'anno al college è stato problematico e salta partite anche in NBA, la stellina scende (si conta anche il college).
  La promessa resta (buon rookie da vendere), ma i dubbi fisici frenano valore e prezzo.
- **Jaylen Brown**: valore +50 (1000 → 1050), non di più: tetto già dimostrato (~31 PDK nel migliore dei casi, può
  scendere), nessuna crescita futura; a Philadelphia è 3°–4° violino (Embiid, LeBron, Maxey) → stellina spazio bassa.
- **Livello di rimpiazzo (Naz Reid, Ingram)**: guardie e ali nella fascia ~18–23 PDK sono abbondanti anche tra i
  giocatori svincolati (non in nessuna squadra della lega): se ne trovano tanti "pescando" fuori. Quindi valgono poco.
  Vale per i **"normodotati"**: giocatori dal 4° anno NBA in poi che hanno già dimostrato di non avere potenziale da
  superstar, fanno quello che fanno e ce ne sono tanti simili (es. John Collins, Naz Reid, Ingram). NON vale per i
  giovani nei primi 3 anni, che restano valutati su promessa e margine di crescita.
  → Nel modello (solo anno NBA ≥ 4): valore e prezzo si calcolano sul **PDK sopra il livello di rimpiazzo** (G/F ≈ 23
  PDK; C un po' più basso perché i centri utili scarseggiano); sotto/vicino alla soglia il valore crolla verso il minimo.
- **Fascia bassa (rimpiazzabili)**: Porziņģis, Brazile, Kuminga, Paul George, Hartenstein, Diabaté e simili sono
  facilmente sostituibili con svincolati → prezzo quasi nullo (5–10 crediti) e valore basso nelle trade. I valori
  attuali di questa fascia restano quelli scritti.

## Formula appresa dai valori di Francesco (26/10/2026, 99 giocatori non rookie)
Stima ricavata dai valori fissati a mano (VALORI al 26/10/2026), controllata lasciando fuori un giocatore alla volta:
errore mediano 12%, 3 giocatori su 4 entro il 25%.

    Valore ≈ 3,11 × PDK^1,78 × 0,93^(età − 25) × 0,925^(max(0; 2,5 − stelle infortuni))   [dal 31/10/2026 nell'app 0,80: i GM scontano molto di più i giocatori fragili, vedi NOTE_SVILUPPO 764]

- PDK = media PDK a partita della stagione 2025/26, con la 2024/25 a peso dimezzato. La stagione in corso (poche partite) per ora non sposta i valori.
- Ogni anno di età in più = −7% circa (a parità di PDK); ogni stella infortuni sotto 2,5 = −7,5%.
- Minutaggio, efficienza e spazio in squadra NON migliorano la stima: i valori seguono quasi solo PDK, età e salute.
- Rookie (1° anno) a parte: il loro valore è sul potenziale (draft/college), la formula NBA non li coglie.
- Valori molto lontani dalla formula (scelte di mercato da confermare): Porziņģis 30 (formula ~500), Hartenstein 300 (~800),
  Ighodaro 90 (~285), Kuminga 170 (~425), Naz Reid 300 (~550), Sabonis 1850 (~1080), Dylan Harper 1220 (~600),
  Murray-Boyles 1010 (~560), LeBron 980 (~490), Maluach 450 (~75).

Prezzi (75 prezzi fissati): la formula prezzo attuale (PR) sbaglia in mediana del 25%; la migliore trovata
(log prezzo = 1,79 + 3,87·V − 0,66·V² − 0,059·(età − 25), V = valore/1000) arriva al 24%: i prezzi sono più "di mercato".

## Aggiornamento automatico settimanale (deciso il 26/10/2026, attivo da lunedì 2/11/2026)
- I valori e i prezzi di Francesco sono la partenza; ogni lunedì l'app li sposta con la formula sopra in rapporto alla partenza
  (valore × F(oggi) ÷ F(partenza)), massimo ±15% a settimana.
- PDK di riferimento = stagione in corso pesata partite/(partite+5) (dall’11/12/2026; prima +15) + storico (2025/26 peso 1, 2024/25 peso ½).
- Età −7%/anno; infortuni −7,5% per stella sotto 2,5; minutaggio, efficienza e spazio non incidono.
- Rookie e chi non ha storia NBA: fermi fino a 20 partite. Prezzi fissati: stessa percentuale del valore.
- Ogni correzione manuale di Francesco diventa la nuova partenza di quel giocatore.

## Forma più sveglia (12/12/2026, Francesco) — `valForma` / `valCap` in index.html
- Stagione in corso: le ultime 10 partite pesano 1,5 volte le altre; dalla 6ª partita ogni punteggio è limitato a media ± 1,75 deviazioni.
- Costanza: da −5% a +5% (coefficiente di variazione dei PDK, centro 0,46, × 0,3), dalla 8ª partita.
- Minuti: ultime 5 contro media di stagione, fino a ±3% (× 0,15), dalla 8ª partita.
- Tetto settimanale ±15%; ±20% alla 3ª settimana di fila nella stessa direzione con almeno 10 partite.
- Stesse regole per i giocatori senza valore Dreamers (faAuto/faFormula).

## Bonus giovani della lega Bleepers e scambi di riferimento (12/12/2026)
- Il bonus giovani (bdream.js, `gioV`) premia il rookie che ha CONFERMATO di essere un fenomeno: rendimento (PDK 10→22, efficienza per ruolo solo in proporzione ai minuti) × responsabilità (minuti 18→30) × pedigree (prime 4 scelte pieno, poi −17% a scelta, minimo 30%). Al 2° anno conta anche la stagione da rookie. Massimo +55% (1° anno), +30% (2° anno), ridotto se il valore è già alto.
- Correzioni a mano: Holmgren 1100 (4° anno, fragile), Mark Williams 550 (sempre infortunato; Gafford vale di più).
- `tools/scambi_validati.json`: scambi giudicati da Francesco con l'esito giusto. Ogni modifica di valori o del cervello dei bot va rifatta su questi casi: l'esito deve restare quello (crediti ±30%). Principi che ne escono:
  - un rookie top 4 che rende con minuti da titolare vale più di un veterano fragile di valore simile;
  - un rookie efficiente ma dalla panchina non vale un secondo anno che da rookie ha già fatto cose da top;
  - un giocatore sempre infortunato e incostante vale meno di uno sano di pari livello;
  - il piano della squadra bot (vincere adesso / non smontare / rifondare) viene prima del guadagno: un «no» per il piano va bene anche se i valori le convengono;
  - chi rifonda fa pagare caro i suoi giovani.

## Fragili negli scambi (12/12/2026)
- Il valore del giocatore resta quello; il VALORE DI SCAMBIO (bdream.js `mvT`) scende di FRAG_K = 9% per ogni stellina infortuni sotto 3 (`fragTr`).
- Storia infortuni = `INF_STELLE`; chi non le ha: stima dalle ultime due stagioni (entrambe con almeno 15 minuti di media), 11 partite saltate = 5 stelle, 70 = 0; con una stagione sola nessuno sconto.
- Taratura: Zion → Mobley (Bison ai Comets) deve costare 150-190 crediti (con la regola dei crediti 30 pieni + metà): risulta 165.
