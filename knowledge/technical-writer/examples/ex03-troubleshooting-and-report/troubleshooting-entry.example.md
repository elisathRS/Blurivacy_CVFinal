# Troubleshooting entry (example)

## The app says "Getting the face detector ready" and never finishes

**What you see:** the status stays on "Getting the face detector ready" for more than 30 seconds, or
shows "The face detector couldn't load" with a **Try Again** button.

**Why it happens:** the browser could not download the face model (about 0.9 MB) or the OpenCV
library (about 10 MB). This is usually a slow or interrupted connection. Less often, an old copy of
the app is still in the browser cache after an update.

**Fix it:**

1. Select **Try Again**.
2. If that doesn't help, reload the page.
3. Still stuck? In Chrome, open DevTools (F12), go to **Application → Storage**, select
   **Clear site data**, then reload. This also deletes your saved photos, so save any you need first.

**For developers:** in DevTools → **Network**, filter by `haar` and `opencv`. Both requests must be
`200` with the types `application/xml` and `text/javascript`. A `200` with `text/html` means a fallback
redirect is serving `index.html` instead of the file. See doc 05, issues A and B.
