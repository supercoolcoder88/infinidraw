# select
Choose which shapes the next action applies to

## Sub-features
- click select: select one shape
- add to selection: Shift+click to add or remove a shape
- area select: drag a box on empty canvas to select what is inside it

## How do users interact with this?
With the select tool (V or 1), the user clicks a shape to select it; a single rectangle or arrow shows resize handles, several shapes each get an outline. Shift+click adds or removes a shape. Dragging on empty canvas draws a selection box that selects every shape fully inside it. Clicking empty canvas or pressing Escape deselects. Right-clicking a shape selects it and opens the shape menu.

## Assumptions
- Where shapes overlap, clicking picks the smallest shape under the pointer, so boxes inside boxes stay reachable.
- Clicking empty canvas without Shift clears the selection.
- Area select only picks shapes entirely inside the box.
- Area select with Shift keeps the existing selection and adds to it.
- Escape clears the selection and switches back to the select tool, unless a menu or dialog is open, in which case it only closes that.
- Right-clicking a shape that is already selected keeps the whole selection.
- Entering or leaving a rectangle clears the selection.
