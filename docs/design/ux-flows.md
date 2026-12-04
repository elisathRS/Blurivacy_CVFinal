# Blurivacy UX flows, states and copy

Owner: Wren (`ux-designer-apple-hig`). Inputs: the project decision in `CLAUDE.md`, Wren's knowledge
folder (HIG loading, alerts, feedback, writing, privacy, accessibility). Consumers: Sable (visual spec),
frontend-engineer (wiring), qa-test-engineer (test oracles).

## 1. Screens

| Screen | File | Purpose |
|---|---|---|
| Main (single page) | `public/index.html` | Status, add a photo, see the result, the library, storage and reset |
| How it works | `public/how-it-works.html` | OpenCV.js, WebAssembly, Web Worker, IndexedDB and Cache API in plain words |
| Resources | `public/resources.html` | Every link the project relies on |

The header of every page holds the app name (link home) and links to **How it works** and **Resources**.
They are ordinary links, so the browser Back button works.

## 2. Engine status (one status pill, always in the same place, `role="status"`)

The engine starts as soon as the page opens. People can browse the library while it loads (HIG:
"let people do other things while they wait").

| State (`data-state`) | Text | Progress | Buttons | Exits |
|---|---|---|---|---|
| `loading-opencv` | Loading OpenCV… (step 1 of 2) | indeterminate bar | Add buttons disabled | ok → `loading-detector`; error/timeout 60 s → `error` |
| `loading-detector` | Loading the face detector… (step 2 of 2) | indeterminate bar | Add buttons disabled | ok → `ready`; error/timeout 20 s → `error` |
| `ready` | Ready. Photos stay on this device. | none | Upload Photo, Take Photo, sample photos enabled | add a photo → `working` |
| `working` | Working: Opening photo… / Finding and blurring faces… / Saving to Library… | stage bar (1–3 of 3) | Add buttons disabled | done → `done`; error/timeout 30 s → `error` |
| `done` | Done. N faces blurred and saved. / No faces found. Nothing was saved. | none | add buttons enabled | next photo → `working` |
| `error` | One sentence that says what failed and what to do | none | **Try Again** (always), add buttons disabled if the engine is not ready | Try Again → restarts the failed step |

Error sentences (always: what happened, then what to do):

| Cause | Text |
|---|---|
| opencv.js failed or timed out | OpenCV couldn't load. Check your connection, then Try Again. |
| Haar XML missing, not XML, or timed out | The face detector couldn't load. Check your connection, then Try Again. |
| Worker crashed or watchdog fired | Face detection stopped. Your photo wasn't saved. Try Again. |
| Photo can't be decoded | This photo can't be opened. Try a JPEG or PNG photo. |
| Storage full (`QuotaExceededError`) | Storage is full. Delete some photos, then try again. |
| Other save error | The photo wasn't saved. Try Again. |

If a stage takes more than 10 s, append "This is taking longer than usual." to the status text.

## 3. Main flow

```text
open page ─▶ loading-opencv ─▶ loading-detector ─▶ ready
ready ─▶ [Upload Photo | drop a file | Take Photo ▸ Capture | Try a sample] ─▶ working
working: Opening photo (1/3) ─▶ Finding and blurring faces (2/3) ─▶ Saving to Library (3/3) ─▶ done
done ─▶ result card (blurred image, "N faces blurred", name, Download, Delete) + new tile in Library
```

- **Saving rule.** If at least one face is found, the blurred photo is saved automatically, with its
  name and date ("every blurred photo is stored"). If **no face** is found, nothing is saved: the
  result says "No faces found. Nothing was saved." with a **Save Anyway** button, because an unblurred
  photo of a person must never be stored by default.
- **Name.** Upload: the file name without extension, plus " (blurred)". Camera: "Camera photo".
  Sample: "Sample 1" / "Sample 2". The date is the save time, shown as a local date and time.
- **Camera.** Take Photo shows one line of context first ("Your camera is used only on this device."),
  then the browser prompt. The live preview has **Capture** and **Cancel**. The camera stops on capture,
  cancel, error and page hide. Denied: "Camera is off for this site. You can still upload a photo."
- **Drag and drop** onto the add area works like Upload.

## 4. Library

- Grid of tiles, newest first. Each tile: thumbnail (alt "Blurred photo: <name>"), name, date, face count.
- Activating a tile opens a viewer dialog: full image, name, date, **Download**, **Delete**, **Close**.
- **Delete** of one photo: no alert; it happens at once and a toast says `Deleted "<name>"`
  (deletion of one item is cheap to redo: process the photo again).
- Empty state: "Blur faces before you share." and the promise: "Faces are blurred on your device.
  Nothing is uploaded, and originals are never saved."
- The library survives a refresh (IndexedDB).

## 5. Storage and Reset app data

- Footer: "Library: N photos · Using X MB of Y MB" from `navigator.storage.estimate()`.
- **Reset app data** (destructive, always reachable, even when the engine is stuck): opens an alert
  dialog. Title: "Reset Blurivacy?" Message: "This deletes every saved photo, your settings and the
  cached face detector on this device. This can't be undone." Buttons: **Cancel** (default focus) and
  **Reset** (destructive style). After the reset the page reloads into a clean state.
- If another Blurivacy tab blocks the reset or a database upgrade: banner "Close other Blurivacy tabs
  to finish." When it unblocks, the action completes on its own.
- If another tab resets or upgrades the database, this tab shows: "Blurivacy was updated or reset in
  another tab. Reload to continue." with a **Reload** button.

## 6. Settings

- Blur strength: segmented control **Strong** (default) / **Maximum**. Stored in IndexedDB `settings`.

## 7. Accessibility requirements (WCAG 2.2 AA)

1. The status pill is `role="status"` with `aria-live="polite"`; errors are announced once, not on every
   progress tick. The progress bar is a `<progress>` with an accessible name.
2. Every control is a native `<button>`, `<a>` or `<input>`; visible label; target ≥ 44×44 px.
3. Keyboard: Tab order follows the visual order; dialogs trap focus (native `<dialog>.showModal()`),
   Esc closes, focus returns to the control that opened them. The alert's default focus is Cancel.
4. Visible focus ring (3 px) on every interactive element.
5. Images: tiles and result have alt text with the photo name. Decorative icons are `aria-hidden`.
6. Text contrast ≥ 4.5:1 (≥ 3:1 for large text and UI boundaries), also on glass surfaces.
7. Respect Reduce Motion (no animated transitions) and Reduce Transparency / More Contrast (solid surfaces).
8. One `<h1>` per page, landmarks: `header`, `nav`, `main`, `footer`.
9. Disabled buttons use the `disabled` attribute and the status text explains why.
