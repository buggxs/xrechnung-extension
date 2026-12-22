# Contributing to XRechnung Viewer

Thank you for helping. XRechnung Viewer is a small extension that does one thing: it shows XRechnung e-invoices as a readable invoice. Contributions that make this more correct, safer or easier to use are very welcome.

## Never share real invoices

Invoices contain names, addresses and bank details. Do not attach real invoices, screenshots of real invoices or excerpts from them to issues, pull requests, tests or commits. If you need to show a problem, reduce it to an invented example with fictitious companies and account numbers.

## Issues

- Search existing issues before opening a new one.
- For bugs, describe what you did, what you expected and what happened, including the Chrome version. Add a minimal, invented XML example if the bug depends on the invoice content.
- For ideas, describe the problem you want to solve, not only the solution.

## Pull requests

1. Open an issue first for larger changes, so we can agree on the approach.
2. Create a branch from `main`:
   - `feature/<short-title>` for new features and improvements
   - `fix/<short-title>` for bug fixes
3. Keep pull requests small and focused on one topic.
4. Describe what the change does for users, how you tested it, and any known limitations.

### Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/), written in English in the imperative mood:

```text
fix(parser): handle missing tax total
feat(viewer): show the payment due date
docs: explain file URL access
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `style`, `chore`, `ci`.

## Checks before you push

```sh
npm ci
npm run lint
npm run format:check   # npm run format fixes formatting
npm test
```

GitHub Actions runs the same checks on every pull request against `main`. A pull request is only merged when all checks are green.

If you change the extension's behavior, also load it unpacked in Chrome (see the README) and try it with an invented sample invoice.

## Code style

- Plain JavaScript, HTML and CSS. No framework, no build step, no runtime dependencies.
- Code and comments in English.
- Short functions with clear names. Boolean names start with `is`, `has` or `can`.
- Never insert values from an invoice as HTML. Use text nodes or `textContent`.
- Show amounts and taxes as stated in the invoice; do not calculate them.
- Do not add network requests, external resources or new permissions without discussing them in an issue first.
- Tests cover business logic such as the parser: one success case plus one or two relevant edge cases per function.

## Changing the version

The popup reads its version from `manifest.json`. For a new version, change the number in these places:

- `manifest.json`
- `package.json` and `package-lock.json` (`npm version <version> --no-git-tag-version` updates both)
- `.github/ISSUE_TEMPLATE/bug_report.yml` (example value)
- `SECURITY.md` (supported versions, only when the major or minor version changes)

## License of contributions

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) of this project.

## Reporting security issues

Please do not report security vulnerabilities in public issues. Use GitHub's private vulnerability reporting for this repository ("Report a vulnerability" in the **Security** tab), as described in [SECURITY.md](SECURITY.md).
