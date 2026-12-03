# Translating the HIG to CSS

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter · https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency · …/prefers-contrast · …/prefers-reduced-motion · …/prefers-color-scheme · https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@supports
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/css/reference/properties/backdrop-filter/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/css/reference/at-rules/@media/prefers-reduced-transparency/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/css/reference/at-rules/@media/prefers-contrast/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/css/reference/at-rules/@media/prefers-reduced-motion/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/css/reference/at-rules/@media/prefers-color-scheme/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/css/reference/at-rules/@supports/index.md

## What MDN says

- `backdrop-filter` "lets you apply graphical effects such as blurring or color shifting to the area behind an element. Because it applies to everything *behind* the element, to see the effect the element or its background needs to be transparent or partially transparent."
- `prefers-reduced-transparency` (marked **experimental**) detects "if a user has enabled a setting on their device to reduce the transparent or translucent layer effects". `reduce` means "the setting on their device to minimize the amount of transparent or translucent layer effects". macOS: "System Settings > Accessibility > Display > Reduce transparency"; iOS: "Settings > Accessibility > Display & Text Size > Reduce Transparency".
- `prefers-contrast`: "`more` — Indicates that user has notified the system that they prefer an interface that has a higher level of contrast."
- `prefers-reduced-motion`: detects "a setting on their device to minimize the amount of non-essential motion". "Animations such as scaling or panning large objects can be vestibular motion triggers."
- `prefers-color-scheme`: "`dark` — Indicates that user has notified that they prefer an interface that has a dark theme."

## HIG → CSS mapping (implemented in examples/ex01/tokens.css + glass.css)

| HIG | CSS |
|---|---|
| Regular Liquid Glass | `background: rgba(255,255,255,.62); backdrop-filter: blur(24px) saturate(180%)` + 1 px light edge + soft shadow |
| No glass support | Solid `--glass-solid` first, glass inside `@supports (backdrop-filter: blur(1px))` |
| Reduce Transparency / Increase Contrast | `@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)` → solid, `backdrop-filter: none` |
| Reduce Motion | `@media (prefers-reduced-motion: reduce)` → durations 0 |
| Dark Mode | `@media (prefers-color-scheme: dark)` token overrides, `color-scheme: light dark` |
| Tinted primary action | `.btn.primary { background: var(--accent) }` |

Verified in Chromium: all five preference states render as expected, and `prefers-reduced-transparency` is honoured when emulated through the DevTools protocol (Playwright 1.63 has no option for it).
