// Create or edit a lesson plan. Edit mode is used when the address has ?id=...
import { initPage, toast, withBusy, param, todayISO } from "./ui.js";
import { addOne, getOne, updateOne } from "./db.js";
import { BLOOM, METHODS, ASSESSMENT_TYPES, TEMPLATES } from "./templates.js";

const user = initPage();
const planId = param("id");
const $ = (id) => document.getElementById(id);
const lines = (text) => text.split("\n").map((l) => l.trim()).filter(Boolean);

if (user) start();

async function start() {
  drawChips("methods", METHODS);
  drawChips("assessment-types", ASSESSMENT_TYPES);
  drawTemplates();
  $("date").value = todayISO();
  $("add-objective").onclick = () => addObjectiveRow();
  $("add-time").onclick = () => addTimeRow();
  $("time-rows").addEventListener("input", showTotal);
  $("plan-form").onsubmit = save;

  if (planId) {
    $("form-title").textContent = "Edit lesson plan";
    $("template-box").classList.add("d-none");
    const plan = await getOne("lessonPlans", planId);
    if (!plan || plan.ownerId !== user.id) {
      toast("That lesson plan was not found.", "error");
      return (location.href = "/pages/plans.html");
    }
    fillForm(plan);
  } else {
    addObjectiveRow();
    addTimeRow();
  }
}

/* ---------- checkboxes shown as chips ---------- */
function drawChips(boxId, options) {
  $(boxId).innerHTML = options.map((o) => `
    <label class="chip bloom-chip"><input type="checkbox" value="${o}" class="form-check-input me-1">${o}</label>`).join("");
}
const checked = (boxId) => [...$(boxId).querySelectorAll("input:checked")].map((i) => i.value);
function setChecked(boxId, values) {
  $(boxId).querySelectorAll("input").forEach((i) => (i.checked = values.includes(i.value)));
}

/* ---------- templates ---------- */
function drawTemplates() {
  $("templates").innerHTML = TEMPLATES.map((t, i) => `
    <div class="col-md-4"><button type="button" class="template-card" data-i="${i}">
      <strong>${t.name}</strong><div class="muted">${t.note}</div></button></div>`).join("");
  $("templates").onclick = (e) => {
    const card = e.target.closest(".template-card");
    if (!card) return;
    document.querySelectorAll(".template-card").forEach((c) => c.classList.remove("picked"));
    card.classList.add("picked");
    fillForm(TEMPLATES[card.dataset.i].data, true);
    toast("Template added. Change anything you like.");
  };
}

/* ---------- objectives (text + Bloom level) ---------- */
function addObjectiveRow(text = "", bloom = "Understand") {
  const row = document.createElement("div");
  row.className = "objective-row mb-2";
  row.innerHTML = `
    <div class="row-line">
      <select class="form-select small-input bloom-select" style="max-width:150px">
        ${Object.keys(BLOOM).map((b) => `<option ${b === bloom ? "selected" : ""}>${b}</option>`).join("")}
      </select>
      <input class="form-control objective-text" placeholder="Students will be able to..." value="">
      <button type="button" class="btn btn-outline-secondary btn-sm remove-row" aria-label="Remove">✕</button>
    </div>
    <div class="form-hint verbs"></div>`;
  row.querySelector(".objective-text").value = text; // set as value so quotes are safe
  const select = row.querySelector(".bloom-select");
  const showVerbs = () => (row.querySelector(".verbs").textContent = "Useful verbs: " + BLOOM[select.value]);
  select.onchange = showVerbs;
  showVerbs();
  row.querySelector(".remove-row").onclick = () => row.remove();
  $("objectives").appendChild(row);
}

