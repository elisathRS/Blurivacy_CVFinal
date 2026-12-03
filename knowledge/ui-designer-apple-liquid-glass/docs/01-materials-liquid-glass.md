# Materials and Liquid Glass

- **Official page:** https://developer.apple.com/design/human-interface-guidelines/materials
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/materials.json

## What the HIG says

- "Apple platforms feature two types of materials: Liquid Glass, and standard materials. Liquid Glass is a dynamic material that unifies the design language across Apple platforms, allowing you to present controls and navigation without obscuring underlying content."
- "Liquid Glass forms a distinct functional layer for controls and navigation elements — like tab bars and sidebars — that floats above the content layer, establishing a clear visual hierarchy between functional elements and content."
- "**Don't use Liquid Glass in the content layer.** … Instead, use standard materials for elements in the content layer, such as app backgrounds." Exception: transient controls like sliders and toggles take on a glass look "when a person activates it".
- "**Use Liquid Glass effects sparingly.** … overusing this material in multiple custom controls can provide a subpar user experience by distracting from that content. Limit these effects to the most important functional elements in your app."
- Two variants. "The **regular** variant blurs and adjusts the luminosity of background content to maintain legibility of text and other foreground elements. … Use the regular variant when background content might create legibility issues, or when components have a significant amount of text, such as alerts, sidebars, or popovers."
- "The **clear** variant is highly translucent … Use this variant for components that float above media backgrounds — such as photos and videos."
- "If the underlying content is bright, consider adding a dark dimming layer of 35% opacity." "If the underlying content is sufficiently dark … you don't need to apply a dimming layer."
- Variants change "if people … turn on accessibility settings that reduce transparency or increase contrast in the interface."
- Standard materials: "Choose materials and effects based on semantic meaning and recommended usage. Avoid selecting a material or effect based on the apparent color it imparts to your interface." "Help ensure legibility by using vibrant colors on top of materials."

## For Blurivacy

| Layer | Elements | Material |
|---|---|---|
| Content | The photo being edited, face boxes, the library grid | Solid (no glass) |
| Functional | Bottom toolbar (Retake / Discard / Save), top bar, status pill | Regular glass |
| Over the photo only | Small floating controls (zoom, "add face") | Clear glass, + 35 % dim if the photo is bright |
| Modal | Confirmation sheet, error alert | Regular glass, or solid when text-heavy |

Glass appears on **at most two** surfaces per screen. With Reduce Transparency or Increase Contrast it becomes solid (examples/ex01).
