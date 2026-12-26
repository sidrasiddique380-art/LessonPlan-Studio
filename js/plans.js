// List of the teacher's saved plans with search and filters.
import { initPage, esc, formatDate, loadingHTML, emptyHTML, toast } from "./ui.js";
import { findBy, removeOne, newestFirst } from "./db.js";

const user = initPage();
const $ = (id) => document.getElementById(id);
let plans = [];

if (user) start();

async function start() {
  $("list").innerHTML = loadingHTML;
  plans = newestFirst(await findBy("lessonPlans", "ownerId", user.id));
  fillSelect("f-subject", [...new Set(plans.map((p) => p.subject))]);
  fillSelect("f-class", [...new Set(plans.map((p) => p.className))]);
  ["search", "f-subject", "f-class", "f-date"].forEach((id) => $(id).addEventListener("input", draw));
  $("list").onclick = onDelete;
  draw();
}

function fillSelect(id, values) {
  $(id).innerHTML += values.sort().map((v) => `<option>${esc(v)}</option>`).join("");
}

function draw() {
  const text = $("search").value.trim().toLowerCase();
  const shown = plans.filter((p) =>
    (!text || p.topic.toLowerCase().includes(text)) &&
    (!$("f-subject").value || p.subject === $("f-subject").value) &&
    (!$("f-class").value || p.className === $("f-class").value) &&
    (!$("f-date").value || p.date === $("f-date").value));

  $("count").textContent = plans.length + " saved · showing " + shown.length;

  if (!plans.length) {
    $("list").innerHTML = emptyHTML("📝", "No lesson plans yet", "Your saved plans will be listed here.",
      '<a class="btn btn-accent" href="/pages/plan-form.html">Create your first plan</a>');
  } else if (!shown.length) {
    $("list").innerHTML = emptyHTML("🔍", "No plans match", "Try a different search or clear the filters.");
  } else {
    $("list").innerHTML = shown.map(card).join("");
  }
}

function card(p) {
  return `<div class="card-box plan-card mb-3 d-flex flex-wrap gap-3 align-items-center justify-content-between">
    <div>
      <h3>${esc(p.topic)}</h3>
      <span class="chip">${esc(p.subject)}</span> <span class="chip chip-grey">${esc(p.className)}</span>
      <span class="muted ms-1">${formatDate(p.date)} · ${p.duration} min</span>
    </div>
    <div class="d-flex gap-2">
      <a class="btn btn-soft btn-sm" href="/pages/plan-view.html?id=${p.id}">Open</a>
      <a class="btn btn-outline-secondary btn-sm" href="/pages/plan-form.html?id=${p.id}">Edit</a>
      <button class="btn btn-outline-danger btn-sm" data-delete="${p.id}">Delete</button>
    </div>
  </div>`;
}

async function onDelete(e) {
  const id = e.target.dataset.delete;
  if (!id || !confirm("Delete this lesson plan? This cannot be undone.")) return;
  await removeOne("lessonPlans", id);
  plans = plans.filter((p) => p.id !== id);
  toast("Lesson plan deleted");
  draw();
}
