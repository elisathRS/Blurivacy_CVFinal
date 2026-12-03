# Assertions and actionability

- **Official pages:** https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/actionability
- **Read from:** https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/test-assertions-js.md · https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/actionability.md

## What the docs say

- "The following assertions will retry until the assertion passes, or the assertion timeout is reached. Note that retrying assertions are async, so you must `await` them." (e.g. `toBeVisible`, `toHaveText`, `toBeEnabled`).
- Non-retrying assertions "allow to test any conditions, but do not auto-retry. Most of the time, web pages show information asynchronously, and using non-retrying assertions can lead to a flaky test." "Prefer auto-retrying assertions whenever possible. For more complex assertions that need to be retried, use `expect.poll` or `expect.toPass`."
- Before an action Playwright checks that the element is Visible, Stable ("not animating or completed animation"), Receives Events ("not obscured by other elements") and Enabled.

## For Blurivacy

- Wait on what the person sees: `await expect(page.getByRole('status')).toHaveText(/3 faces found/)`, not a `sleep`.
- Worker results arrive asynchronously; read them through `expect.poll` or a retrying locator assertion.
- "Stable" waits for animations, so tests also pass with reduced motion (Sable's tokens set durations to 0).
