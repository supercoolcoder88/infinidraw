# leave-rectangle
Go back out of a rectangle to the level above

## Sub-features
- zoom out: zoom out until you leave the rectangle
- breadcrumbs: jump to any level above
- step out: a back button leaves one level

## How do users interact with this?
Inside a rectangle, the user zooms out; once the rectangle's edges come back into view, the view returns to the level above. The breadcrumbs at the top-left list "Home" and each rectangle on the way down, named by its title; clicking one jumps straight to that level. The back arrow before them steps out one level.

## Assumptions
- Zooming out inside a rectangle has no lower limit; it leaves the rectangle instead.
- Breadcrumbs only show while inside a rectangle.
- A rectangle without a title is shown as "Untitled" in the breadcrumbs.
- Leaving with the back button or breadcrumbs animates back to the view the rectangle was opened from with "Enter" or its glyph; otherwise it shows the rectangle you left centred, filling half the window.
- Leaving clears the selection.
