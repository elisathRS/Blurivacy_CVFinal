---
name: accessibility
description: "Make Blurivacy usable by everyone \u2014 WCAG 2.2 AA contrast (including on glass), keyboard and screen-reader support, focus, live regions, reduced transparency/motion, accessible face-box editing. Use when designing, building or testing any UI."
---

# Accessibility (WCAG 2.2 AA)

- **Contrast**: text 4.5:1, large text and UI components 3:1, measured against the worst-case backdrop behind glass. Honour `prefers-reduced-transparency`, `prefers-contrast: more`, `prefers-reduced-motion` and `prefers-color-scheme`.
- **Semantics**: real `<button>`, `<input type=file>`, `<dialog>`, `<nav>`, `<main>`. Headings in order. Every image has `alt`, for example "Blurred photo, 3 faces, saved 12 May".
- **Keyboard**: everything is reachable and operable, focus is always visible (`:focus-visible`), dialogs trap focus and Esc closes them. Face boxes are selectable with Tab, removable with Delete, and movable and resizable with arrow keys (Shift for bigger steps).
- **Screen readers**: processing status lives in an `aria-live="polite"` region ("Detecting faces…", "3 faces blurred"), and errors in `role="alert"`. The before/after toggle uses `aria-pressed`. Icon-only buttons have an `aria-label`.
- **Targets**: at least 24×24 CSS px (WCAG 2.2), aiming for 44×44.
- **Motion**: no essential information conveyed only by animation. Nothing flashes.
- **Testing**: axe-core in the Playwright tests (no serious or critical violations), a keyboard-only run of the core flow, a VoiceOver or NVDA smoke test, and a check at 200 % zoom.
