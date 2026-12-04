# MDN writing style guide

- **Official page:** https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/mdn/writing_guidelines/writing_style_guide/index.md

## What the guide says

- The three Cs: "**Clear**: Ensure that your writing is clear and simple. In general, use active voice and unambiguous pronouns. Write short sentences, sticking to one idea per sentence. Define new terms … before using them." "**Concise**: … If you provide excessive detail, the page becomes tedious to read and it will rarely be used." "**Consistent**: Ensure you use the same verbiage consistently throughout the page and across multiple pages."
- "Keep the target audience for the content you are writing in mind."
- "Make sure that the opening paragraph(s) before the first heading adequately summarizes the information that the page will cover."
- "In general, add examples or real-life scenarios to better explain the content you are writing."
- Accessible language: "Avoid using spatial and directional words, such as 'above', 'below', 'left', 'right', or 'here'." Correct: "Learn more about how to order flex items." Incorrect: "Click here to learn more."
- Headings: "Use these markdown heading levels in decreasing order without skipping levels: `##`, then `###`, and then `####`". "`##` is the highest level allowed because `#` is reserved for the page title." "We recommend to not add more than three levels of headers."
- Use inclusive language: gender-neutral wording for people of unknown gender.

## For Blurivacy

- User help is written for a non-technical person sharing photos. Developer details go in a clearly labelled "For developers" paragraph.
- One term per concept, shared with Wren's copy deck: photo, blur, library, face box, face detector.
- `examples/ex01/docs-lint.mjs` enforces the mechanical rules (heading levels, link text, links, code blocks) on `docs/` and `knowledge/`.
