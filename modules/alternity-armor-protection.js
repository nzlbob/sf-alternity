import { MODULE_ID, SETTING_KEYS } from "./alternity-constants.js";

export const ARMOR_DAMAGE_TYPES = Object.freeze([
  "bludgeoning",
  "piercing",
  "slashing",
  "acid",
  "cold",
  "electricity",
  "fire",
  "sonic"
]);

const FIXED_FORMULA_PATTERN = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
const PATCH_MARKER = Symbol.for(`${MODULE_ID}.armorProtectionPatch`);
const armorProtectionByDamage = new WeakMap();

export function classifyArmorFormula(formula) {
  const trimmedFormula = String(formula ?? "").trim();
  if (!trimmedFormula) return null;
  const additive = /^[+-]/.test(trimmedFormula);

  if (FIXED_FORMULA_PATTERN.test(trimmedFormula)) {
    return {
      kind: "fixed",
      additive,
      formula: trimmedFormula,
      value: Number(trimmedFormula)
    };
  }

  return {
    kind: "roll",
    additive,
    formula: trimmedFormula
  };
}

export function calculateArmorMitigation(nativeMitigation, protection) {
  const bestProtection = protection?.bestProtection?.effectiveTotal ?? 0;
  const additiveTotal = protection?.additiveTotal ?? 0;
  return Math.max(0, nativeMitigation + bestProtection + additiveTotal);
}

export function registerAlternityArmorProtection() {
  Hooks.on("renderItemSheet", applyAlternityArmorSheetAugment);
  installArmorDamagePatch();
}

function installArmorDamagePatch() {
  const ActorSFRPG = game.sfrpg?.documents?.ActorSFRPG ?? CONFIG.Actor?.documentClass;
  const actorPrototype = ActorSFRPG?.prototype;
  if (!actorPrototype) {
    console.warn("Alternity-SFRPG | Could not locate the SFRPG actor class for armour protection.");
    return;
  }

  if (actorPrototype[PATCH_MARKER]) return;

  const originalApplyActorDamage = actorPrototype._applyActorDamage;
  const originalGetDamageMitigation = actorPrototype.getDamageMitigationForDamageType;
  if (typeof originalApplyActorDamage !== "function" || typeof originalGetDamageMitigation !== "function") {
    console.warn("Alternity-SFRPG | SFRPG damage methods are incompatible with armour protection.");
    return;
  }

  actorPrototype._applyActorDamage = async function(damage) {
    if (
      !isArmorProtectionEnabled()
      || damage?.isHealing
      || damage?.damageTypes?.length === 0
      || ["starship", "vehicle"].includes(this.type)
    ) {
      return originalApplyActorDamage.call(this, damage);
    }

    const protectedDamage = Object.assign(Object.create(Object.getPrototypeOf(damage)), damage);
    const protectionByType = await prepareArmorProtection(this, protectedDamage, originalGetDamageMitigation);
    if (protectionByType.size > 0) {
      armorProtectionByDamage.set(protectedDamage, protectionByType);
    }

    try {
      return await originalApplyActorDamage.call(this, protectedDamage);
    } finally {
      armorProtectionByDamage.delete(protectedDamage);
    }
  };

  actorPrototype.getDamageMitigationForDamageType = function(damageType, damage = null) {
    const nativeMitigation = originalGetDamageMitigation.call(this, damageType, damage);
    if (!isArmorProtectionEnabled()) return nativeMitigation;

    const protection = damage ? armorProtectionByDamage.get(damage)?.get(damageType) : null;
    return protection ? calculateArmorMitigation(nativeMitigation, protection) : nativeMitigation;
  };

  Object.defineProperty(actorPrototype, PATCH_MARKER, {
    configurable: false,
    value: true
  });

  console.log("Alternity-SFRPG | Installed rolled armour protection.");
}

function isArmorProtectionEnabled() {
  return game.settings.get(MODULE_ID, SETTING_KEYS.armorDamageReduction);
}

