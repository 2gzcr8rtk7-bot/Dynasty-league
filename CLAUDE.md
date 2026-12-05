# Dreamers – istruzioni per Claude

- Rispondi sempre in italiano.
- **Controllo dati a ogni aggiornamento (regola di Francesco, 5/12/2026).** A ogni modifica o aggiornamento dell'app, qualunque sia, prima di pubblicare controlla anche che GitHub abbia caricato i dati ufficiali:
  1. `node tools/controllo_notti.mjs` → deve dire "tutte OK" (ogni notte fino a ieri: partite finite, tabellini caricati, archivio Dreamers).
  2. Guarda le ultime corse del report: `gh api 'repos/2gzcr8rtk7-bot/dynasty-league/actions/workflows/report.yml/runs?per_page=5' --jq '.workflow_runs[]|[.created_at,.event,.conclusion]|@tsv'` e `REPORT_INFO` in index.html (ultima notte caricata).
  3. Se manca qualcosa (dalle 07:30 italiane in poi), lancia tu il report: `gh api -X POST repos/2gzcr8rtk7-bot/dynasty-league/actions/workflows/report.yml/dispatches -f ref=main`. Il report carica TUTTE le notti mancanti dall'ultima caricata in poi, quindi recupera anche i giorni saltati. Poi rifai il controllo e dillo a Francesco.
- Pubblicazione: aumenta sempre `CACHE` in sw.js prima del push su main.
