# Step 4: Build notes

Plain HTML, CSS and JavaScript. No framework, no build step, nothing to download at run time.

| Where | What |
|---|---|
| `app/strings.js` | All text people see or hear, in every language |
| `app/js/core/home.js` | What each device can do, what must ask first, and checking that it worked |
| `app/js/core/access.js` | Scanning, dwell, and the repeated-press filter |
| `app/js/core/screens.js` | Which buttons each screen shows |
| `app/js/core/voice.js` | What to do with a phrase: run it, or ask |
| `app/js/home/` | The practice home and the Home Assistant connection. Both answer in the same shape |
| `app/js/ui/`, `app/js/main.js` | Drawing, microphone, setup screen, input events |
| `app/vendor/indic-voice/` | The phrase recogniser, copied from Indic Voice (MIT) |
| `ha/` | The earlier plain dashboard, and the setup guide |

## Choices you may want to change

- **"No" is first and marked first.** A second accidental press on an unlock question does nothing.
- **"Yes" does exactly what was asked**, even if the door's state changed while the question was open.
- **Routines always ask.** The app cannot see what the family put inside one.
- **After a look-and-stay press, that place goes quiet** until the pointer leaves it. Resting your eyes on a light does not keep switching it.
- **Scanning stops after three rounds.** The press that wakes it chooses nothing.
- **A spoken phrase runs at once only when it is clearly ahead of the others.** Otherwise the app shows up to three guesses. The cut-off (0.45 in `voice.js`) is a guess of ours and needs real recordings to set it.
- **The app checks the home every 4 seconds.** Simple, but a wall switch can take that long to show.

## Known limits

- No row-column scanning, so long device lists take several presses through "More".
- Locks that need a code are not supported. They will show "could not do that".
- Spoken feedback depends on the voices installed on the device. Many have no Tamil voice.
- Recorded phrases stay on one device. Clearing browser data removes them.
