# Spiellab · iPhone-Web-Apps

Dieses Repository enthält die bestehenden Apps **99 Fragen für Paare** und
**Human Design Selbstanalyse**, ergänzt um mobile Navigation, Tutorial,
Installationshilfe, eigene Icons und Offline-Grundausstattung.
Die separate Vorarbeit für „Alles ist DUAL“ in PR #1 bleibt unberührt.

## Entwickeln und prüfen

Node.js 22+ und npm:

```sh
npm ci
npm run build
npm test
```

`apps/paare` und `apps/human-design` enthalten die App-Quellen;
`shared/mobile.css` und `shared/mobile.js` die gemeinsame iPhone-Erweiterung.
Der Build erstellt zwei unabhängige statische Websites unter `dist/paare` und
`dist/human-design`. Die Wurzelkonfiguration für das bereits verknüpfte
Paarfragen-Projekt veröffentlicht `dist/paare`. Für eine separate statische
Bereitstellung jeweils das gebaute Unterverzeichnis verwenden. Die Human-
Design-App darf nicht mit der Wurzelkonfiguration bereitgestellt werden.
Beide Apps verwenden eigene Origins, Manifeste, Icons und Offline-Caches.
Die Human-Design-App ist bislang nicht per Git verbunden. Diese Änderung
ändert keine Projektverknüpfung und veröffentlicht nichts automatisch in Produktion.

## Auf dem iPhone installieren

Die jeweilige veröffentlichte HTTPS-Website in Safari öffnen, **Teilen → Zum
Home-Bildschirm → Hinzufügen** wählen. Dann über das neue Icon starten.
Das ist eine installierbare Web-App, keine native App und keine App-Store-
Veröffentlichung. Beide Apps lassen sich einzeln installieren.
Das Menü **Hilfe** öffnet Tutorial und Installationsanleitung jederzeit erneut.
In der Paarfragen-App führt **Home** unten (auf großen Bildschirmen oben)
zur Startseite zurück, auch aus einer geöffneten Frage. **FAQ** beantwortet
Fragen zu Installation, Spielablauf, Offline-Nutzung, Speicherung und Updates;
dort lassen sich Tutorial und Installationshilfe direkt öffnen.
Der Build generiert für die Paarfragen-App iPhone-Startbilder in 13
Bildschirm-/Pixeldichte-Kombinationen, jeweils hoch und quer. Andere Geräte
verwenden das Startverhalten ihres Browsers. Die Anzeige der Startbilder und
die tatsächliche Installation müssen auf einem echten iPhone geprüft werden.
Nur die Information, dass das Tutorial abgeschlossen/übersprungen wurde,
wird lokal gespeichert; blockierter Speicher verhindert den Betrieb nicht.
Es werden keine Geburtsdaten, Reflexionsantworten oder Gesprächsantworten
neu gespeichert. Der ursprüngliche PDF-Export verwendet weiterhin die
Druckfunktion des Browsers.

Nach vollständigem ersten Laden und Service-Worker-Installation ist die
statische App offline verfügbar. Ein fehlgeschlagener Cache-Aufbau verhindert
die Online-Nutzung nicht. Neue Offline-Versionen werden nach Schließen alter
App-Fenster aktiv. Keine fremden Netzwerkantworten oder URL-Abfragen werden
im App-Cache gespeichert. Die Human-Design-App nutzt jetzt Systemschriften
statt externer Google-Fonts-Anfragen.

## Herkunft und Grenzen

Die Originale wurden mit Zustimmung zur Bearbeitung aus den bestehenden
Vercel-Deployments wiederhergestellt: alle 99 Paarfragen mit drei Kapiteln
sowie die Human-Design-Oberfläche mit unveränderter astronomischer und
symbolischer Berechnungslogik. Das Paarspiel war ein HTML-Export mit
komprimierten Ressourcen; diese wurden verlustfrei lokal extrahiert.
Die generierte DC-Laufzeit und die mitgelieferten React-18.3.1-Dateien bleiben
unverändert. Es werden keine Laufzeit-Bibliotheken von CDNs benötigt.
Die vorhandenen Platzhalter für Shop, Impressum und Kontakt wurden nicht
inhaltlich ersetzt; vor öffentlicher Vermarktung müssen diese geprüft werden.
Human Design ist ein symbolisches Reflexionssystem, keine wissenschaftlich
belegte Diagnose. Die bestehende Berechnungsgenauigkeit wird hier nicht neu
bewertet oder zugesichert.

Ein Browser-Test ersetzt keine Prüfung auf echtem iPhone/Safari. Native
Signierung, TestFlight und App-Store-Einreichung sind nicht Teil dieser Änderung.
