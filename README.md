# Home Control Access

> Make Home Assistant and AsTeRICS Grid usable by switch, eye gaze, atypical speech and screen reader, so anyone can control lights, fans and doors on their own.

Part of the **[Open-Source Arena](https://github.com/tarun-km/opensource-arena)**: free, open-source tools that help disabled people live independently. Read [why this exists](ABOUT.md).

Status: **Upstream contribution**: the right move is improving existing open-source projects rather than starting from scratch.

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

This project is at the research and design stage. The problem statements were researched with AI-assisted web research; unsourced entries and verdicts about existing tools are researcher judgement and may be wrong. It is not a medical device or an emergency service, and nothing here should be relied on for health or safety until it has been tested with real users and qualified professionals. Product names mentioned belong to their owners. Full disclaimer: [ABOUT.md](ABOUT.md#disclaimer-these-projects-belong-to-everyone).

## Licence

[MIT](LICENSE). Free for everyone, forever.
