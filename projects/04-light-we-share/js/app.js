// Interface: Patient -> Predict -> Test -> Explain
const panel = document.getElementById("panel");
const caption = document.getElementById("caption");
const groups = Object.keys(BLOOD);
let patient, donor, score = 0, tries = 0;

const list = items => items.length ? items.join(" and ") : "none";
const buttons = () => `<div class="grid">${groups.map(g => `<button data-g="${g}">${g}</button>`).join("")}</div>`;

function step(n, html) {
  document.querySelectorAll("#steps li").forEach((li, i) => li.classList.toggle("on", i === n));
  panel.innerHTML = html;
}
function pickGroup(handler) {
  panel.querySelectorAll("[data-g]").forEach(b => b.onclick = () => handler(b.dataset.g));
}
function choosePatient() {
  Lab.show([], []);
  caption.textContent = "Waiting for a patient.";
  step(0, `<h2>A patient needs red cells</h2><p>Choose the patient's blood group, or receive a random case.</p>
    ${buttons()}<button class="main" id="random">Random patient</button>`);
  pickGroup(predict);
  document.getElementById("random").onclick = () => predict(groups[Math.random() * 8 | 0]);
}
function predict(group) {
  patient = group;
  Lab.show([], antibodies(patient));
  caption.textContent = `Patient plasma (${patient}).`;
  step(1, `<h2>Patient: ${patient}</h2>
    <p>Antigens on red cells: <b>${list(antigens(patient))}</b><br>ABO antibodies in plasma: <b>${list(antibodies(patient).map(a => "anti-" + a))}</b></p>
    <p><b>Which donor bag do you think is safe?</b></p>${buttons()}`);
  pickGroup(runTest);
}
function runTest(group) {
  donor = group;
  const result = assess(donor, patient);
  Lab.show(antigens(donor), antibodies(patient));
  caption.textContent = `Donor ${donor} cells entering patient ${patient} plasma...`;
  step(2, `<h2>Testing ${donor} for ${patient}</h2><p>Watch the antibodies and the donor cells.</p>`);
  setTimeout(() => Lab.react(result.clash), 900);
  setTimeout(() => explain(result), 3200);
}
function explain({ clash, rhRisk, safe }) {
  tries++; if (safe) score++;
  const why = clash.length
    ? `The donor cells carry ${list(clash)}, and the patient has anti-${clash.join(" and anti-")}. The antibodies bind, the cells clump and can be rapidly destroyed.`
    : rhRisk
    ? `ABO matches, so there is no immediate clumping here. But the donor is RhD positive and the patient is RhD negative: the patient could form anti-D, or already have it from an earlier exposure.`
    : `The patient has no ABO antibody against these cells, and RhD is compatible.`;
  const options = groups.filter(g => assess(g, patient).safe);
  caption.textContent = clash.length ? "Agglutination: incompatible." : rhRisk ? "No ABO reaction, but an RhD risk." : "No reaction: compatible in this model.";
  step(3, `<div class="verdict ${safe ? "" : "bad"}"><h2>${safe ? "Safe choice" : "Not this bag"}</h2><p>${why}</p></div>
    <p>Compatible donors for ${patient}: <b>${options.join(", ")}</b></p>
    <p>Blood banks also screen for antibodies and crossmatch. People with sickle cell disease often need closer antigen matching.</p>
    <p>Your score: <b>${score} / ${tries}</b></p>
    <button class="main" id="again">Next patient</button>
    <button class="main" id="card">Download result card</button>
    <p>If you are eligible, please consider giving blood.</p>`);
  document.getElementById("again").onclick = choosePatient;
  document.getElementById("card").onclick = card;
}
function card() {
  const c = document.createElement("canvas"); c.width = c.height = 1080;
  const x = c.getContext("2d");
  x.fillStyle = "#070b16"; x.fillRect(0, 0, 1080, 1080);
  x.textAlign = "center";
  const line = (text, y, size, color) => { x.fillStyle = color; x.font = `700 ${size}px Georgia,serif`; x.fillText(text, 540, y, 980); };
  line("The Light We Share", 200, 76, "#e9c77b");
  line("My transfusion lab score", 400, 48, "#f3f1ea");
  line(`${score} / ${tries}`, 590, 170, "#ff5d73");
  line("Can you choose the right bag?", 780, 52, "#f3f1ea");
  line("Give blood if you can. #BioCodeChristmas", 960, 36, "#98a2bf");
  const a = document.createElement("a"); a.download = "transfusion_lab_score.png"; a.href = c.toDataURL(); a.click();
}
choosePatient();
