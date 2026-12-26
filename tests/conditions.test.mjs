import test from "node:test";
import assert from "node:assert/strict";
import { registerAlternityConditionPatch } from "../modules/alternity-conditions.js";
import { ALTERNITY_CONDITION_OVERRIDES } from "../modules/alternity-constants.js";

const proneUuid = "Compendium.sf-alternity.sfa_items.Item.XeRGqHVtcZ7vsgJ0";

function setup(t, resolveSource) {
  const calls = [];
  const warnings = [];
  let overlay = true;
  const source = {
    documentName: "Item",
    type: "effect",
    system: { slug: "prone" },
    toObject: () => ({ name: "SF-A Prone", system: { slug: "prone" }, _stats: { compendiumSource: null } })
  };
  class Actor {
    setCondition(condition, enabled) {
      calls.push(["native", condition, enabled]);
      return enabled;
    }
    _isStatusEffect() { return true; }
    getCondition() { return this.condition; }
    async createEmbeddedDocuments(type, [data]) {
      calls.push(["create", type, data]);
      return [this.condition = { name: data.name }];
    }
    async _updateActorCondition(...args) { calls.push(["update", ...args]); }
    getActiveTokens(linked) {
      assert.equal(linked, true);
      return [{ _onApplyStatusEffect: (...args) => calls.push(["token", ...args]) }];
    }
  }
  const globals = {
    CONFIG: { Actor: { documentClass: Actor } },
    foundry: { utils: { fromUuid: uuid => {
      calls.push(["load", uuid]);
      return resolveSource ? resolveSource() : source;
    } } },
    game: { settings: { get: () => overlay }, i18n: { format: (key, data) => [key, data.condition] } },
    Hooks: { callAll: (name, payload) => calls.push(["hook", name, payload]) },
    ui: { notifications: { warn: message => warnings.push(message) } }
  };
  Object.assign(globalThis, globals);
  t.after(() => {
    for (const key of Object.keys(globals)) delete globalThis[key];
  });
  registerAlternityConditionPatch();
  return { actor: new Actor(), calls, warnings, disable: () => { overlay = false; } };
}

test("new Prone uses the SF-A item while preserving the Starfinder condition lifecycle", async t => {
  const { actor, calls } = setup(t);
  assert.equal(await actor.setCondition("prone", true), true);
  assert.deepEqual(calls, [
    ["load", proneUuid],
    ["create", "Item", { name: "SF-A Prone", system: { slug: "prone" }, _stats: { compendiumSource: proneUuid } }],
    ["update", "prone", true],
    ["hook", "onActorSetCondition", { actor, item: actor.condition, conditionName: "prone", enabled: true }],
    ["token", "prone", true]
  ]);
});

test("Dodge I replaces Cowering and embeds with a removable native condition slug", async t => {
  const uuid = "Compendium.sf-alternity.sfa_items.Item.dedyugYXPmpkn73V";
  const { actor, calls } = setup(t, () => ({
    documentName: "Item",
    type: "effect",
    system: { slug: "" },
    toObject: () => ({ name: "Dodge I", system: { slug: "" }, _stats: {} })
  }));
  await actor.setCondition("cowering", true);
  await actor.setCondition("cowering", false);
  assert.deepEqual(calls[0], ["load", uuid]);
  assert.deepEqual(calls[1], ["create", "Item", {
    name: "Dodge I", system: { slug: "cowering" }, _stats: { compendiumSource: uuid }
  }]);
  assert.deepEqual(calls.at(-1), ["native", "cowering", false]);
});

test("adding another native status to the registry is enough to use its override", async t => {
  const uuid = "Compendium.sf-alternity.sfa_items.Item.testShaken";
  ALTERNITY_CONDITION_OVERRIDES.set("shaken", uuid);
  t.after(() => ALTERNITY_CONDITION_OVERRIDES.delete("shaken"));
  const { actor, calls } = setup(t, () => ({
    documentName: "Item",
    type: "effect",
    system: { slug: "shaken" },
    toObject: () => ({ name: "SF-A Shaken", system: { slug: "shaken" }, _stats: {} })
  }));
  await actor.setCondition("shaken", true);
  assert.equal(actor.condition.name, "SF-A Shaken");
  assert.deepEqual(calls[0], ["load", uuid]);
});

test("existing Prone, removal, other conditions, and disabled overlay stay native", async t => {
  const { actor, calls, disable } = setup(t);
  const existing = actor.condition = { name: "Native Prone" };
  await actor.setCondition("prone", true);
  assert.equal(actor.condition, existing);
  await actor.setCondition("prone", false);
  await actor.setCondition("shaken", true);
  delete actor.condition;
  disable();
  await actor.setCondition("prone", true);
  assert.deepEqual(calls, [
    ["native", "prone", true],
    ["native", "prone", false],
    ["native", "shaken", true],
    ["native", "prone", true]
  ]);
});

test("unreadable and missing SF-A Prone fall back to native with one warning", async t => {
  let attempts = 0;
  const { actor, calls, warnings } = setup(t, async () => {
    if (++attempts === 1) throw new Error("Permission denied");
    return null;
  });
  t.mock.method(console, "warn", () => {});
  await actor.setCondition("prone", true);
  await actor.setCondition("prone", true);
  assert.deepEqual(calls, [
    ["load", proneUuid], ["native", "prone", true],
    ["load", proneUuid], ["native", "prone", true]
  ]);
  assert.deepEqual(warnings, [["SFA.Conditions.NativeFallback", "prone"]]);
});

test("a rejected item creation does not mark the actor or token Prone", async t => {
  const { actor, calls } = setup(t);
  actor.createEmbeddedDocuments = async () => [];
  await assert.rejects(actor.setCondition("prone", true), /SFA\.Conditions\.CreationFailed/);
  assert.deepEqual(calls, [["load", proneUuid]]);
});
