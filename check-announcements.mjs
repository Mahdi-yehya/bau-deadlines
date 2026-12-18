// Step 0d: can noodle read course announcement titles?
// core_course_get_updates_since only says "new forum posts". To show "Lab Final Exam Reminder"
// we need mod_forum_get_forums_by_courses + mod_forum_get_forum_discussions.
// Run it and paste your token when asked:
//   node check-announcements.mjs            (last 30 days)
//   DAYS=90 node check-announcements.mjs    (last 90 days)
// It prints titles and dates only, never the message text.

import { MOODLE_URL, getToken } from "./moodle-token.mjs";
const MOODLE_TOKEN = await getToken();
const DAYS = Number(process.env.DAYS ?? 30);

async function call(wsfunction, params = {}) {
  const res = await fetch(`${MOODLE_URL}/webservice/rest/server.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ wstoken: MOODLE_TOKEN.trim(), wsfunction, moodlewsrestformat: "json", ...params }),
  });
  const data = await res.json();
  if (data?.exception) {
    const err = new Error(`${wsfunction}: ${data.message}`);
    err.errorcode = data.errorcode;
    throw err;
  }
  return data;
}

const clean = (s = "") =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#039;/g, "'");
const fmt = (ts) => (ts ? new Date(ts * 1000).toLocaleString() : "unknown time");

let site, courses;
try {
  site = await call("core_webservice_get_site_info");
  courses = await call("core_enrol_get_users_courses", { userid: site.userid });
} catch (e) {
  console.error(`Could not start: ${e.message}`);
  if (e.errorcode === "invalidtoken") console.error("Your token is wrong or was reset. Get a fresh one and try again.");
  process.exit(1);
}

// 1) Find every forum in your courses
const courseParams = {};
courses.forEach((c, i) => (courseParams[`courseids[${i}]`] = c.id));
let forums;
try {
  forums = await call("mod_forum_get_forums_by_courses", courseParams);
  console.log(`✓ mod_forum_get_forums_by_courses: ${forums.length} forums in ${courses.length} courses\n`);
} catch (e) {
  console.log(`✗ mod_forum_get_forums_by_courses not allowed: ${e.message} (${e.errorcode ?? "no code"})`);
  console.log("\n=== RESULT ===\nBAU blocks forum listing. noodle can't show announcement titles.");
  process.exit(0);
}

const courseName = Object.fromEntries(courses.map((c) => [c.id, clean(c.fullname)]));
const since = Math.floor(Date.now() / 1000) - DAYS * 24 * 3600;
let allowedFn = null;
let blocked = 0;
let recent = 0;

// 2) For each forum, list its newest discussions (titles and dates only)
for (const f of forums) {
  const label = `${courseName[f.course] ?? f.course}  ›  ${clean(f.name)} (${f.type})`;
  let discussions = null;
  for (const fn of ["mod_forum_get_forum_discussions", "mod_forum_get_forum_discussions_paginated"]) {
    try {
      const params =
        fn === "mod_forum_get_forum_discussions"
          ? { forumid: f.id, page: 0, perpage: 10 }
          : { forumid: f.id, sortby: "timemodified", sortdirection: "DESC", page: 0, perpage: 10 };
      discussions = (await call(fn, params)).discussions ?? [];
      allowedFn ??= fn;
      break;
    } catch (e) {
      if (fn.endsWith("_paginated")) {
        blocked++;
        console.log(`✗ ${label}\n    not allowed: ${e.message} (${e.errorcode ?? "no code"})\n`);
      }
    }
  }
  if (!discussions) continue;

  const fresh = discussions.filter((d) => (d.created ?? d.timemodified ?? 0) >= since);
  recent += fresh.length;
  console.log(`✓ ${label}`);
  if (!fresh.length) console.log(`    nothing in the last ${DAYS} days`);
  for (const d of fresh) {
    const by = d.userfullname ? `  |  by ${clean(d.userfullname)}` : "";
    console.log(`    ${fmt(d.created ?? d.timemodified)}  |  ${clean(d.name ?? d.subject)}${by}`);
  }
  console.log("");
}

console.log("=== RESULT ===");
if (!allowedFn) {
  console.log("BAU does NOT allow reading forum discussions. noodle can't show announcement titles.");
} else {
  console.log(`BAU allows ${allowedFn}${blocked ? ` (${blocked} forums blocked)` : ""}.`);
  console.log(`${recent} posts in the last ${DAYS} days across ${forums.length} forums.`);
}
