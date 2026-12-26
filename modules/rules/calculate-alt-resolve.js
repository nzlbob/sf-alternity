/*
Copyright (c) 2019-2025 The Foundry Starfinder Development Team

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.
*/

export default function calculateAlternityResolve(fact, context) {
    const { SFRPGEffectType, SFRPGModifierType } = game.sfrpg;
    const { Roll } = foundry.dice;
    const data = fact.data;
    if (!data.attributes.rp.tooltip) data.attributes.rp.tooltip = [];

const adjustedRp = (rp) => {
    return Math.floor(rp/2);
}




    const addModifier = (bonus, data, item, localizationKey) => {
        if (bonus.modifierType === SFRPGModifierType.FORMULA) {
            if (item.rolledMods) {
                item.rolledMods.push({mod: bonus.modifier, bonus: bonus});
            } else {
                item.rolledMods = [{mod: bonus.modifier, bonus: bonus}];
            }

            return 0;
        }

        let computedBonus = 0;
        try {
            const roll = Roll.create(bonus.modifier.toString(), data).evaluateSync({strict: false});
            computedBonus = roll.total;
        } catch (e) {
            console.error(e);
        }

        if (computedBonus !== 0 && localizationKey) {
            item.tooltip.push(game.i18n.format(localizationKey, {
                type: game.i18n.format(`SFRPG.ModifierType${bonus.type.capitalize()}`),
                mod: computedBonus.signedString(),
                source: bonus.name
            }));
        }

        return computedBonus;
    };

    let rpMax = 0; // Max(1, Max(1, Floor(Character Level / 2)) + Key Ability Score Modifier)

    // Level bonus
   // const levelBonus = Math.max(1, Math.floor(data.details.level.value / 2));
   // rpMax += levelBonus;

   // data.attributes.rp.tooltip.push(game.i18n.format("SFRPG.ActorSheet.Header.Resolve.LevelTooltip", {
   ////     mod: levelBonus
 //   }));

    // Class bonus

    // on Key Ability Score Modifiers and multiclassing, CRB Pg. 27:
    // A multiclassed character can have more than one key ability score. For each class,
    // your key ability score remains the same as normal for that class (and for the class
    // features that rely on that score). For any key ability score calculation not tied
    // to class, such as determining your maximum Resolve Points, use whichever key ability
    // score has the highest value (and therefore the highest modifier).

    if (fact.classes && fact.classes.length > 0) {
        let keyAbilityScore = "";
        let highestKeyAbilityScoreModifier = -100;
        let className = "";

        for (const cls of fact.classes) {
            const classData = cls.system;

            if (!classData.kas) continue;
            const classScore = fact.data.abilities[classData.kas].mod;
            if (classScore > highestKeyAbilityScoreModifier) {
                keyAbilityScore = classData.kas;
                highestKeyAbilityScoreModifier = classScore;
                className = cls.name;
            }
        }

        if (className) {
            rpMax += adjustedRp(highestKeyAbilityScoreModifier)+1;

            data.attributes.rp.tooltip.push(game.i18n.format("SFRPG.ActorSheet.Header.Resolve.KeyAbilityTooltip", {
                mod: adjustedRp(highestKeyAbilityScoreModifier)+1,
                kas: keyAbilityScore.capitalize(),
                source: className
            }));
        }
    }





    rpMax = Math.max(1, rpMax);

   
const chaMod = adjustedRp(data.abilities.cha.mod);

 rpMax += chaMod;

// SFRPG.ActorSheet.Header.Resolve.PersonalityTooltip
 data.attributes.rp.tooltip.push("Personality Base : " + chaMod.signedString()
 )



    // Iterate through any modifiers that affect RP
    let filteredModifiers = fact.modifiers.filter(mod => {
        return (mod.enabled || mod.modifierType === "formula") && mod.effectType === SFRPGEffectType.RESOLVE_POINTS;
    });
    filteredModifiers = context.parameters.stackModifiers.process(filteredModifiers, context, {actor: fact.actor});

    const bonus = Object.entries(filteredModifiers).reduce((sum, mod) => {
        for (const bonus of mod[1]) {
            sum += addModifier(bonus, data, data.attributes.rp, "SFRPG.AbilityScoreBonusTooltip");
        }
        return sum;
    }, 0);

    rpMax += bonus;

    data.attributes.rp.max = rpMax;

    return fact;
}
