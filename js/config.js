// Settings that make this site different from the others.
export const SITE = {
  name: "LessonPlan Studio",
  icon: "📒",
  usersCollection: "lessonPlanUsers", // shared with LessonPlan Go
  home: "/pages/dashboard.html",
  roles: null, // teachers only, so no role choice at signup
  layout: "sidebar", // left sidebar on wide screens
  sideAction: { label: "+ New lesson plan", href: "/pages/plan-form.html" },
  nav: [
    { label: "Dashboard", href: "/pages/dashboard.html", icon: "🏠" },
    { label: "My plans", href: "/pages/plans.html", icon: "📚" },
    { label: "New plan", href: "/pages/plan-form.html", icon: "✏️" },
    { label: "Profile", href: "/pages/profile.html", icon: "👤" },
  ],
};
