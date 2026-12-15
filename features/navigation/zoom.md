# zoom
Zoom the canvas in and out

## Sub-features
- zoom at pointer: Ctrl+scroll or pinch zooms around the pointer
- zoom buttons: zoom around the window centre
- reset zoom: return to 100%

## How do users interact with this?
The user holds Ctrl and scrolls, or pinches on a trackpad, to zoom around the pointer. The bottom-right controls have zoom out, the current zoom percentage, and zoom in; Ctrl+= and Ctrl+- do the same. Clicking the percentage, pressing Ctrl+0 or choosing "Reset zoom" in the canvas menu returns to 100%. Zooming far into a rectangle goes inside it (see enter-rectangle).

## Assumptions
- Shapes stay under the pointer while zooming at the pointer.
- The buttons and shortcuts zoom by a factor of 1.2.
- Zoom stops at 10% and 800%, except that zooming into a rectangle has no upper limit.
- The zoom percentage shown is the current zoom rounded to a whole number.