/* ---------- time allocation ---------- */
function addTimeRow(part = "", minutes = "") {
  const row = document.createElement("div");
  row.className = "row-line";
  row.innerHTML = `
    <input class="form-control time-part" placeholder="Part of lesson, e.g. Introduction">
    <input class="form-control small-input time-min" type="number" min="1" placeholder="Min">
    <button type="button" class="btn btn-outline-secondary btn-sm remove-row" aria-label="Remove">✕</button>`;
  row.querySelector(".time-part").value = part;
  row.querySelector(".time-min").value = minutes;
  row.querySelector(".remove-row").onclick = () => { row.remove(); showTotal(); };
  $("time-rows").appendChild(row);
  showTotal();
}
function readTimes() {
  return [...document.querySelectorAll("#time-rows .row-line")]
    .map((r) => ({ part: r.querySelector(".time-part").value.trim(), minutes: Number(r.querySelector(".time-min").value) || 0 }))
    .filter((t) => t.part || t.minutes);
}
function showTotal() {
  const total = readTimes().reduce((sum, t) => sum + t.minutes, 0);
  const duration = Number($("duration").value) || 0;
  const same = total === duration;
  $("time-total").innerHTML = `<span class="chip ${same ? "chip-ok" : "chip-warn"}">Total ${total} of ${duration} min${same ? " ✓" : ""}</span>`;
}
$("duration").addEventListener("input", showTotal);

/* ---------- fill the form from a saved plan or a template ---------- */
function fillForm(p, isTemplate = false) {
  if (!isTemplate) {
    $("topic").value = p.topic; $("subject").value = p.subject; $("className").value = p.className;
    $("date").value = p.date; $("startTime").value = p.startTime || ""; $("duration").value = p.duration;
  }
  $("objectives").innerHTML = "";
  (p.objectives || []).forEach((o) => addObjectiveRow(o.text, o.bloom));
  setChecked("methods", p.methods || []);
  $("methods-other").value = isTemplate ? "" : (p.methodsOther || "");
  $("materials").value = Array.isArray(p.materials) ? p.materials.join("\n") : p.materials || "";
  $("intro").value = p.intro || "";
  $("steps").value = Array.isArray(p.steps) ? p.steps.join("\n") : p.steps || "";
  $("studentActivities").value = p.studentActivities || "";
  $("conclusion").value = p.conclusion || "";
  setChecked("assessment-types", isTemplate ? p.assessment : (p.assessment?.types || []));
  $("assessmentDetails").value = isTemplate ? "" : (p.assessment?.details || "");
  $("time-rows").innerHTML = "";
  (isTemplate ? p.time.map(([part, minutes]) => ({ part, minutes })) : p.timeAllocation || [])
    .forEach((t) => addTimeRow(t.part, t.minutes));
  showTotal();
}

/* ---------- save ---------- */
async function save(e) {
  e.preventDefault();
  const objectives = [...document.querySelectorAll(".objective-row")]
    .map((r) => ({ text: r.querySelector(".objective-text").value.trim(), bloom: r.querySelector(".bloom-select").value }))
    .filter((o) => o.text);
  if (!objectives.length) return showError("Add at least one learning objective.");

  const plan = {
    ownerId: user.id,
    topic: $("topic").value.trim(),
    subject: $("subject").value.trim(),
    className: $("className").value.trim(),
    date: $("date").value,
    startTime: $("startTime").value,
    duration: Number($("duration").value),
    objectives,
    methods: checked("methods"),
    methodsOther: $("methods-other").value.trim(),
    materials: lines($("materials").value),
    intro: $("intro").value.trim(),
    steps: lines($("steps").value),
    studentActivities: $("studentActivities").value.trim(),
    conclusion: $("conclusion").value.trim(),
    assessment: { types: checked("assessment-types"), details: $("assessmentDetails").value.trim() },
    timeAllocation: readTimes(),
  };

  const button = e.target.querySelector("button[type=submit]");
  await withBusy(button, async () => {
    if (planId) await updateOne("lessonPlans", planId, plan);
    else await addOne("lessonPlans", plan);
  });
  toast("Lesson plan saved");
  location.href = "/pages/plans.html";
}

function showError(message) {
  const box = $("form-error");
  box.textContent = message;
  box.classList.remove("d-none");
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
