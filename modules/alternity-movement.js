export function getAlternityLandSpeeds(landSpeed) {
  const runSpeed = Math.floor(landSpeed / 7) * 5;
  const walkSpeed = Math.floor(runSpeed / 20 + 1) * 5;
  const easySwimSpeed = (Math.floor((walkSpeed - 5) * 0.1) + 1) * 5;
  return { runSpeed, walkSpeed, easySwimSpeed };
}

export function registerAlternityTokenRuler(isEnabled) {
  CONFIG.Token.rulerClass = class AlternityTokenRuler extends CONFIG.Token.rulerClass {
    _getSegmentStyle(waypoint) {
      return this.#applyMovementColor(super._getSegmentStyle(waypoint), waypoint);
    }

    _getGridHighlightStyle(waypoint, offset) {
      return this.#applyMovementColor(super._getGridHighlightStyle(waypoint, offset), waypoint);
    }

    #applyMovementColor(style, waypoint) {
      const actor = this.token.actor;
      if (!isEnabled() || (actor?.type !== "character" && actor?.type !== "npc2")) return style;

      const speed = actor.system.attributes?.speed;
      const landSpeed = Number(speed?.land?.value);
      if (!Number.isFinite(landSpeed) || landSpeed < 0) return style;

      const { runSpeed, walkSpeed, easySwimSpeed } = getAlternityLandSpeeds(landSpeed);
      let greenLimit, yellowLimit, maxSpeed;
      switch (waypoint.action) {
        case "walk":
          greenLimit = walkSpeed;
          yellowLimit = runSpeed;
          maxSpeed = landSpeed;
          break;
        case "fly":
          greenLimit = landSpeed;
          yellowLimit = maxSpeed = Number(speed.flying?.value);
          break;
        case "swim":
          greenLimit = easySwimSpeed;
          yellowLimit = maxSpeed = Number(speed.swimming?.value);
          break;
        default:
          return style;
      }
      if (!Number.isFinite(maxSpeed) || (waypoint.action !== "walk" && maxSpeed <= 0)) return style;

      const cost = waypoint.measurement.cost;
      if (cost > maxSpeed) style.color = 0xff0000;
      else if (cost <= greenLimit) style.color = 0x00cc44;
      else if (cost <= yellowLimit) style.color = 0xffff00;
      else style.color = 0xff8800;
      return style;
    }
  };
}
