export const MODULE_ID = "sf-alternity";

export const STEP_DICE = {
  "-10": "-3d20",
  "-9": "-3d20",
  "-8": "-3d20",
  "-7": "-3d20",
  "-6": "-2d20",
  "-5": "-1d20",
  "-4": "-1d12",
  "-3": "-1d8",
  "-2": "-1d6",
  "-1": "-1d4",
  "0": "0",
  "1": "1d4",
  "2": "1d6",
  "3": "1d8",
  "4": "1d12",
  "5": "1d20",
  "6": "1d20",
  "7": "1d20",
  "8": "1d20",
  "9": "1d20",
  "10": "1d20"
};


export const SETTING_KEYS = {
  enableOverlay: "enableAlternity",
  sheetDiagnostics: "sheetDiagnostics",
  armorDamageReduction: "enableArmorDamageReduction",
  autoAddUnarmedStrike: "autoAddUnarmedStrike",
  hideCoreCompendiums: "hideCoreSfrpgCompendiums",
  abilityConversion: "abilityConversion",
  skillRankLimitOffset: "skillRankLimitOffset",
  startingSkillPointsBase: "startingSkillPointsBase",
  intelligenceMultiplier: "intelligenceMultiplier",
  levelSkillPointBase: "levelSkillPointBase",
  levelSkillPointIncrement: "levelSkillPointIncrement",
  specialtySkillRule2C: "specialtySkillRule2C",
  shortRestResolveFx: "shortRestResolveFx",
  shortRestResolvePsionics: "shortRestResolvePsionics",
  shortRestFxRecoveryFormula: "shortRestFxRecoveryFormula",
  shortRestPsionicRecoveryFormula: "shortRestPsionicRecoveryFormula",
  starshipArmorClassBase: "starshipArmorClassBase",
  starshipTargetLockBase: "starshipTargetLockBase",
  starshipDamageThreshold: "starshipDamageThreshold",
  starshipActionsSourceBackup: "starshipActionsSourceBackup"

};

export const ALTERNITY_CONDITION_OVERRIDES = new Map([
  ["prone", "Compendium.sf-alternity.sfa_items.Item.XeRGqHVtcZ7vsgJ0"],
  ["dead", "Compendium.sf-alternity.sfa_items.Item.nEJIWMKbPjqKuelo"],
  ["dying", "Compendium.sf-alternity.sfa_items.Item.4MxAK5uS0zMNWhUK"],
  ["shaken", "Compendium.sf-alternity.sfa_items.Item.nywSVEeDvp1bk7L3"],
  // Dodge conditions
  ["cowering", "Compendium.sf-alternity.sfa_items.Item.dedyugYXPmpkn73V"],
  ["dazed", "Compendium.sf-alternity.sfa_items.Item.64watLD5FUCtR3jF"],
  ["dazzled", "Compendium.sf-alternity.sfa_items.Item.agAC8g2ULd2E0RuV"],
  ["deafened", "Compendium.sf-alternity.sfa_items.Item.bmwHthXy3D05eV2J"],
  //cover conditions
  ["frightened", "Compendium.sf-alternity.sfa_items.Item.qQtlTECbdW6lS4h2"],
  ["grappled", "Compendium.sf-alternity.sfa_items.Item.FO9NDCdBlh4dcz29"],
  ["helpless", "Compendium.sf-alternity.sfa_items.Item.6ZUl0cLuGXISWhqF"]


]);

