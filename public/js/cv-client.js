// Main-thread client for cv-worker.js (owner: webassembly-expert).
// One classic worker, request/response by id, a watchdog per request, and respawn after terminate():
// terminate() is the only way to stop a busy worker, and a fresh worker also gets a fresh Wasm heap.
//
// Events (dispatched on the client, an EventTarget):
//   'stage'  detail {stage: 'loading-opencv' | 'loading-detector' | 'ready', build?}
//   'failed' detail {stage, error}       the startup step that failed (the UI offers Try Again)
//   'restarted' detail {reason}          the worker was terminated and respawned

export class CvClient extends EventTarget {
  constructor({ workerUrl = 'cv-worker.js', getModelBytes, timeouts = {} } = {}) {
    super();
    this.workerUrl = workerUrl;
    this.getModelBytes = getModelBytes;            // async () => ArrayBuffer (from the Cache API layer)
    this.timeouts = { init: 60000, model: 20000, process: 30000, stats: 5000, ...timeouts };
    this.seq = 0;
    this.pending = new Map();
    this.worker = null;
    this.readyPromise = null;
    this.spawns = 0;
  }

  #spawn() {
    this.worker = new Worker(this.workerUrl);       // classic worker: importScripts works inside it
    this.spawns++;
    this.worker.onmessage = (e) => {
      const d = e.data || {};
      if (d.type === 'fatal') { this.#restart(new Error(d.error)); return; }
      this.#settle(d.id, d.ok ? null : new Error(d.error), d);
    };
    this.worker.onerror = (e) => { e.preventDefault(); this.#restart(new Error('worker error: ' + (e.message || 'unknown'))); };
    this.worker.onmessageerror = () => this.#failAll(new Error('worker message could not be read'));
  }

  #restart(err) {
    this.#failAll(err);
    if (this.worker) this.worker.terminate();
    this.worker = null;
    this.readyPromise = null;                       // the next request starts OpenCV again
    this.dispatchEvent(new CustomEvent('restarted', { detail: { reason: err.message } }));
  }

  #settle(id, err, data) {
    const p = this.pending.get(id);
    if (!p) return;
    clearTimeout(p.timer);
    this.pending.delete(id);
    err ? p.reject(err) : p.resolve(data);
  }

  #failAll(err) { for (const id of [...this.pending.keys()]) this.#settle(id, err); }

  #call(msg, transfer, timeoutMs) {
    if (!this.worker) this.#spawn();
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {              // watchdog: never an endless spinner
        this.#restart(new Error(`timeout after ${timeoutMs} ms (${msg.type}); worker restarted`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.worker.postMessage({ ...msg, id }, transfer || []);
    });
  }

  // Starts (or reuses) the engine: opencv.js first, then the Haar cascade. Rejects with err.stage set.
  ready() {
    if (!this.readyPromise) {
      this.readyPromise = (async () => {
        let stage = 'loading-opencv';
        try {
          this.#emit('stage', { stage });
          const { build } = await this.#call({ type: 'init' }, [], this.timeouts.init);
          stage = 'loading-detector';
          this.#emit('stage', { stage, build });
          const bytes = await withTimeout(this.getModelBytes(), this.timeouts.model, 'face detector download');
          await this.#call({ type: 'loadModel', bytes }, [bytes], this.timeouts.model);
          this.#emit('stage', { stage: 'ready', build });
          return { build };
        } catch (err) {
          err.stage = stage;
          this.readyPromise = null;                 // Try Again starts over
          this.#emit('failed', { stage, error: err });
          throw err;
        }
      })();
    }
    return this.readyPromise;
  }

  // bitmap is transferred (the caller's copy becomes unusable).
  async process(bitmap, { strength = 'strong' } = {}) {
    await this.ready();
    return this.#call({ type: 'process', bitmap, strength }, [bitmap], this.timeouts.process);
  }

  async stats() { await this.ready(); return this.#call({ type: 'stats' }, [], this.timeouts.stats); }

  terminate() { if (this.worker) this.#restart(new Error('terminated')); }

  #emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }
}

function withTimeout(promise, ms, what) {
  let t;
  return Promise.race([
    promise,
    new Promise((_, reject) => { t = setTimeout(() => reject(new Error(`${what} timed out after ${ms} ms`)), ms); }),
  ]).finally(() => clearTimeout(t));
}
