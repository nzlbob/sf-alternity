# Starfinder Alternity Overlay

![Foundry v14](https://img.shields.io/badge/foundry-v14-green)
![AI](https://img.shields.io/badge/AI-assisted-blueviolet?style=for-the-badge)

## Overview

Starfinder Alternity Overlay is a Foundry VTT module for running a lower-power, Alternity-inspired progression model on top of the Starfinder 1e system.

The module adds an Alternity-style skill point economy, custom spell and psionic handling, sheet overlays, extra combat skills, and item-level controls for costs and species adjustments, while continuing to use the SFRPG system as the rules and document base.

This repository targets Foundry VTT v14 and the SFRPG system. It does not modify SFRPG system files.

## Current Feature Set

- Alternity skill point tracking for character actors, including available, used, and remaining totals.
- Select native and Alternity class skills on the actor's class item. Each class skill costs one fewer skill point per rank.
- Configurable starting and per-level skill point formulas.
- Intelligence-based starting point scaling.
- Character sheet book icons for all configured Alternity skills currently open the same Alternity rules journal entry. Individual skill pages are not yet mapped.
- With the overlay enabled, character and NPC2 token paths and grid highlights use the sheet's speed thresholds. Green indicates walk, glide or easy swim; yellow indicates run, fly or swim; orange indicates sprint. Red means the selected mode's maximum speed was exceeded. Other modes and actors without a fly or swim speed for the selected mode retain Starfinder colours.
- Character and NPC2 base movement speeds use their prepared Strength and Dexterity. The module saves only changed base speeds; Starfinder still applies armor and other movement modifiers.
- Species-based maximum skill point adjustment on race/species items.
- Alternity overlay on supported actor sheets that relabels skill ranks as skill points and replaces the XP display with Alternity XP tracking.
- Additional weapon skills added to supported actors:
	- Basic Melee
	- Advanced Melee
	- Small Arms
	- Long Arms
	- Heavy Weapons
	- Sniper Weapons
	- Grenades
	- Special Weapons
- Skill point costs for supported items such as feats, races, themes, classes, and similar progression items.
- FX and Psionics split into separate spellbook tabs on character sheets.
- Alternity spellcasting flow for FX and Psionic spells, including power pools, level-based power spend, and custom cast dialog behavior.
- Drag-and-drop spell entries on the FX and Psionics tabs using the native SFRPG actor-sheet drag handler.
- Custom Alternity spell and feat item sheets.
- Native SFRPG race/species sheet augmentation for species-specific skill point adjustment.
- Per-damage-type rolled and fixed armour protection that stacks with native SFRPG DR/ER.
- Optional hiding of core SFRPG compendiums from the Compendium directory.
- Included bonus compendiums for actors, items, and macros.

## Requirements

- Foundry VTT v14.
- Starfinder First Edition system for Foundry (`sfrpg`).
- A world using the SFRPG system.

## Installation

Install the module with the manifest URL:

```text
https://raw.githubusercontent.com/nzlbob/sf-alternity/refs/heads/main/module.json
```

Or install manually from the repository zip:

```text
https://github.com/nzlbob/sf-alternity/archive/refs/heads/main.zip
```

## Getting Started

1. Install and enable the module in an SFRPG world.
2. Open Configure Settings and review the Alternity settings.
3. For character use, select the Alternity Character Sheet where needed.
4. Open a character and assign skills, feats, spells, psionics, and species entries as normal.
5. Use the overlay totals to monitor Alternity skill point usage.

### Tracing interrupted sheet edits

If a character or NPC2 sheet resets an edit or loses focus, enable **Trace Character Sheet Updates** in the Alternity settings on the affected client. Open the browser console (F12), filter for `SF-A Sheet Trace`, then reopen the sheet and reproduce the issue. Copy the lines around the interruption, including any `renderActorSheet`, `updateActor`, `updateItem`, or `updateActiveEffect` entries.

The trace records field names, update paths and document IDs, but not field values or selected text. It stops after 100 events; toggle the setting off and back on to start another capture. Turn it off when finished.

## Actor and Item Behavior

### Character Actors

- With the overlay enabled, character Resolve Points use the module's Resolve rule, which currently preserves Starfinder's calculation.

- Character actors receive Alternity skill point and spell power flag data.
- Skill point totals are recalculated when actors or embedded items change. Item-triggered SF-Alternity writes run on the client that made the item change, not on clients that only receive the notification.
- Skill-rank recovery backups are updated only when character level or the saved rank map changes. Backup-only writes do not refresh the actor sheet.
- Character and NPC2 action counts are refreshed with skill points and stored at `flags.sf-alternity.actions.value`. The count uses CON and WIL modifiers (Starfinder's Wisdom for WIL) and Extra Action feats, with a range of 1 to 4. On the character sheet, **Actions** replaces the **KAC + 8** display without changing combat maneuver defense.
- Hover over **Skill Points** to see the cost of each purchased skill and item, any flaw bonuses, and the remaining points.
- FX and Psionics tabs are rendered onto the spellbook area for character sheets.
- Alternity spellcasting intercepts SFRPG spell use for typed FX and Psionic spells.

### NPC2 Actors

- The Initiative box shows **Actions** below the initiative controls.
- NPC2 actors receive the additional Alternity weapon skills.
- The overlay can relabel the custom profession/weapon skills for display.
- NPC2 skill points are charged only for ranks above the linked ability modifier. The first purchased rank adds the base cost, and each purchased rank adds the skill's per-rank cost. Unlisted skills use the generic Profession rate.
- With Optional Rule 2C enabled, NPC2s pay the listed per-rank cost. With it disabled, the second purchased rank costs 1 extra point, the third costs 2 extra points, and so on.

### Step dice in roll formulas

With the Alternity overlay enabled, append a space and `s` followed by a signed or unsigned step count. Explicit steps keep flat bonuses unchanged, even on rolls that normally convert them to steps.

- `/r 1d20+2 s2` rolls `1d20+2 + 1d6`.
- `/r 1d20+2 s-2` rolls `1d20+2 - 1d6`.
- `/r 1d20+2 s0` rolls just `1d20+2`.

### Initiative

- In normal combat, the tracker shows up to four action marks above initiative. Before rolling, it shows the actor's count; once rolled, initiative caps it at one below 15, two at 15–24, three at 25–29, and four at 30 or more. Starship and chase trackers are unchanged.

- With the Alternity overlay enabled, non-starship initiative keeps its normal calculated bonus flat, including any Int/Dex correction. Existing initiative modifiers default to **Fixed bonus**.
- To add steps, edit a modifier with **Affected Attribute: Initiative** and choose **Step modifier** under **Specific Affected Value**. Use a constant modifier for an always-on effect or a situational modifier to toggle it in the roll dialog. Steps stack separately from flat bonuses and are converted to one signed step die. The dialog's free-text bonus still uses normal SFRPG formula arithmetic.
- A fixed `+2` and a `+1` step produce `1d20 + 2 + 1d4`. Starship initiative is unchanged.

### Ability Checks

- The calculated ability modifier (`abilities.xxx.mod`) is a fixed bonus. Constant Ability Score modifiers are already included in that value and remain fixed.
- Modifiers with **Affected Attribute: Ability Check** or **Ability Checks** are steps. Constant modifiers apply automatically; situational modifiers remain selectable in the roll dialog. They are stacked using SFRPG's normal modifier rules before being converted to one signed step die.
- For example, an ability modifier of `+2` and a `+1` Ability Check modifier produce `1d20 + 2 + 1d4`.

### Saving Throws

- Calls to an Alternity actor's Fortitude, Reflex, or Will save are redirected to the mapped skill check: **Stamina** (`pro990`), **Acrobatics** (`acr`), or **Resolve** (`pro991`), respectively.
- Save-roll options are forwarded unchanged, including the event, DC, DC display, quick-roll setting, chat-message setting, and close callback.
- If the requested save is not mapped or its mapped skill is unavailable, the module logs a warning and falls back to SFRPG's normal save roll.

### Weapon Attacks

- With the overlay enabled, mapped weapon types on characters and NPC2 actors add the full weapon skill modifier to the d20. This replaces the normal ability, base attack bonus, and proficiency terms.
- Weapon accuracy (`Attack Bonus`), applicable attack modifiers, and situational bonuses entered in the roll dialog (such as range) combine into a signed step die. For example, a +5 weapon skill and +1 accuracy roll `1d20 + (5) + 1d4`.
- Damage rolls keep SFRPG's normal formulas: `1d4 + 1` adds one flat damage, not another die.
- Unmapped weapons and other attack types keep their SFRPG attack calculation or their existing dedicated roll handler.

### Starship Weapon Attacks

With the overlay enabled, gunners add Piloting ranks and modified Dexterity to `1d20`, without substituting BAB. ECM uses Computers and Intelligence; melee uses Engineering and Intelligence. NPC2 ranks and preset NPC crew skill totals already include their ability contribution.

Other skill modifiers (including the unskilled penalty), weapon accuracy, weapons array damage, power core penalties and selected situational modifiers combine into one signed step die.

### Starship Critical Damage

`ALTERNITY_STARSHIP_CRITICAL_MODIFIERS` in [alternity-constants.js](modules/alternity-constants.js) controls each damaged system's `mod` and the power core's penalty to other systems (`modOther`). The tables default to SFRPG values. Robust repairs use the patched table, and turrets use the worst weapons array penalty.

### Race / Species Items

- Race items can add or subtract available Alternity skill points through the species adjustment field.
- The field is injected into the native SFRPG race/species sheet rather than replacing the whole sheet.

### Spell Items

- Spell items can be marked as FX or Psionic.
- FX and Psionic spells are separated into their own tabs.
- Dragging spell entries from those tabs uses SFRPG-compatible item drag data.

### Feat and Progression Items

- Supported item types can carry Alternity skill point costs.
- Flaw-style entries can be marked to add points instead of spending them.

### Armour Protection

- Equipment armour sheets provide a formula for each SFRPG kinetic and energy damage type.
- A formula beginning with `+` or `-` is additive, whether it is a constant or dice formula. For example, `+2` and `+1d4` both add to the result.
- A formula without a leading sign competes with other unsigned formulas, whether constant or rolled. Only the highest effective unsigned result applies.
- Unsigned dice formulas and dice formulas beginning with `+` have a minimum effective result of 0; chat still shows the raw result when clamped. A dice formula beginning with `-` applies its raw negative result additively.
- Native SFRPG DR/ER is added to all signed terms and the best unsigned term. Native damage-reduction bypass rules continue to apply.
- The final mitigation cannot be less than zero. Armour rolls and the mitigation breakdown are posted using the configured core roll mode.

### Actor Conditions

- With the Alternity overlay enabled, newly applied Prone uses the effect Item from the SF-Alternity Items compendium. Prone keeps its existing Starfinder mechanics, and other conditions still use Starfinder's own items.
- Existing Prone effects are unchanged. Clear and reapply Prone to use the SF-Alternity item. If the item can't be loaded, the module warns and applies native Prone.
- Dodge I overrides the native `cowering` status. Clear any existing Cowering or Cover effect before applying Dodge I from the HUD or actor sheet. The effect uses the modifiers configured on the Dodge I Item, not native Cowering's modifiers.
- To override another existing condition, add its Starfinder status ID and the UUID of a player-readable effect Item to `ALTERNITY_CONDITION_OVERRIDES` in `modules/alternity-constants.js`. The Item's `system.slug` must be blank or match that status ID; the applied Item always receives the status ID as its slug. This registry does not add or hide statuses.

## Settings

The module currently exposes these world settings:

- `Enable Alternity Overlay`
	- Turns the Alternity overlay features on or off.
- `Enable SF-A Armour DR`
	- Enables fixed and rolled armour mitigation. When disabled, damage uses only native SFRPG DR/ER.
- `Hide Core SFRPG Compendiums`
	- Removes core SFRPG compendiums from the sidebar for a cleaner Alternity-focused world.
- `Base Starting Skill Points`
	- Flat starting pool before Intelligence is applied.
- `Intelligence Skill Point Multiplier`
	- Multiplier applied to Intelligence score for starting points.
- `Per-Level Skill Point Base`
	- Base points gained for each level above 1.
- `Per-Level Skill Point Increment`
	- Additional scaling applied by level.

## Included Compendiums

The module ships with the following compendiums:

- `Bonus Actors`
- `Bonus Items`
- `Bonus Macros`

## Notes and Limitations

- The module is written for Foundry v14-era APIs and SFRPG integration patterns.
- It extends SFRPG behavior from the module side and does not patch system files.
- Character overlay behavior is tied to the registered Alternity character sheet integration path.
- Race/species sheet customization uses render-time augmentation because full sheet overrides are more fragile against SFRPG internals.
- This project is still an active overlay/framework rather than a complete Alternity total conversion.

## Repository Structure

- `modules/` module logic and Foundry hooks.
- `templates/` module-owned templates and injected UI partials.
- `templates-SF/` SFRPG-derived template references kept in the repository for comparison and experimentation.
- `styles/` module stylesheet.
- `lang/` localization.
- `packs/` bundled compendium content.

## Development Notes

- Foundry core and SFRPG system files are reference-only and should not be edited.
- When extending SFRPG sheets, prefer small render-time augmentation over large full-template overrides unless the exact SFRPG sheet class is being subclassed.

## Roadmap Direction

The intended direction of the module includes:

- deeper Alternity-style class, achievement, perk, and flaw progression
- expanded item cost coverage
- continued tuning of the skill point economy
- further SFRPG sheet integration where low-risk extension points exist


