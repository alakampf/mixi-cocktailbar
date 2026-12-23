# Mixi – Meine erste Cocktailbar

Eine Cocktailbar-App für kleine Barkeeper, passend zum echten Shaker-Set mit 750-ml-Shaker, Barsieb, doppelseitigem Messbecher und Barlöffel. Alles ist alkoholfrei, kindgerecht und läuft vollständig auf dem Gerät.

## In zwei Minuten startklar

```bash
npm install
npm run dev        # Entwicklung unter http://localhost:5173
npm run build      # fertige App im Ordner dist/
npm run preview    # gebaute App lokal ansehen
npm test           # Prüfungen für Rezepte, Generator und Sicherheit
```

Der Ordner `dist/` ist die fertige App. Er besteht nur aus statischen Dateien und lässt sich bei jedem Webhoster ablegen, zum Beispiel bei Netlify, Vercel, GitHub Pages oder auf eigenem Webspace. Wichtig ist eine Adresse mit HTTPS, denn nur dann lässt sich die App installieren und offline nutzen.

## Den Namen des Kindes einstellen

Es gibt drei Wege. Jeder für sich genügt.

| Weg | So geht es |
| --- | --- |
| Vor dem Verschenken im Code | In `src/config.ts` bei `childName` den Vornamen eintragen, zum Beispiel `'Felix'`, danach `npm run build` |
| Über die Adresse | Die App einmal mit `?name=Felix` am Ende der Adresse öffnen |
| In der App | Zahnrad oben rechts antippen, Rechenaufgabe lösen, Vornamen eintragen |

Voreingestellt ist der Name Julius. Ist kein Name hinterlegt, fragt Mixi beim ersten Öffnen danach. Aus dem Vornamen entsteht automatisch der Titel, etwa „Julius' Cocktailbar“. Ein eigener Barname lässt sich ebenfalls eintragen.

Der persönliche Sticker liegt als `public/sticker.webp` in der App. Er erscheint auf der Widmungskarte und als Stempel nach jedem fertigen Cocktail. Ein anderes Bild ersetzt einfach diese Datei. Ohne Sticker trägt man in `src/config.ts` bei `sticker` einen leeren Text ein.

In `src/config.ts` stehen außerdem die Widmung, die Unterschrift und die Größen von Messbecher und Shaker.

## Auf dem Gerät installieren

| Gerät | Schritte |
| --- | --- |
| iPhone und iPad | Adresse in Safari öffnen, Teilen antippen, „Zum Home-Bildschirm“ wählen |
| Android | Adresse in Chrome öffnen, Menü antippen, „App installieren“ wählen |
| Computer | Adresse in Chrome oder Edge öffnen, Installationssymbol in der Adresszeile anklicken |

Nach dem ersten Öffnen funktionieren alle Kernfunktionen ohne Internet.

## Was die App kann

- **Mein eigener Cocktail** Zutaten antippen, sie fliegen in den Shaker. Dazu Geschmack wählen und zaubern lassen. Weitere Zutaten lassen sich eintippen oder einsprechen. Tippfehler und andere Bezeichnungen werden erkannt, unbekannte oder ungeeignete Dinge freundlich abgelehnt.
- **Abenteuer-Cocktails** Neun Welten mit eigenen Bildern, Farben und Geschichten. Jede Welt bietet fertige Cocktails und lässt sich mit eigenen Zutaten kombinieren.
- **Überrasch mich!** Ein passendes Rezept auf einen Tipp. Vorrat und Lieblingswelten werden bevorzugt.
- **Rezeptkarte** Name, Geschichte, bebilderte Zutaten, Mengen in Millilitern und in Messbechern, Werkzeug, Dauer, Schwierigkeit, Deko-Idee, ein bis vier Gläser mit automatischer Umrechnung.
- **Zubereitung** Ein Schritt nach dem anderen mit großem Bild, Vorlesen, Fortschritt und einem Schüttel-Countdown über zehn Sekunden mit Musik.
- **Rezeptbuch** Favoriten als Album mit eigenen Namen, Sternen, Fotos und Notizen. Dazu eine Cocktailkarte für Gäste und Rezeptkarten zum Ausdrucken.
- **Orden** Belohnt werden Ausprobieren, Lernen und gemeinsames Mixen. Es gibt keine Belohnung für tägliche Nutzung oder für viele Getränke.
- **Mein Set** Die vier Werkzeuge mit Erklärung und Mixis fünf Bar-Regeln.
- **Bereich für Erwachsene** Name, Barname, Widmung, Lieblingsfarbe, Lieblingswelten, Allergien, ausgeschlossene Zutaten, Vorrat, Messbechergröße, Pürierstab, Lautstärke und Vorlesen.

## Das echte Set

