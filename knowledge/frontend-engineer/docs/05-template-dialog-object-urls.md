# <template>, <dialog> and object URLs

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/template · https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog · https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static · https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/html/reference/elements/template/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/html/reference/elements/dialog/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/url/createobjecturl_static/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/url/revokeobjecturl_static/index.md

## What the docs say

- `<template>`: "By default, the element's content is not rendered." Its `content` property holds the template's DocumentFragment, cloned with `template.content.cloneNode(true)`.
- `<dialog>`: "You can use the `showModal()` method to display a modal dialog and the `show()` method to display a non-modal dialog." "Modal dialog boxes block interaction with other UI elements, making the rest of the page inert." "It is recommended to use the `.show()` or `.showModal()` method to render dialogs, rather than the `open` attribute." `::backdrop` "could be used, for example, to blur, darken, or otherwise obfuscate the inert content behind the modal dialog."
- `createObjectURL()` "creates a string containing a blob URL pointing to the object given in the parameter." "To release an object URL, call `revokeObjectURL()`." `revokeObjectURL()` "releases an existing object URL which was previously created by calling `URL.createObjectURL()`."

## Verified (examples/ex03)

- Template content is not in the document until cloned.
- One object URL per tile; after `revokeObjectURL` a `fetch` of that URL fails while the others still load; clearing the grid leaves 0 live URLs.
- A photo name like `<img src=x onerror=…>` stays text because it is only ever set through attributes or `textContent`.

## For Blurivacy

- Library tiles and face-box handles come from `<template>`s in `index.html`.
- Confirmation sheets (Delete All, Reset) use `<dialog>` + `showModal()`: focus trapping, inertness and Escape-to-close come built in. Style `::backdrop` with Sable's dim token.
- Never use `innerHTML` with data (photo names, error messages).
