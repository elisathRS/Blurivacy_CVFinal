# Dark Mode

- **Official page:** https://developer.apple.com/design/human-interface-guidelines/dark-mode
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/dark-mode.json

## What the HIG says

- "**Avoid offering an app-specific appearance setting.** An app-specific appearance mode option creates more work for people because they have to adjust more than one setting to get the appearance they want."
- "**Ensure that your app looks good in both appearance modes.** … people can choose the Auto appearance setting, which switches between the light and dark appearances as conditions change throughout the day, potentially while your app is running."
- "**Test your content to make sure that it remains comfortably legible in both appearance modes.** For example, in Dark Mode with Increase Contrast and Reduce Transparency turned on (both separately and together), you may find places where dark text is less legible when it's on a dark background."
- "**Prefer the system background colors.** Dark Mode is dynamic, which means that the background color automatically changes from base to elevated when an interface is in the foreground, such as a popover or modal sheet."

## For Blurivacy

- Follow `prefers-color-scheme` only; no theme toggle in settings. `color-scheme: light dark` so form controls and scrollbars match.
- Dark tokens: base `#000`, elevated surface `#1c1c1e` for sheets.
- Test matrix (examples/ex01 renders each): light, dark, more contrast, reduced transparency, reduced motion.
