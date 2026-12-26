import { initPage, toast, withBusy } from "./ui.js";
import { updateProfile } from "./auth.js";

const user = initPage();
const $ = (id) => document.getElementById(id);

if (user) {
  $("name").value = user.name;
  $("email").value = user.email;
  $("school").value = user.school || "";
  $("subjects").value = user.subjects || "";

  $("profile-form").onsubmit = async (e) => {
    e.preventDefault();
    await withBusy(e.target.querySelector("button"), () =>
      updateProfile({ name: $("name").value.trim(), school: $("school").value.trim(), subjects: $("subjects").value.trim() }));
    toast("Profile saved");
    setTimeout(() => location.reload(), 600);
  };
}
