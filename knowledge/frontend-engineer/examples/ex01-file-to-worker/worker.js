// Classic worker: receives a transferred ImageBitmap, reads its pixels on an OffscreenCanvas (no DOM in workers),
// and returns a JPEG Blob. In Blurivacy the pixels go to OpenCV here (cv.matFromImageData).
self.onmessage = async ({ data: { id, bitmap } }) => {
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();                                            // free the decoded image right away
    const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const at = (x, y) => Array.from(px.slice((y * canvas.width + x) * 4, (y * canvas.width + x) * 4 + 3));
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
    self.postMessage({ id, ok: true, w: canvas.width, h: canvas.height, top: at(16, 8), bottom: at(16, 56), blob });
  } catch (e) { self.postMessage({ id, ok: false, error: String(e) }); }
};
