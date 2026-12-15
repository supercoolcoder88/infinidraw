# rectangle
Draw a labelled rectangle on the canvas

## Sub-features
- label: give a rectangle a title and description by double-clicking it
- auto-grow: a rectangle grows taller to fit its label

## How do users interact with this?
The user picks the rectangle tool from the toolbar (or presses R or 2), then drags on the canvas to draw a rectangle from corner to corner. On release the new rectangle is selected and the tool returns to select. Double-clicking a rectangle opens its label editor in place; the first line is the title and any further lines are the description. Pressing Escape or clicking away finishes editing. A rectangle can also be entered to draw inside it (see enter-rectangle).

## Assumptions
- A press and release that moves less than 4 screen pixels creates no rectangle.
- After drawing, the new rectangle is selected and the tool is back to select.
- A rectangle can be drawn in any direction from the starting point.
- Double-clicking a label puts the caret where it was clicked.
- The first paragraph of a label is shown bold as the title; the rest is regular text.
- A rectangle's label is centred and wraps at spaces to fit its width, breaking a word that is too long for one line.
- A rectangle grows downwards when its label no longer fits, and never shrinks to fit a shorter label.
- A rectangle drawn bottom-up grows from its bottom edge.
- New rectangles use the current stroke and colour from shape-style.
- While the current level is empty, the canvas shows "R rectangle · A arrow · double-click for text".
