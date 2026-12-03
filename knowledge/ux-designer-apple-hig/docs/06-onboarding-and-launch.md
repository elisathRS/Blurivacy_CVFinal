# Onboarding and launching

- **Official pages:** https://developer.apple.com/design/human-interface-guidelines/onboarding · https://developer.apple.com/design/human-interface-guidelines/launching
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/onboarding.json · https://developer.apple.com/tutorials/data/design/human-interface-guidelines/launching.json

## What the HIG says

*Onboarding:*

- **Teach through interactivity.** People tend to grasp and retain information better when they can actually perform the task they’re learning about instead of just viewing instructional material. As much as possible, provide an interactive onboarding experience where people can safely test an action, discover a feature, or try out a game mechanic.
- **Keep onboarding content focused on the experience you provide.** People enter your onboarding flow to learn about your app or game; they don’t need to learn how to use the system or the device.
- **Postpone nonessential setup flows or customization steps.** Provide reasonable default settings so most people can immediately start interacting with your app or game without performing additional configuration.

*Launching:*

- **Launch instantly.** People want to start interacting with your app or game right away, and sometimes they don’t want to wait more than a couple of seconds.
- **Downplay the launch experience.** A launch screen isn’t part of an onboarding experience or a splash screen, and it isn’t an opportunity for artistic expression. A launch screen’s sole function is to enhance the perception of your experience as quick to launch and immediately ready to use.

## For Blurivacy

- No tutorial and no splash screen. The empty library *is* the onboarding: two buttons (Upload Photo, Take Photo) and the one-line privacy promise.
- The app shell renders instantly; OpenCV (≈10 MB) loads in the worker in the background while the person picks a photo. Only if they finish picking first do they see the progress indicator.
- Sensible defaults (blur strength, detection sensitivity); settings are optional and come later.