async function prepareArmorProtection(actor, damage, getNativeMitigation) {
  const equippedArmor = actor.items.filter(item =>
    item.type === "equipment"
    && item.system.equipped
    && item.system.armor?.type
  );
  if (equippedArmor.length === 0) return new Map();

  const damageTypes = [...new Set(damage.damageTypes)]
    .filter(type => ARMOR_DAMAGE_TYPES.includes(type) && !actor.isImmuneToDamageType(type));
  const protectionByType = new Map();

  for (const damageType of damageTypes) {
    const protection = await evaluateProtectionForType(actor, equippedArmor, damageType);
    if (!protection) continue;

    protectionByType.set(damageType, protection);
    const nativeMitigation = getNativeMitigation.call(actor, damageType, damage);
    protection.nativeMitigation = nativeMitigation;
    protection.total = calculateArmorMitigation(nativeMitigation, protection);

    try {
      await postArmorProtectionMessages(actor, damageType, protection);
    } catch (error) {
      console.error("Alternity-SFRPG | Failed to post armour protection rolls.", error);
      ui.notifications.warn(game.i18n.localize("SFA.ArmorProtection.ChatFailure"));
    }
  }

  return protectionByType;
}

async function evaluateProtectionForType(actor, equippedArmor, damageType) {
  const additiveResults = [];
  const competitiveResults = [];
  const rollResults = [];

  for (const armor of equippedArmor) {
    const formula = foundry.utils.getProperty(
      armor.flags?.[MODULE_ID] ?? {},
      `armor.${damageType}.formula`
    );
    const classifiedFormula = classifyArmorFormula(formula);
    if (!classifiedFormula) continue;

    if (classifiedFormula.kind === "fixed") {
      const result = {
        armor,
        additive: classifiedFormula.additive,
        formula: classifiedFormula.formula,
        kind: "fixed",
        total: classifiedFormula.value,
        effectiveTotal: classifiedFormula.value
      };
      (result.additive ? additiveResults : competitiveResults).push(result);
      continue;
    }

    try {
      const roll = Roll.create(classifiedFormula.formula, actor.getRollData() ?? {});
      await roll.evaluate();
      if (!Number.isFinite(roll.total)) {
        throw new Error(`Formula returned a non-finite total: ${roll.total}`);
      }
      const result = {
        armor,
        additive: classifiedFormula.additive,
        formula: classifiedFormula.formula,
        kind: "roll",
        roll,
        total: roll.total,
        effectiveTotal: classifiedFormula.formula.startsWith("-")
          ? roll.total
          : Math.max(roll.total, 0)
      };
      rollResults.push(result);
      (result.additive ? additiveResults : competitiveResults).push(result);
    } catch (error) {
      console.error(
        `Alternity-SFRPG | Invalid ${damageType} armour formula on "${armor.name}": ${classifiedFormula.formula}`,
        error
      );
      ui.notifications.warn(game.i18n.format("SFA.ArmorProtection.InvalidFormula", {
        armor: armor.name,
        damageType: getDamageTypeLabel(damageType)
      }));
    }
  }

  if (additiveResults.length === 0 && competitiveResults.length === 0) return null;

  const bestProtection = competitiveResults.reduce(
    (best, result) => !best || result.effectiveTotal > best.effectiveTotal ? result : best,
    null
  );

  return {
    additiveResults,
    additiveTotal: additiveResults.reduce((total, result) => total + result.effectiveTotal, 0),
    competitiveResults,
    rollResults,
    bestProtection
  };
}

