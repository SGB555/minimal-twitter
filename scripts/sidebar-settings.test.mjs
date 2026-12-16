import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  allSettingsKeys,
  defaultPreferences,
  KeyCallsButton,
  KeyCreatorStudioButton,
  KeyFollowButton,
  KeyMoneyButton,
  KeyMoreButton,
} from "../storage-keys.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("new left-navigation keys are registered and default to on", () => {
  const newKeys = [
    KeyFollowButton,
    KeyCallsButton,
    KeyMoneyButton,
    KeyCreatorStudioButton,
    KeyMoreButton,
  ];

  for (const key of newKeys) {
    assert.ok(allSettingsKeys.includes(key), `${key} should be in allSettingsKeys`);
    assert.equal(defaultPreferences[key], "on", `${key} should default to "on"`);
  }
});

test("sidebar link keys stay in sync across selectors.js, navigation.js, and css/main.css", () => {
  const selectorsSource = fs.readFileSync(
    path.join(repoRoot, "content-scripts/src/selectors.js"),
    "utf8",
  );
  const navigationSource = fs.readFileSync(
    path.join(repoRoot, "content-scripts/src/modules/options/navigation.js"),
    "utf8",
  );
  const mainCss = fs.readFileSync(path.join(repoRoot, "css/main.css"), "utf8");

  const activeSidebarIds = [
    ...navigationSource.matchAll(/changeSidebarSetting\("([^"]+)"/g),
  ].map((match) => match[1]);

  assert.ok(activeSidebarIds.includes("follow"));
  assert.ok(activeSidebarIds.includes("calls"));
  assert.ok(activeSidebarIds.includes("money"));
  assert.ok(activeSidebarIds.includes("creatorStudio"));
  assert.ok(activeSidebarIds.includes("more"));

  for (const id of activeSidebarIds) {
    assert.match(
      selectorsSource,
      new RegExp(`\\b${id}:\\s`),
      `selectors.sidebarLinks should define "${id}"`,
    );
    assert.ok(
      mainCss.includes(`html[data-app-version]:has(style#mt-style-${id})`),
      `css/main.css should include rewritten-app rule for style#mt-style-${id}`,
    );
  }
});
