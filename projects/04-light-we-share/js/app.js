// Night shift: 8 patients, 4 bags each. Rules live in compatibility.js.
const $ = id => document.getElementById(id);
const CASES = 8, SECONDS = 20;
const shuffle = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
let n = 0, saved = 0, patient, timed = true, deadline = 0, open = false, pulse = 1, audio = null;

function beep(freq, dur) {
  if (!audio) return;
  const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
  o.frequency.value = freq; v.gain.setValueAtTime(.08, t); v.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(v).connect(audio.destination); o.start(t); o.stop(t + dur);
}
function sheet(html, bad) {
  $("sheet").innerHTML = html; $("sheet").className = bad ? "bad" : "";
  $("modal").classList.add("show");
  $("sheet").querySelector("button").focus();
}
function intro() {
  sheet(`<h2>Your night shift begins</h2><p>Eight patients need red cells. Hang a bag that is safe for each one. After every case, you will see why.</p>
    <button id="go">Start the shift</button><button class="alt" id="calm">Calm mode, no timer</button>
    <p><small>A simplified ABO and RhD teaching game, not medical guidance.</small></p>`);
  $("go").onclick = () => begin(true);
  $("calm").onclick = () => begin(false);
}
function begin(withTimer) {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  timed = withTimer; n = 0; saved = 0; next();
}
function next() {
  if (n === CASES) return finish();
  n++; pulse = 1;
  const all = Object.keys(BLOOD);
  patient = shuffle(all.filter(g => g !== "AB+"))[0];
  const safe = shuffle(all.filter(d => assess(d, patient).safe));
  const unsafe = shuffle(all.filter(d => !assess(d, patient).safe));
  const bags = shuffle([safe[0], ...unsafe, ...safe.slice(1)].slice(0, 4));
  $("modal").classList.remove("show");
  $("group").textContent = patient;
  $("case").textContent = `Case ${n} of ${CASES}`;
  $("saved").textContent = `Saved ${saved}`;
  $("bags").innerHTML = bags.map(g => `<button class="bag" data-g="${g}" aria-label="Blood bag ${g}"><span>RED CELLS<b>${g}</b></span></button>`).join("");
  $("bags").querySelectorAll(".bag").forEach(drag);
  deadline = performance.now() + SECONDS * 1000; open = true;
}
function drag(bag) {
  let from = null, moved = false;
  const over = e => { const r = $("drop").parentElement.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  bag.onpointerdown = e => { from = [e.clientX, e.clientY]; moved = false; bag.setPointerCapture(e.pointerId); };
  bag.onpointermove = e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    moved = moved || Math.hypot(dx, dy) > 8;
    bag.style.transform = `translate(${dx}px,${dy}px)`; bag.style.zIndex = 2;
    $("drop").classList.toggle("over", over(e));
  };
  bag.onpointerup = bag.onpointercancel = e => {
    const hit = moved && e.type === "pointerup" && over(e);
    from = null; bag.style.transform = ""; bag.style.zIndex = ""; $("drop").classList.remove("over");
    if (hit) answer(bag.dataset.g);
  };
  bag.onclick = () => { if (!moved) answer(bag.dataset.g); };
}
function answer(donor) {
  if (!open) return;
  open = false;
  const r = donor ? assess(donor, patient) : null, ok = !!r && r.safe;
  if (ok) { saved++; beep(660, .2); setTimeout(() => beep(880, .4), 160); } else { pulse = 2.6; beep(180, .8); }
  $("saved").textContent = `Saved ${saved}`;
  const why = !r ? "Time ran out before a bag was chosen."
    : r.clash.length ? `The ${donor} cells carry the ${r.clash.join(" and ")} antigen, and this patient has anti-${r.clash.join(" and anti-")}. The antibodies bind and the red cells can be rapidly destroyed.`
    : r.rhRisk ? `ABO matches, but the bag is RhD positive and the patient is RhD negative. The patient could form anti-D, or may already have it.`
    : `The patient has no ABO antibody against ${donor} cells, and RhD is compatible.`;
  const good = Object.keys(BLOOD).filter(d => assess(d, patient).safe).join(", ");
  setTimeout(() => {
    sheet(`<h2>${ok ? "Patient stable" : "Alarm: not safe"}</h2><p>${why}</p><p>Safe for ${patient}: <b>${good}</b></p>
      <button id="next">${n === CASES ? "See my shift" : "Next patient"}</button>`, !ok);
    $("next").onclick = next;
  }, 900);
}
function finish() {
  sheet(`<h2>Shift complete: ${saved} / ${CASES}</h2><p>Real blood banks also screen for antibodies and crossmatch. People with sickle cell disease often need closer matching.</p>
    <p>If you are eligible, please consider giving blood.</p><button id="again">Play again</button><button class="alt" id="card">Download score card</button>`);
  $("again").onclick = intro;
  $("card").onclick = () => {
    const c = document.createElement("canvas"); c.width = c.height = 1080;
    const x = c.getContext("2d"); x.fillStyle = "#081420"; x.fillRect(0, 0, 1080, 1080); x.textAlign = "center";
    const line = (s, y, size, color) => { x.fillStyle = color; x.font = `700 ${size}px 'Space Grotesk',system-ui`; x.fillText(s, 540, y, 980); };
    line("NIGHT SHIFT", 210, 100, "#f4f7f8"); line("Patients safely transfused", 390, 46, "#b7c7d4");
    line(`${saved} / ${CASES}`, 640, 220, "#ffc857"); line("Can you do better?", 820, 56, "#f4f7f8");
    line("Give blood if you can. #BioCodeChristmas", 970, 36, "#8ee3d0");
    const a = document.createElement("a"); a.download = "night_shift_score.png"; a.href = c.toDataURL(); a.click();
  };
}
const g = $("ecg").getContext("2d");
let phase = 0, last = 0;
function frame(now) {
  phase += (now - last) / 1000 * pulse; last = now;
  g.clearRect(0, 0, 600, 120); g.strokeStyle = pulse > 1 ? "#ff6b7d" : "#8ee3d0"; g.lineWidth = 3; g.beginPath();
  for (let x = 0; x <= 600; x += 3) {
    const u = (x / 200 + phase) % 1;
    const y = u > .4 && u < .45 ? 20 : u >= .45 && u < .5 ? 100 : 65;
    x ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  const left = open && timed ? Math.max(0, (deadline - now) / 1000) : null;
  if (left !== null) {
    $("time").style.width = `${left / SECONDS * 100}%`; $("clock").textContent = `00:${String(Math.ceil(left)).padStart(2, "0")}`;
    if (left === 0) answer(null);
  } else if (!timed) { $("time").style.width = `${n / CASES * 100}%`; $("clock").textContent = "Calm"; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
intro();
