# Accessibility (visual parts Sable owns)

- **Official page:** https://developer.apple.com/design/human-interface-guidelines/accessibility
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/accessibility.json

## What the HIG says

- "**Strive to meet color contrast minimum standards.** … Two popular standards of measure for color contrast are the Web Content Accessibility Guidelines (WCAG) and the Accessible Perceptual Contrast Algorithm (APCA)."

| Text size | Text weight | Minimum contrast ratio |
|---|---|---|
| Up to 17 pts | All | 4.5:1 |
| 18 pts | All | 3:1 |
| All | Bold | 3:1 |

- "If your app supports Dark Mode, make sure to check the minimum contrast in both light and dark appearances."
- "**Offer sufficiently sized controls.**"

| Platform | Default control size | Minimum control size |
|---|---|---|
| iOS, iPadOS | 44x44 pt | 28x28 pt |
| macOS | 28x28 pt | 20x20 pt |

- "**Support larger text sizes.** … Ideally, give people the option to enlarge text by at least 200 percent."
- "**Convey information with more than color alone.** … people who are color blind may have particular difficulty with pairings such as red-green and blue-orange."
- "Be cautious with fast-moving and blinking animations."

## For Blurivacy

- Use the stricter 4.5:1 for all body text (we can't know the user's zoom), 3:1 for focus rings and face-box strokes (non-text).
- Hit targets 44×44 CSS px on touch, never under 28 px. The toolbar buttons measure ≥ 44 px in examples/ex01.
- Layouts must survive 200 % zoom without horizontal scrolling of the toolbar.
