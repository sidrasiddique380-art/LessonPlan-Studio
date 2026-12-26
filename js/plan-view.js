// Read-only view of one plan. "Print / Save as PDF" uses the browser's print dialog.
import { initPage, esc, formatDate, param, loadingHTML, emptyHTML } from "./ui.js";
import { getOne } from "./db.js";

const user = initPage();
if (user) start();

const list = (items, tag = "ul") => items.length ? `<${tag}>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</${tag}>` : "<p class='muted'>Nothing added.</p>";
const block = (title, html) => `<div class="paper-block"><h3>${title}</h3>${html}</div>`;
const text = (t) => (t ? `<p>${esc(t)}</p>` : "<p class='muted'>Nothing added.</p>");

async function start() {
  const box = document.getElementById("plan");
  box.innerHTML = loadingHTML;
  const p = await getOne("lessonPlans", param("id") || "none");
  if (!p || p.ownerId !== user.id) {
    box.innerHTML = emptyHTML("🔍", "Plan not found", "It may have been deleted.", '<a class="btn btn-accent" href="/pages/plans.html">Go to my plans</a>');
    return;
  }

  document.getElementById("actions").innerHTML = `
    <a class="btn btn-outline-secondary" href="/pages/plan-form.html?id=${p.id}">Edit</a>
    <button class="btn btn-accent" id="print-btn">Print / Save as PDF</button>`;
  document.getElementById("print-btn").onclick = () => window.print();

  const methods = [...p.methods, ...(p.methodsOther ? [p.methodsOther] : [])];
  const total = p.timeAllocation.reduce((s, t) => s + t.minutes, 0);

  box.innerHTML = `<article class="paper">
    <h1 style="line-height:48px;margin:0">${esc(p.topic)}</h1>
    <p><span class="chip">${esc(p.subject)}</span> <span class="chip chip-grey">${esc(p.className)}</span>
       <span class="muted">${formatDate(p.date)}${p.startTime ? " · " + esc(p.startTime) : ""} · ${p.duration} minutes · Teacher: ${esc(user.name)}</span></p>
    ${block("🎯 Learning objectives", `<ul>${p.objectives.map((o) => `<li><span class="chip">${esc(o.bloom)}</span> ${esc(o.text)}</li>`).join("")}</ul>`)}
    ${block("🧑‍🏫 Teaching methods", list(methods))}
    ${block("🧰 Teaching materials", list(p.materials))}
    ${block("🧩 Lesson activities", `
      <p><strong>Introduction:</strong> ${esc(p.intro) || "—"}</p>
      <p><strong>Teaching steps:</strong></p>${list(p.steps, "ol")}
      <p><strong>Student activities:</strong> ${esc(p.studentActivities) || "—"}</p>
      <p><strong>Conclusion:</strong> ${esc(p.conclusion) || "—"}</p>`)}
    ${block("📝 Assessment", `<p>${p.assessment.types.map((t) => `<span class="chip chip-grey">${esc(t)}</span>`).join(" ") || "<span class='muted'>No type chosen.</span>"}</p>${text(p.assessment.details)}`)}
    ${block("⏱ Time allocation", p.timeAllocation.length
      ? `<ul>${p.timeAllocation.map((t) => `<li>${esc(t.part)} — ${t.minutes} min</li>`).join("")}</ul><p><strong>Total: ${total} min</strong></p>`
      : "<p class='muted'>Nothing added.</p>")}
    ${(p.notes || []).length ? block("🗒 Notes after class", `<ul>${p.notes.map((n) => `<li>${esc(n.text)} <span class="muted">(${formatDate(n.at)})</span></li>`).join("")}</ul>`) : ""}
  </article>`;
}
