// Step 0f: can noodle show course content inside the app?
// Checks, for every course:
//   1. sections and activities with their content (core_course_get_contents)
//   2. downloading one Moodle file with your token (first file found only, nothing is saved)
//   3. page text (mod_page_get_pages_by_courses)
//   4. full announcement text (mod_forum_get_discussion_posts)
//   5. which websites the links point to (domain names only)
// Run it and paste your token when asked:
//   node check-content.mjs
// It prints names, types, sizes and counts only: never file contents, page text or post text,
// and never a link that contains your token.

import { MOODLE_URL, getToken } from "./moodle-token.mjs";
const MOODLE_TOKEN = (await getToken()).trim();

async function call(wsfunction, params = {}) {
  const res = await fetch(`${MOODLE_URL}/webservice/rest/server.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ wstoken: MOODLE_TOKEN, wsfunction, moodlewsrestformat: "json", ...params }),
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
const kb = (n = 0) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const host = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
};

const results = {};
const ok = (name, yes, note = "") => {
  results[name] = yes;
  console.log(`${yes ? "✓" : "✗"} ${name}${note ? `: ${note}` : ""}`);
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
const courseParams = {};
courses.forEach((c, i) => (courseParams[`courseids[${i}]`] = c.id));

// 1) Course contents, per course
console.log("=== 1. COURSE CONTENT ===\n");
let firstFile = null;
const linkHosts = {};
let totalFiles = 0;
let totalBytes = 0;
let contentsOk = 0;
for (const c of courses) {
  try {
    const sections = await call("core_course_get_contents", { courseid: c.id });
    contentsOk++;
    const types = {};
    let files = 0;
    let bytes = 0;
    for (const s of sections)
      for (const m of s.modules ?? []) {
        types[m.modname] = (types[m.modname] ?? 0) + 1;
        for (const f of m.contents ?? []) {
          if (f.type === "file") {
            files++;
            bytes += f.filesize ?? 0;
            if (!firstFile && f.fileurl) firstFile = { url: f.fileurl, name: f.filename, size: f.filesize, mime: f.mimetype };
          } else if (f.type === "url" && f.fileurl) {
            const h = host(f.fileurl);
            linkHosts[h] = (linkHosts[h] ?? 0) + 1;
          }
        }
      }
    totalFiles += files;
    totalBytes += bytes;
    const typeList = Object.entries(types).map(([t, n]) => `${t} ${n}`).join(", ") || "nothing";
    const named = sections.filter((s) => s.name).length;
    console.log(`✓ ${clean(c.fullname)}`);
    console.log(`    ${sections.length} sections (${named} named)  |  ${typeList}`);
    console.log(`    ${files} files, ${kb(bytes)} in all\n`);
  } catch (e) {
    console.log(`✗ ${clean(c.fullname)}\n    not allowed: ${e.message} (${e.errorcode ?? "no code"})\n`);
  }
}
ok("core_course_get_contents", contentsOk > 0, `${contentsOk} of ${courses.length} courses`);

// 2) Download one file with the token (read it, check it, throw it away)
console.log("\n=== 2. FILE DOWNLOAD ===\n");
if (!firstFile) {
  console.log("No Moodle files found in your courses, so nothing to try.");
} else {
  try {
    const u = new URL(firstFile.url);
    u.searchParams.set("token", MOODLE_TOKEN);
    const res = await fetch(u);
    const type = res.headers.get("content-type") ?? "?";
    const body = new Uint8Array(await res.arrayBuffer());
    const isPdf = body[0] === 0x25 && body[1] === 0x50 && body[2] === 0x44 && body[3] === 0x46; // %PDF
    const looksHtml = type.includes("text/html");
    const good = res.ok && !looksHtml && body.length > 0;
    ok(
      "download a Moodle file",
      good,
      `"${clean(firstFile.name)}" (${firstFile.mime ?? "?"}, expected ${kb(firstFile.size)}): HTTP ${res.status}, ${type}, got ${kb(body.length)}${isPdf ? ", real PDF" : ""}`,
    );
    if (looksHtml) console.log("    Moodle answered with a web page instead of the file, probably a login page.");
  } catch (e) {
    ok("download a Moodle file", false, e.message);
  }
}

// 3) Page text
console.log("\n=== 3. PAGES ===\n");
try {
  const { pages = [] } = await call("mod_page_get_pages_by_courses", courseParams);
  ok("mod_page_get_pages_by_courses", true, `${pages.length} pages`);
  for (const p of pages.slice(0, 10))
    console.log(`    ${clean(p.name)}  |  ${(p.content ?? "").length} characters of text`);
} catch (e) {
  ok("mod_page_get_pages_by_courses", false, `${e.message} (${e.errorcode ?? "no code"})`);
}

// 4) Full announcement text
console.log("\n=== 4. ANNOUNCEMENT TEXT ===\n");
try {
  const forums = (await call("mod_forum_get_forums_by_courses", courseParams)).filter((f) => f.type === "news");
  let discussion = null;
  for (const f of forums) {
    const d = (await call("mod_forum_get_forum_discussions", { forumid: f.id, page: 0, perpage: 1 })).discussions?.[0];
    if (d) {
      discussion = d;
      break;
    }
  }
  if (!discussion) {
    console.log("No announcements found to try.");
  } else {
    const id = discussion.discussion ?? discussion.id;
    const { posts = [] } = await call("mod_forum_get_discussion_posts", { discussionid: id });
    const first = posts[posts.length - 1] ?? posts[0];
    const attachments = posts.reduce((n, p) => n + (p.attachments?.length ?? 0), 0);
    ok(
      "mod_forum_get_discussion_posts",
      true,
      `"${clean(discussion.name)}": ${posts.length} posts, first one ${(first?.message ?? "").length} characters, ${attachments} attachments`,
    );
  }
} catch (e) {
  ok("mod_forum_get_discussion_posts", false, `${e.message} (${e.errorcode ?? "no code"})`);
}

// 5) Where links go
console.log("\n=== 5. LINKS POINT TO ===\n");
const hosts = Object.entries(linkHosts).sort((a, b) => b[1] - a[1]);
if (!hosts.length) console.log("No links found.");
for (const [h, n] of hosts) console.log(`    ${h}  |  ${n} links`);

console.log("\n=== RESULT ===");
console.log(`${totalFiles} Moodle files (${kb(totalBytes)}) across ${courses.length} courses.`);
for (const [name, yes] of Object.entries(results)) console.log(`  ${yes ? "allowed" : "BLOCKED"}  ${name}`);
