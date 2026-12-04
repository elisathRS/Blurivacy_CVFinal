# Blurivacy

Blur faces in your photos before you share them. Blurivacy finds faces with OpenCV.js and blurs them
in your browser. Nothing is uploaded, and the original photo is never saved.

## What it does

1. You upload a photo or take one with your camera.
2. The app finds faces (Haar cascade, OpenCV.js 4.13.0) and blurs each one with a Gaussian blur.
3. You check the result, add or remove face boxes, and save it to your library on this device.

## Why it's useful

Sharing a group photo, a street scene or a classroom picture often means sharing other people's faces.
Blurivacy hides them in seconds, without sending the photo to a server.

## Get started

Open the live app: https://YOUR-SITE.netlify.app

To run it locally, serve the `public` folder with any static server:

```bash
npx serve public
```

Then open the address it prints. Opening `index.html` directly from the file system does not work,
because browsers block workers and `fetch` for `file://` pages.

## Privacy

- Photos are processed on your device, inside a Web Worker. No image data is sent over the network.
- Only the blurred photo is stored, in your browser's IndexedDB. Location and camera data (EXIF) are removed.
- Delete one photo, all photos, or everything (Settings → Reset app) at any time.

## Get help

- [Help](docs/help.md) explains each screen.
- [Troubleshooting](docs/troubleshooting.md) covers loading problems, missing photos and camera errors.
- Open an issue on GitHub for anything else.

## Who maintains it

A computer vision final project. The design and research notes are in [docs/](docs/README.md).
