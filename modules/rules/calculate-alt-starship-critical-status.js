import { ALTERNITY_STARSHIP_CRITICAL_MODIFIERS } from "../alternity-constants.js";

export function installStarshipCriticalStatusPatch({ logMissing = true } = {}) {
  const closure = game.sfrpg?.engine?.closures?.get?.("calculateStarshipCriticalStatus");
  if (typeof closure?.fn !== "function") {
    if (logMissing) {
      console.warn("Alternity-SFRPG | Unable to patch calculateStarshipCriticalStatus.");
    }
    return;
  }
  if (closure.__sfAlternityCriticalStatusPatched) return;

  const originalFn = closure.fn;
  closure.fn = function alternityCalculateStarshipCriticalStatus(fact, context) {
    // Let SFRPG populate system defaults and affected crew roles first.
    const result = originalFn.call(this, fact, context);
    const systems = result.data.attributes.systems;
    for (const [key, system] of Object.entries(systems)) {
      if (key === "weaponsArrayTurret") continue;
      const repair = system.patch === "robust" ? "patched" : system.patch;
      const table = ALTERNITY_STARSHIP_CRITICAL_MODIFIERS[repair] ?? ALTERNITY_STARSHIP_CRITICAL_MODIFIERS.unpatched;
      if (!Object.hasOwn(table.mod, system.value)) continue;
      system.mod = table.mod[system.value];
      if (key === "powerCore") system.modOther = table.modOther[system.value];
    }

    systems.weaponsArrayTurret.mod = Math.min(
      systems.weaponsArrayForward.mod,
      systems.weaponsArrayPort.mod,
      systems.weaponsArrayStarboard.mod,
      systems.weaponsArrayAft.mod
    );
    return result;
  };
  closure.__sfAlternityCriticalStatusPatched = true;
}
