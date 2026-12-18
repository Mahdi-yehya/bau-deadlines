// Step 0b: see what BAU professors actually put on Moodle (assignments, quizzes, files),
// including past ones, so we know which features have real data behind them.
// Run with the same MOODLE_URL and MOODLE_TOKEN as test-moodle.mjs:
//   node check-activities.mjs

import { readToken } from "./moodle-token.mjs";
const { MOODLE_URL } = process.env;
const MOODLE_TOKEN = process.env.MOODLE_TOKEN && readToken(process.env.MOODLE_TOKEN);
if (!MOODLE_URL || !MOODLE_TOKEN) {
  console.error("Set MOODLE_URL and MOODLE_TOKEN first.");
  process.exit(1);
}

async function call(wsfunction, params = {}) {
  const res = await fetch(`${MOODLE_URL}/webservice/rest/server.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      wstoken: MOODLE_TOKEN.trim(),
      wsfunction,
      moodlewsrestformat: "json",
      ...params,
    }),
  });
  const data = await res.json();
  if (data?.exception) throw new Error(`${wsfunction}: ${data.message}`);
  return data;
}

// Try a function; if BAU has it switched off, say so instead of crashing
async function tryCall(label, wsfunction, params) {
  try {
    return await call(wsfunction, params);
  } catch (e) {
    console.log(`  (${label} not available: ${e.message})`);
    return null;
  }
}

// Moodle returns names with HTML entities like &amp; — turn them back into normal text
const clean = (s = "") =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#039;/g, "'");

const fmt = (ts) => (ts ? new Date(ts * 1000).toLocaleString() : "no date");

const site = await call("core_webservice_get_site_info");
const courses = await call("core_enrol_get_users_courses", { userid: site.userid });

// Moodle wants list params as courseids[0]=..., courseids[1]=...
const courseParams = {};
courses.forEach((c, i) => (courseParams[`courseids[${i}]`] = c.id));

// 1) Assignments (with due dates, past and future)
console.log("\n=== ASSIGNMENTS ===");
const assignData = await tryCall("Assignments", "mod_assign_get_assignments", courseParams);
let assignCount = 0;
if (assignData) {
  for (const c of assignData.courses) {
    for (const a of c.assignments) {
      assignCount++;
      console.log(`  ${clean(c.fullname)}  |  ${clean(a.name)}  |  due: ${fmt(a.duedate)}`);
    }
  }
  if (!assignCount) console.log("  none");
}

// 2) Quizzes
console.log("\n=== QUIZZES ===");
const quizData = await tryCall("Quizzes", "mod_quiz_get_quizzes_by_courses", courseParams);
let quizCount = 0;
if (quizData) {
  const byId = Object.fromEntries(courses.map((c) => [c.id, clean(c.fullname)]));
  for (const q of quizData.quizzes) {
    quizCount++;
    console.log(`  ${byId[q.course] ?? q.course}  |  ${clean(q.name)}  |  opens: ${fmt(q.timeopen)}  |  closes: ${fmt(q.timeclose)}`);
  }
  if (!quizCount) console.log("  none");
}

// 3) Calendar deadlines over the last 4 months (to see if Moodle tracks them at all)
console.log("\n=== CALENDAR DEADLINES (last 4 months) ===");
const from = Math.floor(Date.now() / 1000) - 120 * 24 * 3600;
const events = await tryCall("Calendar", "core_calendar_get_action_events_by_timesort", {
  timesortfrom: from,
  limitnum: 50,
});
if (events) {
  for (const e of events.events) {
    console.log(`  ${fmt(e.timesort)}  |  ${clean(e.course?.fullname ?? "")}  |  ${clean(e.name)}`);
  }
  if (!events.events.length) console.log("  none");
}

// 4) Files and other content per course (for "new file uploaded" alerts and AI summaries later)
console.log("\n=== COURSE CONTENT (files / activities per course) ===");
for (const c of courses) {
  const sections = await tryCall(clean(c.fullname), "core_course_get_contents", { courseid: c.id });
  if (!sections) continue;
  let files = 0;
  let activities = 0;
  for (const s of sections) {
    for (const m of s.modules ?? []) {
      activities++;
      files += (m.contents ?? []).filter((f) => f.type === "file").length;
    }
  }
  console.log(`  ${clean(c.fullname)}  |  ${activities} activities  |  ${files} files`);
}

console.log(`\nSummary: ${assignCount} assignments, ${quizCount} quizzes across ${courses.length} courses.`);
