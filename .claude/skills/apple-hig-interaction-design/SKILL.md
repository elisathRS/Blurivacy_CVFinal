---
name: apple-hig-interaction-design
description: "Blurivacy's user flows and interaction rules following Apple's Human Interface Guidelines \u2014 upload/camera \u2192 detect \u2192 review/adjust \u2192 save \u2192 library, feedback, empty/loading/error states, destructive actions, wording. Use when designing flows, screens' behavior, or UI copy."
---

# Apple HIG interaction design

Principles: **hierarchy** (the photo is the hero, controls float above it), **harmony** (consistent shapes and motion), **consistency** (one way to do each task). Clarity beats decoration.

Core flow:
1. **Start**: empty state with two primary actions, "Choose Photo" and "Take Photo", plus one line explaining that photos never leave the device.
2. **Processing**: a determinate-feeling progress state (Loading model → Detecting → Blurring). It is cancellable, and it shows a timeout error and Retry if it gets stuck.
3. **Review**: before/after toggle (press-and-hold to compare), face count ("3 faces blurred"), tap a box to remove it, drag to add a box, and a blur strength slider.
4. **Save**: the photo goes to the Library, with a toast "Saved to Library" and an **Undo** action.
5. **Library**: a grid newest-first. Opening a photo gives Share/Download (`<a download>`), Delete, and Info (date, faces, parameters).
6. **Settings**: detection sensitivity, default blur strength, storage meter, Delete All, Reset App, Help.

Rules:
- Touch targets ≥ 44×44 px. Primary action at the bottom within thumb reach on mobile, toolbar on desktop.
- **Destructive actions** (Delete, Delete All, Reset) are confirmed with an action sheet or dialog that names the consequence. Offer Undo where possible.
- Every state is designed: empty, loading, success, partial (0 faces found: "No faces found. Add a blur box manually?"), error (what happened and what to do), offline.
- Copy: short, sentence case, verbs on buttons ("Blur Faces", not "OK"). Never blame the user.
- Ask for camera permission only when the user taps "Take Photo". If it's denied, explain how to enable it.

Deliverables: `docs/design/ux-flows.md` (flows, a state table per screen, copy deck).
