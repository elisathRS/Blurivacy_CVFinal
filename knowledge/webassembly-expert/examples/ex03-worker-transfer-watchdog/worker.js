// Classic dedicated worker. Protocol: {id, type, ...} in; {id, ok, ...} out (one reply per request).
self.onmessage = (e) => {
  const { id, type } = e.data;
  try {
    if (type === 'invert') {
      const px = new Uint8ClampedArray(e.data.buffer);       // the buffer was transferred in: no copy
      for (let i = 0; i < px.length; i += 4) { px[i] = 255 - px[i]; px[i + 1] = 255 - px[i + 1]; px[i + 2] = 255 - px[i + 2]; }
      self.postMessage({ id, ok: true, buffer: px.buffer }, [px.buffer]);   // transfer it back
    } else if (type === 'hang') {
      for (;;) {}                                            // stands in for a Wasm call that never returns
    } else if (type === 'throw') {
      setTimeout(() => { throw new Error('uncaught in worker'); }); // escapes try/catch → Worker 'error' event
    } else {
      throw new Error('unknown type ' + type);
    }
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) });
  }
};
