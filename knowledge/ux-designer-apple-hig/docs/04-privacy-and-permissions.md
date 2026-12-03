# Privacy and permissions

- **Official pages:** https://developer.apple.com/design/human-interface-guidelines/privacy
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/privacy.json

## What the HIG says

*Privacy:*

- **Request access only to data that you actually need.** Asking for more data than a feature needs — or asking for data before a person shows interest in the feature — can make it hard for people to trust your app. Give people precise control over their data by making your permission requests as specific as possible.
- **Be transparent about how your app collects and uses people’s data.** People are less likely to be comfortable sharing data with your app if they don’t understand exactly how you plan to use it. Always respect people’s choices to use system features like Hide My Email and Mail Privacy Protection, and be sure you understand your obligations with regard to app tracking.
- **Process data on the device where possible.** In iOS, for example, you can take advantage of the Apple Neural Engine and custom CreateML models to process the data right on the device, helping you avoid lengthy and potentially risky round trips to a remote server.
- **Request permission only when your app clearly needs access to the data or resource.** It’s natural for people to be suspicious of a request for personal information or access to a device capability, especially if there’s no obvious need for it. Ideally, wait to request permission until people actually use an app feature that requires access.

## For Blurivacy

- Camera permission is requested only when the person taps **Take Photo**, never on load. Before the browser prompt, one line of context: "Your camera is used only on this device. Photos never leave it."
- If permission is denied, keep Upload available and explain how to allow the camera in site settings. No nagging.
- The privacy promise is visible once, plainly, on the empty library: "Faces are blurred on your device. Nothing is uploaded, and originals are never saved."
