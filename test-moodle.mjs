// Step 0: check that your university's Moodle API is reachable with your own account.
// Run (Node 18+):
//   MOODLE_URL=https://your-moodle-site MOODLE_USER=yourusername MOODLE_PASS='yourpassword' node test-moodle.mjs
// Your password is only sent to your own Moodle site, and never saved.

import { readToken } from "./moodle-token.mjs";
const { MOODLE_URL, MOODLE_USER, MOODLE_PASS } = process.env;
const MOODLE_TOKEN = process.env.MOODLE_TOKEN && readToken(process.env.MOODLE_TOKEN);
if (!MOODLE_URL || (!MOODLE_TOKEN && (!MOODLE_USER || !MOODLE_PASS))) {
  console.error("Set MOODLE_URL and MOODLE_TOKEN (or MOODLE_USER + MOODLE_PASS) first.");
  process.exit(1);
}

let tokenData;
if (MOODLE_TOKEN) {
  // 1a) Use a token you copied from Moodle (Preferences > Security keys)
  tokenData = { token: MOODLE_TOKEN.trim() };
  console.log("Using the token you provided.\n");
} else {
  // 1b) Exchange username + password for a token (only works for non-SSO accounts)
  const tokenRes = await fetch(`${MOODLE_URL}/login/token.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      username: MOODLE_USER,
      password: MOODLE_PASS,
      service: "moodle_mobile_app",
    }),
  });
  tokenData = await tokenRes.json();
  if (!tokenData.token) {
    console.error("No token. Moodle said:", tokenData);
    process.exit(1);
  }
  console.log("✅ Got a token. The API works.\n");
}

// Helper to call any Moodle web service function
async function call(wsfunction, params = {}) {
  const res = await fetch(`${MOODLE_URL}/webservice/rest/server.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      wstoken: tokenData.token,
      wsfunction,
      moodlewsrestformat: "json",
      ...params,
    }),
  });
  const data = await res.json();
  if (data.exception) throw new Error(`${wsfunction}: ${data.message}`);
  return data;
}

// 2) Who am I?
const site = await call("core_webservice_get_site_info");
console.log(`Logged in as ${site.fullname} on "${site.sitename}"\n`);

// 3) My courses
const courses = await call("core_enrol_get_users_courses", { userid: site.userid });
console.log(`Courses (${courses.length}):`);
for (const c of courses) console.log(`  - ${c.fullname}`);

// 4) Upcoming deadlines across ALL courses (the core feature)
const now = Math.floor(Date.now() / 1000);
const events = await call("core_calendar_get_action_events_by_timesort", {
  timesortfrom: now,
  limitnum: 20,
});
console.log(`\nUpcoming deadlines (${events.events.length}):`);
for (const e of events.events) {
  const due = new Date(e.timesort * 1000).toLocaleString();
  console.log(`  - ${due}  |  ${e.course?.fullname ?? ""}  |  ${e.name}`);
}
