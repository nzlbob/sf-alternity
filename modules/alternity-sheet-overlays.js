import { FLAG_KEYS, MODULE_ID, getActorSkillPointFlagData, getActorXpFlagData } from "./alternity-constants.js";
import { calculateActorActionCount, refreshActorExperience, refreshActorSkillPointTotals } from "./alternity-skill-points.js";
import { getAlternityLandSpeeds } from "./alternity-movement.js";

export function applyAlternityActorSheetOverlay(app, html) {
  const actor = app?.actor;
  if (!actor || (actor.type !== "character" && actor.type !== "npc2")) return;

  const root = html instanceof jQuery ? html[0] : html;
  if (!root) return;

  if (actor.type === "character") {
    replaceCombatManeuverDisplay(root, actor);
    const skillPointData = getActorSkillPointFlagData(actor);
    const xpData = getActorXpFlagData(actor);
    replaceSkillRankSummary(root, actor, skillPointData);
    replaceSkillRankColumnLabel(root);
    relabelSkillRankInputs(app, root, actor);
    // replaceExperienceDisplay(app, root, actor, xpData);
  }

  if (actor.type === "npc2") {
    displayNpc2Actions(root, actor);
    const skillPointData = getActorSkillPointFlagData(actor);
    injectNpc2SkillPointSummary(app, root, actor, skillPointData);
  }

  replaceSpeedTooltip(root, actor);
  relabelProfessionSkills(root, actor);
}

function replaceCombatManeuverDisplay(root, actor) {
  const field = root.querySelector(".attribute.cmd");
  const label = field?.querySelector(".attribute-name");
  const value = field?.querySelector(".attribute-value > span");
  if (!label || !value) return;

  const actions = calculateActorActionCount(actor);
  if (actions === null) return;

  label.textContent = game.i18n.localize("SFA.ActorActions.Label");
  value.textContent = String(actions);
  delete field.dataset.tooltip;
}

function displayNpc2Actions(root, actor) {
  const field = root.querySelector(".attribute.initiative");
  if (!field) return;

  const actions = calculateActorActionCount(actor);
  let display = field.querySelector(".sfa-npc2-actions");
  if (actions === null) {
    display?.remove();
    return;
  }

  if (!display) {
    display = field.ownerDocument.createElement("small");
    display.className = "sfa-npc2-actions";
    field.append(display);
  }
  display.textContent = game.i18n.format("SFA.ActorActions.Count", { count: actions });
}

export function applyAlternityStarshipSheetOverlay(app, html) {
  const actor = app?.actor;
  if (actor?.type !== "starship") return;

  const root = html instanceof jQuery ? html[0] : html;
  if (!root) return;

  for (const row of root.querySelectorAll("ol.attribute-multibox > li.flexrow")) {
    const label = row.querySelector(":scope > label");
    if (!label) continue;

    const text = label.textContent?.trim();
    if (text === "AC") {
      label.textContent = "KAC";
      continue;
    }

    if (text === "TL") {
      label.textContent = "EAC";
    }
  }
}

function injectNpc2SkillPointSummary(app, root, actor, skillPointData) {
  const list = root.querySelector("ul.skills-list");
  console.log("injectNpc2SkillPointSummary called with skillPointData:", skillPointData);




  if (!list) return;

  let row = list.querySelector("li.alternity-npc2-skill-points");
  if (!row) {
    row = document.createElement("li");
    row.className = "skill flexrow alternity-npc2-skill-points";
    list.insertBefore(row, list.firstChild ?? null);
  }

  row.innerHTML = `
    <span class="alternity-npc2-skill-points-label" style="display:flex; align-items:center; gap:0.25rem; white-space:nowrap; min-width:0;">
      <strong>Skill Points:</strong>
      <span>${skillPointData.used} / ${skillPointData.available}</span>
    </span>
    <a class="alternity-npc2-skill-recalc" role="button" aria-label="Recalculate NPC2 skill points" title="Recalculate NPC2 skill points" style="margin-left:auto; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center;">
      <i class="fas fa-sync-alt"></i>
    </a>
  `;
  styleSkillPointSummary(row, skillPointData, "Alternity NPC2 Skill Points", skillPointData.tooltip ?? []);

  bindNpc2SkillPointRecalcButton(app, actor, row);
}

function bindNpc2SkillPointRecalcButton(app, actor, row) {
  const button = row.querySelector(".alternity-npc2-skill-recalc");
  if (!button || button.dataset.alternityBound === "true") return;

  button.addEventListener("click", async (event) => {
    event.preventDefault();
    if (button.dataset.alternityBusy === "true") return;

    button.dataset.alternityBusy = "true";
    button.classList.add("disabled");

    try {
      await refreshActorSkillPointTotals(actor, { force: true });
      void app.render(false);
    } finally {
      button.dataset.alternityBusy = "false";
      button.classList.remove("disabled");
    }
  });

  button.dataset.alternityBound = "true";
}

