# launch
Start infinidraw from the terminal or desktop

## Sub-features
- launch with a file: start the app with a .infinidraw file open

## How do users interact with this?
The user runs `infinidraw`, or `infinidraw path/to/file.infinidraw`, or opens Infinidraw or a .infinidraw file from the desktop. The app opens in its own window, detached from the terminal, and opens the given file (see open).

## Assumptions
- The app starts detached, so the terminal is free straight away.
- If the app has not been built, `infinidraw` says "Infinidraw is not built, run 'infinidraw update'." and exits.
