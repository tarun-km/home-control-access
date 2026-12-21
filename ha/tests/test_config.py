"""Checks for the Home Control Access v1 Home Assistant files.

Run from the repo root:  python -m unittest discover -s ha/tests -v
Needs PyYAML.
"""

import pathlib
import unittest

import yaml

HA = pathlib.Path(__file__).resolve().parents[1]
PACKAGE = HA / "packages" / "home_control_access.yaml"
DASHBOARD = HA / "dashboards" / "home_control_access.yaml"
THEME = HA / "themes" / "switch_gaze.yaml"
HOME_PATH = "/home-control-access/home"
MAX_BUTTONS_PER_SCREEN = 6  # scanning-friendly limit from the dashboard design rules


def load(path):
    with path.open(encoding="utf-8") as f:
        return yaml.safe_load(f)


def walk_buttons(dashboard):
    """Yield (view_path, card) for every button card in every view."""
    for view in dashboard["views"]:
        for card in view.get("cards", []):
            for inner in card.get("cards", [card]):
                if inner.get("type") == "button":
                    yield view["path"], inner


def walk_actions(node):
    """Yield every action mapping (dict with 'action' or 'perform_action')."""
    if isinstance(node, dict):
        if "action" in node or "perform_action" in node:
            yield node
        for value in node.values():
            yield from walk_actions(value)
    elif isinstance(node, list):
        for item in node:
            yield from walk_actions(item)


class PackageTests(unittest.TestCase):
    def setUp(self):
        self.package = load(PACKAGE)
        self.scripts = self.package["script"]

    def test_expected_scripts_exist(self):
        expected = {
            "fan_toggle", "fan_low", "fan_high",
            "tv_power", "tv_volume_up", "tv_volume_down", "tv_mute", "tv_hdmi1",
            "lights_all_off", "night_mode", "leave_home", "door_lock",
        }
        self.assertEqual(expected - set(self.scripts), set())

    def test_every_script_has_alias_and_sequence(self):
        for name, body in self.scripts.items():
            with self.subTest(script=name):
                self.assertTrue(body.get("alias"), "missing alias")
                self.assertTrue(body.get("sequence"), "missing sequence")

    def test_leave_home_never_unlocks_or_toggles_tv_power(self):
        actions = list(walk_actions(self.scripts["leave_home"]["sequence"]))
        services = {a.get("action") for a in actions}
        self.assertNotIn("lock.unlock", services)
        for a in actions:
            self.assertNotIn("power", str(a.get("data", {})))

    def test_tv_scripts_send_ir_commands_only(self):
        for name, body in self.scripts.items():
            if not name.startswith("tv_"):
                continue
            with self.subTest(script=name):
                for step in body["sequence"]:
                    self.assertEqual(step["action"], "remote.send_command")
                    self.assertEqual(step["data"]["device"], "tv")


class DashboardTests(unittest.TestCase):
    def setUp(self):
        self.dashboard = load(DASHBOARD)
        self.scripts = set(load(PACKAGE)["script"])

    def test_views_have_paths_and_fit_the_scanning_limit(self):
        counts = {}
        for path, _ in walk_buttons(self.dashboard):
            counts[path] = counts.get(path, 0) + 1
        for view in self.dashboard["views"]:
            with self.subTest(view=view["path"]):
                self.assertTrue(view.get("path"))
                self.assertLessEqual(counts.get(view["path"], 0), MAX_BUTTONS_PER_SCREEN)

    def test_every_button_disables_hold_and_double_tap(self):
        for path, card in walk_buttons(self.dashboard):
            with self.subTest(view=path, name=card.get("name")):
                self.assertEqual(card["hold_action"], {"action": "none"})
                self.assertEqual(card["double_tap_action"], {"action": "none"})

    def test_every_button_has_a_tap_action_and_name(self):
        for path, card in walk_buttons(self.dashboard):
            with self.subTest(view=path, name=card.get("name")):
                self.assertTrue(card.get("name"))
                self.assertIn("tap_action", card)

    def test_every_non_home_view_has_back_to_home(self):
        for view in self.dashboard["views"]:
            if view["path"] == "home":
                continue
            with self.subTest(view=view["path"]):
                backs = [
                    c for _, c in walk_buttons({"views": [view]})
                    if c.get("name") == "Back"
                ]
                self.assertEqual(len(backs), 1)
                self.assertEqual(backs[0]["tap_action"]["navigation_path"], HOME_PATH)

    def test_home_navigation_targets_exist(self):
        paths = {v["path"] for v in self.dashboard["views"]}
        for _, card in walk_buttons(self.dashboard):
            action = card["tap_action"]
            if action.get("action") == "navigate":
                target = action["navigation_path"].rsplit("/", 1)[-1]
                with self.subTest(target=action["navigation_path"]):
                    self.assertIn(target, paths)

    def test_script_calls_point_at_existing_scripts(self):
        for _, card in walk_buttons(self.dashboard):
            action = card["tap_action"]
            if action.get("perform_action") == "script.turn_on":
                script_id = action["target"]["entity_id"].split(".", 1)[1]
                with self.subTest(script=script_id):
                    self.assertIn(script_id, self.scripts)

    def test_unlock_always_asks_for_confirmation(self):
        found = False
        for action in walk_actions(self.dashboard):
            if action.get("perform_action") == "lock.unlock":
                found = True
                with self.subTest(action=action):
                    self.assertIn("confirmation", action)
                    self.assertTrue(action["confirmation"]["text"])
        self.assertTrue(found, "expected a door unlock action on the dashboard")

    def test_leave_home_asks_for_confirmation(self):
        for _, card in walk_buttons(self.dashboard):
            action = card["tap_action"]
            if action.get("perform_action") == "script.turn_on" and \
                    action["target"]["entity_id"] == "script.leave_home":
                self.assertIn("confirmation", action)
                return
        self.fail("leave_home button not found")


class ThemeTests(unittest.TestCase):
    def test_theme_defines_high_contrast_colours(self):
        theme = load(THEME)["switch_gaze"]
        self.assertEqual(theme["primary-background-color"], "#000000")
        self.assertEqual(theme["primary-text-color"], "#ffffff")
        for key in ("ha-card-border-width", "ha-card-border-radius"):
            self.assertIn(key, theme)


if __name__ == "__main__":
    unittest.main()
