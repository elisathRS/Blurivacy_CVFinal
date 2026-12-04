# Troubleshooting

> Several fixes below delete your Library. Download any photos you want to keep first.

| Symptom | What to do |
|---|---|
| Stuck on "Loading OpenCV…" or "OpenCV couldn't load" | Check your connection and choose **Try Again**. The first load is about 11 MB. Make sure the page is served over `http(s)://`, not opened as a file. |
| "The face detector couldn't load" | Choose **Try Again**. If it keeps failing, choose **Reset app data** (the cached detector may be broken). |
| "Face detection stopped" | Blurivacy restarted its background worker. Choose **Try Again**. Very large photos are scaled to 4096 px first. |
| "This photo can't be opened" | Use a JPEG or PNG. Some HEIC photos only open in Safari. |
| "Storage is full" | Delete some photos from the Library, then try again. |
| "Close other Blurivacy tabs to finish" | Another Blurivacy tab is open. Close it, and the update or reset finishes on its own. |
| "Blurivacy was updated or reset in another tab" | Choose **Reload**. |
| My Library disappeared | Libraries are per browser and per site address. Private windows, a different browser, a Netlify preview URL, or clearing site data all start empty. Safari may delete data from sites you haven't visited for 7 days. |
| Camera says it's off | Allow the camera in the browser's site settings, or upload a photo instead. |
| Nothing helps | Choose **Reset app data**. If the page doesn't respond, open Chrome DevTools → **Application** → **Storage** → **Clear site data**, then reload. This deletes the Library. |

Developer details: `docs/05-troubleshooting-hangs-and-devtools.md`.
