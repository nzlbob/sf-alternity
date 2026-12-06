import {
  ALTERNITY_WEAPON_SKILL_VALUE_AFFECTED,
  MODULE_ID,
  NEW_ALTERNITY_SKILLS,
  SETTING_KEYS,
  isAlternitySkillActor
} from "./alternity-constants.js";
import { SAVE_SKILLS } from "./rules/calculate-alt-base-saves.js";

const WEAPON_SKILL_IDS = new Map(
  Object.entries(ALTERNITY_WEAPON_SKILL_VALUE_AFFECTED).map(([skillId, weaponType]) => [weaponType, skillId])
);

export function registerAlternitySkillRollPatch() {
  const actorPrototype = CONFIG.Actor?.documentClass?.prototype;
  registerActorRollPatch(actorPrototype, "rollSkillCheck", rollAlternitySkillCheck);
  registerActorRollPatch(actorPrototype, "rollAbility", rollAlternityAbilityCheck);
  registerActorRollPatch(actorPrototype, "rollSave", rollAlternitySaveCheck);
}

export function registerAlternityItemRollPatch() {
  const itemPrototype = CONFIG.Item?.documentClass?.prototype;
  registerItemRollPatch(itemPrototype, "rollAttack", rollAlternityItemAttack);
}

function registerItemRollPatch(itemPrototype, methodName, alternityRoll) {
  const originalRoll = itemPrototype?.[methodName];
  if (typeof originalRoll !== "function") {
    console.warn(`Alternity-SFRPG | Could not locate Item.${methodName} for patching.`);
    return;
  }
  if (originalRoll[MODULE_ID]) return;

  itemPrototype[methodName] = async function alternityItemRoll(options = {}) {
    if (game.settings.get(MODULE_ID, SETTING_KEYS.enableOverlay) !== true
      || !isAlternitySkillActor(this.actor)
      || !["weapon", "shield"].includes(this.type)
      || !this.hasAttack) {
      return originalRoll.call(this, options);
    }

    const skillId = WEAPON_SKILL_IDS.get(this.system.weaponType);
    if (!skillId) return originalRoll.call(this, options);

    const skill = this.actor.system.skills?.[skillId];
    const sfrpg = game.sfrpg;
    const stackModifiers = sfrpg?.engine?.closures?.get?.("stackModifiers");
    if (!Number.isFinite(skill?.mod)
      || typeof stackModifiers?.processAsync !== "function"
      || typeof sfrpg?.dice?.d20Roll !== "function"
      || typeof sfrpg?.rolls?.RollContext?.createItemRollContext !== "function"
      || typeof sfrpg?.SFRPGModifier !== "function"
      || !sfrpg.SFRPGModifierType
      || !Array.isArray(sfrpg.config?.globalAttackRollModifiers)
      || typeof this.getAppropriateAttackModifiers !== "function"
      || typeof this._onAttackRollClose !== "function") {
      console.warn("Alternity-SFRPG | Falling back to SFRPG attack: weapon skill or roll runtime unavailable.", {
        item: this.uuid, skillId
      });
      return originalRoll.call(this, options);
    }

    return alternityRoll.call(this, options, skillId, skill, stackModifiers);
  };

  itemPrototype[methodName][MODULE_ID] = { originalRoll };
}

