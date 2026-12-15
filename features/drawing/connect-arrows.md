# connect-arrows
Attach arrow ends to rectangles and text so the arrow follows them

## Sub-features
- attach to a side: an end dropped near a rectangle's edge stays on that edge
- facing side: any other attached end sits on the side facing the other end
- keep free: holding Alt leaves an end unattached

## How do users interact with this?
While drawing an arrow, or dragging an end handle of a selected arrow, the user moves the end over a rectangle or text; the shape is outlined as the target. On release the end attaches just outside the middle of one of the target's sides. Releasing close to a rectangle's edge pins the end to that edge. When the attached shape later moves (see move), the arrow end follows it. Holding Alt while dragging leaves the end free.

## Assumptions
- Ends attach to rectangles and text, never to another arrow.
- Ends only attach to shapes on the same level.
- Both ends of one arrow cannot attach to the same shape.
- An attached end sits just outside the middle of a side, not at the shape's centre.
- Several ends on the same side spread evenly along it, ordered by where their other ends lie.
- An end dropped within 16 screen pixels of a rectangle edge stays on that edge when shapes later move.
- An end not pinned to an edge switches to the side facing the other end as shapes move.
- An attached elbow arrow leaves each shape at a right angle to its side.
- An attached elbow arrow between two shapes that sit diagonally close bends only once.
- Holding Alt while dragging an end leaves it unattached and shows no target outline.
- Moving an arrow without the shapes it is attached to detaches those ends.
- Moving an arrow together with its attached shapes keeps it attached.
- Deleting an attached shape leaves the arrow in place with that end free.
