import { MODULE_ID, SETTING_KEYS, isAlternitySkillActor } from "./alternity-constants.js";

const TRACE_LIMIT = 100;
const EDITABLE_FIELD = "input:not([type=hidden]), textarea, select, [contenteditable=true]";

export function registerAlternitySheetDiagnostics() {
  let entry = 0;
  const renderedRoots = new WeakMap();
  const isEnabled = () => game.settings.get(MODULE_ID, SETTING_KEYS.sheetDiagnostics) === true;

  game.settings.register(MODULE_ID, SETTING_KEYS.sheetDiagnostics, {
    name: "SFA.Settings.SheetDiagnostics.Name",
    hint: "SFA.Settings.SheetDiagnostics.Hint",
    scope: "client",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => { entry = 0; }
  });

  const log = (event, actor, details) => {
    entry += 1;
    console.info(`SF-A Sheet Trace ${JSON.stringify({ entry, ms: Math.round(performance.now()), event, actor: actor.uuid, ...details })}`);
    if (entry === TRACE_LIMIT) {
      console.info("SF-A Sheet Trace limit reached. Toggle the diagnostic setting off and on to capture again.");
    }
  };
  const canLog = actor => entry < TRACE_LIMIT && isAlternitySkillActor(actor) && isEnabled();
  const fieldName = field => field?.getAttribute("name") || field?.localName;

  for (const kind of ["Actor", "Item", "ActiveEffect"]) {
    const getActor = doc => kind === "Actor" ? doc : doc.actor ?? doc.parent?.actor ?? doc.parent;
    for (const phase of ["preUpdate", "update"]) {
      const event = `${phase}${kind}`;
      Hooks.on(event, (doc, changes, options, userId) => {
        const actor = getActor(doc);
        if (!canLog(actor)) return;
        const paths = Object.keys(foundry.utils.flattenObject(changes));
        log(event, actor, {
          document: kind === "Actor" ? undefined : doc.uuid,
          paths: paths.slice(0, 12),
          pathCount: paths.length,
          origin: userId === game.user.id ? "local" : "remote",
          renderSuppressed: options?.render === false,
          skipAlternityRefresh: options?.[MODULE_ID]?.skipAlternityRefresh === true
        });
      });
    }
    if (kind === "Actor") continue;
    for (const phase of ["create", "delete"]) {
      const event = `${phase}${kind}`;
      Hooks.on(event, doc => {
        const actor = getActor(doc);
        if (canLog(actor)) log(event, actor, { document: doc.uuid });
      });
    }
  }

  Hooks.on("renderActorSheet", (app, html) => {
    const actor = app.actor;
    if (!canLog(actor)) return;
    const previousRoot = renderedRoots.get(app);
    const active = previousRoot?.ownerDocument.activeElement;
    const root = html?.[0] ?? html;
    log("renderActorSheet", actor, {
      appId: app.appId,
      focusedField: previousRoot?.contains(active) ? fieldName(active.closest(EDITABLE_FIELD)) : undefined
    });
    if (!root || root === previousRoot) return;
    renderedRoots.set(app, root);
    for (const event of ["focusin", "select", "change"]) {
      root.addEventListener(event, ({ target }) => {
        const field = target.closest?.(EDITABLE_FIELD);
        if (field && canLog(actor)) log(event, actor, { appId: app.appId, field: fieldName(field) });
      }, true);
    }
  });
}
