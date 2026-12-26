# LessonPlan Studio

Lesson planning website for teachers. Plain HTML, CSS and JavaScript with Bootstrap 5 and Firestore.

- Pages are in `pages/`, one script per page in `js/`.
- `js/config.js` holds the site name, users collection (`lessonPlanUsers`) and menu.
- Shared files (`js/firebase.js`, `js/auth.js`, `js/db.js`, `js/ui.js`, `css/base.css`) come from the `edu-common` repo.
- Data: `lessonPlans` collection, shared with LessonPlan Go.

Run locally with any static server, e.g. `npx serve .`
