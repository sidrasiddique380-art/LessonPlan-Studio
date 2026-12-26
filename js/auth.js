// Custom email + password login. Users are plain documents in Firestore (no Firebase Auth),
// because several projects share one Firebase project.
// The document id is the lower-case email, so an email can only be registered once per site.
import { getOne, setOne, updateOne } from "./db.js";
import { SITE } from "./config.js";

const SESSION_KEY = SITE.usersCollection + "_session";

// Hash a password with a random salt so the plain password is never stored.
async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(salt + password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// The user we keep in the browser after login (never contains the password).
function toSession(user) {
  const { passwordHash, salt, ...safe } = user;
  return safe;
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(toSession(user)));
}

export async function signup({ name, email, password, role, extra = {} }) {
  const id = email.trim().toLowerCase();
  if (await getOne(SITE.usersCollection, id)) {
    throw new Error("An account with this email already exists. Try logging in.");
  }
  const salt = crypto.randomUUID();
  const user = {
    name: name.trim(),
    email: id,
    role: role || "user",
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: Date.now(),
    ...extra,
  };
  await setOne(SITE.usersCollection, id, user);
  saveSession({ id, ...user });
  return user;
}

export async function login(email, password) {
  const id = email.trim().toLowerCase();
  const user = await getOne(SITE.usersCollection, id);
  const wrong = new Error("Email or password is not correct.");
  if (!user) throw wrong;
  if ((await hashPassword(password, user.salt)) !== user.passwordHash) throw wrong;
  saveSession(user);
  return user;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  location.href = "/index.html";
}

// Update profile fields in Firestore and in the saved session.
export async function updateProfile(changes) {
  const user = getUser();
  await updateOne(SITE.usersCollection, user.id, changes);
  saveSession({ ...user, ...changes });
}

// Call at the top of every private page. Sends visitors to the login page if needed.
// allowedRoles is optional, e.g. ["teacher"].
export function requireLogin(allowedRoles) {
  const user = getUser();
  if (!user) {
    location.href = "/pages/login.html";
    return null;
  }
  // "admin" is a flag on the user document (set by hand in Firestore), not a role
  const allowed = allowedRoles && (allowedRoles.includes(user.role) || (allowedRoles.includes("admin") && user.isAdmin));
  if (allowedRoles && !allowed) {
    location.href = SITE.home;
    return null;
  }
  return user;
}
