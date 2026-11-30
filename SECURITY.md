# Security Policy

## Supported versions

Only the current version from the Chrome Web Store receives security fixes.

| Version | Supported |
| ------- | --------- |
| 1.1.x   | Yes       |
| < 1.1   | No        |

## Reporting a vulnerability

Please do not report vulnerabilities in public issues, pull requests or discussions.

Use GitHub's private vulnerability reporting instead: open the **Security** tab of this repository and click **Report a vulnerability**. Only the maintainer can read the report.

Please include:

- the affected version of the extension and your Chrome version
- the steps to reproduce the problem
- a minimal, invented XML example if the problem depends on the invoice content

Never attach real invoices. Invoices contain names, addresses and bank details.

## Scope

In scope are problems in the extension itself, for example:

- **XML processing:** invoice content that is executed or inserted as HTML, or that breaks the viewer in a way that misleads the reader (for example wrong amounts or bank details).
- **Data leakage:** invoice data that leaves the browser, ends up in URLs or the browser history, or stays stored longer than documented in the README.
- **Permissions:** websites that can reach extension pages or data, or permissions that grant more access than needed.

Out of scope are bugs in Chrome itself, problems that require a compromised computer or browser, and invoices that are simply invalid. Report those as normal issues if relevant.
