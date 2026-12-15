# install
Install infinidraw on Linux from source

## Sub-features
- None

## How do users interact with this?
The user runs `install.sh`, which clones infinidraw into `~/.local/share/infinidraw`, builds it, adds the `infinidraw` command to `~/.local/bin`, and registers a desktop entry and the .infinidraw file type. It ends with "Installed. Run 'infinidraw' or 'infinidraw path/to/file.infinidraw'."

## Assumptions
- Without git or npm the installer stops with "Install git first." or "Install npm first.".
- After installing, .infinidraw files open in infinidraw from the desktop.
- If `~/.local/bin` is not on PATH the installer says "Add ~/.local/bin to your PATH.".
- Running the installer again updates an existing install rather than cloning again.
