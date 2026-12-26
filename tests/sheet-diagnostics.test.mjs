import test from "node:test";
import assert from "node:assert/strict";
import { registerAlternitySheetDiagnostics } from "../modules/alternity-sheet-diagnostics.js";

test("sheet tracing correlates renders, edits and updates without logging their values", t => {
  const hooks = new Map();
  let setting;
  let enabled = false;
  t.mock.method(console, "info", () => {});
  Object.assign(globalThis, {
    Hooks: { on: (event, callback) => hooks.set(event, callback) },
    game: {
      user: { id: "self" },
      settings: { register: (_module, _key, data) => { setting = data; }, get: () => enabled }
    },
    foundry: { utils: { flattenObject: object => object } }
  });
  t.after(() => {
    delete globalThis.Hooks;
    delete globalThis.game;
    delete globalThis.foundry;
  });
  registerAlternitySheetDiagnostics();
  assert.equal(setting.scope, "client");
  assert.equal(setting.default, false);

  const actor = { uuid: "Actor.test", type: "character" };
  const item = { uuid: "Actor.test.Item.test", actor };
  const effect = { uuid: "Actor.test.Item.test.ActiveEffect.test", parent: item };
  const app = { appId: 17, actor };
  const field = {
    value: "PRIVATE EDIT",
    closest() { return this; },
    getAttribute: () => "name"
  };
  const listeners = new Map();
  const root = {
    ownerDocument: { activeElement: field },
    contains: target => target === field,
    addEventListener: (event, callback) => listeners.set(event, callback)
  };
  hooks.get("updateActor")(actor, { name: "PRIVATE NAME" }, {}, "self");
  hooks.get("renderActorSheet")(app, [root]);
  assert.equal(console.info.mock.callCount(), 0);
  assert.equal(listeners.size, 0);

  enabled = true;
  setting.onChange();
  hooks.get("renderActorSheet")(app, [root]);
  listeners.get("select")({ target: field });
  hooks.get("preUpdateActor")(actor, { name: "PRIVATE NAME" }, {}, "self");
  hooks.get("updateActor")(actor, { name: "PRIVATE NAME" }, {}, "self");
  hooks.get("updateItem")(item, { "system.quantity": 42 }, { render: false }, "other");
  hooks.get("updateActiveEffect")(effect, { disabled: true }, {}, "other");
  hooks.get("renderActorSheet")(app, [root]);
  const lines = console.info.mock.calls.map(call => call.arguments[0]);
  const entries = lines.map(line => JSON.parse(line.slice("SF-A Sheet Trace ".length)));
  assert.deepEqual(entries.map(({ event }) => event), [
    "renderActorSheet", "select", "preUpdateActor", "updateActor", "updateItem", "updateActiveEffect", "renderActorSheet"
  ]);
  assert.equal(entries[1].field, "name");
  assert.deepEqual(entries[3].paths, ["name"]);
  assert.equal(entries[3].origin, "local");
  assert.equal(entries[4].origin, "remote");
  assert.equal(entries[4].renderSuppressed, true);
  assert.equal(entries[5].actor, actor.uuid);
  assert.equal(entries[6].focusedField, "name");
  assert.ok(lines.every(line => !line.includes("PRIVATE")));

  for (let i = 0; i < 100; i++) hooks.get("updateActor")(actor, {}, {}, "self");
  assert.equal(console.info.mock.callCount(), 101, "100 entries and one limit notice");
  enabled = false;
  setting.onChange();
  listeners.get("select")({ target: field });
  assert.equal(console.info.mock.callCount(), 101);
  enabled = true;
  setting.onChange();
  hooks.get("updateActor")(actor, {}, {}, "self");
  assert.match(console.info.mock.calls.at(-1).arguments[0], /"entry":1,/);
});
