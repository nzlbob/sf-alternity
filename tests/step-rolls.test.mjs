import test from "node:test";
import assert from "node:assert/strict";
import { registerAlternityStepRollHook } from "../modules/alternity-step-rolls.js";

test("explicit step suffixes preserve flat bonuses on chat and tagged rolls", (t) => {
  let beforeRoll;
  let enabled = true;
  const dice = { d20Roll: options => options, createRoll: options => options };
  globalThis.game = { system: { id: "sfrpg" }, sfrpg: { dice }, settings: { get: () => enabled } };
  globalThis.Hooks = { on: (name, callback) => {
    if (name === "onBeforeRoll") beforeRoll = callback;
  } };
  t.after(() => {
    delete globalThis.game;
    delete globalThis.Hooks;
  });
  registerAlternityStepRollHook();

  function prepare(formula, data = {}) {
    const roll = { formula, data };
    beforeRoll(roll);
    return roll.formula;
  }

  assert.equal(prepare("1d20+2 s2"), "1d20+2 + 1d6");
  assert.equal(prepare("1d20+2 s-2"), "1d20+2 - 1d6");
  assert.equal(prepare("1d20+2 s0"), "1d20+2");
  assert.equal(prepare("s-6"), "-2d20");
  assert.equal(prepare("1d20[skill s2] + @s2"), "1d20[skill s2] + @s2");
  assert.equal(prepare("1d20+2"), "1d20+2");
  const tagged = dice.d20Roll({});
  assert.equal(prepare("1d20+2 s+3", tagged), "1d20+2 + 1d8");
  assert.equal(prepare("1d20+2", tagged), "1d20 + 1d6");
  enabled = false;
  assert.equal(prepare("1d20+2 s2"), "1d20+2 s2");
});