Alle Mengen werden auf den eigenen Messbecher umgerechnet. Mit den Voreinstellungen 30 ml und 15 ml gilt zum Beispiel, dass 60 ml zwei großen Messbechern entsprechen und 15 ml einem kleinen. Hat der Messbecher andere Größen, lassen sie sich im Bereich für Erwachsene einstellen. Kleine Mengen wie Honig werden in Barlöffeln angegeben.

Der Shaker wird höchstens zu zwei Fünfteln gefüllt, damit Platz zum Schütteln bleibt. Bei mehreren Gläsern teilt die App die Zubereitung von selbst in Runden auf.

## Sicherheitskonzept

Jedes Rezept durchläuft vor der Anzeige eine automatische Prüfung (`src/engine/safety.ts`). Das Ergebnis steht auf der Rezeptkarte unter „Mixi-Check“.

- Es gibt ausschließlich eine feste Liste bekannter, alkoholfreier Lebensmittel. Etwas anderes kann in kein Rezept gelangen.
- Alkohol, Koffein, Energydrinks und ungeeignete Dinge werden auch bei der Texteingabe erkannt und abgelehnt.
- Zugesetzter Zucker ist auf höchstens 10 ml pro Glas begrenzt, die Portion auf ein kleines Glas.
- Allergien und ausgeschlossene Zutaten gelten für Zutatenbar, Generator, fertige Rezepte und Dekoration.
- Schneiden und Pürieren sind als Aufgabe für Erwachsene markiert.
- Weiches Obst (Erdbeeren, Himbeeren, Brombeeren, Banane, Kiwi, Wassermelone) zerdrückt das Kind mit der Gabel auf einem tiefen Teller. Festes Obst (Mango, Pfirsich, Birne, Blaubeeren, Trauben, Kirschen, Apfel, Ananas) püriert ein Erwachsener mit dem Pürierstab. Ist im Bereich für Erwachsene kein Pürierstab angegeben, kommt festes Obst klein geschnitten direkt ins Glas.
- Heißes kommt nie in den Shaker.
- Kohlensäure wird nie geschüttelt. Sprudel kommt immer erst nach dem Schütteln direkt ins Glas.
- Milch wird nicht mit sauren Zutaten gemischt, weil sie sonst ausflockt.
- Dekorationen kommen ohne Kleinteile und ohne Spieße aus.
- Die Zubereitung ist immer als gemeinsame Aufgabe mit einem Erwachsenen angelegt.

Die App ersetzt keine ärztliche Beratung. Bei Allergien bitte zusätzlich die Zutatenlisten der gekauften Produkte prüfen.

## Datenschutz

Keine Anmeldung, keine Werbung, keine Käufe, kein Tracking, keine fremden Schriften oder Skripte. Name, Einstellungen und Orden liegen im lokalen Speicher des Browsers, Rezeptbuch und Fotos in IndexedDB. Nichts davon verlässt das Gerät. Vorlesen und Spracheingabe nutzen die Funktionen des Geräts. Bei der Spracheingabe kann der Browser je nach Hersteller einen eigenen Erkennungsdienst verwenden.

## Mixis natürliche Stimme

Ohne weitere Einrichtung liest die Stimme des Geräts vor. Schöner klingt eine aufgenommene Stimme. Dafür erzeugt das Werkzeug `scripts/voice.mjs` einmalig für jeden Satz der App eine Tondatei im Ordner `public/voice/`. Die Aufnahmen werden mit der App ausgeliefert und funktionieren ohne Internet. Während Julius die App benutzt, geht nichts an einen Sprachdienst, und der Schlüssel des Dienstes steckt nie in der App.

Das Werkzeug arbeitet mit ElevenLabs. Ein kostenloses Konto genügt für den Anfang.

```bash
# Schlüssel aus dem ElevenLabs-Konto in die Datei .env eintragen: ELEVENLABS_API_KEY=...
# (die Datei steht in .gitignore und wird nie mitgebaut)
node scripts/voice.mjs --dry             # zählt Sätze und Zeichen, erzeugt nichts
node scripts/voice.mjs --voices          # zeigt die Stimmen des Kontos
node scripts/voice.mjs --voice <ID> --name Julius --max-chars 9500
npm run build
```

| Stufe | Inhalt | Umfang |
| --- | --- | --- |
| 1 | Begrüßung, Widmung, Zutatenbar, Set, Regeln, Orden | rund 180 Sätze, 4.900 Zeichen |
| 2 | Zubereitungsschritte der fertigen Cocktails für ein und zwei Gläser | rund 210 Sätze, 9.200 Zeichen |
| 3 | Zubereitungsschritte für erfundene Cocktails, für drei und vier Gläser und die Dekoideen | rund 85 Sätze, 3.200 Zeichen |
| 4 | Namen, Geschichten und Zutatenlisten zum Antippen, seltene Hinweise | rund 640 Sätze, 20.000 Zeichen |