function replaceSkillRankSummary(root, actor, skillPointData) {
  const summary = root.querySelector(".skills-list > h3.skill-ranks");
  if (!summary) return;

  const toggle = summary.querySelector(".option-toggle");
  let label = summary.querySelector(".alternity-skill-point-label");
  if (!label) {
    label = document.createElement("span");
    label.classList.add("alternity-skill-point-label");
    summary.insertBefore(label, toggle ?? null);
  }

  for (const node of [...summary.childNodes]) {
    if (node === label || node === toggle) continue;
    if (node.nodeType === Node.TEXT_NODE) {
      summary.removeChild(node);
    }
  }

  label.textContent = `Skill Points: ${skillPointData.used} / ${skillPointData.available}`;

  const { breakdown } = skillPointData;
  const tooltipLines = [
    ...(breakdown?.skills ?? []).map(({ key, label, ranks, cost }) => {
      const name = actor.system?.skills?.[key]?.subname?.trim() || label;
      return `${name}: Ranks ${ranks}, Cost ${cost}`;
    }),
    ...(breakdown?.items ?? []).map(({ name, cost, isFlaw }) =>
      `${name}: ${isFlaw ? `Bonus +${cost}` : `Cost ${cost}`}`),
    `Total Used: ${skillPointData.used}`,
    `Remaining: ${skillPointData.available - skillPointData.used}`
  ];
  styleSkillPointSummary(summary, skillPointData, "Alternity Skill Points", tooltipLines);
}

function styleSkillPointSummary(summary, skillPointData, title, tooltipLines) {
  summary.style.display = "flex";
  summary.style.alignItems = "center";
  summary.style.justifyContent = "space-between";
  summary.style.gap = "0.5rem";
  summary.style.flexWrap = "nowrap";
  summary.classList.toggle("red", skillPointData.used > skillPointData.available);
  summary.dataset.tooltip = [
    `<strong>${title}</strong>`,
    `${skillPointData.used} used / ${skillPointData.available} available`,
    ...tooltipLines.map(line => foundry.utils.escapeHTML(line))
  ].join("<br>");
}

function replaceSkillRankColumnLabel(root) {
  const rankHeader = root.querySelector(".skill-header-rank");
  if (rankHeader) {
    rankHeader.textContent = "Skill Points";
  }
}

function replaceSpeedTooltip(root, actor) {
  const speedElement = root.querySelector("li.attribute.speed");
  const speed = actor.system?.attributes?.speed;
  if (!speedElement || !speed) return;

  const landSpeed = Number(speed.land?.value ?? 0) || 0;

  const { runSpeed, walkSpeed, easySwimSpeed } = getAlternityLandSpeeds(landSpeed);
  const fastClimbSpeed = Math.floor(walkSpeed * 2);
  const flyingSpeed = Number(speed.flying?.value ?? 0) || 0;
  const swimmingSpeed = Number(speed.swimming?.value ?? 0) || 0;
  const speedUnit = game.i18n.localize("SFRPG.Units.Speed");
  const tooltipLines = [
    `<strong>${game.i18n.localize("SFRPG.Speed")}s</strong>`,
    `${game.i18n.localize("SFA.Speed.Sprint")} (-3)  - ${formatAlternityNumber(landSpeed)} ${speedUnit} `,
    `${game.i18n.localize("SFA.Speed.Run")} (-2)  - ${formatAlternityNumber(runSpeed)} ${speedUnit} `,
    `${game.i18n.localize("SFA.Speed.Walk")} (0) - ${formatAlternityNumber(walkSpeed)} ${speedUnit} `,
    `${game.i18n.localize("SFA.Speed.Climbing")} (-1) - ${formatAlternityNumber(walkSpeed)} ${speedUnit} `,
    `${game.i18n.localize("SFA.Speed.FastClimb")} (-3) - ${formatAlternityNumber(fastClimbSpeed)} ${speedUnit} `


  ];

  if (flyingSpeed > 0) {
    const maneuverability = CONFIG.SFRPG.flightManeuverability?.[speed.flying?.maneuverability]
      ?? speed.flying?.maneuverability
      ?? "";
    tooltipLines.push(
          `${game.i18n.localize("SFA.Speed.Flying")} (-2) - ${formatAlternityNumber(flyingSpeed)} ${speedUnit} `,
      `${game.i18n.localize("SFA.Speed.Glide")} (-1) - ${formatAlternityNumber(landSpeed)} ${speedUnit} `  
    );
  }

  if (swimmingSpeed > 0) {
    tooltipLines.push(
      `${game.i18n.localize("SFA.Speed.Swimming")} (no action) - ${formatAlternityNumber(swimmingSpeed)} ${speedUnit} `,
      `${game.i18n.localize("SFA.Speed.EasySwimming")} (-2) - ${formatAlternityNumber(easySwimSpeed)} ${speedUnit} `
    );
  }

  speedElement.setAttribute("data-tooltip-class", "wide-tooltip");
  speedElement.setAttribute("data-tooltip", tooltipLines.join("<br>"));
}

