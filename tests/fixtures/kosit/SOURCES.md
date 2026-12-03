# Sources of the KoSIT sample invoices

The XML files in this folder are official sample invoices published by KoSIT (Koordinierungsstelle für IT-Standards). They are licensed under the Apache License, Version 2.0, not under the MIT License of this project. See `LICENSE-APACHE-2.0.txt` for the license text. The source repositories ship no `NOTICE` file.

All files are copied unchanged (byte for byte). Retrieved on 2026-12-03.

## itplr-kosit/xrechnung-testsuite

- Repository: https://github.com/itplr-kosit/xrechnung-testsuite
- Release tag: `v2026-08-31`, commit `44c3905c69ca236aa3b94c04be1b7e9bd066ba03`
- License: Apache License, Version 2.0 (`LICENSE` of the repository, copied as `LICENSE-APACHE-2.0.txt`)

| File                          | Path in the repository                                         | SHA-256                                                            |
| ----------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------ |
| `01.01a-INVOICE_ubl.xml`      | `src/test/business-cases/standard/01.01a-INVOICE_ubl.xml`      | `74fb09c609d5fba15a8c543060998d3b92858f56a81fb5b0ed244d6794e498d1` |
| `01.01a-INVOICE_uncefact.xml` | `src/test/business-cases/standard/01.01a-INVOICE_uncefact.xml` | `727b51982a84c9b406599a7384783570910440ed405c9bb6d918b22442636886` |
| `01.10a-INVOICE_ubl.xml`      | `src/test/business-cases/standard/01.10a-INVOICE_ubl.xml`      | `a0a788d308eeeee9256932e30be0b67f5c881f22ae5c6e24f02771e32c7dc983` |
| `01.20a-INVOICE_ubl.xml`      | `src/test/business-cases/standard/01.20a-INVOICE_ubl.xml`      | `51fe9b285d86eb57bdb5bfe2682e62dce485af71c003b56b447d5bdc1b61c368` |
| `02.01a-INVOICE_ubl.xml`      | `src/test/business-cases/standard/02.01a-INVOICE_ubl.xml`      | `942f3ac502fdebe48e3f1e130dd75174e9eb8c4b982b92f2664b14cf5dfc6149` |
| `02.01a-INVOICE_uncefact.xml` | `src/test/business-cases/standard/02.01a-INVOICE_uncefact.xml` | `b0bc3f139d52d6717e35415fb4ddbd91fe656eb431da41ef41c7edcd911005e3` |
| `03.06a-INVOICE_ubl.xml`      | `src/test/business-cases/standard/03.06a-INVOICE_ubl.xml`      | `e6a5cd7fce70f9b729db01be2e035e87b2cba594fb436b8c554d39defbcc3a4a` |
| `04.01a-INVOICE_ubl.xml`      | `src/test/business-cases/extension/04.01a-INVOICE_ubl.xml`     | `bd93caab863ad27cf16e98f61b737b64fd5773c2bdbf452bb573b15f867f1ea6` |

## itplr-kosit/xrechnung-visualization

- Repository: https://github.com/itplr-kosit/xrechnung-visualization
- Release tag: `v2026-10-13`, commit `811903564db35438abdb3e24fb6cfd37b92dbf78`
- License: Apache License, Version 2.0. The `LICENSE` file of this repository adds a note on the XRechnung standard (CEN and DIN); it is copied unchanged as `LICENSE-xrechnung-visualization.txt`.

| File                         | Path in the repository                          | SHA-256                                                            |
| ---------------------------- | ----------------------------------------------- | ------------------------------------------------------------------ |
| `maxRechnung_creditnote.xml` | `src/test/instances/maxRechnung_creditnote.xml` | `8b3e21241357db5b1cffbfbe45a326186bc8d51f99c479ac6e0939f8c6acab28` |

## Selection

The files cover a simple invoice, the same case in CII, a default namespace with two tax categories and a second tax total in the accounting currency (`02.01a`, with an embedded attachment), cash discount terms (`01.10a`), invoice type 389 with negative quantities (`01.20a`), a negative taxable amount (`03.06a`), the extension profile with sub-lines (`04.01a`) and a UBL credit note (`maxRechnung_creditnote`). The CII files are kept for CII support; until then they are only used to check that CII invoices are rejected with an explanation.

Files with embedded attachments are about 210 KB each, so only `02.01a` (UBL and CII) is included.