Das Werkzeug nimmt die wichtigsten Sätze zuerst auf, hält sich an das Zeichenlimit und überspringt bei jedem weiteren Lauf alles, was schon vorhanden ist. So lässt sich die Stimme über mehrere Monate mit dem kostenlosen Guthaben vervollständigen oder in einem Rutsch mit einem bezahlten Monat.

Gut zu wissen:

- Ein Text wird immer ganz von einer Stimme gesprochen. Fehlt für einen Satz die Aufnahme, liest die Gerätestimme den ganzen Text. Das betrifft vor allem frei erfundene Cocktailnamen.
- Der Vorname steckt in wenigen Sätzen wie der Begrüßung. Er wird dafür beim Aufnehmen einmal als Text an ElevenLabs gesendet. Wer das nicht möchte, lässt `--name` weg. Mixi begrüßt dann ohne Namen.
- Nach einer Änderung an Widmung, Name oder Messbechergröße das Werkzeug erneut starten. Es nimmt nur die neuen Sätze auf.
- Der kostenlose Tarif von ElevenLabs erlaubt nur die private, nicht kommerzielle Nutzung und verlangt einen Hinweis auf den Dienst. Dieser Hinweis steht im Bereich für Erwachsene.
- Alle festen Sätze stehen in `src/data/lines.ts`. Die App und das Werkzeug lesen dieselbe Liste.

## So entstehen die Rezepte

Der Generator arbeitet ohne Internetdienst.

1. Die gewählten Zutaten werden mit 77 Grundrezepten verglichen (`src/data/recipes.ts`).
2. Eine Regellogik ergänzt und gleicht aus (`src/engine/generator.ts`). Sie achtet auf Verwandtschaft der Aromen, das Verhältnis von Süße und Säure, Konsistenz, Farbe, Gesamtmenge und einfache Zubereitung.
3. Passen zwei Zutaten nicht zusammen, schlägt Mixi eine Alternative vor (`src/engine/harmony.ts`).
4. Mengen werden auf Messbecher gerundet (`src/engine/amounts.ts`), die Arbeitsschritte daraus abgeleitet (`src/engine/steps.ts`).
5. Die Sicherheitsprüfung entscheidet, ob das Rezept angezeigt wird.

### Optional mit generativer KI

Die Datei `src/lib/ai.ts` enthält eine vorbereitete Schnittstelle. Wer kreative Namen und Geschichten von einer KI erzeugen lassen möchte, betreibt ein eigenes kleines Backend und trägt dessen Adresse beim Bauen als `VITE_MIXI_AI_ENDPOINT` ein. Der API-Schlüssel liegt dann nur im Backend. Die App sendet ausschließlich Zutaten, Geschmack und Welt, niemals den Namen des Kindes oder Fotos. Die Antwort darf nur Name und Geschichte ändern und wird erneut geprüft. Ohne diese Einstellung bleibt alles lokal.

## Aufbau des Projekts

```
src/
  config.ts          persönliche Voreinstellungen (Name, Widmung, Messbecher)
  types.ts           gemeinsame Typen
  data/              Zutaten, Grundrezepte, Welten, Orden
  engine/            Generator, Harmonie, Mengen, Schritte, Namen, Sicherheit
  lib/               Speicher, Vorlesen, Stimme, Töne, Navigation, Zustand, KI-Schnittstelle
  art/               alle Illustrationen als SVG-Komponenten (Mixi, Zutaten, Welten, Werkzeug)
  ui/                Knöpfe, Sprechblase, Dialoge, Konfetti
  screens/           die einzelnen Seiten der App
scripts/
  icons.mjs          erzeugt die App-Symbole aus der Mixi-Illustration
  voice.mjs          nimmt Mixis natürliche Stimme auf (ElevenLabs)
  render.mjs         rendert einzelne Illustrationen als Bild (Entwicklungshilfe)
```

Technik: React 18, TypeScript, Tailwind CSS, Framer Motion, Zustand, Web Speech API, IndexedDB, Service Worker über vite-plugin-pwa. Schriften und Töne sind in der App enthalten. Die Töne entstehen zur Laufzeit über Web Audio, es gibt keine Audiodateien.

## Eine Zutat oder ein Rezept ergänzen

Neue Zutaten kommen in `src/data/ingredients.ts`, neue Grundrezepte in `src/data/recipes.ts`. Danach `npm test` ausführen. Die Tests prüfen, ob jedes Grundrezept die Sicherheitsregeln erfüllt und ob der Generator aus 1500 zufälligen Kombinationen ausschließlich sichere und sinnvolle Rezepte baut.
