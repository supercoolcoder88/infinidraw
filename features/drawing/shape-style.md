# shape-style
Choose the stroke, arrow shape and colour of shapes

## Sub-features
- stroke: solid or dotted lines
- arrow shape: straight or elbow arrows
- colour: ink, red, orange, green, blue or purple

## How do users interact with this?
The style panel on the right edge has Solid and Dotted, Straight and Elbow, and six colour buttons. Clicking one changes the selected shapes and becomes the style for shapes drawn afterwards. With a shape selected, the panel shows that shape's style; otherwise it shows the style new shapes will get.

## Assumptions
- Choosing a style with shapes selected restyles all of them in one undoable step.
- Choosing a style also applies to every shape drawn after it, until changed.
- Straight and Elbow only change arrows; other selected shapes are left alone.
- Ink follows the theme, dark on light mode and light on dark mode.
- The style choices reset to solid, straight and ink on restart.
