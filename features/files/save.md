# save
Save the drawing to a .infinidraw file

## Sub-features
- None

## How do users interact with this?
The user presses Ctrl+S or chooses "Save" in the main menu (top-left menu button), picks a location in the save dialog, and the drawing is written as a .infinidraw file. The file can be opened later (see open).

## Assumptions
- Save always opens the save dialog; the app does not remember a current file.
- The dialog suggests "untitled.infinidraw".
- The whole drawing is saved, including every level, whichever level is open.
- The view and theme are not saved in the file.
- Cancelling the dialog writes nothing.
- Files saved by older versions open and save back unchanged.
