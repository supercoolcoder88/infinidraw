# pan
Move around the infinite canvas

## Sub-features
- scroll: pan with the mouse wheel or trackpad
- drag pan: hold Space or the middle mouse button and drag
- glide: a fast pan keeps moving after release and slows to a stop

## How do users interact with this?
The user scrolls to pan, or holds Space or the middle mouse button and drags the canvas. Letting go of a moving drag lets the canvas glide on and slow to a stop.

## Assumptions
- Shapes stay under the pointer while panning.
- Releasing a drag pan while holding still does not glide.
- Pressing the canvas stops a glide.
- The pan position is kept after a restart (see session-restore).
