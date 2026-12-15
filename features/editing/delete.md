# delete
Remove shapes from the canvas

## Sub-features
- delete selection: remove the selected shapes
- clear canvas: remove every shape on the current level

## How do users interact with this?
With shapes selected the user presses Delete or Backspace, or right-clicks a shape and chooses "Delete". "Clear canvas" in the main menu removes everything on the current level. Both can be brought back with undo (see undo-redo).

## Assumptions
- Delete and Backspace remove the selection; while editing text they edit the text instead.
- Deleting a rectangle also deletes the content inside it.
- Deleting a shape an arrow is attached to leaves the arrow with that end free.
- Clear canvas only clears the current level, not the whole drawing.
- Clear canvas asks for no confirmation.
- Delete and clear canvas are each one undo step.