async function rollAlternityItemAttack(options, skillId, skill, stackModifiers) {
  const { event } = options;
  const { actor, system: itemData } = this;
  const { config, dice, rolls: { RollContext }, SFRPGModifier, SFRPGModifierType } = game.sfrpg;
  const skillName = game.i18n.localize(`SFA.Skills.${skillId}`);
  const rollContext = RollContext.createItemRollContext(this, actor, {
    itemData: {
      ...itemData,
      hasSave: this.hasSave,
      hasSkill: this.hasSkill,
      hasArea: this.hasArea,
      hasDamage: this.hasDamage,
      hasCapacity: this.hasCapacity()
    }
  });

  // The step-roll hook converts top-level integers only; keep the skill bonus grouped.
  rollContext.addContext("weaponSkill", { name: skillName }, {
    check: { mod: skill.mod, rollTooltip: skill.rollTooltip }
  });
  const parts = ["(@weaponSkill.check.mod)"];
  if (Number.isNumeric(itemData.attackBonus) && Number(itemData.attackBonus) !== 0) {
    parts.push("@item.attackBonus");
  }

  const alternitySkill = NEW_ALTERNITY_SKILLS[skillId];
  const modifiers = this.getAppropriateAttackModifiers(true).filter((modifier) => !(
    alternitySkill
    && modifier.effectType === "weapon-attacks"
    && modifier.name === `SF-A ${alternitySkill.subname}`
    && modifier.modifier === `@skills.${skillId}.ranks`
  ));
  const stackedModifiers = await stackModifiers.processAsync(modifiers, null, { actor });
  const rolledMods = foundry.utils.deepClone(config.globalAttackRollModifiers).map(({ bonus }) => ({
    bonus: new SFRPGModifier(bonus, { parent: this, globalModifier: true })
  }));
  rolledMods.push(...(skill.rolledMods ?? []));
  for (const bonus of Object.values(stackedModifiers).flat()) {
    if (bonus.modifierType === SFRPGModifierType.FORMULA) {
      rolledMods.push({ bonus });
    } else {
      parts.push({ score: bonus.modifier, explanation: bonus.name });
    }
  }
  rollContext.addContext("additional", { name: "additional" }, {
    modifiers: { bonus: "n/a", rolledMods }
  });
  parts.push("@additional.modifiers.bonus");

  if (this.getCurrentCapacity() < (itemData.usage?.value ?? 0)) {
    ui.notifications.warn(game.i18n.format("SFRPG.ItemNoAmmo", { name: this.name }));
  }

  const rollOptions = itemData.actionTarget
    ? { actionTarget: itemData.actionTarget, actionTargetSource: config.actionTargets }
    : {};
  const title = game.settings.get("sfrpg", "useCustomChatCards")
    ? game.i18n.format("SFRPG.Rolls.AttackRoll")
    : game.i18n.format("SFRPG.Rolls.AttackRollFull", { name: this.name });

  return dice.d20Roll({
    event,
    parts,
    actorContextKey: "owner",
    rollContext,
    title,
    flavor: await foundry.applications.ux.TextEditor.enrichHTML(itemData.chatFlavor, {
      async: true,
      rollData: actor.getRollData() ?? {},
      secrets: this.isOwner
    }),
    speaker: ChatMessage.getSpeaker({ actor }),
    chatMessage: options.chatMessage,
    rollOptions,
    dialogOptions: {
      skipUI: options.skipUI,
      left: event ? event.clientX - 80 : null,
      top: event ? event.clientY - 80 : null
    },
    onClose: this._onAttackRollClose.bind(this, {
      ...options,
      disableDeductAmmo: Boolean(options.disableDeductAmmo || event?.ctrlKey)
    })
  });
}

function registerActorRollPatch(actorPrototype, methodName, alternityRoll) {
  if (!actorPrototype?.[methodName]) {
    console.warn(`Alternity-SFRPG | Could not locate Actor.${methodName} for patching.`);
    return;
  }

  if (actorPrototype[methodName]?.[MODULE_ID]) return;

  const originalRoll = actorPrototype[methodName];

  actorPrototype[methodName] = async function alternityActorRoll(rollId, options = {}) {
    if (game.settings.get(MODULE_ID, SETTING_KEYS.enableOverlay) !== true || !isAlternitySkillActor(this)) {
      return originalRoll.call(this, rollId, options);
    }

    if (!hasRequiredSkillRollRuntime()) {
      return originalRoll.call(this, rollId, options);
    }

    return alternityRoll.call(this, rollId, options, originalRoll);
  };

  actorPrototype[methodName][MODULE_ID] = {
    originalRoll
  };
}

function hasRequiredSkillRollRuntime() {
  return typeof game.sfrpg?.dice?.d20Roll === "function"
    && typeof game.sfrpg?.rolls?.RollContext?.createActorRollContext === "function";
}

