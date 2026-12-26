// Pure rules for red cell ABO and RhD compatibility. Antigen bits: A=1, B=2, RhD=4.
const BLOOD = {"O−":0,"O+":4,"A−":1,"A+":5,"B−":2,"B+":6,"AB−":3,"AB+":7};

function antigens(group) {
  return [[1,"A"],[2,"B"],[4,"RhD"]].filter(([bit]) => BLOOD[group] & bit).map(([,n]) => n);
}
// Naturally occurring plasma antibodies target the ABO antigens a person lacks.
function antibodies(group) {
  return ["A","B"].filter(n => !antigens(group).includes(n));
}
function assess(donor, patient) {
  const clash = antibodies(patient).filter(n => antigens(donor).includes(n));
  const rhRisk = antigens(donor).includes("RhD") && !antigens(patient).includes("RhD");
  return { clash, rhRisk, safe: clash.length === 0 && !rhRisk };
}
if (typeof module !== "undefined") module.exports = { BLOOD, antigens, antibodies, assess };
