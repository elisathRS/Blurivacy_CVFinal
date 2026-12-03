# Sable (UI designer, Liquid Glass) — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-tokens-and-glass-toolbar/` | `tokens.css` (type, spacing, color light/dark, glass, motion, accessibility overrides) and `glass.css` (solid fallback → `@supports` glass), a regular-glass toolbar floating over a photo | Rendered in Chromium in five states: light, dark, more contrast, reduced transparency (via DevTools protocol), reduced motion. Glass and blur in light/dark, solid with no blur under both accessibility settings, transitions 0 s with reduced motion, every button ≥ 44×44 px. Screenshots go to `knowledge/_shared/.cache/shots/` |
| `ex02-contrast-checker/` | `contrast.mjs`: the WCAG luminance/contrast formulas, alpha compositing for text on glass, reading tokens straight from `tokens.css` | Reproduces 21:1 and the #767676 boundary; every token pair passes AA in light and dark, including text on glass over worst-case white/black photos; proves red text on glass fails (2.33:1), which is why glass text is monochrome |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs ui-designer-apple-liquid-glass
```

What good looks like: every visual decision is a token, glass sits only on the functional layer,
and every token change is re-checked by `ex02` before it ships.
