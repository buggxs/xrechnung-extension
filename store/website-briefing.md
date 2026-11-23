# Briefing für den Website-Agenten: XRechnung Viewer

Stand: 22.11.2026. Ziel-Repo: `buggxs/website` (www.buggxs.com).

Diese Datei enthält alles Nötige: Fakten, Aufgabe, fertige Texte und den Datenschutztext. Arbeite auf dem aktuellen Stand von `origin/master` (ein lokaler Klon kann veraltet sein) und folge der `CLAUDE.md` des Website-Repos. Nichts committen, pushen oder deployen, außer der Owner sagt es ausdrücklich.

---

## 1. Status: zuerst lesen

| Punkt | Stand am 22.11.2026 | Folge für die Seite |
|---|---|---|
| Version im Chrome Web Store | **1.0.1, fehlerhaft** (falsche Summen, Sicherheits- und Datenschutzfehler) | **Phase A: kein Installations-Button, kein Store-Link** |
| Version 1.1.0 | fertig und getestet, noch nicht veröffentlicht | Phase B erst, wenn der Store 1.1.0 zeigt |
| GitHub-Repo der Extension | **privat**, `main` enthält noch den fehlerhaften Code | **Keinen Repo-Link anzeigen**, bis beide Bedingungen aus Abschnitt 3 erfüllt sind |
| Datenschutzseite | fehlt, die alte Domain `erechnung-digital.de` existiert nicht mehr | **Muss zuerst live sein**, Google braucht die URL zum Einreichen von 1.1.0 |

### Phase A: sofort

- Datenschutzseite und Projektseite veröffentlichen.
- Auf der Projektseite den Hinweis „Update in Vorbereitung“ (Text 5.2 A) zeigen.
- Projektstatus `upcoming`.

### Phase B: wenn der Store 1.1.0 zeigt

- Vorher im Store prüfen, dass dort wirklich „Version 1.1.0“ steht.
- Hinweis durch Text 5.2 B ersetzen, Installations-Button einblenden, `liveUrl` setzen, Status `live`.

## 2. Links und Stammdaten

| Feld | Wert |
|---|---|
| Name | XRechnung Viewer |
| Art | Chrome-Erweiterung (Manifest V3) |
| Chrome Web Store | https://chromewebstore.google.com/detail/xrechnung-viewer/efjlnknnlaiehpnblaklgafkbchhhdom |
| Extension-ID | `efjlnknnlaiehpnblaklgafkbchhhdom` |
| Repository | https://github.com/buggxs/xrechnung-extension |
| Version | 1.1.0 |
| Voraussetzung | Google Chrome ab Version 112 |
| Preis | kostenlos, keine Werbung, kein Konto |
| Sprache der Extension | nur Deutsch |
| Erste Veröffentlichung des Codes | 09.02.2025 |
| Technik | JavaScript, Chrome Extension API, ohne externe Bibliotheken |
| Entwickler | Andre Müller |
| Kontakt | vorhandenes Kontaktformular `/#contact` und Angaben unter `/legal/impressum` |
| Lizenz | keine, also **nicht „Open Source“ nennen** |

Icon im Extension-Repo: `images/e-rechnung digital icon 128.png`, größer: `images/e-rechnung digital icon 279.png`. Nach `src/assets/images/xrechnung-viewer/` kopieren, ohne Leerzeichen im Dateinamen. Bei fehlendem Zugriff auf das private Repo den Owner danach fragen.

Screenshots von 1.1.0 liegen nicht bei. Keine erfinden, nicht die Bilder der alten Plattform oder von 1.0.1 verwenden.

## 3. Repo-Link

Der Owner möchte das Repo auf der Seite verlinken. Zeige den Link (`githubUrl` und Button „Code ansehen“) **erst, wenn beides stimmt**:

1. `https://github.com/buggxs/xrechnung-extension` antwortet ohne Login mit 200.
2. `manifest.json` auf `main` enthält `"version": "1.1.0"`.

Bis dahin `githubUrl` weglassen und den Owner im Abschlussbericht daran erinnern.

## 4. Umsetzung im Website-Repo

### Routen

| Seite | Pfad |
|---|---|
| Projektseite | `/projects/xrechnung-viewer` |
| Datenschutz der Extension | `/legal/xrechnung-viewer-privacy` |

Die Datenschutz-URL wird im Chrome Web Store hinterlegt. Sie darf sich danach nicht mehr ändern.

### Schritte

