// Main-thread client: request/response by id, a watchdog per request, and respawn after terminate().
// "Terminating" is the only way to stop a busy worker: MDN — terminate() "immediately terminates the Worker".
export class WorkerClient {
  constructor(url, { timeoutMs = 2000 } = {}) { this.url = url; this.timeoutMs = timeoutMs; this.seq = 0; this.pending = new Map(); this.spawns = 0; this.#spawn(); }
  #spawn() {
    this.worker = new Worker(this.url);                       // classic worker (no {type:'module'})
    this.spawns++;
    this.worker.onmessage = (e) => this.#settle(e.data.id, e.data.ok ? null : new Error(e.data.error), e.data);
    this.worker.onerror = (e) => { e.preventDefault(); this.#failAll(new Error('worker error: ' + e.message)); this.#restart(); };
    this.worker.onmessageerror = () => this.#failAll(new Error('messageerror: data could not be deserialized'));
  }
  #restart() { this.worker.terminate(); this.#spawn(); }
  #settle(id, err, data) {
    const p = this.pending.get(id); if (!p) return;
    clearTimeout(p.timer); this.pending.delete(id);
    err ? p.reject(err) : p.resolve(data);
  }
  #failAll(err) { for (const id of [...this.pending.keys()]) this.#settle(id, err); }
  call(msg, transfer = [], timeoutMs = this.timeoutMs) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {                        // watchdog: never an endless spinner
        this.#failAll(new Error(`timeout after ${timeoutMs} ms (${msg.type}); worker restarted`));
        this.#restart();
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.worker.postMessage({ ...msg, id }, transfer);
    });
  }
}
