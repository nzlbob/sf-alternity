import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateArmorMitigation,
  classifyArmorFormula,
  registerAlternityArmorProtection
} from "../modules/alternity-armor-protection.js";

test("classifies signed numeric formulas as fixed modifiers", () => {
  assert.deepEqual(classifyArmorFormula(" +2 "), {
    kind: "fixed",
    additive: true,
    formula: "+2",
    value: 2
  });
  assert.equal(classifyArmorFormula(""), null);
});

test("keeps constants inside dice formulas", () => {
  assert.deepEqual(classifyArmorFormula("1d6+2"), {
    kind: "roll",
    additive: false,
    formula: "1d6+2"
  });
});

test("adds native, signed terms, and only the selected best unsigned term", () => {
  const mitigation = calculateArmorMitigation(3, {
    bestProtection: { effectiveTotal: 7 },
    additiveTotal: 4
  });

  assert.equal(mitigation, 14);
});

test("clamps the final mitigation to zero", () => {
  assert.equal(calculateArmorMitigation(1, {
    bestProtection: { effectiveTotal: 0 },
    additiveTotal: -2
  }), 0);
});

test("uses the clamped effective armour roll while retaining signed fixed modifiers", () => {
  assert.equal(calculateArmorMitigation(5, {
    bestProtection: { effectiveTotal: 0 },
    additiveTotal: -2
  }), 3);
});

test("damage wrapper adds native and signed protection to only the best unsigned term", async () => {
  class TestActor {
    constructor(items = null) {
      this.type = "character";
      this.name = "Defender";
      this.items = items ?? [
        createArmor("Fixed armour", "+2"),
        createArmor("Rolled armour A", "1d6+2"),
        createArmor("Rolled armour B", "1d6+3")
      ];
    }

    async _applyActorDamage(damage) {
      return this.getDamageMitigationForDamageType("fire", damage);
    }

    getDamageMitigationForDamageType() {
      return 3;
    }

    getRollData() {
      return {};
    }

    isImmuneToDamageType() {
      return false;
    }
  }

  const totals = new Map([
    ["1d6+2", 5],
    ["1d6+3", 7]
  ]);
  let armorProtectionEnabled = true;
  globalThis.Hooks = { on() {} };
  globalThis.game = {
    sfrpg: { documents: { ActorSFRPG: TestActor } },
    settings: {
      get: (namespace, key) => namespace === "sf-alternity" && key === "enableArmorDamageReduction"
        ? armorProtectionEnabled
        : "publicroll"
    },
    i18n: {
      format: (key, data) => key === "SFA.ArmorProtection.ClampedRoll"
        ? `${data.armor} (rolled ${data.raw}, effective ${data.effective})`
        : key,
      localize: key => key
    }
  };
  globalThis.CONFIG = { sounds: { dice: "dice.ogg" } };
  globalThis.CONST = { CHAT_MESSAGE_STYLES: { OTHER: 0 } };
  globalThis.ui = { notifications: { warn() {} } };
  globalThis.foundry = {
    utils: {
      escapeHTML: value => value,
      getProperty: (object, path) => path.split(".").reduce((value, key) => value?.[key], object)
    }
  };
  globalThis.Roll = {
    create(formula) {
      return {
        total: totals.get(formula),
        async evaluate() {},
        async render() {
          return formula;
        }
      };
    }
  };
  const chatMessages = [];
  globalThis.ChatMessage = {
    getSpeaker: () => ({}),
    create: async data => {
      chatMessages.push(data);
      return {};
    }
  };

  registerAlternityArmorProtection();
  const mitigation = await new TestActor()._applyActorDamage({
    isHealing: false,
    damageTypes: ["fire"]
  });

  assert.equal(mitigation, 12);
  assert.equal(chatMessages.length, 3);
  assert.ok(chatMessages.every(message => message.style === 0));
  assert.ok(chatMessages.every(message => !Object.hasOwn(message, "type")));

  armorProtectionEnabled = false;
  assert.equal(await new TestActor()._applyActorDamage({
    isHealing: false,
    damageTypes: ["fire"]
  }), 3);
  assert.equal(chatMessages.length, 3);

  armorProtectionEnabled = true;
  totals.set("1d6+2", -3);
  totals.set("1d6+3", -1);
  const clampedMitigation = await new TestActor()._applyActorDamage({
    isHealing: false,
    damageTypes: ["fire"]
  });

  assert.equal(clampedMitigation, 5);
  assert.match(chatMessages.at(-1).content, /Rolled armour A \(rolled -3, effective \+0\)/);

  totals.set("1d6", 4);
  totals.set("+1d6-5", -3);
  totals.set("-1d4", -2);
  const mixedMitigation = await new TestActor([
    createArmor("Unsigned constant", "6"),
    createArmor("Unsigned roll", "1d6"),
    createArmor("Positive additive roll", "+1d6-5"),
    createArmor("Negative additive roll", "-1d4"),
    createArmor("Positive additive constant", "+2")
  ])._applyActorDamage({
    isHealing: false,
    damageTypes: ["fire"]
  });

  assert.equal(mixedMitigation, 9);
  assert.match(chatMessages.at(-1).content, /Unsigned constant \(\+6\)/);
  assert.match(chatMessages.at(-1).content, /Positive additive roll \(rolled -3, effective \+0\)/);
  assert.match(chatMessages.at(-1).content, /Negative additive roll \(-2\)/);
});

function createArmor(name, formula) {
  return {
    name,
    type: "equipment",
    system: {
      equipped: true,
      armor: { type: "light" }
    },
    flags: {
      "sf-alternity": {
        armor: {
          fire: { formula }
        }
      }
    }
  };
}
