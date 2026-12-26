import test from "node:test";
import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { MODULE_ID, NEW_ALTERNITY_SKILLS, SETTING_KEYS } from "../modules/alternity-constants.js";

test("crew actor updates persist only changed base speeds without re-entering the refresh", async t => {
  const hooks = new Map();
  Object.assign(globalThis, {
    Hooks: { on: (name, hook) => hooks.set(name, hook), once() {} },
    game: {
      user: { id: "pilot-owner" },
      settings: { get: (_module, key) => key === SETTING_KEYS.enableOverlay ? true : undefined }
    },
    foundry: { utils: { deepClone: structuredClone, isEmpty: object => Object.keys(object).length === 0 } }
  });
  t.after(() => {
    delete globalThis.Hooks;
    delete globalThis.game;
    delete globalThis.foundry;
  });
  await import("../modules/sf-alternity.js");
  const updateActor = hooks.get("updateActor");
  const sourceSpeed = {
    land: { base: 30 }, swimming: { base: 10 }, flying: { base: 70 },
    burrowing: { base: 5 }, climbing: { base: 10 }
  };
  const writes = [];
  const actor = {
    type: "npc2",
    items: [],
    getFlag: () => undefined,
    system: {
      abilities: { dex: { value: 12 }, str: { value: 8 }, con: { mod: 0 }, wis: { mod: 0 } },
      attributes: { speed: { land: { base: 35, value: 25, tooltip: ["Armor"] } } },
      skills: NEW_ALTERNITY_SKILLS,
      toObject: () => ({ attributes: { speed: structuredClone(sourceSpeed) } })
    },
    async update(changes, options) {
      writes.push(changes);
      assert.ok(writes.length <= 4, "unexpected recursive actor write");
      for (const [path, value] of Object.entries(changes)) {
        if (path.startsWith("system.attributes.speed.")) sourceSpeed[path.split(".")[3]].base = value;
      }
      updateActor(actor, changes, options, game.user.id);
    }
  };

  updateActor(actor, { name: "Pilot" }, {}, "other-client");
  await setImmediate();
  assert.equal(writes.length, 1, "the remote update does not write movement speeds");

  updateActor(actor, { name: "Pilot" }, {}, game.user.id);
  await setImmediate();
  assert.deepEqual(writes[1], { "system.attributes.speed.land.base": 35 });
  assert.equal(writes.length, 3, "the speed write does not trigger another skill refresh");

  updateActor(actor, { name: "Pilot renamed" }, {}, game.user.id);
  await setImmediate();
  assert.equal(writes.length, 4, "matching stored bases do not cause another speed write");
  assert.equal(actor.system.attributes.speed.land.value, 25);
});

test("skill-rank backups replace stale keys without causing another actor refresh", async t => {
  globalThis.Hooks = { once() {}, on() {} };
  t.after(() => { delete globalThis.Hooks; });
  const { backupActorSkillRanks } = await import("../modules/sf-alternity.js");
  const backupPath = `flags.${MODULE_ID}.skillRankBackup`;
  let stored = { actorLevel: 2, ranks: { acr: 1, removedSkill: 0 }, capturedAt: 1 };
  const writes = [];
  const actor = {
    type: "character",
    system: {
      details: { level: { value: 2 } },
      skills: { acr: { ranks: 1 }, addedSkill: { ranks: 0 } }
    },
    getFlag: () => stored,
    async update(changes, options) {
      writes.push({ changes, options });
      const { ranks, ...metadata } = changes[backupPath];
      stored = { ...stored, ...metadata, ranks: { ...stored.ranks } };
      for (const [key, value] of Object.entries(ranks)) {
        if (key.startsWith("-=")) delete stored.ranks[key.slice(2)];
        else stored.ranks[key] = value;
      }
    }
  };

  await backupActorSkillRanks(actor, { force: true });
  assert.deepEqual(stored.ranks, { acr: 1, addedSkill: 0 });
  assert.deepEqual(writes[0].options, { render: false, [MODULE_ID]: { skipAlternityRefresh: true } });
  const capturedAt = stored.capturedAt;
  await backupActorSkillRanks(actor, { force: true });
  assert.equal(writes.length, 1);
  assert.equal(stored.capturedAt, capturedAt);

  actor.system.skills.acr.ranks = 2;
  await backupActorSkillRanks(actor, { force: true });
  assert.equal(writes.length, 2);
  assert.equal(stored.ranks.acr, 2);
});
