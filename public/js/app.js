// Blurivacy app shell (owner: frontend-engineer). Wires the UI ↔ cv-client (worker) ↔ db/model-cache.
// No OpenCV on this thread: the page only decodes images, shows state and talks to IndexedDB.
import { CvClient } from './cv-client.js';
import * as db from './db.js';
import { getModel, deleteAllModelCaches, deleteOldModelCaches } from './model-cache.js';
import { setStatus, toast, banner } from './ui/status.js';
import { renderLibrary, formatDate, facesText } from './ui/library.js';
import { openCamera, captureFrame, stopCamera, cameraErrorText } from './ui/camera.js';

const $ = (id) => document.getElementById(id);
const MAX_SIDE = 4096;                        // larger photos are scaled down before processing

const state = { engineReady: false, busy: false, strength: 'strong', lastJob: null, pending: null, result: null, resultUrl: null };

const client = new CvClient({
  workerUrl: new URL('../cv-worker.js', import.meta.url).href,
  getModelBytes: async () => (await getModel()).buf,
});

// ---------- engine status ----------
const STAGE_TEXT = {
  'loading-opencv': 'Loading OpenCV… (step 1 of 2)',
  'loading-detector': 'Loading the face detector… (step 2 of 2)',
  ready: 'Ready. Photos stay on this device.',
};
const FAIL_TEXT = {
  'loading-opencv': "OpenCV couldn't load. Check your connection, then Try Again.",
  'loading-detector': "The face detector couldn't load. Check your connection, then Try Again.",
};

client.addEventListener('stage', (e) => {
  const { stage } = e.detail;
  state.engineReady = stage === 'ready';
  if (state.busy) return;                     // a running job owns the status pill
  setStatus(stage, STAGE_TEXT[stage], { progress: stage === 'ready' ? null : 'indeterminate' });
  updateButtons();
});
client.addEventListener('failed', (e) => {
  state.engineReady = false;
  if (state.busy) return;
  console.warn('engine failed:', e.detail.error);
  setStatus('error', FAIL_TEXT[e.detail.stage] || 'Face detection stopped. Try Again.', { retry: true });
  state.retry = startEngine;
  updateButtons();
});
client.addEventListener('restarted', () => { state.engineReady = false; updateButtons(); });

function startEngine() { client.ready().then(() => deleteOldModelCaches()).catch(() => { /* shown by 'failed' */ }); }

function updateButtons() {
  const enabled = state.engineReady && !state.busy;
  for (const b of [$('upload-btn'), $('camera-btn'), ...document.querySelectorAll('.sample-btn')]) b.disabled = !enabled;
}

$('retry').addEventListener('click', () => { const r = state.retry; state.retry = null; $('retry').hidden = true; r?.(); });

// ---------- processing ----------
async function decode(blob) {
  let bmp;
  try { bmp = await createImageBitmap(blob); }          // default imageOrientation 'from-image' applies EXIF rotation
  catch { const e = new Error('decode'); e.kind = 'decode'; throw e; }
  const side = Math.max(bmp.width, bmp.height);
  if (side <= MAX_SIDE) return bmp;
  const s = MAX_SIDE / side;
  const scaled = await createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * s), resizeHeight: Math.round(bmp.height * s), resizeQuality: 'high' });
  bmp.close();
  return scaled;
}

async function runJob(job) {
  state.lastJob = job;
  state.busy = true;
  updateButtons();
  clearResult();
  try {
    setStatus('working', 'Working: Opening photo… (1 of 3)', { progress: { value: 0, max: 3 } });
    const bitmap = await job.makeBitmap();
    setStatus('working', 'Working: Finding and blurring faces… (2 of 3)', { progress: { value: 1, max: 3 } });
    const r = await client.process(bitmap, { strength: state.strength });
    if (r.faces.length === 0) {
      state.pending = { ...r, name: job.name };
      showResult(r, job.name, null);
      setStatus('done', 'Done. No faces found. Nothing was saved.');
    } else {
      setStatus('working', 'Working: Saving to Library… (3 of 3)', { progress: { value: 2, max: 3 } });
      const rec = await db.savePhoto({ ...r, name: job.name, strength: state.strength });
      showResult(r, rec.name, rec);
      setStatus('done', `Done. ${facesText(r.faces.length)} and saved.`);
      afterSave();
    }
    state.lastJob = null;
  } catch (err) {
    console.warn('job failed:', err);
    let text = "Face detection stopped. Your photo wasn't saved. Try Again.";
    if (err.kind === 'decode') text = "This photo can't be opened. Try a JPEG or PNG photo.";
    else if (db.isQuotaError(err)) text = 'Storage is full. Delete some photos, then try again.';
    else if (err.name === 'AbortError' || err.name === 'InvalidStateError' || err.name === 'UnknownError') text = "The photo wasn't saved. Try Again.";
    else if (err.stage) text = FAIL_TEXT[err.stage];
    setStatus('error', text, { retry: err.kind !== 'decode' });
    state.retry = () => (state.lastJob ? runJob(state.lastJob) : startEngine());
  } finally {
    state.busy = false;
    updateButtons();
  }
}

