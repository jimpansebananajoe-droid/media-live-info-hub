# Meine Mediathek & Live-Info · v42

Eigenständiges Single-File-Dashboard (`index.html`) für PC und Smartphone – ohne eigenes Backend, gehostet über **GitHub Pages** mit HTTPS.

**Live-App:** https://jimpansebananajoe-droid.github.io/media-live-info-hub/

## Bereiche (Tabs)

* **Talks & Mags** – Live-Abruf über [MediathekViewWeb](https://mediathekviewweb.de/) (30 / 7 Tage, nach Kalenderwoche gruppiert, Dubletten- und Gebärdensprache-Filter mit DGS-Fallback).
* **News** – Abendnachrichten der letzten 3 / 7 Tage (18:00–23:59 Uhr, nach Tag gruppiert).
* **Tracking** – Alphabetische Übersicht aller überwachten Formate (A–Z) inkl. Filterregeln und Direktlinks.
* **Fubbes** – 1.–3. Liga & Regionalliga Nordost (Liga-Auswahl, Textfilter, Direktlinks zu kicker.de).
* **CL / EL / UECL** – UEFA Champions League, Europa League & Conference League mit Filter „Alle Spiele ⇄ Nur deutsche Teams“, UEFA-Links und kompaktem **Oddsportal CL ↗**-Direktlink (keine Live-Quoten-API, da keine kostenlose offene Schnittstelle verfügbar ist).
* **NFL** – Free-TV-Vorschau (RTL / NITRO / RTL+) mit Suchfilter und Direktlinks.
* **Sprit** – Aktuelle Kraftstoffpreise (Super E5 & Super E10) für den PLZ-Bereich **06217** (Merseburg / Schkopau, Umkreis 6 km) via Tankerkönig Creative Commons (MTS-K).

## Hinweise zu Daten & Stand

* **Live-Daten:** MediathekViewWeb (Talks & News) und Tankerkönig (Sprit) werden direkt im Browser abgerufen. Der im Code verwendete Tankerkönig-Schlüssel ist der öffentliche CC-/Demo-Key.
* **Lokale Sportdaten:** Die Blöcke `fubbesData`, `uefaData` und `nflSchedule` sind lokale Stände ohne automatischen Server-Abgleich. Für tagesaktuelle Ansetzungen und Quoten bitte die verlinkten Seiten (kicker, UEFA, Oddsportal, NFL/RTL) nutzen.
* **Offene K.-o.-Slots:** Noch nicht ausgeloste oder unbestätigte Paarungen (z. B. UECL-Achtelfinale 2027) sind bewusst als offen gekennzeichnet.

## Weiterentwicklung

1. Änderungen direkt in `index.html` vornehmen und mit sprechender Commit-Nachricht auf `main` speichern (z. B. `v43: Spielplan aktualisiert`).
2. GitHub Pages aktualisiert die Live-Seite automatisch nach wenigen Minuten.