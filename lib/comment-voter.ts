import { createHash } from "node:crypto";

// A stable, anonymous id for "this visitor" when liking comments: a salted
// hash of the IP, so no raw IP is stored. Set COMMENT_VOTER_SALT in
// production so the hashes can't be reversed by brute-forcing IPs.
export function voterId(ip: string): string {
  const salt = process.env.COMMENT_VOTER_SALT ?? "arthurfaria.com";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
