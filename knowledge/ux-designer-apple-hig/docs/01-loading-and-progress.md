# Loading and progress indicators

- **Official pages:** https://developer.apple.com/design/human-interface-guidelines/loading · https://developer.apple.com/design/human-interface-guidelines/progress-indicators
- **Read from:** https://developer.apple.com/tutorials/data/design/human-interface-guidelines/loading.json · https://developer.apple.com/tutorials/data/design/human-interface-guidelines/progress-indicators.json

## What the HIG says

*Loading:*

- **Show something as soon as possible.** If you make people wait for loading to complete before displaying anything, they can interpret the lack of content as a problem with your app or game. Instead, consider showing placeholder text, graphics, or animations as content loads, replacing these elements as content becomes available.
- **Let people do other things in your app or game while they wait for content to load.** Loading content in the background helps give people access to other actions. For example, a game could load content in the background while players learn about the next level or view an in-game menu.
- **Clearly communicate that content is loading and how long it might take to complete.** Ideally, content displays instantly, but for situations where loading takes more than a moment or two, you can use system-provided components — called progress indicators — to show that loading is ongoing. In general, you use a determinate progress indicator when you know how long loading will take, and you use an indeterminate progress indicator when you don’t.

*Progress indicators:*

- **When possible, use a determinate progress indicator.** An indeterminate progress indicator shows that a process is occurring, but it doesn’t help people estimate how long a task will take. A determinate progress indicator can help people decide whether to do something else while waiting for the task to complete, restart the task at a different time, or abandon the task.
- **Be as accurate as possible when reporting advancement in a determinate progress indicator.** Consider evening out the pace of advancement to help people feel confident about the time needed for the task to complete. Showing 90 percent completion in five seconds and the last 10 percent in 5 minutes can make people wonder if your app is still working and can even feel deceptive.
- **Keep progress indicators moving so people know something is continuing to happen.** People tend to associate a stationary indicator with a stalled process or a frozen app. If a process stalls for some reason, provide feedback that helps people understand the problem and what they can do about it.
- **If it’s helpful, display a description that provides additional context for the task.** Be accurate and succinct. Avoid vague terms like loading or authenticating because they seldom add value.
- **Display a progress indicator in a consistent location.** Choosing a consistent location for a progress indicator helps people reliably find the status of an operation across platforms or within or between apps.
- **When it’s feasible, let people halt processing.** If people can interrupt a process without causing negative side effects, include a Cancel button. If interrupting the process might cause negative side effects — such as losing the downloaded portion of a file — it can be useful to provide a Pause button in addition to a Cancel button.
- **Let people know when halting a process has a negative consequence.** When canceling a process results in lost progress, it’s helpful to provide an alert that includes an option to confirm the cancellation or resume the process.

## For Blurivacy

- Stages are known (load OpenCV → load model → decode → detect → blur → encode → save), so show a **determinate** bar with the stage name, not a bare spinner: "Finding faces… (2 of 4)".
- Never say just "Loading". Say what: "Getting the face detector ready", "Blurring 3 faces".
- If a stage stalls (no progress event for 10 s), switch the label to "This is taking longer than usual" and offer **Cancel** (the worker watchdog makes cancel safe: nothing is saved until the end).
- The progress indicator always appears in the same place: the status pill on the review screen.
