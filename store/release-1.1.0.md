# Veröffentlichung 1.1.0

Dieser Ordner gehört nicht ins Upload-Paket.

## Reihenfolge

1. Datenschutzerklärung aus `store/website-briefing.md` veröffentlichen. URL für das Dashboard: `https://www.buggxs.com/legal/xrechnung-viewer-privacy`. Website: `https://www.buggxs.com/projects/xrechnung-viewer`.
2. Entwickler-Dashboard: `version 1_1_0.zip` als neues Paket hochladen.
3. Store-Eintrag ersetzen: Beschreibung, Website, Support-Mail, öffentliche Händler-Mail. Überall die Domain `erechnung-digital.de` entfernen, auch als verifizierte Website.
4. Tab „Datenschutz“: URL ersetzen und die Angaben korrigieren (siehe unten).
5. Einreichen. Erst wenn 1.1.0 live ist, entscheiden, ob die Extension zurückgezogen wird. Zurückziehen vor dem Update lässt die Nutzer voraussichtlich auf der fehlerhaften Version.

Die Berechtigungen sind gegenüber 1.0.1 unverändert. Ab 1.1.0 ist Chrome 112 oder neuer nötig, ältere Browser bleiben auf 1.0.1.

## Kurzbeschreibung

Zeigt XRechnungen im UBL-Format lokal im Browser lesbar an

## Beschreibung

WICHTIGES UPDATE 1.1.0: Frühere Versionen konnten falsche Beträge anzeigen. Bitte kontrollieren Sie Rechnungen, die Sie damit geprüft haben, erneut. Frühere Versionen legten außerdem Rechnungsdaten in der Adresse und damit im Browserverlauf ab. Bitte löschen Sie dort Einträge mit „XRechnung Viewer“.

XRechnung Viewer zeigt XRechnungen im UBL-Format lesbar im Browser an.

WELCHE DATEN DIE ERWEITERUNG VERARBEITET:
Die Erweiterung liest den Inhalt von XML-Dateien, die Sie im Browser öffnen (Adressen mit der Endung .xml), um Rechnungen zu erkennen. Bei einer Rechnung verarbeitet sie deren gesamten Inhalt, darunter personenbezogene Daten (Namen, Adressen, Kontaktdaten, Steuernummern) sowie Finanz- und Zahlungsdaten (Beträge, Bankverbindungen, Kartenangaben), außerdem die Adresse der Datei. Diese Daten dienen ausschließlich der Anzeige, bleiben auf Ihrem Gerät, liegen nur für die Browsersitzung im Zwischenspeicher und werden nicht an den Entwickler oder Dritte übertragen. Mit der Installation stimmen Sie dieser Verarbeitung zu.

Funktionen:
- erkennt UBL-Rechnungen und UBL-Gutschriften in XML-Dateien
- zeigt die Summen so an, wie sie in der Rechnung stehen
- helle und dunkle Darstellung nach Systemeinstellung
- verarbeitet alles lokal, ohne Übertragung an Server

Nicht unterstützt:
- CII (wird erkannt und mit einem Hinweis abgelehnt)
- ZUGFeRD-PDF
- Validierung: Der Viewer prüft nicht, ob eine Rechnung gültig, richtig oder echt ist.

Lokale Dateien öffnen:
1. chrome://extensions öffnen
2. beim XRechnung Viewer auf „Details“ klicken
3. „Zugriff auf Datei-URLs zulassen“ aktivieren

## Versionshinweis

- Beträge kommen aus den Summen der Rechnung und werden nicht mehr berechnet
- Inhalte einer Rechnung werden nur als Text angezeigt
- Webseiten können die Viewer-Seite nicht mehr direkt öffnen, die Herkunft einer Rechnung wird angezeigt
- keine Rechnungsdaten mehr in der Adresse oder im Log
- keine externen Ressourcen mehr
- CII wird abgelehnt, statt falsch angezeigt

## Tab „Datenschutz“

- Alleiniger Zweck: XRechnung-XML-Dateien lesbar anzeigen.
- `storage`: hält die geöffnete Rechnung im Sitzungsspeicher, damit die Viewer-Seite sie anzeigen kann.
- Zugriff auf `*.xml`: erkennt Rechnungen in geöffneten XML-Dateien.
- Remote-Code: nein.
- Datenarten: „Authentifizierungsdaten“ abwählen. Da Google auch lokale Verarbeitung abfragt, stattdessen voraussichtlich „Personenidentifizierbare Informationen“, „Finanz- und Zahlungsinformationen“ und „Websitecontent“ wählen. Vor dem Absenden mit dem Hilfetext im Dashboard abgleichen.

## Vorgabe von Google seit 01.08.2026

Jede Verarbeitung von Nutzerdaten muss auffällig offengelegt werden, auch wenn sie zum Zweck gehört ([Meldung](https://developer.chrome.com/blog/cws-policy-updates-2026)). Laut [Fehlerhilfe](https://developer.chrome.com/docs/webstore/troubleshooting) reicht dafür die deutliche Angabe im Store-Text, darum den Datenabsatz oben nicht kürzen. Die ältere [FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) (Punkt 10) verlangt dagegen eine Zustimmung in der Erweiterung. Kommt eine Ablehnung mit der Kennung „Purple Nickel“, braucht es einen Zustimmungsdialog beim ersten Start.

Store-Screenshots prüfen: Zeigen sie 1.0.1, durch aktuelle ersetzen.

## Datenschutzerklärung

Die maßgebliche Fassung steht in `store/website-briefing.md`, Abschnitt 6 (Deutsch) und 7 (Englisch).
