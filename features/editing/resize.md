# resize
Change a shape's size or an arrow's ends

## Sub-features
- rectangle corners: drag any of the four corner handles
- arrow ends: drag either end handle

## How do users interact with this?
The user selects a single rectangle or arrow and drags one of its handles. A rectangle resizes from the dragged corner while the opposite corner stays put. An arrow end moves to the pointer and can attach to a shape (see connect-arrows).

## Assumptions
- Handles only show when exactly one rectangle or arrow is selected.
- Text has no handles and cannot be resized.
- A rectangle resized too narrow for its label grows taller to fit it.
- A whole resize drag is one undo step.
