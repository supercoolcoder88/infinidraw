# move
Move shapes around the canvas

## Sub-features
- drag: press on a selected shape and drag the selection
- snap: line up centres with other shapes while dragging
- nudge: move by keyboard in small steps

## How do users interact with this?
The user presses on a shape and drags; the shape, or the whole selection if it was already selected, follows the pointer. When a moving shape's centre lines up with another shape's centre, it snaps into line and a guide joins them; holding Alt turns snapping off. With shapes selected, the arrow keys nudge them 1px, or 10px with Shift. Attached arrows follow moved shapes (see connect-arrows).

## Assumptions
- Pressing a selected shape moves the whole selection.
- Snapping happens within 6 screen pixels and only to rectangles and text that are not moving.
- Holding Alt while dragging moves freely with no snapping or guides.
- A whole drag is one undo step.
- Arrow keys move the selection 1px, or 10px with Shift; with nothing selected they do nothing.
- Repeated nudges of the same selection are one undo step until the keys rest for half a second.
- Nudges separated by another change, or of different selections, are separate undo steps.