export const SF_A_statusEffects = [
    {
        id: "asleep",
        name: "SFRPG.ConditionsAsleep",
        img: "systems/sfrpg/icons/conditions/asleep.webp",
        compendiumKey: "3iTdt2NRgIyrychR"
    },
    {
        id: "bleeding",
        name: "SFRPG.ConditionsBleeding",
        img: "systems/sfrpg/icons/conditions/bleeding.webp",
        compendiumKey: "v9RNVTqyTyaPchvd"
    },
    {
        id: "blinded",
        name: "SFRPG.ConditionsBlinded",
        img: "systems/sfrpg/icons/conditions/blinded.webp",
        compendiumKey: "tOpF6qjnlnKc10t7"
    },
    {
        id: "broken",
        name: "SFRPG.ConditionsBroken",
        img: "systems/sfrpg/icons/conditions/broken.webp",
        hud: false
    },
    {
        id: "burning",
        name: "SFRPG.ConditionsBurning",
        img: "systems/sfrpg/icons/conditions/burning.webp",
        compendiumKey: "8LdyXZl9PeXXFE8O"
    },
    {
        id: "confused",
        name: "SFRPG.ConditionsConfused",
        img: "systems/sfrpg/icons/conditions/confused.webp",
        compendiumKey: "8rIj0ewW4bL8Uph5"
    },
    {
      // Dodge I condition
        id: "cowering",
        name: "SFRPG.ConditionsDodge_01",
        img: "modules/sf-alternity/images/icons/conditions/dodge_01.webp",
        compendiumKey: "4WXJOFZ4s7TJUW6D"
    },
    {
       // Dodge II condition
        id: "dazed",
        name: "SFRPG.ConditionsDodge_02",
        img: "modules/sf-alternity/images/icons/conditions/dodge_02.webp",
        compendiumKey: "2XWEujYSyryB4oHm"
    },
     // Dodge III condition
    {
        id: "dazzled",
        name: "SFRPG.ConditionsDodge_03",
        img: "modules/sf-alternity/images/icons/conditions/dodge_03.webp",
        compendiumKey: "YjE6UGzwOTfO9p4g"
    },
    {
        id: "dead",
        name: "SFRPG.ConditionsDead",
        img: "modules/sf-alternity/images/icons/conditions/dead_02.webp",
        compendiumKey: "nEJIWMKbPjqKuelo"
    },
     // Dodge Failure condition
    {
        id: "deafened",
        name: "SFRPG.ConditionsDodge_04",
        img: "modules/sf-alternity/images/icons/conditions/dodge_04.webp",
        compendiumKey: "D8JvCEmOiWKe2UDx"
    },
    {
        id: "dying",
        name: "SFRPG.ConditionsDying",
        img: "modules/sf-alternity/images/icons/conditions/dying_02.webp",
        compendiumKey: "4MxAK5uS0zMNWhUK"
    },
    {
        id: "encumbered",
        name: "SFRPG.ConditionsEncumbered",
        img: "systems/sfrpg/icons/conditions/encumbered.webp",
        compendiumKey: "OwZA6flUQPH0jPA0"
    },
    {
        id: "entangled",
        name: "SFRPG.ConditionsEntangled",
        img: "systems/sfrpg/icons/conditions/entangled.webp",
        compendiumKey: "nFBcsp5FS1Wi46Fc"
    },
    {
        id: "exhausted",
        name: "SFRPG.ConditionsExhausted",
        img: "systems/sfrpg/icons/conditions/exhausted.webp",
        compendiumKey: "33ynSbmexuxC3cAQ"
    },

    {
        id: "fascinated",
        name: "SFRPG.ConditionsFascinated",
        img: "systems/sfrpg/icons/conditions/fascinated.webp",
        compendiumKey: "7PPRS6krnvaTHbxh"
    },
    {
        id: "fatigued",
        name: "SFRPG.ConditionsFatigued",
        img: "systems/sfrpg/icons/conditions/fatigued.webp",
        compendiumKey: "JGFn4MrDZ6X5vrzU"
    },
    {
        id: "flat-footed",
        name: "SFRPG.ConditionsFlatFooted",
        img: "systems/sfrpg/icons/conditions/flatfooted.webp",
        compendiumKey: "MZ8OoH1GE9qDMyCD"
    },
    //Cover I
    {
        id: "frightened",
        name: "SFRPG.ConditionsCover_01",
        img: "modules/sf-alternity/images/icons/conditions/cover_01.webp",
        compendiumKey: "DtwiUWi8dpzkq4tM"
    },
    //Cover II
    {
        id: "grappled",
        name: "SFRPG.ConditionsCover_02",
        img: "modules/sf-alternity/images/icons/conditions/cover_02.webp",
        compendiumKey: "4AkWDHGM6gHDepHN"
    },
    //Cover III
    {
        id: "helpless",
        name: "SFRPG.ConditionsCover_03",
        img: "modules/sf-alternity/images/icons/conditions/cover_03.webp",
        compendiumKey: "RxvbSB9ZgSCBu2jw"
    },

    {
        id: "invisible",
        name: "SFRPG.ConditionsInvisible",
        img: "systems/sfrpg/icons/conditions/invisible.webp",
        compendiumKey: "ZANamqgukV0AyXBb"
    },
    {
        id: "nauseated",
        name: "SFRPG.ConditionsNauseated",
        img: "systems/sfrpg/icons/conditions/nauseated.webp",
        compendiumKey: "LoRydw1D4bqlbkA2"
    },
    {
        id: "off-kilter",
        name: "SFRPG.ConditionsOffKilter",
        img: "systems/sfrpg/icons/conditions/offkilter.webp",
        compendiumKey: "QnGpBSHSTiszjPSb"
    },
    {
        id: "off-target",
        name: "SFRPG.ConditionsOffTarget",
        img: "systems/sfrpg/icons/conditions/offtarget.webp",
        compendiumKey: "yUtkoIshf4dPruNd"
    },
    {
        id: "overburdened",
        name: "SFRPG.ConditionsOverburdened",
        img: "systems/sfrpg/icons/conditions/overburdened.webp",
        compendiumKey: "11k3ObUIXEYFGrg9"
    },
    {
        id: "panicked",
        name: "SFRPG.ConditionsPanicked",
        img: "systems/sfrpg/icons/conditions/panicked.webp",
        compendiumKey: "BVdjvpucmvQU4cc1"
    },
    {
        id: "paralyzed",
        name: "SFRPG.ConditionsParalyzed",
        img: "systems/sfrpg/icons/conditions/paralyzed.webp",
        compendiumKey: "NV4qXRDgb7zTNkW2"
    },
    {
        id: "pinned",
        name: "SFRPG.ConditionsPinned",
        img: "systems/sfrpg/icons/conditions/pinned.webp",
        compendiumKey: "XgK4EdO5D3Fj3iWz"
    },
    {
      
        id: "prone",
        name: "SFRPG.ConditionsProne",
        img: "modules/sf-alternity/images/icons/conditions/prone_02.webp",
        compendiumKey: "XeRGqHVtcZ7vsgJ0"
    },
    {
        id: "shaken",
        name: "SFRPG.ConditionsShaken",
        img: "modules/sf-alternity/images/icons/conditions/dying_01.webp",
        compendiumKey: "nywSVEeDvp1bk7L3"
    },
    {
        id: "sickened",
        name: "SFRPG.ConditionsSickened",
        img: "systems/sfrpg/icons/conditions/sickened.webp",
        compendiumKey: "ZacF0l6IwqBwToTJ"
    },
    {
        id: "stable",
        name: "SFRPG.ConditionsStable",
        img: "systems/sfrpg/icons/conditions/stable.webp",
        compendiumKey: "H51jmhxF9XuwDOE7"
    },
    {
        id: "staggered",
        name: "SFRPG.ConditionsStaggered",
        img: "systems/sfrpg/icons/conditions/staggered.webp",
        compendiumKey: "aAQ6SW6iK0EVq8Ce"
    },
    {
        id: "stunned",
        name: "SFRPG.ConditionsStunned",
        img: "systems/sfrpg/icons/conditions/stunned.webp",
        compendiumKey: "CvsDp0GvojxiF2jz"
    },
    {
        id: "unconscious",
        name: "SFRPG.ConditionsUnconscious",
        img: "systems/sfrpg/icons/conditions/unconscious.webp",
        compendiumKey: "lf8pbezocjYIvR9y"
    }
];

