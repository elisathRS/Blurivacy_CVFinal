# GitHub: READMEs and Markdown

- **Official pages:** https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes · https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax
- **Read from:** https://github.com/github/docs/blob/b54b5447c0b107279a7338bcd209c4dba05d7598/content/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes.md · https://github.com/github/docs/blob/b54b5447c0b107279a7338bcd209c4dba05d7598/content/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax.md

## What the docs say

- "You can add a README file to your repository to tell other people why your project is useful, what they can do with your project, and how they can use it."
- "A README is often the first item a visitor will see when visiting your repository. README files typically include information on: What the project does; Why the project is useful; How users can get started with the project; Where users can get help with your project; Who maintains and contributes to the project."
- "If you put your README file in your repository's hidden `.github`, root, or `docs` directory, GitHub will recognize and automatically surface your README to repository visitors."
- The formatting guide covers section links (every heading gets an anchor), relative links between files in the repository, and fenced code blocks with a language for syntax highlighting.

## For Blurivacy

- Root `README.md` follows the five items (examples/ex02 checks it). `docs/README.md` stays the research index.
- Link between docs with relative links (for example `docs/troubleshooting.md` linked from the root README) so they work on GitHub and in clones. The linter verifies every link and anchor.
- Every code block names its language; shell commands go one per `bash` block, without a `$` prompt.
