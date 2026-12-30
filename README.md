# Kalah

Ein browserbasiertes Kalah-Spiel gegen eine kleine Computer-KI. Das MVP läuft ohne Anmeldung, Backend oder externe Laufzeit-Abhängigkeiten; Spielstand und Züge bleiben im Browser.

## Lokal starten

```sh
python3 -m http.server 4173
```

Danach `http://localhost:4173` öffnen. Die Spielregeln und KI-Logik sind in `src/game.js`; Tests laufen mit `npm test` (Node.js 18 oder neuer).

## Auf Cloudflare Pages veröffentlichen

Das Projekt ist eine statische Website. In Cloudflare unter **Workers & Pages → Create → Pages → Connect to Git** das Repository `puchner/kalah-online` und den Branch `main` auswählen. Build command leer lassen und als Build output directory `.` setzen. Jede Änderung auf `main` wird danach automatisch veröffentlicht.

Supabase ist für das Einzelspieler-MVP nicht erforderlich. Für den geplanten Mehrspieler-Ausbau kann Supabase Realtime Räume, Züge und Wiederverbindungen synchronisieren; diese Erweiterung braucht dann eine serverseitige Prüfung der Züge und passende Supabase-RLS-Regeln.

## Regeln im MVP

- Sechs Mulden pro Seite, anfangs vier Samen je Mulde.
- Samen werden gegen den Uhrzeigersinn verteilt; die gegnerische Sammelmulde wird übersprungen.
- Der letzte Samen in der eigenen Sammelmulde gibt einen Extra-Zug.
- Der letzte Samen in einer leeren eigenen Mulde sammelt die gegenüberliegenden Samen ein.
- Sobald eine Seite leer ist, endet die Partie; die übrigen Samen gehen an deren Besitzer.
- Die Computer-KI bewertet mögliche Spielzüge mit einer Alpha-Beta-Suche.
