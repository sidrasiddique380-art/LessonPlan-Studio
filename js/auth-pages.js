// Logic for login.html and signup.html (same in every site).
import { login, signup, getUser } from "./auth.js";
import { SITE } from "./config.js";
import { withBusy, toast } from "./ui.js";

// Already logged in? Skip the form.
if (getUser()) location.href = SITE.home;

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

function showError(message) {
  const box = document.getElementById("form-error");
  box.textContent = message;
  box.classList.remove("d-none");
}

if (loginForm) {
  loginForm.onsubmit = async (e) => {
    e.preventDefault();
    const button = loginForm.querySelector("button[type=submit]");
    try {
      await withBusy(button, () => login(loginForm.email.value, loginForm.password.value));
      location.href = SITE.home;
    } catch (err) {
      showError(err.message);
    }
  };
}

if (signupForm) {
  signupForm.onsubmit = async (e) => {
    e.preventDefault();
    const button = signupForm.querySelector("button[type=submit]");
    if (signupForm.password.value.length < 6) return showError("Password needs at least 6 characters.");
    if (signupForm.password.value !== signupForm.confirm.value) return showError("The two passwords do not match.");
    try {
      await withBusy(button, () => signup({
        name: signupForm.name.value,
        email: signupForm.email.value,
        password: signupForm.password.value,
        role: signupForm.role ? signupForm.role.value : undefined,
      }));
      toast("Account created. Welcome!");
      location.href = SITE.home;
    } catch (err) {
      showError(err.message);
    }
  };
}
