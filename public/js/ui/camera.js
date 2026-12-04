// Webcam capture (owner: frontend-engineer). The camera opens only on tap and every track is stopped on
// capture, cancel, error and page hide, so the camera light goes off.
let stream = null;

export async function openCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) {
    const e = new Error('This browser has no camera access.'); e.name = 'NotSupportedError'; throw e;
  }
  stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  video.srcObject = stream;
  await video.play();
}

// Returns an ImageBitmap of the current frame, then stops the camera.
export async function captureFrame(video) {
  try {
    return await createImageBitmap(video);
  } finally {
    stopCamera(video);
  }
}

export function stopCamera(video) {
  if (stream) for (const t of stream.getTracks()) t.stop();
  stream = null;
  if (video) video.srcObject = null;
}

export function cameraErrorText(err) {
  if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') return 'Camera is off for this site. You can still upload a photo.';
  if (err?.name === 'NotFoundError' || err?.name === 'OverconstrainedError') return 'No camera was found. You can still upload a photo.';
  if (err?.name === 'NotSupportedError') return 'This browser has no camera access. You can still upload a photo.';
  return 'The camera could not start. You can still upload a photo.';
}
