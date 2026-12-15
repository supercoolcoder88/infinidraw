# enter-rectangle
Go inside a rectangle to draw on its own canvas

## Sub-features
- zoom in: zoom into a rectangle until you are inside it
- enter from menu: jump inside a rectangle from its menu
- enter from glyph: click a rectangle's layers glyph to go inside

## How do users interact with this?
The user zooms in over a rectangle (see zoom); once it covers the window's width or height the view moves inside it, breadcrumbs appear at the top-left, and only that rectangle's shapes are shown. Right-clicking a rectangle and choosing "Enter" animates inside it. Everything drawn there belongs to that rectangle. From outside, a rectangle with content shows a layers glyph in its bottom-right corner; clicking it animates inside like "Enter".

## Assumptions
- Zooming into a rectangle enters it however much text its label has.
- "Enter" appears in the shape menu only when exactly one rectangle is selected.
- Inside a rectangle, all tools, menus and shortcuts act on that rectangle's shapes.
- The pointer becomes a hand over a layers glyph.
- Rectangles can be nested inside rectangles to any depth.
- A rectangle with content shows a layers glyph and no preview of its shapes; one without content shows no glyph.
- A rectangle grows taller when it first gets content if its label would otherwise reach the glyph.
- The level you are on is kept after a restart (see session-restore).
