---
name: liquid-glass-visual-design
description: "Blurivacy's Apple-style Liquid Glass visual language for the web \u2014 translucent layered materials with backdrop-filter, typography, color, icons, motion, light/dark, and accessible fallbacks. Use when designing or styling any screen or component."
---

# Liquid Glass visual design (web)

Principles: content first. Glass is a **floating functional layer** (toolbars, sheets, controls) above the photo content. Never put glass on glass. Use it sparingly.

Material tokens (CSS custom properties in `public/css/tokens.css`):
```css
:root {
  --glass-bg: color-mix(in srgb, white 55%, transparent);
  --glass-border: color-mix(in srgb, white 70%, transparent);
  --glass-blur: blur(24px) saturate(180%);
  --glass-shadow: 0 8px 32px rgb(0 0 0 / .12), inset 0 1px 0 rgb(255 255 255 / .6);  /* specular edge */
  --radius-lg: 22px; --radius-md: 14px; --radius-pill: 999px;   /* concentric corners */
  --font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;  /* no bundled SF Pro */
}
@media (prefers-color-scheme: dark) { :root { --glass-bg: color-mix(in srgb, #1c1c1e 55%, transparent); --glass-border: rgb(255 255 255 / .14); } }
.glass { background: var(--glass-bg); backdrop-filter: var(--glass-blur); -webkit-backdrop-filter: var(--glass-blur);
         border: 1px solid var(--glass-border); box-shadow: var(--glass-shadow); border-radius: var(--radius-lg); }
@media (prefers-reduced-transparency: reduce) { .glass { background: Canvas; backdrop-filter: none; } }
@supports not (backdrop-filter: blur(1px)) { .glass { background: Canvas; } }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
```

Guidelines:
- Type scale: Large Title 34, Title 22, Body 17, Caption 13 (px, `rem`-based). Use system colors such as `Canvas`/`CanvasText` and one accent colour.
- Text on glass must meet **4.5:1** contrast against the worst-case background. Raise the glass opacity if it doesn't.
- Motion: spring-like `cubic-bezier(.2,.8,.2,1)`, 200–350 ms. Morph controls rather than pop them in.
- Icons: simple line icons (an SVG sprite). Never copy Apple's SF Symbols artwork, logos or trademarks.
- Blurred faces in photos are content. Show the detection boxes as subtle rounded outlines the user can adjust.

Deliverables:
- `docs/design/visual-spec.md` (tokens, components, states, light and dark).
- Static mockups or HTML prototypes in `docs/design/`.
