# Home Control Access

> Make Home Assistant and AsTeRICS Grid usable by switch, eye gaze, atypical speech and screen reader, so anyone can control lights, fans and doors on their own.

Part of the **[Open-Source Arena](https://github.com/tarun-km/opensource-arena)**: free, open-source tools that help disabled people live independently. Read [why this exists](ABOUT.md).

Status: **MVP on branch `mvp-v1`**. It works in a browser with a made-up home. It has **not** been tested with disabled people, on a real Home Assistant, or with real devices. Do not rely on it yet.

It adds an accessible screen on top of [Home Assistant](https://www.home-assistant.io/); it does not replace it.

| Home | Scanning with one switch | Asking before unlocking |
|---|---|---|
| ![Home screen with six large buttons: lights, fan and cooling, TV, door, routines and menu](docs/screenshots/home.png) | ![The same screen on a tablet, with the fan button marked in black and a bar showing the time left](docs/screenshots/scanning.png) | ![The question Unlock Front door, with No above Yes](docs/screenshots/confirm.png) |

## Run the MVP

You need [Node.js](https://nodejs.org) 20 or newer. The app itself has no dependencies.

```sh
git clone -b mvp-v1 https://github.com/tarun-km/home-control-access.git
cd home-control-access
npm start
```

Open <http://localhost:4173>. You start in a **practice home** with made-up lights, a fan, an air conditioner, a TV, a door and two routines.

**Try each way of pressing:** Menu, Settings, How I press.

| Way | How it works |
|---|---|
| Touch or keyboard | Touch, or Tab and Enter. Works with screen readers |
| One switch | Buttons are marked in turn. Press Space, Enter, or touch anywhere |
| Two switches | Tab or an arrow key moves. Space or Enter presses |
| Look and stay | Rest the pointer on a button. For eye trackers and head mice that move the mouse pointer |

To leave scanning, hold the black button at the top for 3 seconds, or press Escape.

**Try connecting a home without having one:** run `npm run mock-ha` in a second window. In the app choose Menu, Connect my home. The address is `http://localhost:8124` and the access key is `practice-key`.

**Connect a real Home Assistant:** follow the [setup guide](ha/SETUP.md).

**Run the tests:**

```sh
npm test                 # core logic, no browser needed
npm install && npm run e2e   # the whole app in Google Chrome, about 30 seconds
```

`npm run e2e` also retakes the screenshots.

### What works, what is mock, what is not built

**Works, checked by automated tests in Chrome:**

- Lights and plugs, fan speed, air conditioner, TV, door and routines, with at most six buttons on a screen
- All four ways of pressing, scan speed, dwell time, and ignoring repeated presses
- Asking first before unlocking, opening, closing a gate, or running a routine
- Saying what really happened: "on" only when the device reports it, "sent" for infrared, and a clear message when the home does not answer
- Light, dark and high-contrast looks, and text up to 150%. No automated WCAG 2.2 AA failures found (axe). Automated checks find only some problems
- Opening without a network after the first visit

**Mock, or tested only against something made up:**

- The practice home is not connected to anything
- The Home Assistant connection and TV remote teaching were tested only against the pretend server in `scripts/mock-ha.mjs`
- Personal voice was tested only with computer-made tones, never with a person's speech. How well it understands anyone is **unknown**
- Hindi and Tamil text is **DRAFT**, machine-written, and needs native speakers to check it

**Not tested:** real switches, eye trackers, TalkBack, VoiceOver or NVDA, real phones, infrared blasters, or locks.

**Not built yet:** brightness, curtains with a stop button, setup backup, listening without pressing a button, more languages, and an Android app. See the [ranked list](docs/mvp/03-solution.md).

### Good to know

- **The microphone needs a secure page**: `localhost` or `https`. On a plain `http` home address, everything except personal voice works.
- **The access key is stored in the browser on that device.** Use a separate Home Assistant user without administrator rights.
- If the Wi-Fi, the hub or the power fails, the app cannot control anything. Keep a key and ordinary switches within a helper's reach. This is not a way to call for help.

### How it was thought through

[1. Problem](docs/mvp/01-problem.md) · [2. What exists](docs/mvp/02-landscape.md) · [3. Solution](docs/mvp/03-solution.md) · [4. Build notes](docs/mvp/04-build.md) · [5. Design](docs/mvp/05-design.md)

More screens: [lights](docs/screenshots/lights.png) · [TV](docs/screenshots/tv.png) · [settings](docs/screenshots/settings.png) · [how I press](docs/screenshots/how-i-press.png) · [teaching a phrase](docs/screenshots/teach.png) · [look and stay](docs/screenshots/dwell.png) · [connect my home](docs/screenshots/setup.png) · [home not answering](docs/screenshots/not-answering.png) · [Tamil, dark](docs/screenshots/home-tamil-dark.png) · [high contrast](docs/screenshots/high-contrast.png)

## At a glance

| Metric | Value |
|---|---|
| Problems solved | 6 |
| Highest priority | 100/125 |
| Average severity / reach / feasibility | 3.8 / 4.5 / 4.0 (out of 5) |
| How well existing tools cover it | 2.8/5 on average (lower = bigger gap) |
| People it serves | Quadriplegia, ALS/MND, Motor disability, Dysarthria, Blind |
| India-specific problems | 0 of 6 |
| Estimated effort for v1 | S |
| Problems backed by published sources | 3 of 6 (4 citations) |

## Who it is for

A man with ALS in a flat in Chennai using gaze or a single switch, whose family set up a few smart plugs and an IR blaster.

## The one job it must do flawlessly

Control lights, fan, TV and door independently with his access method.

## Version 1

- Large-button scanning dashboard blueprint
- Switch and gaze friendly Lovelace theme
- IR/TV control presets
- Safe routines
- Setup guide

**Also proposed for related problems** (candidates for later versions):

- Per-user fine-tuned Whisper or Vosk model for Assist
- Large-button dashboard and switch-scan control
- Setup guide for carers
- Audit companion app and onboarding with TalkBack and fix unlabeled controls
- Accessible device pairing flow notes for Matter/Zigbee
- Voice-first quick actions
- Accessibility test checklist in CI

**Deliberately not in v1:**

- Custom hardware

## Usability bar (non-negotiable)

- Offline LAN
- Large targets
- Works on low-cost hub

## How we will know it works

Success is measured with real users, not demos:

- User controls 5 devices unaided in session 1
- Setup under 2 hours by a family member

## Why people will use it

It is free and uses cheap consumer parts, unlike specialist environmental control units.

## What exists today, and the gap

| Problem | Best existing solution | Covers it | What is still missing |
|---|---|---:|---|
| SMS-043 Environmental control systems cost too much | Possum/Tecla (paid), Alexa routines, AsTeRICS Grid with Home Assistant/openHAB | 3/5 | Accessible dashboard and presets. |
| SMS-044 Smart home apps unusable with eye gaze or scanning | Grid 3 environment control, Tecla, AsTeRICS Grid + Home Assistant | 3/5 | Large-button universal control surface. |
| SMS-086 TV and streaming control without hands | IR blasters (Broadlink), Alexa/Google voice, Home Assistant | 3/5 | Switch/gaze TV control. |
| MKT-042 Smart home voice control excludes people with atypical speech | Home Assistant Assist (local voice, Whisper/Piper); Alexa and Google Assistant (cloud) | 3/5 | Personalised ASR for atypical speech and carer-friendly setup. |
| SMS-046 Smart speakers cannot understand impaired voices | Alexa/Google Home; Voiceitt-Alexa (US English); Project Relate | 2/5 | Cloud assistants cannot be customised. |
| BLD-051 Smart home devices and apps | Amazon Alexa and Google Home apps (TalkBack works, setup partly visual), Home Assistant (open source), Matter | 3/5 | Visual pairing and fragmented per-brand apps. |

We only build where a real gap remains. If you know a free, working solution we missed, please open an issue: we would rather point people to it than duplicate it.

## Problems this project solves

Each row is also an open issue you can pick up.

| ID | Problem | Group | Severity | Reach | Feasibility | Priority | Existing solution covers it | Verdict |
|---|---|---|---:|---:|---:|---:|---:|---|
| [SMS-043](docs/problems/SMS-043.md) | Environmental control systems cost too much | Quadriplegia | 5/5 | 5/5 | 4/5 | **100**/125 | 3/5 | Upstream contribution |
| [SMS-044](docs/problems/SMS-044.md) | Smart home apps unusable with eye gaze or scanning | ALS/MND | 4/5 | 4/5 | 5/5 | **80**/125 | 3/5 | Upstream contribution |
| [SMS-086](docs/problems/SMS-086.md) | TV and streaming control without hands | Quadriplegia | 3/5 | 5/5 | 5/5 | **75**/125 | 3/5 | Upstream contribution |
| [MKT-042](docs/problems/MKT-042.md) | Smart home voice control excludes people with atypical speech | Motor disability | 4/5 | 4/5 | 4/5 | **64**/125 | 3/5 | Upstream contribution |
| [SMS-046](docs/problems/SMS-046.md) | Smart speakers cannot understand impaired voices | Dysarthria | 4/5 | 5/5 | 3/5 | **60**/125 | 2/5 | Upstream contribution |
| [BLD-051](docs/problems/BLD-051.md) | Smart home devices and apps | Blind | 3/5 | 4/5 | 3/5 | **36**/125 | 3/5 | Upstream contribution |

Scores are 1 to 5 and are researcher judgements, not measurements. Priority = severity x reach x feasibility (max 125).

## How it reaches people

Home Assistant community, ALS associations

## Technical direction

Home Assistant dashboards, ESPHome, Broadlink, AsTeRICS Grid

**Builds on or contributes to:**

- Home Assistant
- AsTeRICS Grid
- ESPHome
- Whisper
- Vosk
- Home Assistant core, frontend and Android companion app

## Risks

Smart-home hardware is sparse and uneven in India.

## Validate with

ALS and quadriplegia users, family installers

## Citations

1. <https://www.who.int/news-room/releases/16-05-2022-almost-one-billion-children-and-adults-with-disabilities-and-older-persons-in-need-of-assistive-technology-denied-access--according-to-new-report>
2. <https://github.com/astericsgridfree/astericsgridfree.github.io>
3. <https://research.google/blog/project-euphonias-personalized-speech-recognition-for-non-standard-speech/>
4. <https://afb.org/appliance-accessibility-design-features-support-blind-low-vision-users>

Market context for assistive technology (prices, market sizes, WHO access figures) is in the hub: [market-context.md](https://github.com/tarun-km/opensource-arena/blob/main/research/market-context.md).

## Contributing

Everyone is welcome: fork this repo, create your own branch, and send a pull request. I am open to changes to anything here, including the scope and the design, as long as it serves the people this is for. If you live with the disability this project serves, your feedback matters most. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## Disclaimer

This project is an early prototype. The problem statements were researched with AI-assisted web research; unsourced entries and verdicts about existing tools are researcher judgement and may be wrong. It is not a medical device or an emergency service, and nothing here should be relied on for health or safety until it has been tested with real users and qualified professionals. Product names mentioned belong to their owners. Full disclaimer: [ABOUT.md](ABOUT.md#disclaimer-these-projects-belong-to-everyone).

## Licence

[MIT](LICENSE). Free for everyone, forever.