function clearResult() {
  if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
  state.resultUrl = null; state.result = null; state.pending = null;
  $('result').hidden = true;
}

function showResult(r, name, rec) {
  if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
  state.resultUrl = URL.createObjectURL(r.blob);
  state.result = rec;
  $('result-img').src = state.resultUrl;
  $('result-img').alt = `Blurred photo: ${name}`;
  $('result-caption').textContent = rec
    ? `${name} · ${facesText(r.faces.length)} · saved ${formatDate(rec.createdAt)}`
    : `${name} · No faces found. Add it to the Library only if it shows no one.`;
  const dl = $('result-download');
  dl.href = state.resultUrl; dl.download = fileName(name); dl.hidden = false;
  $('result-delete').hidden = !rec;
  $('save-anyway').hidden = !!rec;
  $('result').hidden = false;
}

$('save-anyway').addEventListener('click', async () => {
  const p = state.pending;
  if (!p) return;
  try {
    const rec = await db.savePhoto({ ...p, strength: state.strength });
    state.pending = null;
    showResult(p, rec.name, rec);
    setStatus('done', 'Saved to Library.');
    afterSave();
  } catch (err) {
    setStatus('error', db.isQuotaError(err) ? 'Storage is full. Delete some photos, then try again.' : "The photo wasn't saved. Try Again.");
  }
});

$('result-delete').addEventListener('click', async () => {
  const rec = state.result;
  if (!rec) return;
  await db.deletePhoto(rec.id, rec.name);
  clearResult();
  toast(`Deleted "${rec.name}"`);
  refreshLibrary();
});

function afterSave() {
  toast('Saved to Library');
  refreshLibrary();
  db.requestPersistence();                    // after the first real save, not on page load
}

const fileName = (name) => name.replace(/[^\w\- ()]+/g, '_').trim() + '.jpg';

// ---------- inputs ----------
$('upload-btn').addEventListener('click', () => $('file-input').click());
$('file-input').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (file) runJob({ name: baseName(file.name) + ' (blurred)', makeBitmap: () => decode(file) });
});
const baseName = (n) => (n || 'Photo').replace(/\.[^.]+$/, '').slice(0, 120) || 'Photo';

for (const b of document.querySelectorAll('.sample-btn')) {
  b.addEventListener('click', () => runJob({
    name: b.dataset.name,
    makeBitmap: async () => {
      const res = await fetch(b.dataset.sample);             // same-origin file shipped with the app
      if (!res.ok) { const e = new Error('decode'); e.kind = 'decode'; throw e; }
      return decode(await res.blob());
    },
  }));
}

const drop = $('drop-zone');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('dragging'); });
drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  drop.classList.remove('dragging');
  const file = [...(e.dataTransfer?.files || [])].find((f) => f.type.startsWith('image/'));
  if (!file) { toast('Drop a photo file (JPEG or PNG).'); return; }
  if (!state.engineReady || state.busy) { toast('Wait until Blurivacy is ready, then drop the photo again.'); return; }
  runJob({ name: baseName(file.name) + ' (blurred)', makeBitmap: () => decode(file) });
});

// Camera
const video = $('camera-video');
$('camera-btn').addEventListener('click', async () => {
  $('camera').hidden = false;
  $('drop-zone').hidden = true;
  $('capture-btn').disabled = true;
  try {
    await openCamera(video);
    $('capture-btn').disabled = false;
    $('capture-btn').focus();
  } catch (err) {
    closeCameraUi();
    setStatus('error', cameraErrorText(err));
    $('upload-btn').focus();
  }
});
$('capture-btn').addEventListener('click', async () => {
  let frame;
  try { frame = await captureFrame(video); } catch (err) { closeCameraUi(); setStatus('error', cameraErrorText(err)); return; }
  closeCameraUi();
  // Keep the frame in memory only (never stored) so Try Again can reprocess it; dropped after success.
  const canvas = new OffscreenCanvas(frame.width, frame.height);
  canvas.getContext('2d').drawImage(frame, 0, 0);
  frame.close();
  runJob({ name: 'Camera photo', makeBitmap: () => createImageBitmap(canvas) });
});
$('camera-cancel').addEventListener('click', () => { stopCamera(video); closeCameraUi(); $('camera-btn').focus(); });
function closeCameraUi() { $('camera').hidden = true; $('drop-zone').hidden = false; }
addEventListener('pagehide', () => stopCamera(video));

