// Accepts the token in any form you might have copied, and returns the plain token:
//   moodlemobile://token=<base64>   (the full redirect)
//   token=<base64>                  (the redirect without the start)
//   <base64>                        (just the encoded part)
//   <token>                         (the plain 32-character token)
// The base64 part decodes to "signature:::token:::privatetoken". We keep only the middle part.
export function readToken(raw = "") {
  let value = raw.trim().replace(/^moodlemobile:\/\//i, "").replace(/^token=/i, "");
  value = decodeURIComponent(value).replace(/\/+$/, "");

  // Already a plain token (letters and numbers only, no base64 padding)
  if (/^[a-z0-9]{20,64}$/i.test(value) && !looksLikeEncoded(value)) return value;

  const decoded = Buffer.from(value, "base64").toString("utf8");
  const parts = decoded.split(":::");
  if (parts.length >= 2 && parts[1]) return parts[1].trim();

  return value; // unknown format: let Moodle decide
}

function looksLikeEncoded(value) {
  try {
    return Buffer.from(value, "base64").toString("utf8").includes(":::");
  } catch {
    return false;
  }
}

// BAU's Moodle, so you don't have to type it every time.
export const MOODLE_URL = process.env.MOODLE_URL || "https://moodle.bau.edu.lb";

// Gets the token from MOODLE_TOKEN if set, otherwise asks for it.
// What you paste is hidden on screen and never saved anywhere.
export async function getToken() {
  const raw = process.env.MOODLE_TOKEN || (await askHidden("Paste your token (the text starting with token=) and press Enter: "));
  const token = readToken(raw);
  if (!token) {
    console.error("No token entered.");
    process.exit(1);
  }
  console.log(`Got it (token ending in ...${token.slice(-4)}).\n`);
  return token;
}

async function askHidden(question) {
  const { createInterface } = await import("node:readline");
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // Show the question, hide what is typed or pasted
    rl._writeToOutput = (text) => {
      if (text.includes(question)) rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.output.write("\n");
      rl.close();
      resolve(answer);
    });
  });
}
