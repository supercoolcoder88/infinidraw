# uninstall
Remove infinidraw from the machine

## Sub-features
- None

## How do users interact with this?
The user runs `infinidraw uninstall`, which removes the app, the `infinidraw` command, the desktop entry and the file type registration, then prints "Uninstalled.".

## Assumptions
- Uninstall removes `~/.local/share/infinidraw`, the command, the desktop entry and the file type.
- The saved session in `~/.config/infinidraw` is left behind.
- Saved .infinidraw files are not touched.
