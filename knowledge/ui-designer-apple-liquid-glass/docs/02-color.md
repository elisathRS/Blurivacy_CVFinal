# Color

- **Official page:** https://developer.apple.com/design/human-interface-guidelines/color
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/color.json

## What the HIG says

- **Liquid Glass color:** "By default, Liquid Glass has no inherent color, and instead takes on colors from the content directly behind it. You can apply color to some Liquid Glass elements, giving them the appearance of colored or stained glass. This is useful for drawing emphasis to a specific control, like a primary call to action, and is the approach the system uses for prominent button styling."
- "For smaller elements like toolbars and tab bars … symbols and text on these elements follow a monochromatic color scheme, becoming darker when the underlying content is light, and lighter when it's dark."
- "**Avoid using the same color to mean different things.** Use color consistently throughout your interface, especially when you use it to help communicate information like status or interactivity."
- "**Avoid relying solely on color** to differentiate between objects, indicate interactivity, or communicate essential information."
- "**Test your app's color scheme under a variety of lighting conditions.** … In bright surroundings, colors look darker and more muted. In dark environments, colors appear bright and saturated."

## For Blurivacy

- One accent (blue) = "primary action / interactive". Only **Save** is tinted ("stained glass"); everything else on glass is monochrome.
- Red (`--danger`) means destructive and appears **only on solid surfaces** (confirmation sheet). The checker in examples/ex02 shows why: red on light glass over a photo falls to 2.33:1.
- Face boxes: a solid stroke plus a label or number, never color alone (auto vs manually added differ by dash pattern as well as color).
