import { ALTERNITY_CONDITION_OVERRIDES, MODULE_ID, SETTING_KEYS } from "./alternity-constants.js";

export function registerAlternityConditionPatch() {
  const actorPrototype = CONFIG.Actor?.documentClass?.prototype;
  const original = actorPrototype?.setCondition;
  if (typeof original !== "function") {
    console.warn("Alternity-SFRPG | Could not locate Actor.setCondition for patching.");
    return;
  }
  if (original[MODULE_ID]) return;

  const warnedConditions = new Set();
  function warnFallback(conditionName, uuid, reason) {
    if (warnedConditions.has(conditionName)) return;
    warnedConditions.add(conditionName);
    console.warn("Alternity-SFRPG | Falling back to native condition.", { conditionName, uuid, reason });
    ui.notifications.warn(game.i18n.format("SFA.Conditions.NativeFallback", { condition: conditionName }));
  }

  actorPrototype.setCondition = async function alternitySetCondition(conditionName, enabled) {
    const uuid = ALTERNITY_CONDITION_OVERRIDES.get(conditionName);
    const overlayEnabled = () => game.settings.get(MODULE_ID, SETTING_KEYS.enableOverlay) === true;
    if (!uuid || !enabled || !overlayEnabled()) return original.call(this, conditionName, enabled);

    if (typeof this._isStatusEffect !== "function" || typeof this.getCondition !== "function"
      || typeof this._updateActorCondition !== "function") {
      warnFallback(conditionName, uuid, "Incompatible Starfinder condition API.");
      return original.call(this, conditionName, enabled);
    }
    if (!this._isStatusEffect(conditionName) || this.getCondition(conditionName)) {
      return original.call(this, conditionName, enabled);
    }

    let source;
    try {
      source = await foundry.utils.fromUuid(uuid);
    } catch (error) {
      warnFallback(conditionName, uuid, error);
      return original.call(this, conditionName, enabled);
    }
    if (!overlayEnabled() || this.getCondition(conditionName)) return original.call(this, conditionName, enabled);
    const slug = source?.system?.slug;
    if (source?.documentName !== "Item" || source.type !== "effect" || (slug && slug !== conditionName)) {
      warnFallback(conditionName, uuid, "Expected a Starfinder effect Item with a blank or matching slug.");
      return original.call(this, conditionName, enabled);
    }

    const itemData = source.toObject();
    itemData.system.slug = conditionName;
    itemData._stats.compendiumSource = uuid;
    // Mirror only SFRPG's new-condition branch; existing effects and removal stay native.
    const [item] = await this.createEmbeddedDocuments("Item", [itemData]);
    if (!item) {
      throw new Error(game.i18n.format("SFA.Conditions.CreationFailed", { condition: conditionName }));
    }
    await this._updateActorCondition(conditionName, true);
    Hooks.callAll("onActorSetCondition", { actor: this, item, conditionName, enabled });
    for (const token of this.getActiveTokens(true)) {
      token._onApplyStatusEffect(conditionName, enabled);
    }
    return enabled;
  };
  actorPrototype.setCondition[MODULE_ID] = true;
}