export const FLAG_KEYS = {
  overlay: "overlay",
  skills: "skills",
  xp: "xp",
  skillPoints: "skillPoints",
  actions: "actions",
  skillPointCost: "skillPointCost",
  archetypes: "archetypes",
  species: "species",
  spellPools: "spellPools",
  fx: "fx",
  psionics: "psionics",
  spells: "spells"
};

const DEFAULT_NEW_SKILL_TEMPLATE = {
  ranks: 0,
  ability: "str",
  enabled: true,
  hasArmorCheckPenalty: false,
  isTrainedOnly: false,
  misc: 0,
  notes: "",
  value: 0,
  rolledMods: null,
  min: 0,
  tooltip: [],
  mod: 0,
  rollTooltip: []
};


/**
 * create new skills for alternity, with the following categories:
Basic Melee
Advanced Melee
Small Arms
Long Arms
Heavy Weapons
Sniper Weapons
Grenades

 * 
Template
{
    "ranks": 2,
    "ability": "",
    "enabled": true,
    "hasArmorCheckPenalty": false,
    "isTrainedOnly": false,
    "misc": 0,
    "notes": "",
    "name": "Smal Arms",

    "value": 3,
    "rolledMods": null,
    "min": 0,
    "tooltip": [
        "Skill Ranks: +2",
        "Trained Class Skill Modifier: +3",
        "Ability Modifier: +2 (Dex)"
    ],
    "mod": 7,
    "rollTooltip": [
        "Skill Ranks: +2",
        "Trained Class Skill Modifier: +3",
        "Ability Modifier: +2 (Dex)"
    ],
    "id": "pro970" // 971 972 973 etc for the new skills, to avoid conflicts with existing skill ids
}
 */

