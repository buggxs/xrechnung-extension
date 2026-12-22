# Store images

This folder creates the images for the Chrome Web Store listing. It is a development tool and not part of the extension.

## Generate

```sh
npm run store:images
```

The script `store/generate.mjs` starts headless Chrome, opens the real viewer (`viewer/viewer.html`) and popup (`popup/popup.html`) of the current state, takes screenshots and places them in the layouts from `store/layouts.mjs`. It writes the PNG files to `store/images/`. Nothing is uploaded; the script only uses Node built-ins and the local Chrome.

The script expects Google Chrome at its default macOS path. Set `CHROME=/path/to/chrome` to use another binary.

The viewer normally reads the invoice from `chrome.storage.session`. The generator injects a small stand-in for `chrome.storage.session` and `chrome.runtime` into the page before the viewer scripts run, so the viewer code stays unchanged.

## Images

| File                                     | Size       | Content                                             |
| ---------------------------------------- | ---------- | --------------------------------------------------- |
| `images/screenshot-1-rechnung.png`       | 1280 × 800 | Invoice header and parties                          |
| `images/screenshot-2-automatisch.png`    | 1280 × 800 | Credit note opened from a local file                |
| `images/screenshot-3-summen.png`         | 1280 × 800 | Invoice lines and totals                            |
| `images/screenshot-4-zahlung-dunkel.png` | 1280 × 800 | Totals and payment details in dark mode, web source |
| `images/screenshot-5-lokal.png`          | 1280 × 800 | Popup with "stays local" points                     |
| `images/promo-small-440x280.png`         | 440 × 280  | Small promo tile                                    |
| `images/marquee-1400x560.png`            | 1400 × 560 | Marquee promo tile                                  |

Texts come from the German store copy. After a change to the viewer or popup, run the command again and commit the new images.

## Sample data

`fixtures/invoice.xml` and `fixtures/credit-note.xml` are invented. All companies, people, addresses, IDs and account numbers are fictitious (for example the IBAN `DE00TEST00000000123456`). Never use real invoices here.

## Packaging the extension

```sh
npm run package
```

The script `scripts/package.mjs` writes `dist/xrechnung-viewer-<version>.zip` with `git archive`. The version comes from `manifest.json`. The package is built from the last commit (`HEAD`), so commit your changes first; uncommitted changes are not included. The `dist/` folder is not part of the repository, and nothing is uploaded.

The ZIP contains only the paths listed in `PACKAGE_PATHS` in the script. New files in `_locales/`, `js/`, `popup/` and `viewer/` are included automatically. If the extension loads a new file from another place, such as a new image in `images/`, add it to the list.
