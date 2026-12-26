const test = require("node:test");
const assert = require("node:assert");
const { BLOOD, assess } = require("../js/compatibility.js");

// Standard red cell chart: patient -> compatible donors
const CHART = {
  "O−":["O−"], "O+":["O−","O+"], "A−":["O−","A−"], "A+":["O−","O+","A−","A+"],
  "B−":["O−","B−"], "B+":["O−","O+","B−","B+"], "AB−":["O−","A−","B−","AB−"],
  "AB+":Object.keys(BLOOD),
};
test("all 64 donor and patient pairs match the chart", () => {
  for (const patient in CHART)
    for (const donor in BLOOD)
      assert.strictEqual(assess(donor, patient).safe, CHART[patient].includes(donor),
                         `${donor} to ${patient}`);
});
