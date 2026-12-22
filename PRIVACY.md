[Deutsch](#datenschutzerklärung-für-die-chrome-erweiterung-xrechnung-viewer) · [English](#privacy-policy-for-the-chrome-extension-xrechnung-viewer)

# Datenschutzerklärung für die Chrome-Erweiterung „XRechnung Viewer“

Stand: 30. November 2026

## Verantwortlicher

buggxs, Entwickler von XRechnung Viewer\
E-Mail: dev@buggxs.com

## Kurzfassung

XRechnung Viewer verarbeitet Ihre Rechnungen ausschließlich lokal in Ihrem Browser. Die Erweiterung überträgt keine Daten an den Verantwortlichen oder an Dritte, lädt keine Inhalte aus dem Internet nach und verwendet keine Analyse- oder Tracking-Dienste.

## Welche Daten verarbeitet werden

Wenn Sie in Chrome eine Seite öffnen, deren Adresse auf „.xml“ endet, prüft die Erweiterung, ob es sich um eine E-Rechnung handelt. Ist das der Fall, liest sie den Inhalt der Rechnung, um ihn anzuzeigen. Eine Rechnung kann personenbezogene Daten und Finanzdaten enthalten, zum Beispiel Namen, Anschriften, Kontaktdaten, Steuernummern, Beträge und Bankverbindungen. Andere Seiten und andere XML-Dateien werden nicht ausgewertet.

Zur Anzeige der Herkunft verwendet die Erweiterung die Adresse der geöffneten Datei (lokale Datei oder Name der Website). Diese Angabe wird zusammen mit der Rechnung im flüchtigen Sitzungsspeicher abgelegt, nur angezeigt und mit der Rechnung gelöscht.

## Wie und wo die Daten verarbeitet werden

- Die Verarbeitung findet ausschließlich auf Ihrem Gerät in Ihrem Browser statt.
- Damit die Rechnungsansicht die Rechnung lesen kann, legt die Erweiterung die Rechnung vorübergehend im Sitzungsspeicher der Erweiterung ab (chrome.storage.session). Dieser Speicher liegt nur im Arbeitsspeicher und wird nicht auf die Festplatte geschrieben.
- Die Rechnung wird gelöscht, wenn Sie den Tab mit der geladenen Rechnungsansicht schließen. Wird der Tab geschlossen, bevor die Ansicht fertig geladen ist, bleibt sie bis zum Neustart des Browsers im flüchtigen Speicher. Chrome löscht diesen Speicher beim Neustart des Browsers sowie beim Neuladen oder Aktualisieren der Erweiterung.
- Die Adresse der Rechnungsansicht enthält nur eine zufällige Kennung. Rechnungsdaten gelangen dadurch nicht in Ihren Browserverlauf.
- Wenn Sie „Original-XML herunterladen“ wählen, speichert Ihr Browser die Original-Datei an einem Ort, den Sie bestimmen. Darauf hat die Erweiterung danach keinen Zugriff.

## Keine Weitergabe

Die Erweiterung sendet keine Daten an Server, weder an den Verantwortlichen noch an Dritte. Es gibt keine Benutzerkonten, keine Werbung, keine Cookies der Erweiterung und keine Nutzungsstatistik. Die Rechnungsdaten werden nicht verkauft, nicht für andere Zwecke als die Anzeige verwendet und nicht zur Beurteilung der Kreditwürdigkeit genutzt.

Hinweis: Öffnen Sie eine Rechnung von einer Website, lädt Chrome die Datei von dieser Website. Für diese Übertragung ist der Betreiber der Website verantwortlich, nicht die Erweiterung.

## Berechtigungen

- „storage“: für den oben beschriebenen flüchtigen Sitzungsspeicher.
- Zugriff auf Seiten, deren Adresse auf „.xml“ endet (Web und lokale Dateien): um E-Rechnungen zu erkennen. Lokale Dateien liest die Erweiterung nur, wenn Sie in Chrome „Zugriff auf Datei-URLs zulassen“ eingeschaltet haben.

## Eingeschränkte Nutzung (Limited Use)

Die Nutzung der Informationen, die die Erweiterung verarbeitet, hält die Anforderungen der Chrome Web Store User Data Policy ein, einschließlich der Anforderungen zur eingeschränkten Nutzung (Limited Use).

## Ihre Rechte

Da der Verantwortliche keine Daten von Ihnen erhält oder speichert, liegen ihm keine Daten vor, über die er Auskunft geben oder die er löschen könnte. Sie können die Verarbeitung jederzeit beenden, indem Sie den Tab der Rechnungsansicht schließen oder die Erweiterung entfernen. Bei Fragen erreichen Sie den Verantwortlichen unter dev@buggxs.com. Sie haben außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren.

## Quellcode

Der Quellcode der Erweiterung ist öffentlich einsehbar: https://github.com/buggxs/xrechnung-extension

## Änderungen

Ändert sich die Funktionsweise der Erweiterung, wird diese Erklärung angepasst. Es gilt die jeweils hier veröffentlichte Fassung.

---

# Privacy Policy for the Chrome extension "XRechnung Viewer"

Effective: 30 November 2026

## Controller

buggxs, developer of XRechnung Viewer\
Email: dev@buggxs.com

## Summary

XRechnung Viewer processes your invoices only locally in your browser. The extension does not transfer any data to the controller or to third parties, loads no content from the internet and uses no analytics or tracking services.

## What data is processed

When you open a page in Chrome whose address ends in ".xml", the extension checks whether it is an e-invoice. If so, it reads the content of the invoice in order to display it. An invoice may contain personal and financial data, for example names, addresses, contact details, tax numbers, amounts and bank details. Other pages and other XML files are not evaluated.

To show where the invoice came from, the extension uses the address of the opened file (local file or name of the website). This information is kept together with the invoice in temporary session storage, only displayed, and deleted with the invoice.

## How and where data is processed

- Processing takes place only on your device, inside your browser.
- So that the invoice view can read the invoice, the extension temporarily keeps it in the extension's session storage (chrome.storage.session). This storage lives in memory only and is never written to disk.
- The invoice is deleted when you close the tab with the loaded invoice view. If the tab is closed before the view has finished loading, the invoice stays in temporary memory until the browser restarts. Chrome clears this storage when the browser restarts and when the extension is reloaded or updated.
- The address of the invoice view contains only a random ID. Invoice data therefore does not end up in your browser history.
- If you choose "Original-XML herunterladen" (download original XML), your browser saves the original file to a location you choose. The extension has no access to it afterwards.

## No sharing

The extension sends no data to any server, neither to the controller nor to third parties. There are no user accounts, no ads, no extension cookies and no usage statistics. Invoice data is not sold, not used for any purpose other than displaying it, and not used to determine creditworthiness.

Note: If you open an invoice from a website, Chrome downloads the file from that website. The website operator, not the extension, is responsible for that transfer.

## Permissions

- "storage": for the temporary session storage described above.
- Access to pages whose address ends in ".xml" (web and local files): to detect e-invoices. The extension reads local files only if you have switched on "Allow access to file URLs" in Chrome.

## Limited Use

The use of information processed by the extension adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Your rights

As the controller does not receive or store any of your data, there is no data to provide information about or to delete. You can stop the processing at any time by closing the invoice view tab or removing the extension. For questions, contact the controller at dev@buggxs.com. You also have the right to lodge a complaint with a data protection supervisory authority.

## Source code

The source code of the extension is publicly available: https://github.com/buggxs/xrechnung-extension

## Changes

If the way the extension works changes, this policy will be updated. The version published here applies.
