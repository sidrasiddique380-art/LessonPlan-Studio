// Shared UI helpers: top navigation, toasts, escaping, dates.
import { SITE } from "./config.js";
import { requireLogin, logout } from "./auth.js";

// Always escape text that came from users before putting it in innerHTML.
export function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

export function formatDate(value) {
  if (!value) return "";
  const date = typeof value === "number" ? new Date(value) : new Date(value + "T00:00:00");
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Today's date on the user's own clock as YYYY-MM-DD.
// (toISOString() uses UTC, which gives the wrong day for people ahead of or behind UTC.)
export const toISODate = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const todayISO = () => toISODate(new Date());

// Read ?id=123 style values from the address bar.
export const param = (name) => new URLSearchParams(location.search).get(name);

// Small message that slides in and disappears: toast("Saved", "success")
export function toast(message, type = "success") {
  let box = document.getElementById("toasts");
  if (!box) {
    box = document.createElement("div");
    box.id = "toasts";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = "toast-item toast-" + type;
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

// Disable a button while an async action runs, so people cannot double click.
export async function withBusy(button, action) {
  const label = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Please wait';
  try {
    return await action();
  } finally {
    button.disabled = false;
    button.innerHTML = label;
  }
}

export const loadingHTML = '<div class="loading"><span class="spinner-border"></span></div>';

export function emptyHTML(icon, title, text, actionHTML = "") {
  return `<div class="empty"><div class="empty-icon">${icon}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${actionHTML}</div>`;
}

// Draw the navigation. Most sites use a top bar. A site can set layout: "sidebar" in config.js
// to also get a left sidebar on wide screens (the top bar then shows only on phones and tablets).
function renderNav(user) {
  const visible = SITE.nav.filter((l) => !l.roles || l.roles.includes(user.role) || (l.roles.includes("admin") && user.isAdmin));
  const links = visible
    .map((l) => `<a class="nav-link-item${location.pathname === l.href ? " active" : ""}" href="${l.href}">${esc(l.label)}</a>`)
    .join("");
  const initial = esc(user.name.trim().charAt(0).toUpperCase());
  const first = esc(user.name.split(" ")[0]);
  const sidebar = SITE.layout === "sidebar" ? `
    <aside class="sidebar">
      <a class="brand" href="${SITE.home}"><span class="brand-mark">${SITE.icon}</span>${esc(SITE.name)}</a>
      ${SITE.sideAction ? `<a class="side-action" href="${SITE.sideAction.href}">${esc(SITE.sideAction.label)}</a>` : ""}
      <nav class="side-links">${visible.map((l) => `<a class="side-link${location.pathname === l.href ? " active" : ""}" href="${l.href}"><span class="side-icon">${l.icon || "•"}</span>${esc(l.label)}</a>`).join("")}</nav>
      <div class="side-user"><a class="user-chip" href="/pages/profile.html" title="Your profile"><span class="avatar">${initial}</span>${first}</a>
        <button class="btn btn-sm js-logout">Log out</button></div>
    </aside>` : "";
  if (sidebar) document.body.classList.add("has-sidebar");
  document.getElementById("nav").innerHTML = `${sidebar}
    <header class="topbar">
      <a class="brand" href="${SITE.home}"><span class="brand-mark">${SITE.icon}</span>${esc(SITE.name)}</a>
      <button class="menu-btn" id="menu-btn" aria-label="Menu">☰</button>
      <nav class="nav-links" id="nav-links">
        ${links}
        <a class="user-chip" href="/pages/profile.html" title="Your profile"><span class="avatar">${initial}</span>${first}</a>
        <button class="btn btn-sm btn-outline-secondary js-logout">Log out</button>
      </nav>
    </header>`;
  document.getElementById("menu-btn").onclick = () =>
    document.getElementById("nav-links").classList.toggle("open");
  document.querySelectorAll(".js-logout").forEach((b) => (b.onclick = logout));
}

// Call first in every private page script. Returns the logged-in user.
export function initPage(allowedRoles) {
  const user = requireLogin(allowedRoles);
  if (user) renderNav(user);
  return user;
}