export const NEW_ALTERNITY_SKILLS = {
  pro960: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "int",
    subname: "Tactics",
    id: "pro960"
  },
  pro970: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "str",
    subname: "Basic Melee",
    id: "pro970"
  },
  pro971: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "str",
    subname: "Advanced Melee",
    id: "pro971"
  },
  pro972: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "dex",
    subname: "Small Arms",
    id: "pro972"
  },
  pro973: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "dex",
    subname: "Long Arms",
    id: "pro973"
  },
  pro974: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "str",
    subname: "Heavy Weapons",
    id: "pro974"
  },
  pro975: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "dex",
    subname: "Sniper Weapons",
    id: "pro975"
  },
 /* pro976: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "str",
    subname: "Grenades",
    id: "pro976"
  },*/
  pro977: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "dex",
    subname: "Ranged Weapons",
    id: "pro977"
  },
  pro978: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "dex",
    subname: "Spell Weapons",
    id: "pro978"
  },
  pro990: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "con",
    subname: "Stamina",
    id: "pro990"
  },
  pro991: {
    ...DEFAULT_NEW_SKILL_TEMPLATE,
    ability: "wis",
    subname: "Resolve",
    id: "pro991"
  }
};

export const ALTERNITY_WEAPON_SKILL_VALUE_AFFECTED = {
  pro970: "basicM",
  pro971: "advancedM",
  pro972: "smallA",
  pro973: "longA",
  pro974: "heavy",
  pro975: "sniper",
  ath: "grenade",
  pro977: "special",
  pro978: "solarian"
};
// these were modified to +5 based on increased skill attibutes
export const ALTERNITY_STARSHIP_SIZE_MOD = {
  tiny: +4,
  small: +2,
  medium: 0,
  large: -2,
  huge: -4,
  gargantuan: -5,
  colossal: -7,
  supercolossal: -9
};

export const ALTERNITY_CHARACTER_EXP_LEVELS =
  [
    0, 6, 13, 21, 30, 40, 51, 63, 76, 90, 105, 121, 138, 156, 175, 195, 216, 238, 261, 285, 310, 336, 363, 391, 420, 450, 481, 513, 546, 580, 615, 651, 688, 726, 765, 805, 846, 888, 931, 975, 1020, 1066, 1113, 1161, 1210, 1260, 1311, 1363, 1416, 1470, 1525, 1581, 1638,
  ];

export const ALTERNITY_CR_EXP_LEVELS = [
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0
];
export const ALTERNITY_STARSHIP_SYSTEM_STATUS = {
  "nominal": "Nominal",
  "glitching": "Glitching",
  "malfunctioning": "Malfunctioning",
  "wrecked": "Destroyed"
};


export const ALTERNITY_STARSHIP_CRITICAL_MODIFIERS = {
  unpatched: {
    mod: { nominal: 0, glitching: -2, malfunctioning: -4, wrecked: -6 },
    modOther: { nominal: 0, glitching: 0, malfunctioning: -2, wrecked: -4 }
  },
  patched: {
    mod: { nominal: 0, glitching: 0, malfunctioning: -2, wrecked: -4 },
    modOther: { nominal: 0, glitching: 0, malfunctioning: 0, wrecked: -2 }
  },
  heldTogether: {
    mod: { nominal: 0, glitching: 0, malfunctioning: 0, wrecked: -2 },
    modOther: { nominal: 0, glitching: 0, malfunctioning: 0, wrecked: 0 }
  }
};

