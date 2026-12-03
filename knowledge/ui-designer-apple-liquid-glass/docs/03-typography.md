# Typography

- **Official page:** https://developer.apple.com/design/human-interface-guidelines/typography
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/typography.json

## What the HIG says

- "**Use font sizes that most people can read easily.** … Follow the recommended default and minimum text sizes for each platform — for both custom and system fonts."

| Platform | Default size | Minimum size |
|---|---|---|
| iOS, iPadOS | 17 pt | 11 pt |
| macOS | 13 pt | 10 pt |

- "San Francisco (SF) is a sans serif typeface family that includes the SF Pro, SF Compact, … and SF Mono variants."
- "**Consider using the built-in text styles.** The system-defined text styles give you a convenient and consistent way to convey your information hierarchy through font size and weight."
- "Dynamic Type is a system-level feature … that lets people adjust the size of visible text on their device to ensure readability and comfort."
- "**Implement accessibility features for custom fonts.** System fonts automatically support Dynamic Type (where available) and respond when people turn on accessibility features, such as Bold Text."

## For Blurivacy (web)

- `font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, …`: Apple devices get SF without shipping a font file (no third-party requests).
- Sizes in `rem` so browser zoom and text-size settings work (the web stand-in for Dynamic Type): body `1.0625rem` (17 px), footnote 13 px, nothing under 11 px.
- Hierarchy by size and weight (600 for buttons and titles), not by color.
