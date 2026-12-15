# text
Place free text anywhere on the canvas

## Sub-features
- None

## How do users interact with this?
The user double-clicks empty canvas and a text editor opens at that point; they type, using Enter for new lines, then press Escape or click away to finish. Double-clicking existing text edits it again, with the caret where it was clicked. Text can be selected, moved, styled, copied and deleted like any shape, and arrows can attach to it (see connect-arrows).

## Assumptions
- Double-clicking empty canvas creates text at the pointer and opens its editor.
- Text left empty or only whitespace is removed when editing finishes.
- Free text is left-aligned, never wraps, and is never bold.
- Text has no resize handles; its box always fits its content.
- New text uses the current colour from shape-style.
