# Playwright: isolation and best practices

- **Official pages:** https://playwright.dev/docs/browser-contexts · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/locators · https://playwright.dev/docs/trace-viewer
- **Read from:** https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/browser-contexts.md · https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/best-practices-js.md · https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/locators.md

## What the docs say

- "Tests written with Playwright execute in isolated clean-slate environments called browser contexts. This isolation model improves reproducibility and prevents cascading test failures."
- "Each test should be completely isolated from another test and should run independently with its own local storage, session storage, data, cookies etc."
- "**Test user-visible behavior.** Automated tests should verify that the application code works for the end users, and avoid relying on implementation details such as things which users will not typically use, see, or even know about such as the name of a function, whether something is an array, or the CSS class of some element."
- "**Avoid testing third-party dependencies.** Only test what you control. … Instead, use the Playwright Network API and guarantee the response needed."
- Locators "come with auto waiting and retry-ability"; prefer role-based ones such as `page.getByRole('button', { name: 'submit' })`.
- "For CI failures, use the Playwright trace viewer instead of videos and screenshots." Traces are "set to run on CI on the first retry of a failed test. We don't recommend setting this to `on`."

## For Blurivacy

- A **new context per test** gives an empty IndexedDB and Cache API. For persistence tests, reload or reopen pages **inside one context** (see indexeddb-expert ex02).
- Locate by role and name from Wren's copy deck (`getByRole('button', { name: 'Save' })`), never by CSS classes.
- Run with `--trace off` normally; turn traces on to debug a failure.
