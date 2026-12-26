import { initPage, esc, formatDate, todayISO, loadingHTML, emptyHTML } from "./ui.js";
import { findBy, newestFirst } from "./db.js";

const user = initPage();
if (user) start();

async function start() {
  document.getElementById("hello").textContent = "Hello, " + user.name.split(" ")[0] + " 👋";
  document.getElementById("recent").innerHTML = loadingHTML;

  const plans = await findBy("lessonPlans", "ownerId", user.id);
  const today = todayISO();
  const upcoming = plans.filter((p) => p.date && p.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const subjects = new Set(plans.map((p) => p.subject));

  document.getElementById("stats").innerHTML = [
    ["📒", plans.length, "Total plans"],
    ["📅", upcoming.length, "Upcoming lessons"],
    ["🔬", subjects.size, "Subjects"],
  ].map(([icon, num, label]) => `
    <div class="col-sm-4"><div class="card-box stat">
      <div class="stat-icon">${icon}</div><div><div class="stat-num">${num}</div><div class="stat-label">${label}</div></div>
    </div></div>`).join("");

  const recent = newestFirst(plans).slice(0, 4);
  document.getElementById("recent").innerHTML = recent.length
    ? recent.map(planRow).join("")
    : emptyHTML("📝", "No lesson plans yet", "Create your first plan and it will show up here.",
        '<a class="btn btn-accent" href="/pages/plan-form.html">Create a plan</a>');

  document.getElementById("upcoming").innerHTML = upcoming.length
    ? upcoming.slice(0, 5).map(planRow).join("")
    : emptyHTML("📅", "Nothing scheduled", "Plans with a date in the future appear here.");
}

function planRow(p) {
  return `<a class="card-box card-link d-block mb-2" href="/pages/plan-view.html?id=${p.id}">
    <strong>${esc(p.topic)}</strong>
    <div class="muted">${esc(p.subject)} · ${esc(p.className)} · ${formatDate(p.date)}</div>
  </a>`;
}