1. **Projekt anlegen** in `src/app/core/data/projects.data.ts`: `id: 'xrechnung-viewer'`, `hasDetailPage: true`, `startDate: new Date('2025-02-09')`, `technologies: ['JavaScript', 'Chrome Extension API']`, Status nach Phase, `liveLabel` mit eigenem Übersetzungsschlüssel („Zu Chrome hinzufügen“).
2. **Projektseite** als Komponente unter `features/projects/`, Route in `projects-routing.module.ts`.
3. **Datenschutzseite** als Komponente unter `features/legal/`, Route mit `title` in `legal-routing.module.ts`.
4. **Prerendering:** Die Projektseite wird über `hasDetailPage` erkannt. Die Datenschutzroute muss von Hand in die Liste `pages` in `scripts/generate-seo-files.js`.
5. **Texte** in `de.json` und `en.json`. Den englischen Datenschutztext aus Abschnitt 7 übernehmen, die Projektseite sinngemäß übersetzen.
6. **Verlinken:** von der Projektseite zur Datenschutzseite (gut sichtbar, nicht nur im Footer) und zurück. Google verlangt die Limited-Use-Erklärung auf der Seite der Extension oder einen Klick davon entfernt.
7. **Vorhandene Datenschutzerklärung** `/legal/data-protection` um einen Satz mit Link ergänzen: „Für die Browser-Erweiterung XRechnung Viewer gilt eine eigene Datenschutzerklärung.“
8. **Altes Projekt `xrechnung` korrigieren** (E-Rechnungs-Plattform, eingestellt): `liveUrl` entfernen (Domain existiert nicht mehr) und `githubUrl` entfernen (ohne Login 404). Das Projekt bleibt im Archiv und ist nicht mit der Extension identisch.

## 5. Texte der Projektseite

### 5.1 Kopf

- **Seitentitel:** XRechnung Viewer für Chrome: XRechnung lesbar anzeigen
- **Meta-Description:** Kostenlose Chrome-Erweiterung, die XRechnungen im UBL-Format lesbar anzeigt. Lokal im Browser, ohne Konto und ohne Upload.
- **H1:** XRechnung Viewer
- **Unterzeile:** XRechnungen im Browser lesen, ohne sie irgendwo hochzuladen.
- **Kurzbeschreibung für die Projektkarte:** Chrome-Erweiterung, die XRechnungen im UBL-Format lokal im Browser lesbar anzeigt.
- **Einleitung:** Eine XRechnung ist eine XML-Datei und ohne Hilfsmittel kaum lesbar. Der XRechnung Viewer erkennt sie, sobald du sie in Chrome öffnest, und zeigt sie als lesbare Rechnung in einem neuen Tab.

### 5.2 Hinweisbox, direkt unter der Einleitung

**A (bis 1.1.0 im Store ist):**

> **Update in Vorbereitung.** Version 1.0.1 und älter können falsche Beträge anzeigen und manipulierte Inhalte darstellen. Bitte nutze sie nicht zum Prüfen oder Bezahlen von Rechnungen. Version 1.1.0 behebt das und ist noch nicht im Chrome Web Store verfügbar.

**B (ab Veröffentlichung von 1.1.0):**

> **Du hattest schon eine ältere Version?** Version 1.0.1 und älter konnten falsche Beträge anzeigen. Bitte prüfe damit kontrollierte Rechnungen noch einmal. Außerdem haben sie Rechnungsdaten im Browserverlauf abgelegt. Lösche dort die Einträge mit „XRechnung Viewer“.

### 5.3 Was die Extension kann (ab 1.1.0)

- **Automatisch erkennen:** öffnet UBL-Rechnungen und UBL-Gutschriften aus XML-Dateien in einer lesbaren Ansicht.
- **Beträge wie in der Rechnung:** Summen werden aus der Datei übernommen, nicht nachgerechnet.
- **Das Wichtige auf einen Blick:** Verkäufer, Käufer, abweichender Zahlungsempfänger, Positionen, Nachlässe und Zuschläge, Steuer, Zahlbetrag, Bankverbindung und Skonto.
- **Lokal:** keine Übertragung von Rechnungsdaten, kein Konto, kein Tracking.
- **Herkunft sichtbar:** zeigt, ob die Rechnung aus einer lokalen Datei oder von einer Webseite stammt.
- **Hell und dunkel:** folgt der Einstellung des Systems.

### 5.4 Was sie nicht kann (gleichwertig sichtbar zeigen)

