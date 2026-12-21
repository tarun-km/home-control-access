# Setup guide for carers

This guide sets up the Home Control Access v1 slice on Home Assistant: a big-button dashboard for lights, a fan, a TV and the front door, controlled by switch, eye gaze or a single button. Aim: one family member, under 2 hours.

Everything runs on your own network (LAN). No cloud account is needed for the dashboard itself.

## What you need

- A computer on the same network as the house, to set things up.
- Home Assistant running on a small box or Raspberry Pi (it must stay on).
- Smart plugs or bulbs that Home Assistant can see (any integration).
- A Broadlink IR blaster (or another IR blaster Home Assistant supports) for the TV.
- Optional: a smart lock for the front door.

## Step 1: Add the package (scripts and safe routines)

1. Copy `packages/home_control_access.yaml` into your Home Assistant `config/packages/` folder. Create the folder if it does not exist.
2. In `configuration.yaml`, add (or merge into an existing `homeassistant:` section):

   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```

3. Check the configuration (Settings > System > Repairs, or Developer tools > YAML > Check configuration), then restart Home Assistant.

## Step 2: Rename the example entities

The package and dashboard use example names. Change them to your own devices:

| Example | Replace with |
|---|---|
| `light.living_room`, `light.bedroom` | your lights (Settings > Devices & services > Entities) |
| `fan.bedroom_fan` | your fan |
| `lock.front_door` | your smart lock (remove the door buttons if you have no lock) |
| `remote.broadlink_ir` | your IR blaster |

Rename in two places: `packages/home_control_access.yaml` and `dashboards/home_control_access.yaml`. Then check the configuration and restart again.

## Step 3: Teach the TV remote commands

The TV buttons send IR codes learned from the real remote. Do this once, for each button:

1. In Developer tools > Actions, run `remote.learn_command` with your IR blaster as the entity, a device name `tv`, and the command name (`power`, `volume_up`, `volume_down`, `mute`, `hdmi1`).
2. Point the TV remote at the blaster and press the button when Home Assistant asks.
3. Check each button on the dashboard (Step 4) against the real TV.

Keep the command names exactly as listed. The package uses these names.

## Step 4: Add the dashboard

1. Settings > Dashboards > Add dashboard > New dashboard from scratch. Name it **Home Control Access**. Set the URL to `home-control-access`.
2. Open the dashboard, then choose Edit dashboard. From the top-right menu, pick Raw configuration editor.
3. Replace the content with `dashboards/home_control_access.yaml`. Save.

Each screen has at most six large buttons. Hold and double-tap do nothing, on purpose, so a long dwell or a double press cannot trigger anything by mistake.

## Step 5: Add the high-contrast theme (optional)

1. Copy `themes/switch_gaze.yaml` into your `config/themes/` folder.
2. In `configuration.yaml`, add:

   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```

3. Restart, then choose the **switch_gaze** theme in your profile.

## Step 6: Connect the access method

- **Switch scanning:** on Android, use Switch Access (Accessibility settings). On iPhone or iPad, use Switch Control. Set the scan to highlight one button at a time, and use the Back button on each screen to return home.
- **Eye gaze:** use the phone's or tablet's built-in dwell or gaze support if available, or the access software you already use (for example AsTeRICS Grid). Make the dwell time long enough to avoid accidental presses.
- Test with the user, not only with a carer's hand. Check that each button works with the access method they will use.

## Safety

- **Unlocking the door** asks for confirmation every time.
- **Leave home** turns off the lights and fan and locks the front door, after confirmation. It does not unlock the door and does not press the TV power button.
- Locking is immediate and needs no confirmation.
- If the Home Assistant box or the Wi-Fi goes down, the dashboard stops working. Physical switches, the door key and the lock's own keypad still work. Keep a key with a trusted person.
- This is not an emergency service. Do not rely on it to call for help or to handle a fire, a fall or a medical emergency. Keep a phone with emergency calling within reach.

## Checking the setup

Before you hand it over, test these with the person who will use it:

- [ ] Each light turns on and off from the Lights screen.
- [ ] The fan turns on and changes speed from the Fan screen.
- [ ] TV power, volume and mute work with the real TV.
- [ ] Locking the door works. Unlocking asks first and works after confirmation.
- [ ] Leave home asks first, then turns off the lights and fan and locks the door.
- [ ] Every screen has a Back button that returns home.
- [ ] The person controls five devices on their own in one session.

## Known limits (v1)

- Setup needs a family member or carer, and some technical comfort with Home Assistant.
- TV control works only with IR. TV models with Wi-Fi or Bluetooth-only remotes need a different integration.
- Voice control for atypical speech is not in this slice.
- Entity names and icons may need small tweaks for your devices.
- Nothing here has been tested with real users yet. Please tell us what works and what does not, by opening an issue on this repo.
