# QA test engineer — reference notes

Playwright's documentation, read from its source (`microsoft/playwright` @ `f589e8c`, published at playwright.dev),
plus the axe-core Playwright integration and the PASCAL VOC detection criterion used for evaluation.

| Note | Covers |
|---|---|
| [01-playwright-isolation-and-best-practices.md](01-playwright-isolation-and-best-practices.md) | Browser contexts, test isolation, user-visible behaviour, locators, auto-waiting, traces |
| [02-assertions-and-actionability.md](02-assertions-and-actionability.md) | Auto-retrying vs non-retrying assertions, actionability checks |
| [03-network-mocking-and-emulation.md](03-network-mocking-and-emulation.md) | `page.route` (`fulfill`, `abort`), permissions, color scheme / media, offline, fake camera flags, storage state incl. IndexedDB |
| [04-accessibility-testing.md](04-accessibility-testing.md) | `@axe-core/playwright`, `withTags`, `exclude`, limits of automation |
| [05-detection-evaluation.md](05-detection-evaluation.md) | IoU, one-to-one matching, precision / recall / F1, how to label |
| [06-blurivacy-test-plan.md](06-blurivacy-test-plan.md) | What QA must prove for "done", mapped to the examples |
