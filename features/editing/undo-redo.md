# undo-redo
Step backwards and forwards through changes

## Sub-features
- undo: revert the last change
- redo: reapply an undone change

## How do users interact with this?
The user presses Ctrl+Z to undo and Ctrl+Shift+Z or Ctrl+Y to redo, or uses the Undo and Redo buttons in the bottom-right controls or "Undo" and "Redo" in the canvas right-click menu.

## Assumptions
- Undo and Redo buttons and menu items are disabled when there is nothing to undo or redo.
- Making a new change after an undo clears the redo history.
- History covers changes on every level and opening a file.
- Undo history is not kept after a restart.
- Changes that alter nothing add no undo step.