- **Kein CII:** Dieses zweite XRechnung-Format wird erkannt und mit einem Hinweis abgelehnt.
- **Kein ZUGFeRD:** PDF-Rechnungen werden nicht gelesen.
- **Keine Prüfung:** Der Viewer prüft nicht, ob eine Rechnung gültig, richtig oder echt ist.
- **Nicht jedes Feld:** Angezeigt werden die wichtigsten Angaben. Inhalte von Anhängen werden nicht angezeigt. Maßgeblich bleibt die XML-Datei.
- **Kein Archiv:** Bewahre die Originaldatei auf. Der Download im Viewer ist nicht bytegleich mit dem Original.
- **Größe:** Sehr große Dateien (ab etwa 10 MB) können nicht angezeigt werden.

### 5.5 Datenhinweis (direkt über dem Installations-Button)

> Die Erweiterung liest XML-Dateien, die du in Chrome öffnest, um Rechnungen zu erkennen und anzuzeigen. Dazu gehören Namen, Adressen, Kontakt- und Bankdaten aus der Rechnung sowie die Adresse der geöffneten Datei. Alles bleibt auf deinem Gerät. Mehr in der [Datenschutzerklärung](/legal/xrechnung-viewer-privacy).

### 5.6 Installation

1. XRechnung Viewer im Chrome Web Store installieren.
2. `chrome://extensions` in die Adresszeile eingeben (Chrome erlaubt dafür keinen anklickbaren Link).
3. Beim XRechnung Viewer auf „Details“ klicken.
4. „Zugriff auf Datei-URLs zulassen“ einschalten. Das ist nur für Dateien von deinem Computer nötig.
5. Die XML-Datei in Chrome öffnen, zum Beispiel per Drag-and-drop in ein Browserfenster.

### 5.7 Berechtigungen

| Berechtigung | Wofür |
|---|---|
| Zugriff auf Adressen, die auf `.xml` enden | erkennen, ob die geöffnete Datei eine Rechnung ist |
| Speicher | die geöffnete Rechnung für die Viewer-Ansicht zwischenhalten |
| Zugriff auf Datei-URLs (schaltest du selbst ein) | lokale XML-Dateien lesen |

### 5.8 Häufige Fragen

**Es passiert nichts, wenn ich eine Datei öffne.**
Prüfe, ob „Zugriff auf Datei-URLs zulassen“ eingeschaltet ist und die Datei auf `.xml` endet. Wird die Datei heruntergeladen statt angezeigt, öffne die heruntergeladene Datei in Chrome.