async function rollAlternitySkillCheck(skillId, options = {}) {
  const skill = this.system.skills[skillId];
  const RollContext = game.sfrpg.rolls.RollContext;
  const rollContext = RollContext.createActorRollContext(this);
  const parts = [`(@skills.${skillId}.mod)`];

  addAlternityStepContext(rollContext, this, parts);

  const title = skillId.includes("pro")
    ? game.i18n.format("SFRPG.Rolls.Dice.SkillCheckTitleWithProfession", {
      skill: CONFIG.SFRPG.skills[skillId.substring(0, 3)],
      profession: skill.subname
    })
    : game.i18n.format("SFRPG.Rolls.Dice.SkillCheckTitle", {
      skill: CONFIG.SFRPG.skills[skillId.substring(0, 3)]
    });

  const tags = [];
  if (skill.value) {
    tags.push({ name: "classSkill", text: game.i18n.format("SFRPG.SkillProficiencyLevelClassSkill") });
  }

  if (skill.ranks) {
    tags.push({ name: "hasSkillRanks", text: game.i18n.format("SFRPG.SkillTrained") });
  } else {
    if (skill.isTrainedOnly) {
      tags.push({ name: "isTrainedOnly", text: game.i18n.format("SFRPG.SkillTrainedOnly") });
    }
    tags.push({ name: "hasSkillRanks", text: game.i18n.format("SFRPG.SkillUntrained") });
  }

  return game.sfrpg.dice.d20Roll({
    event: options.event,
    rollContext,
    parts,
    title,
    flavor: await foundry.applications.ux.TextEditor.enrichHTML(skill.notes, {
      async: true,
      rollData: this.getRollData() ?? {}
    }),
    speaker: ChatMessage.getSpeaker({ actor: this }),
    chatMessage: options.chatMessage,
    onClose: options.onClose,
    dialogOptions: {
      skipUI: options.skipUI,
      left: options.event ? options.event.clientX - 80 : null,
      top: options.event ? options.event.clientY - 80 : null
    },
    difficulty: options.dc,
    displayDifficulty: options.displayDC,
    tags
  });
}

async function rollAlternityAbilityCheck(abilityId, options = {}) {
  const ability = this.system.abilities[abilityId];
  const rollContext = game.sfrpg.rolls.RollContext.createActorRollContext(this);
  const checkModifiers = [
    ...(ability.calculatedMods ?? []),
    ...(ability.rolledMods ?? [])
  ].filter(({ bonus }) => ["ability-check", "ability-checks"].includes(bonus.effectType));

  rollContext.addContext("alternityAbility", this, {
    check: {
      mod: ability.mod,
      rolledMods: foundry.utils.deepClone(checkModifiers)
    }
  });
  const parts = ["(@alternityAbility.check.mod)"];
  addAlternityStepContext(rollContext, this, parts);

  return game.sfrpg.dice.d20Roll({
    event: options.event,
    rollContext,
    parts,
    title: game.i18n.format("SFRPG.Rolls.Dice.AbilityCheckTitle", {
      label: CONFIG.SFRPG.abilities[abilityId]
    }),
    flavor: null,
    speaker: ChatMessage.getSpeaker({ actor: this }),
    chatMessage: options.chatMessage,
    onClose: options.onClose,
    dialogOptions: {
      skipUI: options.skipUI,
      left: options.event ? options.event.clientX - 80 : null,
      top: options.event ? options.event.clientY - 80 : null
    },
    difficulty: options.dc,
    displayDifficulty: options.displayDC
  });
}

async function rollAlternitySaveCheck(saveId, options = {}, originalRoll) {
  const skillId = SAVE_SKILLS[saveId];
  if (!skillId || !this.system.skills?.[skillId]) {
    console.warn("Alternity-SFRPG | Falling back to SFRPG save: mapped skill unavailable.", {
      actor: this.uuid,
      saveId,
      skillId
    });
    return originalRoll.call(this, saveId, options);
  }

  return this.rollSkillCheck(skillId, options);
}

function addAlternityStepContext(rollContext, actor, parts) {
  rollContext.addContext(
    "alternityStep",
    actor,
    { modifiers: { bonus: "n/a", rolledMods: createAlternityStepModifiers() } }
  );
  parts.push("@alternityStep.modifiers.bonus");
}

function createAlternityStepModifiers() {
  return [1, 2, 3, 4, -1, -2, -3, -4].map((step) => ({
    bonus: {
      _id: `SkillStep${step > 0 ? "Bonus" : "Penalty"}${Math.abs(step)}`,
      name: game.i18n.localize(`SFA.SkillRoll.Step${step > 0 ? "Bonus" : "Penalty"}${Math.abs(step)}`),
      modifier: String(step),
      enabled: false
    }
  }));
}