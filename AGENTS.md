Infinidraw is a blank canvas drawing application heavily inspired by excalidraw. The drawing components will primarily be shapes and not free form and minimalistic and simple to use.

# Coding rules

- Do not make architecture or customer facing decisions on your own, always ask the user.
- Your goal should be to write the least number of lines of code as required without sacrificing readability and efficiency.
- Keep abstractions thin. Simple examples include: do not reach for interfaces or classes too early, prefer in-line functions if functions are used less than a few times and wide reaching code is bad.
- Avoid multi-line comments. Comments should be sparingly used only to let the reader understand important breakpoints in the code.
- Use Behaviour driven tests.
- Sparingly use unit tests for strict edge cases or when end-to-end tests will be costly. Ultimately, prefer end-to-end tests when testing consumer facing functions and behaviours.
- When a UI change alters how the app looks, always update the ui-review screenshot baselines in the same change (`node scripts/ui.mjs snapshots <name> --update`).
- Before working on a feature, read its file in `features/<domain>/<feature>.md`. After any change to a feature, update the feature map by following the update-feature-map skill (`~/.agents/skills/update-feature-map/SKILL.md`): short one-line entries, and ask the user to confirm any new major assumption (they can reply "skip" to accept it as drafted).

# Styling

Components that you create should be intentional and practical. Bad designs include the following:

- Using unnecessary subheadings under major titles that provide commentary about the title
- Random pills and excessive labels scattered across the screen
