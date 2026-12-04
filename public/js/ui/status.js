// Status pill + progress bar (owner: frontend-engineer). States and copy: docs/design/ux-flows.md §2.
const $ = (id) => document.getElementById(id);

const SLOW_MS = 10000;
let slowTimer = null;

// state: loading-opencv | loading-detector | ready | working | done | error
// opts.progress: null = no bar, 'indeterminate', or {value, max}
export function setStatus(state, text, { progress = null, retry = false } = {}) {
  const el = $('status');
  el.dataset.state = state;
  $('status-text').textContent = text;
  const bar = $('progress');
  if (progress === null) { bar.hidden = true; }
  else if (progress === 'indeterminate') { bar.hidden = false; bar.removeAttribute('value'); }
  else { bar.hidden = false; bar.max = progress.max; bar.value = progress.value; }
  $('retry').hidden = !retry;

  clearTimeout(slowTimer);
  if (progress !== null) {
    slowTimer = setTimeout(() => {
      if (el.dataset.state === state) $('status-text').textContent = text + ' This is taking longer than usual.';
    }, SLOW_MS);
  }
}

export function toast(text, ms = 3500) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, ms);
}

export function banner(text, { actionLabel = null, onAction = null } = {}) {
  const b = $('banner');
  $('banner-text').textContent = text;
  const btn = $('banner-action');
  btn.hidden = !actionLabel;
  if (actionLabel) { btn.textContent = actionLabel; btn.onclick = onAction; }
  b.hidden = false;
}

export function hideBanner() { $('banner').hidden = true; }
