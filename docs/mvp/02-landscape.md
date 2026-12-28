# Step 2: What already exists

Pages were read on 28 December 2026. "Not confirmed" means we did not find it on a page we could read, not that it is
missing from the product. None of these products were installed or tested by us.

| Product | Features | Does well | Falls short for our user |
|---|---|---|---|
| [AsTeRICS Grid](https://github.com/asterics/Asterics-AAC) (free, AGPL-3.0) | Communication grids. Input by touch, keyboard, single switch or gaze: [hover, scanning, direction and Huffman](https://github.com/asterics/Asterics-AAC/blob/master/docs/documentation_user/09_input-options.md). Smart home by HTTP actions, openHAB or Home Assistant | The widest free choice of input methods. Works in many languages | Each home button is [built by hand from a web address](https://github.com/asterics/Asterics-AAC/blob/master/docs/documentation_user/tutorials/01_http-action-tutorials.md). We found no Home Assistant guide in its user docs. Browsers block a secure page from calling plain-http devices |
| [Tecla](https://gettecla.com/pages/faq) (paid) | Uses a wheelchair joystick, sip-and-puff or button to drive phones and computers. Home control through IFTTT and Logitech Harmony | Real hardware for many kinds of switch. Up to eight Bluetooth devices | tecla-e listed at US$499, switch kit [from US$669](https://gettecla.com). TV control needs an extra hub |
| [Home Assistant](https://www.home-assistant.io/voice_control/) (free) | Joins many brands on the local network. Dashboards, automations, and local voice (Assist) with custom sentences. Voice languages include Hindi and Tamil | Local, huge device support, a real API | Screen-reader users report [mouse-only menus and controls with no keyboard path](https://community.home-assistant.io/t/wth-isnt-it-more-accessible/808727). No built-in scanning or dwell found |
| [Voiceitt](https://www.voiceitt.com/faq) (paid) | Speech recognition trained on the user's voice, with links to smart assistants | Made for atypical speech | US$49.99 a month or US$600 a year. English only. Needs the internet and at least 50 recordings |
| [Android Switch Access](https://support.google.com/accessibility/android/answer/6122836) (free) | Scans any Android app with one or more switches | Already on the phone, works everywhere | Scans every item on the screen, so an ordinary smart-home app takes many steps per action |
| [Tobii Dynavox EyeR](https://us.tobiidynavox.com/products/eyer) (paid) | Infrared dongle for Windows devices: doors, lights, beds, air conditioners, TVs | Works with gaze software for IR devices | Extra hardware for a Windows device. Price not confirmed |
| [Smartbox Grid devices](https://www.zyteq.com.au/products/eye_gaze/evo-eye-gaze) (paid) | Dedicated gaze devices with infrared, and Z-Wave on one model | One supported package. The ALS builder above used Grid 3 with Home Assistant | One reseller lists the Grid Pad 13 with gaze at $18,775 (Australian site). Current Grid 3 smart-home features not confirmed |

## What this tells us

1. The inputs are solved, and the home connection is solved. What is missing is the **ready-made screen between them**.
2. Nothing we found that is free combines scanning, dwell, personal voice and home control with a setup a family can do.
3. Most tools say "done" when a command is *sent*. A person who cannot walk over to check needs to know if it *worked*.
