# open
Open a .infinidraw file in place of the current drawing

## Sub-features
- open from dialog: pick a file to open
- open on launch: open the file the app was started with

## How do users interact with this?
The user presses Ctrl+O or chooses "Open" in the main menu and picks a .infinidraw file; the drawing replaces the current one and the view returns to the top level. Starting the app with a file, such as `infinidraw drawing.infinidraw` or opening the file from the desktop, opens it in the same way (see launch).

## Assumptions
- Opening replaces the whole drawing and returns to the top level at 100% zoom.
- Opening a file can be undone.
- A file that is not an infinidraw file shows "Not an infinidraw file" and changes nothing.
- Cancelling the dialog changes nothing.
- A file passed at launch replaces the restored session, and this can be undone.
