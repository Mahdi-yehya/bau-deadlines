// Step 0c: does BAU allow "what changed in my courses since X?" (core_course_get_updates_since)?
// This is what a "New material" feature would use.
// Run with the same MOODLE_URL and MOODLE_TOKEN as the other scripts:
//   node check-updates.mjs            (last 14 days)
//   DAYS=60 node check-updates.mjs    (last 60 days)

import { readToken } from "./moodle-token.mjs";
const { MOODLE_URL } = process.env;
const MOODLE_TOKEN = process.env.MOODLE_TOKEN && readToken(process.env.MOODLE_TOKEN);
const DAYS = Number(process.env.DAYS ?? 14);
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
  if (data?.exception) {
    const err = new Error(`${wsfunction}: ${data.message}`);
    err.errorcode = data.errorcode;
    throw err;
  }
  return data;
}

// Moodle returns names with HTML entities like &amp; — turn them back into normal text
const clean = (s = "") =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#039;/g, "'");

const fmt = (ts) => (ts ? new Date(ts * 1000).toLocaleString() : "unknown time");

// What each kind of update means, in plain words
const KIND = {
  configuration: "settings or name changed (or newly added)",
  contentfiles: "files added or changed",
  introfiles: "files in the description changed",
  outcomes: "outcomes changed",
  completion: "your completion changed",
  gradeitems: "grade item changed",
  grades: "your grade changed",
  submissions: "submissions changed",
  attempts: "your attempts changed",
  discussions: "new forum posts",
};

let site, courses;
try {
  site = await call("core_webservice_get_site_info");
  courses = await call("core_enrol_get_users_courses", { userid: site.userid });
} catch (e) {
  console.error(`Could not start: ${e.message}`);
  if (e.errorcode === "invalidtoken") console.error("Your token is wrong or was reset. Get a fresh one and try again.");
  process.exit(1);
}
const since = Math.floor(Date.now() / 1000) - DAYS * 24 * 3600;
console.log(`Checking ${courses.length} courses for changes in the last ${DAYS} days (since ${fmt(since)})\n`);

let allowed = 0;
let blocked = 0;
let totalChanged = 0;

for (const c of courses) {
  const courseName = clean(c.fullname);
  let updates;
  try {
    updates = await call("core_course_get_updates_since", { courseid: c.id, since });
    allowed++;
  } catch (e) {
    blocked++;
    console.log(`✗ ${courseName}\n    not allowed: ${e.message}${e.errorcode ? ` (${e.errorcode})` : ""}\n`);
    continue;
  }

  const changed = (updates.instances ?? []).filter((i) => i.contextlevel === "module" && i.updates?.length);
  if (!changed.length) {
    console.log(`✓ ${courseName}\n    no changes\n`);
    continue;
  }

  // Turn module ids into names like "Lecture 5 slides (resource)"
  const names = {};
  try {
    const sections = await call("core_course_get_contents", { courseid: c.id });
    for (const s of sections) for (const m of s.modules ?? []) names[m.id] = `${clean(m.name)} (${m.modname})`;
  } catch {
    // Names are only for display; ids are enough to prove the API works
  }

  console.log(`✓ ${courseName}`);
  for (const inst of changed) {
    totalChanged++;
    const label = names[inst.id] ?? `activity #${inst.id}`;
    const newest = Math.max(...inst.updates.map((u) => u.timeupdated ?? 0));
    const kinds = inst.updates.map((u) => KIND[u.name] ?? u.name).join("; ");
    console.log(`    ${fmt(newest)}  |  ${label}  |  ${kinds}`);
  }
  console.log("");
}

console.log("=== RESULT ===");
if (!allowed) {
  console.log("BAU does NOT allow core_course_get_updates_since. A 'New material' feature would need another method.");
} else {
  console.log(`BAU allows core_course_get_updates_since (${allowed} courses OK${blocked ? `, ${blocked} blocked` : ""}).`);
  console.log(`${totalChanged} activities changed in the last ${DAYS} days.`);
  if (!totalChanged) console.log(`Nothing changed. Try a longer window, e.g. DAYS=90 node check-updates.mjs`);
}
