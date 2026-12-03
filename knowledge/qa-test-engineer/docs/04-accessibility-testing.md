# Accessibility testing with axe

- **Official pages:** https://playwright.dev/docs/accessibility-testing · https://github.com/dequelabs/axe-core-npm/blob/develop/packages/playwright/README.md
- **Read from:** https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/accessibility-testing-js.md · https://github.com/dequelabs/axe-core-npm/blob/ff3a772dac499478fb0c312c8dbeaceb3dd31562/packages/playwright/README.md

## What the docs say

- "Automated accessibility tests can detect some common accessibility problems such as missing or invalid properties. But many accessibility problems can only be discovered through manual testing."
- `const accessibilityScanResults = await new AxeBuilder({ page }).analyze(); expect(accessibilityScanResults.violations).toEqual([]);`
- "You can constrain an accessibility scan to only run those rules which are 'tagged' as corresponding to specific WCAG success criteria by using `AxeBuilder.withTags()`." "Note that automated testing cannot detect all types of WCAG violations."
- `exclude()` "will exclude the specified elements *and all of their descendants*" and "will prevent *all* rules from running against the specified elements".

## Verified (examples/ex03)

- `AxeBuilder` needs a page from `browser.newContext()`. With `browser.newPage()` it throws "Please use browser.newContext()".
- It caught a real bug in Wren's first draft: `label-content-name-mismatch` (visible "Delete Beach" vs accessible name "Delete photo Beach", WCAG 2.5.3). Fixed by letting the visible text be the name.
- A broken fixture yields `image-alt`, `button-name`, `color-contrast` and `html-has-lang`, so the scan is live.

## For Blurivacy

Scan every screen state (empty library, processing, review with boxes, toast, sheet, errors) in light and dark with `withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'])`. Also do a manual keyboard and VoiceOver pass from Wren's requirements A1–A6.