export const ALTERNITY_SKILLS = {
  "acr": "SFRPG.SkillAcr",
  "ath": "SFRPG.SkillAth",
  "blu": "SFRPG.SkillBlu",
  "com": "SFRPG.SkillCom",
  "cul": "SFRPG.SkillCul",
  "dip": "SFRPG.SkillDip",
  "dis": "SFRPG.SkillDis",
  "eng": "SFRPG.SkillEng",
  "int": "SFRPG.SkillInt",
  "lsc": "SFRPG.SkillLsc",
  "med": "SFRPG.SkillMed",
  "mys": "SFRPG.SkillMys",
  "per": "SFRPG.SkillPer",
  "pro": "SFRPG.SkillPro",
  "phs": "SFRPG.SkillPhs",
  "pil": "SFRPG.SkillPil",
  "sen": "SFRPG.SkillSen",
  "sle": "SFRPG.SkillSle",
  "ste": "SFRPG.SkillSte",
  "sur": "SFRPG.SkillSur",
  "pro960": "SFA.Skills.pro960",
  "pro990": "SFA.Skills.pro990",
  "pro991": "SFA.Skills.pro991",
  "pro970": "SFA.Skills.pro970",
  "pro971": "SFA.Skills.pro971",
  "pro972": "SFA.Skills.pro972",
  "pro973": "SFA.Skills.pro973",
  "pro974": "SFA.Skills.pro974",
  "pro975": "SFA.Skills.pro975",
 // "pro976": "SFA.Skills.pro976",
  "pro977": "SFA.Skills.pro977",
  "pro978": "SFA.Skills.pro978"
};

export const ALTERNITY_DAMAGE_TYPES = {
    "acid": "Mass / Gravity",
    "cold": "Snow",
    "electricity": "Electrical",
    "fire": "Fire",
    "sonic": "Stunning",
    "bludgeoning": "Bludgeoning",
    "piercing": "Piercing",
    "slashing": "Slashing"
};




export const SF_ALTERNITY_SKILL_RULES_UUIDS =
{
    "acr": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.3QdtsfnVJsHEdrt0",
    "ath": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.iLlBAZBfHJMZQRQx",
    "blu": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.GcVVfpQ79HdcMqBt",
    "com": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.IqOCYDKd9NgBwowp",
    "cul": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.LeZmnFwnlB89ovBB",
    "dip": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.1tzIBDaDAO4hmX5C",
    "dis": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.aayAhTaRzitONs5U",
    "eng": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.76u4HnGcAlySicb4",
    "int": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.6fqgiVqlA7u9jS4i",
    "lsc": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.tVUA3IPcOfyU1g19",
    "med": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.d4fcGwOcrsuYrwGH",
    "mys": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.HXcmgteT2OegqFrB",
    "per": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.gZlg2ZKze0erNLmP",
    "phs": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.w7NNLCayniMsh3ne",
    "pil": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.2xZnjhTSiLu0uoXB",
    "pro": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.bD4kmdFU7wwsenOf",
    "sen": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.nBrYkGfNBJAHe0xJ",
    "sle": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.qVEW9HjXQN0ok879",
    "ste": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.5h3iePfJaeQMc3Qr",
    "sur": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.UDTsEIldhXTn0VJA",
    "pro960": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.mme6vrHf6R0JMC6V",
    "pro990": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.5f3Fu5trOfJ5GsqD",
    "pro991": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.dmMStMfFaaHvdnDD",
    "pro970": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.gMFTOmpIt9cPYEBF",
    "pro971": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.eQY4ZRVbUrTWwQpm",
    "pro972": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.rR2yTp2nsnUWLchL",
    "pro973": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.dgezxBLIOte4gkBX",
    "pro974": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.kcP8hNTFiMHQ17Z7",
    "pro975": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.RjLgcw3bWPkSvlDJ",
    "pro977": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.TwHPAwIn6tPOYxlP",
    "pro978": "Compendium.sf-alternity.sfa_implementation-journal.JournalEntry.GMkLZsN3a7YPvA03.JournalEntryPage.QuW4RhnaqKJzAggh"
};

