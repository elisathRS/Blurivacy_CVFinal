// Webcam capture for Blurivacy: ask only on tap, map errors to plain messages, always stop the tracks.
export const CAMERA_MESSAGES = {
  NotAllowedError: 'Camera is off for this site. You can still upload a photo.',
  NotFoundError: 'No camera was found. You can still upload a photo.',
  NotReadableError: 'The camera is being used by another app. Close it and try again.',
  OverconstrainedError: 'This camera can\'t take photos at that size.',
  SecurityError: 'The camera needs a secure (https) page.',
};
export async function openCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('insecure context'), { name: 'SecurityError' });
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false });
  video.srcObject = stream;
  video.muted = true; video.playsInline = true;
  await video.play();
  return stream;
}
export async function captureFrame(video) {
  return createImageBitmap(video);                             // one frame, ready to transfer to the worker
}
export function stopCamera(video, stream) {
  for (const t of stream.getTracks()) t.stop();               // turns the camera light off
  video.srcObject = null;
}
