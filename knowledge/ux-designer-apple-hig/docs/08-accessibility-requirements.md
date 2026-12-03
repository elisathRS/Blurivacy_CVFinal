# Accessibility requirements (interaction side, owned by Wren)

- **Official pages:** https://developer.apple.com/design/human-interface-guidelines/accessibility · https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live · https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/accessibility.json · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/accessibility/aria/reference/attributes/aria-live/index.md · https://github.com/w3c/wcag/blob/2766fae25fc8286f60181d655115cba054b797e1/understanding/22/target-size-minimum.html

## What the sources say

- HIG: "**Describe your app's interface and content for VoiceOver.** VoiceOver is a screen reader that lets people experience your app's interface without needing to see the screen."
- HIG: "**Let people use the keyboard alone to navigate and interact with your app.** People can turn on Full Keyboard Access to navigate apps using their physical keyboard."
- HIG: "**Offer sufficiently sized controls.**" iOS default 44×44 pt, minimum 28×28 pt.
- MDN `aria-live`: "The `aria-live` attribute is set on an **empty** element. When an update to the page occurs, the empty element with that `aria-live` attribute should be updated with a brief announcement." With `polite`, assistive technologies "will notify users of updates but generally do not interrupt the current task". "Don't use the `assertive` value unless the interruption is imperative."
- MDN: "Screen readers buffer content when the page is loaded. Because of this, content added after the initial accessibility tree is built may not be noticed." The live region has to exist **before** it is updated.
- WCAG 2.5.8: "The requirement is for targets to be at least 24 by 24 CSS pixels in size", with exceptions such as spacing.

## Requirements for Blurivacy

| # | Requirement | Check |
|---|---|---|
| A1 | One polite live region in the page from the start (`#status`): stage changes, "3 faces found", "Saved", "Photo deleted. Undo available." | QA: axe + reading the region's text in Playwright |
| A2 | Errors that block the task (save failed, storage full) go to an `role="alert"` region | Playwright |
| A3 | Everything works by keyboard: Upload, Take Photo, face boxes (Tab to select, arrow keys to move, Delete to remove, + to add), Save, Undo, sheets (Escape closes, focus returns to the trigger) | Playwright keyboard-only run |
| A4 | Targets 44×44 CSS px on touch layouts, never below 24×24 | Bounding-box check (Sable's ex01) |
| A5 | Each face box has an accessible name: "Face 2 of 3, blurred, added automatically" | axe + snapshot |
| A6 | Nothing relies on color, motion or sound alone | Review |
