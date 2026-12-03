import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const { result } = await runPage('knowledge/webassembly-expert/examples/ex03-worker-transfer-watchdog/index.html', { timeout: 30_000 });
console.log(JSON.stringify(result, null, 2));
assert(result.transfer.sentByteLengthAfter === 0, 'after postMessage(msg, [buf]) the sender\'s ArrayBuffer is detached (byteLength 0): it was moved, not copied');
assert(result.transfer.replyBytes === 3264 * 2448 * 4 && result.transfer.firstByte === 245, 'the worker processed the 32 MiB buffer and transferred it back (10 → 245)');
assert(result.copy.sentByteLengthAfter === 16, 'without a transfer list the buffer is structured-cloned: the sender keeps it');
assert(result.hang.rejected && result.hang.afterMs >= 1000 && result.hang.afterMs < 3000, `a hung worker is caught by the watchdog after ~1 s ("${result.hang.message}")`);
assert(result.afterRespawn.ok && result.afterRespawn.spawns === 2, 'terminate() + respawn: the next request succeeds on a fresh worker');
assert(result.uncaught.rejected && /worker error/.test(result.uncaught.message), 'an uncaught worker exception arrives as Worker "error" and rejects the pending call (no endless spinner)');
