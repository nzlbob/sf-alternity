import {
  MODULE_ID,
  SETTING_KEYS,
  STEP_DICE
} from "./alternity-constants.js";

const stepRollTags = new WeakSet();

export const INITIATIVE_PART = "@combatant.attributes.init.total";

export function registerAlternityStepRollHook() {
  const dice = game.sfrpg?.dice;
  for (const methodName of ["d20Roll", "createRoll"]) {
    const originalRoll = dice?.[methodName];
    if (typeof originalRoll !== "function") {
      console.warn(`Alternity-SFRPG | Could not locate DiceSFRPG.${methodName} for step rolls.`);
      continue;
    }
    if (originalRoll[MODULE_ID]) continue;

    dice[methodName] = function alternityStepRoll(options) {
      if (methodName === "createRoll" && options?.actorContextKey === "combatant"
        && !options.rollFormula && options.parts?.[0] === INITIATIVE_PART) {
        return originalRoll.call(this, options);
      }
      // SFRPG passes the same tags array to the final Roll, even after the dialog awaits.
      const tags = options?.tags ?? [];
      stepRollTags.add(tags);
      return originalRoll.call(this, { ...options, tags });
    };
    dice[methodName][MODULE_ID] = true;
  }

  Hooks.on("onBeforeRoll", applyAlternityStepFormula);
}

function applyAlternityStepFormula(rollData) {
  const formula = rollData?.formula;
  if (typeof formula !== "string") return;
  const suffix = /(?:^|\s+)s([+-]?\d+)\s*$/i.exec(formula);
  if (!suffix && !stepRollTags.has(rollData.data?.tags)) return;
  if (game.system?.id !== "sfrpg") return;
  if (game.settings.get(MODULE_ID, SETTING_KEYS.enableOverlay) !== true) return;

  // Explicit steps leave the base formula's flat modifiers intact.
  if (suffix) {
    const base = formula.slice(0, suffix.index).trimEnd();
    const die = getStepDieFormula(Number(suffix[1]));
    if (!base) rollData.formula = die;
    else if (die === "0") rollData.formula = base;
    else rollData.formula = die.startsWith("-") ? `${base} - ${die.slice(1)}` : `${base} + ${die}`;
    return;
  }
  rollData.formula = transformAlternityRollFormula(formula);
}

export function transformAlternityRollFormula(formula) {
  if (typeof formula !== "string" || formula.trim() === "") return formula;

  const terms = splitTopLevelAdditiveTerms(formula);
  let fixedModifier = 0;
  const retainedTerms = [];

  for (const term of terms) {
    const fixedTerm = term.expression.match(/^(\d+)(?:\[[\s\S]*\])?$/);
    if (fixedTerm) {
      fixedModifier += term.sign * Number.parseInt(fixedTerm[1], 10);
      continue;
    }

    retainedTerms.push(term);
  }

  const stepDie = getStepDieFormula(fixedModifier);
  if (stepDie !== "0") {
    retainedTerms.push({
      sign: stepDie.startsWith("-") ? -1 : 1,
      expression: stepDie.replace(/^-/, "")
    });
  }
  return formatAdditiveTerms(retainedTerms);
}

export function getStepDieFormula(step) {
  if (!Number.isInteger(step) || step === 0) return "0";

  const configuredSteps = Object.keys(STEP_DICE).map(Number);
  const minimumStep = Math.min(...configuredSteps);
  const maximumStep = Math.max(...configuredSteps);
  const boundedStep = Math.clamp
    ? Math.clamp(step, minimumStep, maximumStep)
    : Math.min(Math.max(step, minimumStep), maximumStep);

  return STEP_DICE[String(boundedStep)] ?? "0";
}

export function createAlternityGlobalAttackRollModifiers() {
  return [
    createGlobalAttackStepModifier("bobs-id-random01", "2 Actions I", -2),
    createGlobalAttackStepModifier("bobs-id-random02", "2 Actions II", -4)
  ];
}

function createGlobalAttackStepModifier(id, name, step) {
  return {
    bonus: {
      _id: id,
      name,
      modifier: String(step),
      type: "untyped",
      enabled: false,
      modifierType: "formula",
      subtab: "temporary",
      max: step,
      notes: ""
    }
  };
}

function splitTopLevelAdditiveTerms(formula) {
  const terms = [];
  let expression = "";
  let sign = 1;
  let parenthesesDepth = 0;
  let bracketsDepth = 0;
  let bracesDepth = 0;
  let quote = null;

  const commitTerm = () => {
    const trimmedExpression = expression.trim();
    if (trimmedExpression) terms.push({ sign, expression: trimmedExpression });
    expression = "";
  };

  for (let index = 0; index < formula.length; index += 1) {
    const character = formula[index];
    const previousCharacter = formula[index - 1];

    if (quote) {
      expression += character;
      if (character === quote && previousCharacter !== "\\") quote = null;
      continue;
    }

    if (character === "\"" || character === "'") {
      quote = character;
      expression += character;
      continue;
    }

    if (character === "(") parenthesesDepth += 1;
    if (character === ")") parenthesesDepth -= 1;
    if (character === "[") bracketsDepth += 1;
    if (character === "]") bracketsDepth -= 1;
    if (character === "{") bracesDepth += 1;
    if (character === "}") bracesDepth -= 1;

    const isTopLevel = parenthesesDepth === 0 && bracketsDepth === 0 && bracesDepth === 0;
    const isAdditiveOperator = isTopLevel
      && (character === "+" || character === "-")
      && previousCharacter !== "e"
      && previousCharacter !== "E";

    if (!isAdditiveOperator) {
      expression += character;
      continue;
    }

    if (expression.trim()) commitTerm();
    sign = character === "-" ? -1 : 1;
  }

  commitTerm();
  return terms;
}

function formatAdditiveTerms(terms) {
  if (terms.length === 0) return "0";

  return terms.map((term, index) => {
    if (index === 0) return term.sign < 0 ? `-${term.expression}` : term.expression;
    return `${term.sign < 0 ? "-" : "+"} ${term.expression}`;
  }).join(" ");
}