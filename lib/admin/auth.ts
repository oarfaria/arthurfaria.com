import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Resend } from "resend";
import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";

// The owner's sign-in to /admin: a one-time link by email, then a session
// cookie. Only the owner's address (PERSONAL_EMAIL) ever gets a link. The
// database keeps hashes of the tokens, never the tokens.

const COOKIE = "af_admin";
const LINK_MINUTES = 15;
const SESSION_DAYS = 30;
// Links that may be asked for in an hour, so the form can't flood the inbox.
const LINKS_PER_HOUR = 5;

const hash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
const newToken = () => crypto.randomBytes(32).toString("base64url");

function ownerEmail(): string | null {
  return process.env.PERSONAL_EMAIL?.trim().toLowerCase() || null;
}

// Where the link points: always this site's own address, never one taken
// from the request, so a forged Host header can't send the token elsewhere.
function linkBase(): string {
  if (process.env.ADMIN_LINK_BASE) return process.env.ADMIN_LINK_BASE;
  return process.env.NODE_ENV === "development" ? "http://localhost:3000" : SITE_URL;
}

// Sends the sign-in link when `email` is the owner's. Says nothing either
// way, so the form doesn't tell which address is the right one.
export async function sendLoginLink(email: string): Promise<void> {
  const owner = ownerEmail();
  if (!owner || email.trim().toLowerCase() !== owner) return;

  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count, error: countError } = await supabase.from("admin_login_tokens").select("token_hash", { count: "exact", head: true }).gte("created_at", since);
  // No count, no link: a failed check must not lift the limit.
  if (countError || count === null || count >= LINKS_PER_HOUR) return;

  const token = newToken();
  const expires = new Date(Date.now() + LINK_MINUTES * 60_000).toISOString();
  const { error } = await supabase.from("admin_login_tokens").insert({ token_hash: hash(token), expires_at: expires });
  if (error) throw new Error(`Couldn't create a sign-in link: ${error.message}`);

  const link = `${linkBase()}/admin/login?token=${token}`;
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error: sendError } = await resend.emails.send({
    from: "AF's thought wall <onboarding@resend.dev>",
    to: [owner],
    subject: "Sign in to the arthurfaria.com panel",
    text: `To sign in to the panel, open this link within ${LINK_MINUTES} minutes:\n\n${link}\n\nIf you didn't ask for it, ignore this email.`,
  });
  if (sendError) throw new Error(`Couldn't send the sign-in link: ${sendError.message}`);
}

// Trades a link's token for a session. False when the token is unknown,
// used or expired.
export async function signIn(token: string): Promise<boolean> {
  if (!token) return false;
  const now = new Date().toISOString();
  // Spend the token in the same statement that checks it, so two clicks
  // can't both get in.
  const { data } = await supabase
    .from("admin_login_tokens")
    .update({ used_at: now })
    .eq("token_hash", hash(token))
    .is("used_at", null)
    .gt("expires_at", now)
    .select("token_hash");
  if (!data?.length) return false;

  const session = newToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const { error } = await supabase.from("admin_sessions").insert({ token_hash: hash(session), expires_at: expires.toISOString() });
  if (error) throw new Error(`Couldn't start the session: ${error.message}`);
  (await cookies()).set(COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !linkBase().startsWith("http://"),
    sameSite: "lax",
    path: "/",
    expires,
  });
  return true;
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  const session = store.get(COOKIE)?.value;
  if (session) await supabase.from("admin_sessions").delete().eq("token_hash", hash(session));
  store.delete(COOKIE);
}

export async function isSignedIn(): Promise<boolean> {
  const session = (await cookies()).get(COOKIE)?.value;
  if (!session) return false;
  const { data } = await supabase
    .from("admin_sessions")
    .select("token_hash")
    .eq("token_hash", hash(session))
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  return Boolean(data);
}

// Every admin page and action starts here: without a session, to sign-in.
export async function requireAdmin(): Promise<void> {
  if (!(await isSignedIn())) redirect("/admin/login");
}
