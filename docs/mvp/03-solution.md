# Step 3: One feature list, ranked

## Best ideas we take from others

| From | Idea |
|---|---|
| AsTeRICS Grid | Scanning and hover-to-press in the same app |
| Tecla | Any switch that acts as a keyboard key should work |
| Home Assistant | Local control, any brand, no cloud |
| Voiceitt | Learn from the person's own voice |
| Switch Access | Adjustable scan speed |

## What we add that we did not find together elsewhere

- **At most six choices on every screen**, so one scan round is short. Extra devices go to a second page.
- **"No" always comes first** when unlocking, so an accidental second press is safe.
- **Honest results.** The app reads the device back. It says "on" only if the home reports on, says "sent" for infrared
  (which cannot report back), and says so when the home does not answer.
- **Scanning rests** after a few empty rounds, and any press wakes it. Less tiring to look at all day.
- **Personal voice that works in any language**, because it compares sounds, not words. Offline, three recordings per phrase.
- **Teach the TV remote from the same app**, instead of Home Assistant's developer tools.
- **Hindi and Tamil** from the first version (DRAFT, needs native-speaker review).

## Must have (this MVP)

1. Lights and plugs, fan and air conditioner, TV, door and routines on large buttons
2. Four ways to press: touch or keyboard, one-switch scanning, two-switch scanning, dwell (gaze, head mouse)
3. Scan speed, dwell time and repeated-press filter
4. Confirmation before unlocking, opening or running a routine
5. Read-back of the real state, and clear failure messages
6. Spoken feedback and full screen-reader labels
7. Personal voice phrases
8. A practice home with made-up devices, so people can try it with no hardware
9. Home Assistant connection, choice of devices, and TV remote teaching
10. Works offline after first load. Large text, light, dark and high-contrast looks
11. English, Hindi (DRAFT), Tamil (DRAFT)

## Next

- Setup backup and restore; renaming and reordering devices in the app
- Light brightness; curtains with a stop button
- Row-column scanning and spoken scan prompts through a private earpiece
- Kannada, Telugu, Bengali and more
- Instant updates from Home Assistant instead of a check every few seconds
- A native Android wrapper, so the microphone works without https

## Later

- Doorbell camera
- Powered beds (needs a safety review)
- Listening without a button press (wake sound)
- An AsTeRICS Grid export, so one grid does both talking and home control

## Not planned

- Our own hardware
- Emergency calling: that needs a system built and tested for it