export const DEFAULT_SKILL_RANK_COSTS_BYSKILL = {
  "acr": { "basecost": 4, "rankcost": 3 },
  "ath": { "basecost": 1, "rankcost": 2 },
  "blu": { "basecost": 2, "rankcost": 3 },
  "com": { "basecost": 3, "rankcost": 4 },
  "cul": { "basecost": 3, "rankcost": 2 },
  "dip": { "basecost": 1, "rankcost": 3 },
  "dis": { "basecost": 2, "rankcost": 3 },
  "eng": { "basecost": 3, "rankcost": 3 },
  "int": { "basecost": 0, "rankcost": 3 },
  "lsc": { "basecost": 4, "rankcost": 3 },
  "med": { "basecost": 4, "rankcost": 3 },
  "mys": { "basecost": 3, "rankcost": 2 },
  "per": { "basecost": 1, "rankcost": 2 },
  "phs": { "basecost": 2, "rankcost": 2 },
  "pil": { "basecost": 1, "rankcost": 4 },
  "sen": { "basecost": 0, "rankcost": 3 },
  "sle": { "basecost": 0, "rankcost": 4 },
  "ste": { "basecost": 3, "rankcost": 4 },
  "sur": { "basecost": 2, "rankcost": 3 },
  "pro": { "basecost": 1, "rankcost": 3 },
  "pro960": { "basecost": 3, "rankcost": 3 },
  "pro970": { "basecost": 2, "rankcost": 3 },
  "pro971": { "basecost": 2, "rankcost": 4 },
  "pro972": { "basecost": 2, "rankcost": 4 },
  "pro973": { "basecost": 2, "rankcost": 4 },
  "pro974": { "basecost": 2, "rankcost": 4 },
  "pro975": { "basecost": 2, "rankcost": 4 },
  //"pro976": { "basecost": 1, "rankcost": 2 },
  "pro977": { "basecost": 0, "rankcost": 5 },
  "pro978": { "basecost": 0, "rankcost": 5 },
  "pro990": { "basecost": 0, "rankcost": 4 },
  "pro991": { "basecost": 2, "rankcost": 3 },
};

export const ALTERNITY_STARSHIP_WEAPON_CLASS = {

  "light": "Light",
  "heavy": "Heavy",
  "capital": "Capital",
  "spinal": "Spinal"
}
export const ALTERNITY_STARSHIP_MANEUVERABILITY_MAP = {
  "clumsy": {
    "pilotingBonus": 0,
    "turn": 1
  },
  "poor": {
    "pilotingBonus": 0,
    "turn": 1
  },
  "average": {
    "pilotingBonus": 0,
    "turn": 2
  },
  "good": {
    "pilotingBonus": 0,
    "turn": 3
  },
  "perfect": {
    "pilotingBonus": 0,
    "turn": 4
  }
};

const DEFAULT_BREAKDOWN = {
  actorLevel: 1,
  intelligenceScore: 10,
  startingBase: 0,
  intelligenceBonus: 0,
  levelProgression: 0,
  speciesAdjustment: 0,
  flawBonus: 0,
  skills: [],
  items: [],
  settings: {}
};

export function createDefaultEnergyPool() {
  return {
    value: 0,
    base: 0,
    bonus: 0,
    max: 0,
    maximum: 0,
    tooltip: []
  };
}

export function createDefaultSpellPools() {
  return {
    fx: {
      power: createDefaultEnergyPool()
    },
    psionics: {
      power: createDefaultEnergyPool()
    }
  };
}

export function createDefaultActorFlags() {
  return {
    [FLAG_KEYS.overlay]: {
      enabled: true,
      version: 1
    },
    [FLAG_KEYS.skills]: {},
    [FLAG_KEYS.skillPoints]: {
      available: 0,
      used: 0,
      remaining: 0,
      breakdown: foundry.utils.deepClone(DEFAULT_BREAKDOWN)
    },
    [FLAG_KEYS.spellPools]: createDefaultSpellPools()
  };
}

export function createDefaultSpellPoolRecord(poolType) {
  const defaults = createDefaultSpellPools();
  return foundry.utils.deepClone(defaults[poolType] ?? { power: createDefaultEnergyPool() });
}

