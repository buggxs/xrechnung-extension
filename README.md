# XRechnung Viewer

A Chrome extension that shows XRechnung e-invoices in UBL and CII format as a readable invoice, locally in your browser.

![Demo: an XRechnung opens in Chrome as raw XML, XRechnung Viewer shows it as a readable invoice in a new tab. The invoice is scrolled to the payment details and printed as an A4 page. For local files, "Allow access to file URLs" is switched on once in the extension settings.](store/images/demo.gif)

## Kurz auf Deutsch

**Zweck:** XRechnung Viewer zeigt E-Rechnungen im XRechnung-Format (UBL und CII) als lesbare Rechnung an. Öffnen Sie eine XML-Rechnung in Chrome, und die Erweiterung öffnet automatisch einen neuen Tab mit der Rechnungsansicht.

**Installation:** im Chrome Web Store verfügbar (nach „XRechnung Viewer“ suchen). Für lokale Dateien muss unter `chrome://extensions` → XRechnung Viewer → Details die Option „Zugriff auf Datei-URLs zulassen“ eingeschaltet sein.

**Datenschutz:** Die Rechnung wird nur in Ihrem Browser verarbeitet. Die Erweiterung sendet keine Daten an Server und lädt nichts aus dem Internet nach. Die Rechnung liegt nur im flüchtigen Zwischenspeicher der Erweiterung und wird gelöscht, wenn Sie den Tab mit der geladenen Rechnungsansicht schließen. Wird der Tab geschlossen, bevor die Ansicht fertig geladen ist, bleibt sie dort bis zum Neustart des Browsers. Details: [Datenschutzerklärung](PRIVACY.md).

**Unterstützt:** XRechnung im UBL- und im CII-Format (Rechnung und Gutschrift), auch die XML-Datei aus einer ZUGFeRD-/Factur-X-Rechnung. **Nicht unterstützt:** ZUGFeRD-/Factur-X-PDFs selbst.

**Lizenz:** Der Code steht unter der [MIT-Lizenz](LICENSE); Name und Logo sind davon ausgenommen.

## What it supports

| Format                                 | Status                                                      |
| -------------------------------------- | ----------------------------------------------------------- |
| UBL Invoice (`Invoice-2`)              | Supported                                                   |
| UBL Credit Note (`CreditNote-2`)       | Supported                                                   |
| UN/CEFACT CII (`CrossIndustryInvoice`) | Supported, including the XML of ZUGFeRD / Factur-X invoices |
| ZUGFeRD / Factur-X PDF                 | Not supported. PDF files are not processed.                 |

The viewer shows the values exactly as they are written in the invoice. It does not calculate totals or taxes itself. It displays:

- document title (from the invoice type code), number, dates, billing period and references such as buyer reference / Leitweg-ID
- seller, buyer and a different payee, with address, VAT ID, tax number and contact
- delivery information
- invoice lines, including sub-lines, with quantity, price, line amount, VAT and allowances or charges
- totals and the VAT breakdown as stated in the invoice
- payment means (for example IBAN, BIC, payment reference), payment terms including Skonto notes
- notes and references to supporting documents

The interface is in German. The viewer follows the system's light or dark mode and has a print layout for printing or saving as PDF.

## Installation

### From the Chrome Web Store

XRechnung Viewer is available in the Chrome Web Store (search for "XRechnung Viewer").

### Unpacked, for development

1. Clone this repository.
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and select the repository folder.
4. After code changes, click the reload icon of the extension on `chrome://extensions`.

Chrome 112 or newer is required.

## Usage

1. Open an XML invoice in Chrome: a web address or a local file whose path ends in `.xml` or `.XML`.
2. If the file is a UBL or CII invoice, the extension opens a new tab with the invoice view. The original tab stays open.
3. The view states where the invoice came from (local file or website). For invoices from websites, check the sender and bank details before you pay.
4. Use **Drucken / als PDF speichern** (print / save as PDF) to print the invoice or save it as a PDF, and **Original-XML herunterladen** to save the original XML.

**Local files:** Chrome only lets extensions read `file://` pages if you allow it. Open `chrome://extensions`, click **Details** on XRechnung Viewer and switch on **Allow access to file URLs** ("Zugriff auf Datei-URLs zulassen").

Files that are not invoices, or are not well-formed XML, are left untouched.

## Privacy

