// Step 0e: can noodle tell whether you've submitted each assignment?
// Uses mod_assign_get_submission_status, once per assignment.
// Run it and paste your token when asked:
//   node check-submissions.mjs
//   DETAIL=1 node check-submissions.mjs   (also shows how Moodle answered, as flags and counts)
// It prints only assignment names, due dates and status words, never your files or text.

import { MOODLE_URL, getToken } from "./moodle-token.mjs";
const MOODLE_TOKEN = await getToken();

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
const fmt = (ts) => (ts ? new Date(ts * 1000).toLocaleString() : "no due date");

// Moodle's status words, in plain English
const STATUS = {
  new: "Not submitted",
  draft: "Draft saved, not submitted",
  submitted: "Submitted",
  reopened: "Reopened, needs a new submission",
};

let site, assignments;
try {
  site = await call("core_webservice_get_site_info");
  const courses = await call("core_enrol_get_users_courses", { userid: site.userid });
  const params = {};
  courses.forEach((c, i) => (params[`courseids[${i}]`] = c.id));
  assignments = (await call("mod_assign_get_assignments", params)).courses.flatMap((c) =>
    (c.assignments ?? []).map((a) => ({ ...a, courseName: clean(c.fullname) })),
  );
} catch (e) {
  console.error(`Could not start: ${e.message}`);
  if (e.errorcode === "invalidtoken") console.error("Your token is wrong or was reset. Get a fresh one and try again.");
  process.exit(1);
}

console.log(`Checking ${assignments.length} assignments.\n`);
let ok = 0;
let blocked = 0;
const counts = {};

for (const a of assignments) {
  const label = `${a.courseName}  |  ${clean(a.name)}  |  due: ${fmt(a.duedate)}`;
  try {
    const s = await call("mod_assign_get_submission_status", { assignid: a.id });
    const sub = s.lastattempt?.submission ?? s.lastattempt?.teamsubmission;
    const raw = sub?.status ?? "none";
    const word = STATUS[raw] ?? `Unknown ("${raw}")`;
    const graded = s.lastattempt?.gradingstatus === "graded" ? "  |  graded" : "";
    const when = raw === "submitted" && sub?.timemodified ? `  |  at ${fmt(sub.timemodified)}` : "";
    counts[word] = (counts[word] ?? 0) + 1;
    ok++;
    console.log(`✓ ${label}\n    ${word}${when}${graded}`);
    if (process.env.DETAIL) {
      // Shape of Moodle's answer only: counts and flags, never file names or text.
      const la = s.lastattempt ?? {};
      const files = (sub?.plugins ?? []).reduce(
        (n, p) => n + (p.fileareas ?? []).reduce((m, f) => m + (f.files?.length ?? 0), 0),
        0,
      );
      const types = (sub?.plugins ?? []).map((p) => p.type).join(",") || "-";
      const prev = s.previousattempts?.length ?? 0;
      console.log(
        `    detail: uploads-on=${la.submissionsenabled ?? "?"}  can-edit=${la.canedit ?? "?"}  can-submit=${la.cansubmit ?? "?"}` +
          `  team=${la.teamsubmission ? la.teamsubmission.status : "-"}  attempt=${sub?.attemptnumber ?? "-"}` +
          `  previous=${prev}  plugins=${types}  files=${files}  grading=${la.gradingstatus ?? "-"}` +
          `  answer-keys=${Object.keys(s).join(",")}`,
      );
    }
  } catch (e) {
    blocked++;
    console.log(`✗ ${label}\n    not allowed: ${e.message} (${e.errorcode ?? "no code"})`);
  }
}

console.log("\n=== RESULT ===");
if (!ok) {
  console.log("BAU does NOT allow mod_assign_get_submission_status. noodle can't show submission status.");
} else {
  console.log(`BAU allows mod_assign_get_submission_status (${ok} of ${assignments.length} assignments${blocked ? `, ${blocked} blocked` : ""}).`);
  for (const [word, n] of Object.entries(counts)) console.log(`  ${word}: ${n}`);
}