export function createDefaultSpellPoolData(poolType) {
  return foundry.utils.deepClone(createDefaultSpellPoolRecord(poolType).power);
}

export function getActorSpellPoolFlagData(actor, poolType) {
  const defaults = createDefaultSpellPoolData(poolType);
  const current = actor?.getFlag(MODULE_ID, `${poolType}.power`);
  if (current) {
    return foundry.utils.deepClone(current);
  }

  const legacy = actor?.getFlag(MODULE_ID, `${FLAG_KEYS.spellPools}.${poolType}.energyPool`);
  return foundry.utils.deepClone(legacy ?? defaults);
}

export function getActorSpellPoolsFlagData(actor) {
  return {
    fx: { power: getActorSpellPoolFlagData(actor, FLAG_KEYS.fx) },
    psionics: { power: getActorSpellPoolFlagData(actor, FLAG_KEYS.psionics) }
  };
}

export function getActorSkillPointFlagData(actor) {
  return foundry.utils.deepClone(actor?.getFlag(MODULE_ID, FLAG_KEYS.skillPoints) ?? createDefaultActorFlags()[FLAG_KEYS.skillPoints]);
}

export function getActorXpFlagData(actor) {
  return foundry.utils.deepClone(actor?.getFlag(MODULE_ID, FLAG_KEYS.xp) ?? {
    value: 0,
    level: 1,
    min: 0,
    max: 5,
    progressPct: 0,
    sfrpgValue: 0,
    tooltip: []
  });
}

export function getItemSkillPointCost(item) {
  return foundry.utils.deepClone(item?.getFlag(MODULE_ID, FLAG_KEYS.skillPointCost) ?? createDefaultItemFlags(item)[FLAG_KEYS.skillPointCost]);
}

export function getItemSpellFlagData(item) {
  return foundry.utils.deepClone(item?.getFlag(MODULE_ID, FLAG_KEYS.spells) ?? createDefaultItemFlags(item)[FLAG_KEYS.spells]);
}

export function getAlternitySpellType(item) {
  if (item?.type !== "spell") return "untyped";

  const spellFlags = getItemSpellFlagData(item);
  const isFx = spellFlags?.type?.fx === true;
  const isPsionic = spellFlags?.type?.psionic === true;

  if (isFx && isPsionic) return "invalid";
  if (isFx) return "fx";
  if (isPsionic) return "psionic";
  return "untyped";
}

export function isAlternityCharacter(actor) {
  return actor?.type === "character";
}

export function isAlternitySkillActor(actor) {
  return actor?.type === "character" || actor?.type === "npc2";
}

export function isAlternityPointCostItem(item) {
  const supportedTypes = new Set(["feat", "class", "asi", "archetypes", "effect", "theme", "race", "actorResource"]);
  return supportedTypes.has(item?.type);
}
export function createDefaultItemFlags(item = null) {
  return {
    [FLAG_KEYS.overlay]: {
      enabled: true,
      version: 1
    },
    [FLAG_KEYS.skillPointCost]: {
      enabled: false,
      category: item?.type ?? "item",
      base: 0,
      multiplier: 1,
      isFlaw: false
    },
    [FLAG_KEYS.archetypes]: {
      fxPowerFactor: 1,
      psionicPowerFactor: 1,
      fxTalentSkillPointCost: 0,
      psionicTalentSkillPointCost: 0
    },
    [FLAG_KEYS.species]: {
      maxSkillPointsAdjustment: 0,
      abilityRanges: {
        str: { min: 0, max: 0, formula: "" },
        dex: { min: 0, max: 0, formula: "" },
        con: { min: 0, max: 0, formula: "" },
        int: { min: 0, max: 0, formula: "" },
        wil: { min: 0, max: 0, formula: "" },
        per: { min: 0, max: 0, formula: "" }
      }
    },
    [FLAG_KEYS.spells]: {
      type: {
        fx: false,
        psionic: false
      }
    }
  };
}

export function getModuleFlags(document) {
  return foundry.utils.deepClone(document?.flags?.[MODULE_ID] ?? {});
}

export function mergeModuleFlags(defaults, existing = {}) {
  return foundry.utils.mergeObject(foundry.utils.deepClone(defaults), existing, {
    inplace: false,
    overwrite: true,
    insertKeys: true,
    insertValues: true
  });
}