- The invoice is processed only inside your browser. The extension sends no data to any server and loads no external resources. The content security policy of the extension pages blocks all external sources.
- To pass the invoice to the viewer tab, the extension keeps it in `chrome.storage.session`. This storage lives in memory only and is never written to disk. The viewer's address contains only a random ID, so invoice data does not end up in the browser history.
- The stored invoice is removed when you close the tab with the loaded invoice view. If the tab is closed before the view has finished loading, the invoice stays in this memory until the browser restarts. Chrome clears this storage when the browser restarts and when the extension is reloaded or updated.
- The extension has no accounts, no analytics and no tracking.

Details: [Privacy Policy](PRIVACY.md#privacy-policy-for-the-chrome-extension-xrechnung-viewer) (German and English).

## Permissions

| Permission                                                        | Why it is needed                                                                                                                                                                                                                             |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storage`                                                         | Keeps the open invoice in `chrome.storage.session` (memory only) for the viewer tab, see [Privacy](#privacy).                                                                                                                                |
| Host access `file://*/*.xml`, `http://*/*.xml`, `https://*/*.xml` | The content script runs only on pages whose path ends in `.xml` (also `.XML`). It checks whether the document is an e-invoice and, if so, hands the XML to the viewer. The `file://` pattern additionally needs "Allow access to file URLs". |

The extension does not request access to other pages and exposes no files to websites.

## Development

Requirements: Node.js (version in `.nvmrc`) and npm. The extension itself has no build step and no runtime dependencies; npm is only used for development tools.

```sh
npm ci                # install dev dependencies from the lockfile
npm run lint          # ESLint
npm run format:check  # Prettier check (npm run format fixes formatting)
npm test              # parser tests with node:test, no browser needed
```

The same checks run in GitHub Actions for every pull request against `main`.

### Store images

`npm run store:images` renders the screenshots and promo tiles for the Chrome Web Store from the real viewer and popup with headless Chrome. See [store/README.md](store/README.md).

### Demo video

`npm run store:video` creates the demo videos (German and English) and the GIF above from the real extension. It needs `ffmpeg` and Chrome for Testing or Chromium. See [store/README.md](store/README.md#demo-video).

### Store package

`npm run package` builds `dist/xrechnung-viewer-<version>.zip` for the Chrome Web Store from the last commit. It contains only the files the extension loads. See [store/README.md](store/README.md#packaging-the-extension).

### Icons

The SVG files in `images/` are the source of the icons: `icon.svg` for 32, 48 and 128 px, the simplified `icon-16.svg` for 16 px, `icon-inverse.svg` for blue backgrounds and `logo.svg` (icon and word mark) for documents. Chrome needs PNG files in the manifest. After changing an SVG, render the PNGs again with headless Chrome:

```sh
scripts/render-icons.sh   # writes images/icon-16.png, icon-32.png, icon-48.png, icon-128.png
```

The script expects Google Chrome at its default macOS path; set `CHROME=/path/to/chrome` to use another binary.

Tests load the classic browser scripts into a `node:vm` context and use `@xmldom/xmldom` as `DOMParser`. Test invoices are invented sample data, never real invoices. In addition, `tests/fixtures/kosit/` contains unchanged official sample invoices from KoSIT under the Apache License 2.0; `SOURCES.md` in that folder lists their origin. The MIT License of the extension does not apply to these files.

## Project structure

```text
manifest.json              Extension manifest (Manifest V3)
_locales/                  Extension name and short description in German and English
background.js              Service worker: stores the invoice in session storage, opens the viewer tab
content.js                 Content script: detects e-invoices on .xml pages
js/xrechnung-parser.js     Reads UBL invoices and credit notes into a plain object
js/xrechnung-cii-parser.js Reads CII invoices into the same object
js/xrechnung-formatter.js  Formats amounts, dates, units and codes for display
js/xrechnung-renderer.js   Builds the invoice view from DOM nodes (text only, no HTML injection)
viewer/                    Viewer page that shows the invoice
popup/                     Popup of the toolbar icon
images/                    Icon sources (SVG) and the PNG icons rendered from them
scripts/package.mjs        Builds the ZIP for the Chrome Web Store
scripts/render-icons.sh    Renders the PNG icons from the SVG sources with headless Chrome
store/                     Generators, sample data, images and demo video for the Chrome Web Store listing (not part of the package)
tests/                     Parser tests, fictitious sample invoices and official KoSIT samples (Apache-2.0)
```

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first. Never attach real invoices to issues, pull requests or tests.

## License

The code is released under the [MIT License](LICENSE).

The name "XRechnung Viewer" and the logo and icons are not covered by the license. If you publish a fork, please use your own name and your own icon so that users do not confuse it with this extension.
