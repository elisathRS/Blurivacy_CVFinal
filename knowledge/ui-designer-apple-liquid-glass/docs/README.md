# Sable (UI designer, Liquid Glass) — reference notes

Apple's Human Interface Guidelines, read as the DocC JSON that renders each HIG page
(`https://developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`, fetched December 2026), plus the web standards that turn them into CSS (MDN, WCAG).
Each note gives the official page first.

| Note | Covers | Official source |
|---|---|---|
| [01-materials-liquid-glass.md](01-materials-liquid-glass.md) | Liquid Glass vs standard materials, regular vs clear, the 35 % dimming layer, vibrancy | HIG Materials |
| [02-color.md](02-color.md) | Liquid Glass color, consistent meaning, not color alone, testing | HIG Color |
| [03-typography.md](03-typography.md) | Default/minimum sizes, SF, text styles, Dynamic Type, weight | HIG Typography |
| [04-dark-mode.md](04-dark-mode.md) | Both appearances, no in-app toggle, test with Increase Contrast / Reduce Transparency | HIG Dark Mode |
| [05-motion.md](05-motion.md) | Purposeful, optional, brief motion; Reduce Motion | HIG Motion |
| [06-accessibility-visual.md](06-accessibility-visual.md) | Contrast table, control sizes, larger text, color alone | HIG Accessibility |
| [07-web-translation-css.md](07-web-translation-css.md) | `backdrop-filter`, `@supports`, `prefers-reduced-transparency`, `prefers-contrast`, `prefers-reduced-motion`, `prefers-color-scheme` | MDN |
| [08-wcag-contrast-math.md](08-wcag-contrast-math.md) | Relative luminance and contrast ratio, no rounding, text on glass | WCAG 2.2 |