**Warum wird meine Rechnung abgelehnt?**
Sie liegt vermutlich im CII-Format vor. Dafür gibt es zum Beispiel den [Viewer der Finanzverwaltung](https://www.elster.de/eportal/e-rechnung). Dort wird die Datei hochgeladen.

**Werden meine Rechnungen hochgeladen?**
Nein. Ab Version 1.1.0 lädt der Viewer auch keine externen Dateien wie Schriften mehr nach.

**Die Ansicht ist abgelaufen.**
Rechnungen liegen nur für die Browsersitzung im Zwischenspeicher. Öffne die XML-Datei noch einmal.

**Läuft die Extension in anderen Browsern?**
Getestet ist nur Google Chrome.

**Wie melde ich einen Fehler?**
Über das [Kontaktformular](/#contact). Bitte schick keine echten Rechnungen mit.

### 5.9 Buttons und Fußnote

- Phase B, Hauptbutton: „Zu Chrome hinzufügen“ → Store-Link
- Nach Abschnitt 3: „Code ansehen“ → Repo-Link
- Immer: „Datenschutz der Erweiterung“ → `/legal/xrechnung-viewer-privacy`
- Fußnote: „Privates Projekt von Andre Müller, nicht verbunden mit der KoSIT oder Google. Chrome ist eine Marke von Google LLC.“

## 6. Datenschutzerklärung (Deutsch)

Inhaltlich unverändert übernehmen. Entwurf, nicht anwaltlich geprüft. Name, Anschrift und E-Mail **aus dem vorhandenen Impressum übernehmen**. `{{DATUM}}` beim Veröffentlichen ersetzen.

<!-- PRIVACY-DE START -->

# Datenschutzerklärung für die Browser-Erweiterung XRechnung Viewer

Stand: {{DATUM}}

### Verantwortlicher

{{NAME_ANSCHRIFT_EMAIL_AUS_IMPRESSUM}}

### Geltungsbereich

Diese Erklärung gilt für die Chrome-Erweiterung „XRechnung Viewer“ ab Version 1.1.0. Abweichungen älterer Versionen stehen unter „Frühere Versionen“. Für diese Website gilt die [allgemeine Datenschutzerklärung](/legal/data-protection).

### Zweck

Die Erweiterung hat einen einzigen Zweck: XRechnungen aus XML-Dateien lesbar anzuzeigen.

### Welche Daten verarbeitet werden

- **Inhalt geöffneter XML-Dateien:** Auf Adressen, die auf `.xml` enden, liest die Erweiterung den Inhalt, um zu erkennen, ob es eine Rechnung ist. Bei lokalen Dateien geschieht das nur, wenn du den Zugriff auf Datei-URLs eingeschaltet hast. Ist die Datei keine Rechnung, wird nichts davon gespeichert.
- **Rechnungsinhalt:** Bei einer Rechnung wird die gesamte Datei verarbeitet. Sie kann personenbezogene Daten (Namen, Adressen, E-Mail-Adressen, Telefonnummern, Steuernummern) sowie Finanz- und Zahlungsdaten (Beträge, Bankverbindungen, Kartenangaben) und eingebettete Anhänge enthalten.
- **Herkunft der Datei:** die Adresse der geöffneten Rechnungsdatei, um ihre Herkunft anzuzeigen.
- **Technische Zuordnung:** eine zufällige Kennung und die Nummer des Browser-Tabs.

### Wie die Daten verwendet werden

Ausschließlich auf deinem Gerät und nur, um die Rechnung anzuzeigen und dir den Download der XML-Datei zu ermöglichen.

### Speicherung und Löschung

Die geöffnete Rechnung liegt mit ihrer Herkunft im Sitzungsspeicher des Browsers. Sie wird normalerweise beim Schließen des Viewer-Tabs entfernt, spätestens wenn der Browser beendet oder die Erweiterung neu geladen, deaktiviert oder entfernt wird.

Die Adresse der Viewer-Seite enthält nur eine zufällige Kennung. Diese Adresse und die Adresse der geöffneten Datei kann dein Browser wie jede andere Seite in seinem Verlauf speichern. Lädst du die XML-Datei herunter, speichert dein Browser sie auf deinem Gerät.

### Weitergabe

Die Erweiterung überträgt keine Daten an mich oder an Dritte. Ich habe keinen Zugriff auf deine Rechnungen. Es gibt keine Analyse, keine Werbung, keinen Verkauf von Daten und keine Nutzung zur Prüfung der Kreditwürdigkeit.

### Eingeschränkte Nutzung von Daten (Limited Use)

Die Nutzung der Informationen, die die Erweiterung über Chrome-APIs erhält, entspricht der Nutzerdatenrichtlinie des Chrome Web Store einschließlich der Anforderungen zur eingeschränkten Nutzung (Limited Use).

The use of information received from Google APIs will adhere to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use), including the Limited Use requirements.

### Chrome Web Store

Installation und Updates laufen über den Chrome Web Store von Google. Dafür gilt die [Datenschutzerklärung von Google](https://policies.google.com/privacy). Als Entwickler sehe ich dort zusammengefasste Statistiken, zum Beispiel die Zahl der Nutzer, aber keine Rechnungsdaten.

### Frühere Versionen

Version 1.0.1 und älter haben sich anders verhalten:

- Sie schrieben den Rechnungsinhalt in die Adresse der Viewer-Seite. Er kann deshalb noch in deinem Browserverlauf stehen und, falls du die Verlaufssynchronisierung nutzt, in deinem Google-Konto. Du kannst die Einträge mit „XRechnung Viewer“ im Verlauf löschen.
- Sie luden eine Symbolschrift von cdnjs.cloudflare.com. Dabei wurden technische Verbindungsdaten wie deine IP-Adresse an Cloudflare übertragen.
- Sie schrieben Rechnungsinhalte in die Entwicklerkonsole des Browsers.
- Sie speicherten eine Einstellung zur hellen oder dunklen Darstellung. Sie kann bis zum Entfernen der Erweiterung auf deinem Gerät bleiben und enthält keine Rechnungsdaten.

### Kontakt und deine Rechte

Wenn du mich kontaktierst, verarbeite ich deine Angaben, um dir zu antworten (Art. 6 Abs. 1 lit. b oder f DSGVO). Bitte schick keine echten Rechnungen mit.

Soweit ich personenbezogene Daten von dir verarbeite, hast du das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO) sowie auf Beschwerde bei einer Datenschutzaufsichtsbehörde (Art. 77 DSGVO).

### Änderungen

Ändert sich der Umgang mit Daten, passe ich diese Erklärung an und weise in der Erweiterung oder im Store-Eintrag deutlich darauf hin.

<!-- PRIVACY-DE END -->

## 7. Privacy policy (English)

<!-- PRIVACY-EN START -->

# Privacy policy for the XRechnung Viewer browser extension

Last updated: {{DATUM}}

### Controller

{{NAME_ANSCHRIFT_EMAIL_AUS_IMPRESSUM}}

### Scope

This policy applies to the Chrome extension "XRechnung Viewer" from version 1.1.0. Differences in older versions are listed under "Previous versions". This website has its own [privacy policy](/legal/data-protection).

### Purpose

The extension has a single purpose: displaying XRechnung invoices from XML files in a readable form.

### Data that is processed

- **Content of opened XML files:** On addresses ending in `.xml`, the extension reads the content to detect whether it is an invoice. For local files this only happens if you enabled access to file URLs. If the file is not an invoice, none of it is stored.
- **Invoice content:** For an invoice, the whole file is processed. It can contain personal data (names, addresses, email addresses, phone numbers, tax numbers), financial and payment data (amounts, bank details, card details) and embedded attachments.
- **Origin of the file:** the address of the opened invoice file, to show where it came from.
- **Technical reference:** a random identifier and the number of the browser tab.

### How the data is used

Only on your device and only to display the invoice and let you download the XML file.

### Storage and deletion

The opened invoice and its origin are kept in the browser's session storage. They are normally removed when you close the viewer tab, and at the latest when the browser is closed or the extension is reloaded, disabled or removed.

The viewer's address only contains a random identifier. Your browser may save this address and the address of the opened file in its history like any other page. If you download the XML file, your browser saves it on your device.

### Sharing

The extension does not transmit data to me or to third parties. I have no access to your invoices. There is no analytics, no advertising, no sale of data and no use for assessing creditworthiness.

### Limited Use

The use of information received from Google APIs will adhere to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use), including the Limited Use requirements.

