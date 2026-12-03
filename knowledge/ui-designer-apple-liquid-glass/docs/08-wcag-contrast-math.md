# WCAG contrast math (and text on glass)

- **Official pages:** https://www.w3.org/TR/WCAG22/#dfn-relative-luminance · https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio · https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
- **Read from:** https://github.com/w3c/wcag/blob/2766fae25fc8286f60181d655115cba054b797e1/guidelines/terms/20/relative-luminance.html · https://github.com/w3c/wcag/blob/2766fae25fc8286f60181d655115cba054b797e1/guidelines/terms/20/contrast-ratio.html · https://github.com/w3c/wcag/blob/2766fae25fc8286f60181d655115cba054b797e1/understanding/20/contrast-minimum.html

## What WCAG says

- Relative luminance: `L = 0.2126 * R + 0.7152 * G + 0.0722 * B`, where each channel is "if RsRGB <= 0.04045 then R = RsRGB/12.92 else R = ((RsRGB+0.055)/1.055) ^ 2.4". "Before May 2021 the value of 0.04045 in the definition was different (0.03928)", with no practical effect.
- Contrast ratio: "(L1 + 0.05) / (L2 + 0.05)", L1 being the lighter color.
- "The 3:1 and 4.5:1 contrast ratios referenced in this success criterion are intended to be treated as threshold values. When comparing the computed contrast ratio to the success criterion ratio, the computed values should not be rounded (e.g., 4.499:1 would not meet the 4.5:1 threshold)."

## Text on glass

Translucent glass has no single background color. Composite the tint over the **worst-case backdrop** (pure white and pure black photo areas) and check text against both. Blur only averages the backdrop, so this bounds the real contrast.

Results for our tokens (examples/ex02):

| Pair | Light | Dark |
|---|---|---|
| label on glass, worst case | 6.29:1 ✓ | 5.02:1 ✓ |
| red (`--danger`) on glass, worst case | **2.33:1 ✗** | **1.97:1 ✗** |
| danger on solid surface | 6.25:1 ✓ | 6.13:1 ✓ |