// Blur strength setting
for (const r of document.querySelectorAll('input[name="strength"]')) {
  r.addEventListener('change', () => { if (r.checked) { state.strength = r.value; db.setSetting('strength', r.value).catch(() => {}); } });
}

// ---------- library ----------
async function refreshLibrary() {
  try {
    const photos = await db.listPhotos();
    renderLibrary(photos, { onOpen: openViewer });
    const est = await db.storageEstimate();
    const mb = (b) => (b / 1048576).toFixed(1);
    const count = photos.length === 1 ? '1 photo' : `${photos.length} photos`;
    $('storage-text').textContent = est ? `Library: ${count} · Using ${mb(est.usage)} MB of ${mb(est.quota)} MB on this device` : `Library: ${count}`;
  } catch (err) {
    console.warn('library unavailable:', err);
    $('storage-text').textContent = 'Storage is not available in this window. Photos can be blurred but not saved.';
  }
}

const viewer = $('viewer');
let viewerUrl = null, viewerPhoto = null, viewerOpener = null;
function openViewer(p, opener) {
  viewerPhoto = p; viewerOpener = opener;
  viewerUrl = URL.createObjectURL(p.blob);
  $('viewer-title').textContent = p.name;
  $('viewer-meta').textContent = `${formatDate(p.createdAt)} · ${facesText(p.faceCount)} · ${p.width}×${p.height}`;
  $('viewer-img').src = viewerUrl;
  $('viewer-img').alt = `Blurred photo: ${p.name}`;
  $('viewer-download').href = viewerUrl;
  $('viewer-download').download = fileName(p.name);
  viewer.showModal();
}
viewer.addEventListener('close', () => {
  if (viewerUrl) URL.revokeObjectURL(viewerUrl);
  viewerUrl = null;
  viewerOpener?.isConnected ? viewerOpener.focus() : $('library-heading').focus?.();
});
$('viewer-close').addEventListener('click', () => viewer.close());
$('viewer-delete').addEventListener('click', async () => {
  const p = viewerPhoto;
  viewer.close();
  await db.deletePhoto(p.id, p.name);
  if (state.result?.id === p.id) clearResult();
  toast(`Deleted "${p.name}"`);
  refreshLibrary();
});

// ---------- reset and multi-tab ----------
const resetDialog = $('reset-dialog');
$('reset-btn').addEventListener('click', () => resetDialog.showModal());
$('reset-cancel').addEventListener('click', () => resetDialog.close());
resetDialog.addEventListener('close', () => $('reset-btn').focus());
$('reset-confirm').addEventListener('click', async () => {
  $('reset-confirm').disabled = true;
  setStatus('working', 'Resetting app data…', { progress: 'indeterminate' });
  try {
    client.terminate();
    await deleteAllModelCaches();
    await db.deleteDatabase({ onBlocked: () => banner('Close other Blurivacy tabs to finish the reset. It will finish on its own.') });
    location.reload();
  } catch (err) {
    console.warn('reset failed:', err);
    resetDialog.close();
    $('reset-confirm').disabled = false;
    setStatus('error', 'Reset did not finish. Close other Blurivacy tabs, then Try Again.', { retry: true });
    state.retry = () => resetDialog.showModal();
  }
});

db.on('blocked', ({ op }) => {
  if (op === 'upgrade') banner('Close other Blurivacy tabs to finish updating. It will finish on its own.');
});
db.on('versionchange', () => {
  banner('Blurivacy was updated or reset in another tab. Reload to continue.', { actionLabel: 'Reload', onAction: () => location.reload() });
});

// ---------- start ----------
async function init() {
  setStatus('loading-opencv', STAGE_TEXT['loading-opencv'], { progress: 'indeterminate' });
  startEngine();
  try {
    state.strength = await db.getSetting('strength', 'strong');
    const radio = document.querySelector(`input[name="strength"][value="${state.strength}"]`);
    if (radio) radio.checked = true;
  } catch { /* storage unavailable: defaults */ }
  refreshLibrary();
}

// Small read-only hook for diagnostics and tests (no data leaves the page).
window.blurivacy = { stats: () => client.stats(), spawns: () => client.spawns };

init();
