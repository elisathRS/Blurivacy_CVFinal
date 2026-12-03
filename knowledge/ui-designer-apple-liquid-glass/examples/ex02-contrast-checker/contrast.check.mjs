// Checks every text/background pair of the Blurivacy tokens against WCAG 2.2 AA (HIG uses the same 4.5:1 / 3:1),
// including text on glass over the worst-case photo (pure white and pure black behind the tint).
import fs from 'node:fs';
import { parseColor as C, over, contrast, readTokens } from './contrast.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
const css = fs.readFileSync(new URL('../ex01-tokens-and-glass-toolbar/tokens.css', import.meta.url), 'utf8');
const T = readTokens(css);
// Sanity check against WCAG's own figures: black on white = 21:1, identical colors = 1:1.
assert(Math.abs(contrast(C('#000000'), C('#ffffff')) - 21) < 1e-9 && contrast(C('#777777'), C('#777777')) === 1, 'formula reproduces 21:1 and 1:1');
assert(contrast(C('#767676'), C('#ffffff')) >= 4.5 && contrast(C('#777777'), C('#ffffff')) < 4.5, '#767676 on white passes 4.5:1 and #777777 fails (well-known boundary)');
const WHITE = C('#ffffff'), BLACK = C('#000000');
const rows = [];
for (const [mode, t] of Object.entries(T)) {
  const glassWorst = [over(C(t['glass-tint']), WHITE), over(C(t['glass-tint']), BLACK)];
  const pairs = [
    ['label on bg', t.label, [C(t.bg)], 4.5],
    ['label-2 on surface', t['label-2'], [C(t.surface)], 4.5],
    ['on-accent on accent (Save)', t['on-accent'], [C(t.accent)], 4.5],
    ['label on glass (photo worst case)', t.label, glassWorst, 4.5],
    ['danger on surface (confirmation sheet)', t.danger, [C(t.surface)], 4.5],
    ['focus ring on bg (non-text, 3:1)', t['focus-ring'], [C(t.bg)], 3],
  ];
  for (const [name, fg, bgs, min] of pairs) {
    const worst = Math.min(...bgs.map((bg) => contrast(C(fg), bg)));
    rows.push({ mode, pair: name, ratio: +worst.toFixed(2), min, pass: worst >= min });
  }
}
console.table(rows);
// The lesson that shaped the design: colored (red) text on glass over an arbitrary photo is not legible.
const redOnGlass = Math.min(...[WHITE, BLACK].map((bg) => contrast(C(T.light.danger), over(C(T.light['glass-tint']), bg))));
assert(redOnGlass < 4.5, `red text on light glass would be only ${redOnGlass.toFixed(2)}:1, so glass text stays monochrome and red is used on solid surfaces only`);
for (const r of rows) assert(r.pass, `${r.mode}: ${r.pair} = ${r.ratio}:1 (needs ${r.min}:1)`);
