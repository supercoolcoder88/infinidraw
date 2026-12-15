# copy-paste
Copy, paste and duplicate shapes

## Sub-features
- copy and paste: copy the selection and paste it at the pointer
- duplicate: copy the selection in place with a small offset

## How do users interact with this?
With shapes selected the user presses Ctrl+C, moves the pointer and presses Ctrl+V; the copies appear centred on the pointer and become the selection. Ctrl+D, or "Duplicate" in the shape menu, copies the selection 16px down and right and selects the copies. Copies can be pasted on another level.

## Assumptions
- The clipboard only works inside the app and is not the system clipboard; there is no cut.
- Ctrl+C with nothing selected keeps the previous clipboard.
- Paste centres the copies on the pointer, or on the window if the pointer has not moved yet.
- Pasted and duplicated shapes become the selection.
- A copied rectangle keeps the content inside it.
- A copied arrow stays attached only to shapes copied along with it.
- Paste and duplicate are each one undo step.
