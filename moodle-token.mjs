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
