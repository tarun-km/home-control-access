# Step 1: The problem

Problem IDs: SMS-043, SMS-044, SMS-086, MKT-042, SMS-046, BLD-051.

## In plain words

I cannot use my hands, so I cannot switch on my own light, slow the fan, change the channel or lock my door.
The equipment made for me costs more than my family can pay. The cheap smart plugs we did buy come with apps full of
tiny buttons that my switch or eye tracker cannot hit, and voice assistants do not understand my speech.
So I wait for someone to come, many times a day, for things that take one second.
I want one screen that works the way I work, on a phone we already own, even when the internet is down.

**The job:** control lights, fan, TV and door independently, with whatever input the person has.

**First user:** a man with ALS in a flat in Chennai who uses eye gaze or one switch. His family set up a few smart plugs
and an infrared (IR) blaster.

## What is evidence and what is assumption

- WHO and UNICEF report that nearly 1 billion people who need assistive products are denied access
  ([2022 report](https://www.who.int/news-room/releases/16-05-2022-almost-one-billion-children-and-adults-with-disabilities-and-older-persons-in-need-of-assistive-technology-denied-access--according-to-new-report)).
- One person with ALS [built his own gaze control](https://community.home-assistant.io/t/hass-gives-control-back-to-als-patient/192164)
  on Home Assistant. That shows it is possible, and that it took soldering and scripting.
- SMS-044, SMS-086 and MKT-042 have no published source in our catalogue. They rest on domain knowledge and still need
  checking with people who live this.

## Related problems for the same people

| # | Problem | In the MVP? |
|---:|---|---|
| 1 | Turning lights and plugs on and off | Yes |
| 2 | Fan speed and air-conditioner temperature | Yes |
| 3 | TV power, volume, channel and menus | Yes |
| 4 | Locking the door, and unlocking it without accidents | Yes |
| 5 | Doing several things at once, such as "good night" | Yes |
| 6 | Speech that voice assistants do not understand | Yes, a small set of phrases taught in the user's own voice |
| 7 | Controls a screen reader cannot name | Yes |
| 8 | Accidental or repeated presses from tremor or spasm | Yes |
| 9 | Family members who cannot follow a technical setup | Partly: a setup screen, but Home Assistant itself is still needed |
| 10 | Apps only in English | Partly: Hindi and Tamil as drafts |
| 11 | Seeing who is at the door | No |
| 12 | Adjusting a powered bed or recliner | No: needs a safety review first |
| 13 | Calling a carer in the next room | No: see [Home Alert Hub](https://github.com/tarun-km/home-alert-hub) |
| 14 | Answering phone calls hands-free | No: see [Voice-Free Calling](https://github.com/tarun-km/voice-free-calling) |
| 15 | Power cuts: what still works, and what state things return to | No |
