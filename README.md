# Starfinder Alternity Overlay

![Foundry v14](https://img.shields.io/badge/foundry-v14-green)
![AI](https://img.shields.io/badge/AI-assisted-blueviolet?style=for-the-badge)

## Overview

Starfinder Alternity Overlay is a Foundry VTT module for running a lower-power, Alternity-inspired progression model on top of the Starfinder 1e system.

The module adds an Alternity-style skill point economy, custom spell and psionic handling, sheet overlays, extra combat skills, and item-level controls for costs and species adjustments, while continuing to use the SFRPG system as the rules and document base.

This repository targets Foundry VTT v14 and the SFRPG system. It does not modify SFRPG system files.

## Current Feature Set

- Alternity skill point tracking for character actors, including available, used, and remaining totals.
- Configurable starting and per-level skill point formulas.
- Intelligence-based starting point scaling.
- Character sheet book icons for all configured Alternity skills currently open the same Alternity rules journal entry. Individual skill pages are not yet mapped.
- With the overlay enabled, character and NPC2 token paths and grid highlights use the sheet's speed thresholds. Green indicates walk, glide or easy swim; yellow indicates run, fly or swim; orange indicates sprint. Red means the selected mode's maximum speed was exceeded. Other modes and actors without a fly or swim speed for the selected mode retain Starfinder colours.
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

## Actor and Item Behavior

### Character Actors

- Character actors receive Alternity skill point and spell power flag data.
- Skill point totals are recalculated when actors or embedded items change.
- Hover over **Skill Points** to see the cost of each purchased skill and item, any flaw bonuses, and the remaining points.
- FX and Psionics tabs are rendered onto the spellbook area for character sheets.
- Alternity spellcasting intercepts SFRPG spell use for typed FX and Psionic spells.

### NPC2 Actors

- NPC2 actors receive the additional Alternity weapon skills.
- The overlay can relabel the custom profession/weapon skills for display.
- NPC2 skill points are charged only for ranks above the linked ability modifier. The first purchased rank adds the base cost, and each purchased rank adds the skill's per-rank cost. Unlisted skills use the generic Profession rate.
- With Optional Rule 2C enabled, NPC2s pay the listed per-rank cost. With it disabled, the second purchased rank costs 1 extra point, the third costs 2 extra points, and so on.

### Initiative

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

## Settings

The module currently exposes these world settings:

- `Enable Alternity Overlay`
	- Turns the Alternity overlay features on or off.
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