function relabelSkillRankInputs(app, root, actor) {
  for (const input of root.querySelectorAll("input.skill-ranks")) {
    input.setAttribute("title", "Skill Points");
    input.setAttribute("aria-label", "Skill Points");
    input.dataset.alternityOverlay = MODULE_ID;

    if (input.dataset.alternitySkillPointBound !== "true") {
      input.addEventListener("change", () => scheduleSkillPointRefresh(app, actor));
      input.dataset.alternitySkillPointBound = "true";
    }
  }

  for (const toggle of root.querySelectorAll(".skill-proficiency")) {
    if (toggle.dataset.alternitySkillPointBound === "true") continue;

    toggle.addEventListener("click", () => scheduleSkillPointRefresh(app, actor));
    toggle.dataset.alternitySkillPointBound = "true";
  }
}

function replaceExperienceDisplay(app, root, actor, xpData) {
  const experienceInput = root.querySelector('.charlevel .experience input[name="system.details.xp.value"]');
  if (experienceInput) {
    experienceInput.name = `flags.${MODULE_ID}.${FLAG_KEYS.xp}.value`;
    experienceInput.value = String(xpData.value ?? 0);
    experienceInput.setAttribute("title", "Alternity XP");
    experienceInput.setAttribute("aria-label", "Alternity XP");
    bindAlternityXpInput(app, actor, experienceInput);
  }

  const maxLabel = root.querySelector(".charlevel .experience .max");
  if (maxLabel) {
    maxLabel.textContent = ` / ${formatAlternityNumber(xpData.max ?? 0)}`;
  }

  const bar = root.querySelector(".charlevel .xpbar .bar");
  if (bar) {
    bar.style.width = `${xpData.progressPct ?? 0}%`;
  }

  const levelBlock = root.querySelector(".charlevel");
  if (levelBlock) {
    levelBlock.setAttribute("data-tooltip", (xpData.tooltip ?? []).join("<br>"));
  }
}

function relabelProfessionSkills(root, actor) {
  for (const row of root.querySelectorAll("li.skill[data-skill]")) {
    const skillKey = row.dataset.skill;
    if (!/^pro\d+$/i.test(skillKey ?? "")) continue;

    const skill = actor.system?.skills?.[skillKey];
    const visibleLabel = skill?.subname?.trim();
    if (!visibleLabel) continue;

    const nameElement = row.querySelector(".skill-name");
    if (nameElement) {
      replaceSkillNameText(nameElement, visibleLabel);
      nameElement.setAttribute("aria-label", visibleLabel);
      nameElement.setAttribute("title", visibleLabel);
    }

    updateSkillTooltip(row, skill, visibleLabel, skillKey);
  }
}

function replaceSkillNameText(nameElement, visibleLabel) {
  for (const node of [...nameElement.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      nameElement.removeChild(node);
    }
  }

  nameElement.insertBefore(document.createTextNode(visibleLabel), nameElement.firstChild ?? null);
}

function updateSkillTooltip(row, skill, visibleLabel, skillKey) {
  const stateHints = [];
  if (skill?.hasArmorCheckPenalty) stateHints.push("Armor Check Penalty");
  if (skill?.isTrainedOnly) stateHints.push("Trained Only");

  const tooltipLines = [
    `<strong>${visibleLabel}</strong>`
  ];

  if (stateHints.length > 0) {
    tooltipLines.push(`(<em>${stateHints.join("; ")}</em>)`);
  }

  tooltipLines.push(`Modifier: @skills.${skillKey}.mod`);
  tooltipLines.push(`Ranks: @skills.${skillKey}.ranks`);

  for (const tip of skill?.tooltip ?? []) {
    tooltipLines.push(tip);
  }

  row.setAttribute("data-tooltip", tooltipLines.join("<br/>"));
}

function formatAlternityNumber(value) {
  return new Intl.NumberFormat().format(Number(value) || 0);
}

function bindAlternityXpInput(app, actor, input) {
  if (input.dataset.alternityXpBound === "true") return;

  input.addEventListener("change", async (event) => {
    const target = event.currentTarget;
    const value = Math.max(Number(target?.value ?? 0) || 0, 0);

    await actor.update({
      [`flags.${MODULE_ID}.${FLAG_KEYS.xp}.value`]: value
    });

    await refreshActorExperience(actor, { force: true });
    void app.render(false);
  });

  input.dataset.alternityXpBound = "true";
}

function scheduleSkillPointRefresh(app, actor) {
  if (app._alternitySkillPointRefreshTimer) {
    clearTimeout(app._alternitySkillPointRefreshTimer);
  }

  app._alternitySkillPointRefreshTimer = setTimeout(async () => {
    app._alternitySkillPointRefreshTimer = null;
    await refreshActorSkillPointTotals(actor, { force: true });
    void app.render(false);
  }, 0);
}