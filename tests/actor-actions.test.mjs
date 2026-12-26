import test from "node:test";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { refreshActorSkillPointTotals } from "../modules/alternity-skill-points.js";
import { applyAlternityActorSheetOverlay } from "../modules/alternity-sheet-overlays.js";

test("refresh persists action counts for characters and NPC2s when only the count changes", async t => {
  const flagPath = "flags.sf-alternity.actions.value";
  Object.assign(globalThis, {
    game: { settings: { get: () => undefined } },
    foundry: { utils: {
      deepClone: structuredClone,
      diffObject: (left, right) => isDeepStrictEqual(left, right) ? {} : { changed: true },
      isEmpty: object => Object.keys(object).length === 0
    } }
  });
  t.after(() => {
    delete globalThis.game;
    delete globalThis.foundry;
  });

  for (const type of ["character", "npc2"]) {
    const flags = new Map();
    const updates = [];
    const actor = {
      type,
      items: [],
      system: { abilities: { con: { mod: 1 }, wis: { mod: 0 } } },
      getFlag: (_scope, key) => flags.get(`flags.sf-alternity.${key}`),
      update(data) {
        updates.push(data);
        for (const [path, value] of Object.entries(data)) flags.set(path, value);
      }
    };

    await refreshActorSkillPointTotals(actor);
    assert.equal(flags.get(flagPath), 1);
    actor.system.abilities.wis.mod = 1;
    await refreshActorSkillPointTotals(actor);
    assert.equal(flags.get(flagPath), 2);
    await refreshActorSkillPointTotals(actor);
    assert.equal(updates.length, 2);
    actor.system.abilities.con.mod = -5;
    await refreshActorSkillPointTotals(actor);
    assert.equal(flags.get(flagPath), 1);
  }
});

test("the character sheet displays Actions instead of CMD", t => {
  Object.assign(globalThis, {
    jQuery: class {},
    foundry: { utils: { deepClone: structuredClone } },
    game: { i18n: { localize: () => "Actions" } }
  });
  t.after(() => {
    delete globalThis.jQuery;
    delete globalThis.foundry;
    delete globalThis.game;
  });

  const label = { textContent: "KAC + 8" };
  const value = { textContent: "18" };
  const field = {
    dataset: { tooltip: "Combat maneuver defense" },
    querySelector: selector => ({
      ".attribute-name": label,
      ".attribute-value > span": value
    })[selector]
  };
  const root = {
    querySelector: selector => selector === ".attribute.cmd" ? field : null,
    querySelectorAll: () => []
  };
  const actor = {
    type: "character",
    items: [],
    system: { abilities: { con: { mod: 0 }, wis: { mod: 0 } }, attributes: { cmd: { value: 18 } } },
    getFlag: () => undefined
  };

  applyAlternityActorSheetOverlay({ actor }, root);
  assert.equal(label.textContent, "Actions");
  assert.equal(value.textContent, "1");
  assert.equal(field.dataset.tooltip, undefined);
  assert.equal(actor.system.attributes.cmd.value, 18);
});

test("the NPC2 Initiative box shows an updated action count without replacing its controls", t => {
  Object.assign(globalThis, {
    jQuery: class {},
    foundry: { utils: { deepClone: structuredClone } },
    game: { i18n: { format: (_key, { count }) => `Actions: ${count}` } }
  });
  t.mock.method(console, "log", () => {});
  t.after(() => {
    delete globalThis.jQuery;
    delete globalThis.foundry;
    delete globalThis.game;
  });

  const initiativeControls = { name: "system.attributes.init.value", value: "4" };
  const children = [initiativeControls];
  const field = {
    dataset: { tooltip: "Initiative" },
    ownerDocument: { createElement: () => ({}) },
    querySelector: selector => children.find(child => `.${child.className}` === selector),
    append: child => children.push(child)
  };
  const root = {
    querySelector: selector => selector === ".attribute.initiative" ? field : null,
    querySelectorAll: () => []
  };
  const actor = {
    type: "npc2",
    items: [],
    system: { abilities: { con: { mod: 0 }, wis: { mod: 0 } } },
    getFlag: () => undefined
  };

  applyAlternityActorSheetOverlay({ actor }, root);
  assert.equal(children[1].textContent, "Actions: 1");
  actor.items.push({ type: "feat", name: "Extra Action" });
  applyAlternityActorSheetOverlay({ actor }, root);
  assert.equal(children.length, 2);
  assert.equal(children[1].textContent, "Actions: 2");
  assert.equal(children[0], initiativeControls);
  assert.equal(initiativeControls.value, "4");
  assert.equal(field.dataset.tooltip, "Initiative");
});
