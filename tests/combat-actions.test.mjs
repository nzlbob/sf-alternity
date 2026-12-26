import test from "node:test";
import assert from "node:assert/strict";
import { renderAlternityCombatActions } from "../modules/alternity-initiative.js";

test("the normal combat tracker caps action marks at each initiative threshold", t => {
  let enabled = true;
  let combatType = "normal";
  globalThis.game = {
    settings: { get: () => enabled },
    i18n: { format: (_key, { count }) => `Actions: ${count}` }
  };
  t.after(() => { delete globalThis.game; });

  const cases = [
    { actions: 4, initiative: 14, marks: "I" },
    { actions: 4, initiative: 15, marks: "II" },
    { actions: 4, initiative: 24, marks: "II" },
    { actions: 4, initiative: 25, marks: "III" },
    { actions: 4, initiative: 29, marks: "III" },
    { actions: 4, initiative: 30, marks: "IIII" },
    { actions: 2, initiative: 30, marks: "II" },
    { actions: 3, initiative: null, marks: "III", type: "npc2" },
    { actions: 3, initiative: 0, marks: "I" },
    { actions: 0, initiative: 30 },
    { actions: 4, initiative: 30, type: "starship" }
  ];
  const combatants = new Map();
  const rows = cases.map(({ actions, initiative, type = "character" }, index) => {
    const combatantId = String(index);
    const input = {};
    const children = [input];
    combatants.set(combatantId, { actor: { type, getFlag: () => actions }, initiative });
    return {
      input,
      children,
      dataset: { combatantId },
      querySelector: () => ({
        prepend(mark) {
          children.unshift(mark);
          mark.remove = () => children.splice(children.indexOf(mark), 1);
        }
      })
    };
  });
  const html = {
    ownerDocument: { createElement: () => ({ setAttribute(key, value) { this[key] = value; } }) },
    querySelectorAll: selector => selector === ".sfa-combat-actions"
      ? rows.flatMap(row => row.children.filter(child => child.className === "sfa-combat-actions"))
      : rows
  };
  const render = () => renderAlternityCombatActions(null, html, {
    combat: { getCombatType: () => combatType, combatants }
  });

  render();
  render();
  for (const [index, { marks }] of cases.entries()) {
    const { children, input } = rows[index];
    if (marks) {
      assert.equal(children.length, 2);
      assert.equal(children[0].textContent, marks);
      assert.equal(children[0]["aria-label"], `Actions: ${marks.length}`);
      assert.equal(children[1], input);
    } else {
      assert.deepEqual(children, [input]);
    }
  }

  for (const type of ["starship", "vehicleChase", "normal"]) {
    combatType = type;
    enabled = type !== "normal";
    render();
    assert.ok(rows.every(({ children, input }) => children.length === 1 && children[0] === input));
  }
});