### Chrome Web Store

Installation and updates are handled by Google's Chrome Web Store under [Google's privacy policy](https://policies.google.com/privacy). As the developer I see aggregated statistics there, such as the number of users, but no invoice data.

### Previous versions

Version 1.0.1 and older behaved differently:

- They wrote invoice content into the viewer's address. It may therefore still be in your browser history and, if you sync your history, in your Google account. You can delete entries named "XRechnung Viewer" from your history.
- They loaded an icon font from cdnjs.cloudflare.com, which transmitted technical connection data such as your IP address to Cloudflare.
- They wrote invoice content to the browser's developer console.
- They stored a light or dark display setting. It may remain on your device until you remove the extension and contains no invoice data.

### Contact and your rights

If you contact me, I process your details to reply (Art. 6(1)(b) or (f) GDPR). Please do not send real invoices.

Where I process your personal data, you have the right to access, rectification, erasure, restriction, data portability and objection (Art. 15 to 21 GDPR) and to lodge a complaint with a data protection authority (Art. 77 GDPR).

### Changes

If data handling changes, I will update this policy and point it out clearly in the extension or the store listing.

<!-- PRIVACY-EN END -->

## 8. Formulierungen, die nicht auf die Seite dürfen

- „DSGVO-konform“, „rechtssicher“, „GoBD-konform“, „sicher“
- „prüft“ oder „validiert Rechnungen“
- „unterstützt alle XRechnung-Versionen“, „unterstützt ZUGFeRD“
- „Open Source“
- „offiziell“, Logos von Behörden, KoSIT oder Google
- Nutzerzahlen, Bewertungen, Kundenstimmen
- Verweise auf `erechnung-digital.de` oder deren E-Mail-Adressen

## 9. Abnahme

- [ ] Beide Seiten stehen nach `npm run build` als statisches HTML mit vollem Text bereit. Achtung: Unbekannte URLs liefern auf dieser Website ebenfalls HTTP 200, ein Statuscode allein beweist nichts. Auf den Text prüfen.
- [ ] Beide Seiten stehen in der Sitemap und funktionieren auf Deutsch und Englisch, hell und dunkel, mobil.
- [ ] Keine `{{...}}`-Platzhalter mehr sichtbar.
- [ ] Die Datenschutzseite ist ohne Login und ohne Cookie-Zustimmung lesbar.
- [ ] Der Limited-Use-Satz steht wörtlich auf der Datenschutzseite, die Projektseite verlinkt direkt dorthin.
- [ ] In Phase A gibt es weder Store-Link noch Installations-Button, auch nicht über Projektkarte oder Schnellsuche.
- [ ] Repo-Link nur nach Abschnitt 3.
- [ ] Das alte Projekt `xrechnung` hat keine toten Links mehr.
- [ ] Im Abschlussbericht an den Owner stehen die endgültige Datenschutz-URL und die offenen Punkte für Phase B.
