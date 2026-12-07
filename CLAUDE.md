# Dreamers – istruzioni per Claude

- Rispondi sempre in italiano.
- **Controllo dati a ogni aggiornamento (regola di Francesco, 5/12/2026).** A ogni modifica o aggiornamento dell'app, qualunque sia, prima di pubblicare controlla anche che GitHub abbia caricato i dati ufficiali:
  1. `node tools/controllo_notti.mjs` → deve dire "tutte OK" (ogni notte fino a ieri: partite finite, tabellini caricati, archivio Dreamers).
  2. Guarda le ultime corse del report: `gh api 'repos/2gzcr8rtk7-bot/dynasty-league/actions/workflows/report.yml/runs?per_page=5' --jq '.workflow_runs[]|[.created_at,.event,.conclusion]|@tsv'` e `REPORT_INFO` in index.html (ultima notte caricata).
  3. Se manca qualcosa (dalle 07:30 italiane in poi), lancia tu il report: `gh api -X POST repos/2gzcr8rtk7-bot/dynasty-league/actions/workflows/report.yml/dispatches -f ref=main`. Il report carica TUTTE le notti mancanti dall'ultima caricata in poi, quindi recupera anche i giorni saltati. Poi rifai il controllo e dillo a Francesco.
- Pubblicazione: aumenta sempre `CACHE` in sw.js prima del push su main.
- **Lega Bot con più persone vere (prompt da ufficializzare).** Quando Francesco (o un altro giocatore) incolla un prompt che inizia con `LEGA BOT · DA UFFICIALIZZARE` o `LEGA BOT · PUBBLICA QUESTA LEGA PER TUTTI`: salva il testo così com'è in un file e lancia `node tools/legabot_uff.mjs <file>`. Lo strumento applica le mosse in ordine di data/ora (se due persone accettano la stessa cosa vale la prima) col motore vero dell'app e riscrive `legabot/<codice>.json`. Poi commit + push di `legabot/` su main (qui non serve aumentare CACHE) e riferisci a Francesco l'esito di ogni mossa (ufficiale / non valida e perché). Se arrivano più prompt insieme, mettili tutti nello stesso file.