async function postArmorProtectionMessages(actor, damageType, protection) {
  const rollMode = game.settings.get("core", "rollMode");
  const speaker = ChatMessage.getSpeaker({ actor });
  const damageTypeLabel = getDamageTypeLabel(damageType);

  for (let index = 0; index < protection.rollResults.length; index += 1) {
    const result = protection.rollResults[index];
    const isBest = result === protection.bestProtection;
    const content = await result.roll.render();
    await ChatMessage.create({
      flavor: game.i18n.format(
        isBest ? "SFA.ArmorProtection.RollWinner" : "SFA.ArmorProtection.Roll",
        {
          actor: escapeHTML(actor.name),
          armor: escapeHTML(result.armor.name),
          damageType: escapeHTML(damageTypeLabel)
        }
      ),
      speaker,
      content,
      rolls: [result.roll],
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      sound: index === 0 ? CONFIG.sounds.dice : null
    }, { rollMode });
  }

  const additiveDetails = protection.additiveResults.length > 0
    ? protection.additiveResults
      .map(formatArmorResult)
      .join(", ")
    : game.i18n.localize("SFA.ArmorProtection.None");
  const bestProtectionDetails = protection.bestProtection
    ? formatArmorResult(protection.bestProtection)
    : game.i18n.localize("SFA.ArmorProtection.None");

  await ChatMessage.create({
    flavor: game.i18n.format("SFA.ArmorProtection.SummaryTitle", {
      actor: escapeHTML(actor.name),
      damageType: escapeHTML(damageTypeLabel)
    }),
    speaker,
    content: `
      <div class="sfa-armor-protection-summary">
        <p><strong>${game.i18n.localize("SFA.ArmorProtection.Native")}:</strong> ${signedNumber(protection.nativeMitigation)}</p>
        <p><strong>${game.i18n.localize("SFA.ArmorProtection.BestTerm")}:</strong> ${bestProtectionDetails}</p>
        <p><strong>${game.i18n.localize("SFA.ArmorProtection.Additive")}:</strong> ${additiveDetails}</p>
        <p><strong>${game.i18n.localize("SFA.ArmorProtection.Total")}:</strong> ${protection.total}</p>
      </div>
    `,
    style: CONST.CHAT_MESSAGE_STYLES.OTHER
  }, { rollMode });
}

function applyAlternityArmorSheetAugment(app, html) {
  const item = app?.item ?? app?.document;
  if (item?.type !== "equipment" || !item.system.armor?.type) return;

  const root = html instanceof jQuery ? html[0] : html;
  if (!root || root.querySelector(".sfa-armor-protection")) return;

  const armorDetails = root.querySelector('.tab.properties[data-tab="properties"] > .bubble');
  if (!armorDetails) return;

  const section = document.createElement("div");
  section.className = "bubble sfa-armor-protection";

  const header = document.createElement("h3");
  header.className = "bubble-header";
  header.textContent = game.i18n.localize("SFA.ArmorProtection.Header");
  section.append(header);

  const hint = document.createElement("p");
  hint.className = "notes";
  hint.textContent = game.i18n.localize("SFA.ArmorProtection.Hint");
  section.append(hint);

  const fields = document.createElement("div");
  fields.className = "bubble-info sfa-armor-protection-fields";
  const editable = app.isEditable ?? app.options?.editable ?? item.isOwner;

  for (const damageType of ARMOR_DAMAGE_TYPES) {
    const group = document.createElement("div");
    group.className = "form-group";

    const label = document.createElement("label");
    label.textContent = getDamageTypeLabel(damageType);
    group.append(label);

    const field = document.createElement("div");
    field.className = "form-fields";

    const input = document.createElement("input");
    input.type = "text";
    input.name = `flags.${MODULE_ID}.armor.${damageType}.formula`;
    input.value = foundry.utils.getProperty(
      item.flags?.[MODULE_ID] ?? {},
      `armor.${damageType}.formula`
    ) ?? "";
    input.placeholder = game.i18n.localize("SFA.ArmorProtection.Placeholder");
    input.disabled = !editable;
    field.append(input);
    group.append(field);
    fields.append(group);
  }

  section.append(fields);
  armorDetails.after(section);
}

function getDamageTypeLabel(damageType) {
  return game.i18n.localize(`SFA.ArmorProtection.DamageTypes.${damageType}`);
}

function signedNumber(value) {
  return value >= 0 ? `+${value}` : String(value);
}

function formatArmorResult(result) {
  const rawResult = signedNumber(result.total);
  if (result.total === result.effectiveTotal) {
    return `${escapeHTML(result.armor.name)} (${rawResult})`;
  }

  return game.i18n.format("SFA.ArmorProtection.ClampedRoll", {
    armor: escapeHTML(result.armor.name),
    raw: rawResult,
    effective: signedNumber(result.effectiveTotal)
  });
}

function escapeHTML(value) {
  return foundry.utils.escapeHTML(String(value ?? ""));
}
