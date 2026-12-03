# Cache API (where the Haar XML lives)

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/Cache · https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage · https://developer.mozilla.org/en-US/docs/Web/API/Cache/put
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/cache/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/cachestorage/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/cache/put/index.md

## What the docs say

- "The `Cache` interface provides a persistent storage mechanism for Request / Response object pairs that are cached in long lived memory." "The `Cache` interface is exposed to windowed scopes as well as workers. You don't have to use it in conjunction with service workers."
- "Items in a `Cache` do not get updated unless explicitly requested; they don't expire unless deleted."
- "You are also responsible for periodically purging cache entries. … The browser will generally delete all of the data for an origin or none of the data for an origin. Make sure to version caches by name and use the caches only from the version of the script that they can safely operate on."
- `put()` example: check `response.ok` before `cache.put(url, response)` ("Bad response status").

## Verified (examples/ex03)

- First `getModel()`: network, 930,127 bytes validated, cached. Second: from the cache, no network request.
- A corrupted cached entry is detected by validation, deleted and refetched.
- An HTML page served with 200 is rejected and **not** cached.
- `caches.keys()` cleanup removes `blurivacy-models-opencv-4.12.0` and keeps `…-4.13.0`.

## For Blurivacy

- Cache name `blurivacy-models-opencv-4.13.0`: the version is in the name, so an OpenCV upgrade simply uses a new cache, and old ones are deleted on startup.
- Validate by scanning the **first 4 KiB** for `<opencv_storage>` and rejecting HTML: the tag sits at byte 2131 in the real file, so the older "first 300 bytes" check rejects a good file.
- Cache only after validation (`res.clone()` to read and still `put` the response).
