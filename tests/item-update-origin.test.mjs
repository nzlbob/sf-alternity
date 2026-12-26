import test from "node:test";
import assert from "node:assert/strict";
import { MODULE_ID, SETTING_KEYS } from "../modules/alternity-constants.js";

test("only the item change initiator initializes embedded items and refreshes their actor", async t => {
  const hooks = new Map();
  Object.assign(globalThis, {
    Hooks: { on: (event, callback) => hooks.set(event, callback), once() {} },
    game: {
      user: { id: "player2" },
      settings: { get: (_module, key) => key === SETTING_KEYS.enableOverlay ? true : undefined }
    },
    foundry: { utils: {
      deepClone: structuredClone,
      mergeObject: (defaults, existing) => ({ ...defaults, ...existing }),
      diffObject: (_existing, desired) => desired,
      isEmpty: object => Object.keys(object).length === 0
    } }
  });
  t.after(() => {
    delete globalThis.Hooks;
    delete globalThis.game;
    delete globalThis.foundry;
  });
  await import("../modules/sf-alternity.js");

  const itemWrites = [];
  const actorWrites = [];
  const item = {
    type: "effect",
    actor: {
      type: "npc2",
      items: [],
      system: { abilities: { con: { mod: 0 }, wis: { mod: 0 } } },
      getFlag: () => undefined,
      async update(changes) { actorWrites.push(changes); }
    },
    async update(changes) { itemWrites.push(changes); }
  };
  const changeItem = userId => {
    hooks.get("createItem")(item, {}, userId);
    hooks.get("updateItem")(item, {}, {}, userId);
    hooks.get("deleteItem")(item, {}, userId);
  };

  changeItem("player3");
  assert.equal(itemWrites.length, 0);
  assert.equal(actorWrites.length, 0);

  changeItem("player2");
  assert.equal(itemWrites.length, 1);
  assert.ok(itemWrites[0][`flags.${MODULE_ID}`]);
  assert.equal(actorWrites.length, 3);
});
