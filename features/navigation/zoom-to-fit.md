# zoom-to-fit
Frame all shapes, or just the selection, in the window

## Sub-features
- fit all: frame every shape on the current level
- fit selection: frame only the selected shapes

## How do users interact with this?
The user presses Shift+1, or chooses "Zoom to fit" in the canvas menu, to animate the view so every shape fits the window. Shift+2 does the same for the selection.

## Assumptions
- Fitting animates to the new view rather than jumping.
- Fitting never zooms past 200% or below 10%.
- Shift+1 on an empty level and Shift+2 with nothing selected do nothing.
- Pressing the canvas stops a fit animation.
