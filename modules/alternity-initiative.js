import { FLAG_KEYS, isAlternitySkillActor, MODULE_ID, SETTING_KEYS } from "./alternity-constants.js";
import { calculateActorActionCount } from "./alternity-skill-points.js";
import { getStepDieFormula, INITIATIVE_PART } from "./alternity-step-rolls.js";

const STEP_VALUE = "sfa-step";
const constantStepsByActor = new WeakMap();

function isStepModifier(modifier) {
  return modifier.effectType === "initiative" && modifier.valueAffected === STEP_VALUE;
}

function overlayEnabled() {
  return game.settings.get(MODULE_ID, SETTING_KEYS.enableOverlay) === true;
}

export function renderAlternityCombatActions(_app, html, { combat } = {}) {
  for (const marks of html.querySelectorAll(".sfa-combat-actions")) marks.remove();
  if (!overlayEnabled() || combat?.getCombatType?.() !== "normal") return;

  for (const row of html.querySelectorAll(".combatant[data-combatant-id]")) {
    const combatant = combat.combatants.get(row.dataset.combatantId);
    const actor = combatant?.actor;
    if (!isAlternitySkillActor(actor)) continue;

    const initiativeBox = row.querySelector(".token-initiative");
    if (!initiativeBox) continue;

    const actions = actor.getFlag(MODULE_ID, `${FLAG_KEYS.actions}.value`) ?? calculateActorActionCount(actor);
    if (!Number.isInteger(actions) || actions <= 0) continue;

    const { initiative } = combatant;
    let limit = 4;
    if (Number.isFinite(initiative)) {
      if (initiative < 15) limit = 1;
      else if (initiative < 25) limit = 2;
      else if (initiative < 30) limit = 3;
    }

    const count = Math.min(actions, limit);
    const marks = html.ownerDocument.createElement("span");
    marks.className = "sfa-combat-actions";
    marks.textContent = "I".repeat(count);
    marks.setAttribute("role", "img");
    marks.setAttribute("aria-label", game.i18n.format("SFA.ActorActions.Count", { count }));
    initiativeBox.prepend(marks);
  }
}

export function installAlternityInitiative() {
  const { dice, engine, applications } = game.sfrpg ?? {};
  const initiative = engine?.closures?.get?.("calculateInitiativeModifiers");
  const stack = engine?.closures?.get?.("stackModifiers");
  const originalFormula = dice?._calcStackingFormula;
  const editor = applications?.SFRPGModifierApplication?.prototype;
  if (typeof initiative?.fn !== "function" || typeof stack?.processAsync !== "function"
    || typeof originalFormula !== "function" || typeof dice._removeModifierNodes !== "function"
    || typeof editor?._render !== "function") {
    console.warn("Alternity-SFRPG | Unable to install initiative modifier handling.");
    return;
  }
  if (initiative.fn[MODULE_ID]) return;

  const originalInitiative = initiative.fn;
  initiative.fn = function alternityInitiativeModifiers(fact, context) {
    if (!overlayEnabled()) return originalInitiative.call(this, fact, context);

    const steps = fact.modifiers.filter(isStepModifier);
    constantStepsByActor.delete(fact.actor);
    if (!steps.length) return originalInitiative.call(this, fact, context);

    originalInitiative.call(this, { ...fact, modifiers: fact.modifiers.filter(mod => !isStepModifier(mod)) }, context);

    // Let SFRPG evaluate and stack constant steps without folding them into the actor's flat total.
    const init = fact.data.attributes.init;
    const stepInit = { value: 0, total: 0, tooltip: [] };
    originalInitiative.call(this, {
      ...fact,
      data: { ...fact.data, attributes: { ...fact.data.attributes, init: stepInit } },
      modifiers: steps
    }, context);
    constantStepsByActor.set(fact.actor, (stepInit.calculatedMods ?? []).map(({ bonus }) => ({
      name: bonus.name, type: bonus.type, modifier: String(bonus.max)
    })));
    if (stepInit.rolledMods?.length) {
      init.rolledMods = [...(init.rolledMods ?? []), ...stepInit.rolledMods];
    }
    return fact;
  };
  initiative.fn[MODULE_ID] = true;

  dice._calcStackingFormula = async function alternityInitiativeFormula(node, modifiers, bonus, actor) {
    if (!actor || !node.childNodes?.[INITIATIVE_PART.slice(1)] || !overlayEnabled()) {
      return originalFormula.call(this, node, modifiers, bonus, actor);
    }

    const steps = [...(constantStepsByActor.get(actor) ?? [])];
    const fixed = [];
    for (const modifier of modifiers) {
      if (!isStepModifier(modifier)) {
        fixed.push(modifier);
        continue;
      }
      this._removeModifierNodes(node, modifier);
      if (modifier.enabled) {
        const { name, type, modifier: formula } = modifier;
        steps.push({ name, type, modifier: formula });
      }
    }

    const result = await originalFormula.call(this, node, fixed, bonus, actor);
    if (!steps.length) return result;

    const stacked = await stack.processAsync(steps, null, { actor });
    let total = 0;
    for (const step of Object.values(stacked).flat().filter(Boolean)) {
      if (!Number.isInteger(step.max)) {
        console.warn("Alternity-SFRPG | Initiative steps must resolve to whole numbers.", step);
        continue;
      }
      total += step.max;
    }
    const stepDie = getStepDieFormula(total);
    if (stepDie === "0") return result;

    const term = stepDie.startsWith("-") ? ` - ${stepDie.slice(1)}` : ` + ${stepDie}`;
    result.finalRoll += term;
    result.formula += `${term}[${game.i18n.localize("SFA.Combat.Initiative.Step")}]`;
    return result;
  };

  const originalRender = editor._render;
  const listeners = new WeakSet();
  editor._render = async function alternityInitiativeModifierEditor(...args) {
    await originalRender.apply(this, args);
    if (!overlayEnabled()) return;

    const form = this.element?.[0];
    const effect = form?.querySelector('select[name="effectType"]');
    const value = form?.querySelector('select[name="valueAffected"]');
    if (!effect || !value) return;

    const updateChoices = () => {
      if (effect.value !== "initiative") return;
      const selected = value.value || (this.modifier.effectType === "initiative" ? this.modifier.valueAffected : "");
      value.replaceChildren(
        new Option(game.i18n.localize("SFA.Combat.Initiative.Fixed"), ""),
        new Option(game.i18n.localize("SFA.Combat.Initiative.Step"), STEP_VALUE)
      );
      value.disabled = false;
      value.value = selected === STEP_VALUE ? STEP_VALUE : "";
    };
    if (!listeners.has(effect)) {
      effect.addEventListener("change", updateChoices);
      listeners.add(effect);
    }
    updateChoices();
  };
}
