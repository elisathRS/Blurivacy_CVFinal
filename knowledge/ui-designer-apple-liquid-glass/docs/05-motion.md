# Motion

- **Official page:** https://developer.apple.com/design/human-interface-guidelines/motion
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json

## What the HIG says

- "**Add motion purposefully, supporting the experience without overshadowing it.** Don't add motion for the sake of adding motion. Gratuitous or excessive animation can distract people and may make them feel disconnected or physically uncomfortable."
- "**Make motion optional.** Not everyone can or wants to experience the motion in your app or game, so it's essential to avoid using it as the only way to communicate important information."
- "**Aim for brevity and precision in feedback animations.** When animated feedback is brief and precise, it tends to feel lightweight and unobtrusive."
- "**Avoid showing objects that oscillate in a sustained way.** In particular, you want to avoid showing an oscillation that has a frequency of around 0.2 Hz."
- Accessibility page: with Reduce Motion on, "ensure your app or game responds by reducing automatic and repetitive animations, including zooming, scaling, and peripheral motion."

## For Blurivacy

- Durations: 160 ms (press, hover), 240 ms (sheet, toast). One easing curve.
- Processing state uses a determinate or indeterminate progress indicator plus text ("Finding faces…"), never animation alone.
- `prefers-reduced-motion: reduce` sets every duration to 0 (verified in examples/ex01). No pulsing or "breathing" loaders.
