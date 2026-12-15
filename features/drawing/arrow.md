# arrow
Draw an arrow between two points or shapes

## Sub-features
- straight arrow: a single line from start to end
- elbow arrow: a line that bends at right angles

## How do users interact with this?
The user picks the arrow tool from the toolbar (or presses A or 3) and drags from the start point to the end point; the arrowhead is drawn at the end. On release the arrow is selected and the tool returns to select. Starting or ending the drag over a shape attaches that end (see connect-arrows). Whether the arrow is straight or elbow is chosen in the style panel (see shape-style). A selected arrow can be reshaped by dragging its end handles (see resize).

## Assumptions
- A press and release that moves less than 4 screen pixels creates no arrow.
- After drawing, the new arrow is selected and the tool is back to select.
- An elbow arrow wider than it is tall runs horizontally, vertically, then horizontally, bending at the middle x.
- An elbow arrow taller than it is wide runs vertically, horizontally, then vertically, bending at the middle y.
- An elbow arrow that is level or upright stays a straight line.
- An elbow arrow is only selectable along its bends, not along the diagonal between its ends.
- Arrows cannot be labelled; double-clicking an arrow does nothing.
