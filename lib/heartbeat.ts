// The daily publish job checks in with Healthchecks.io after each run, so a schedule that silently stops (a cron lost
// in a deploy, a run that keeps failing) raises an alarm on Taylor's phone. The check, its schedule and grace period
// live in the Berkeley Labs Ops repo (registry/heartbeats.mjs, docs/HEARTBEATS.md); the slug must match it.
//
// A check-in carries counts only, never an email address or a post's text: Healthchecks keeps what it's sent. It never
// fails the job, waits at most 5 seconds, and never logs its address, which holds the project's ping key
// (HEALTHCHECKS_PING_KEY, a Production variable in Vercel, set by `npm run setup-heartbeats` in the ops repo). Without
// the key, or outside Production, nothing is sent.

/** "ok" counts as a run; "fail" raises the alarm now; "log" adds a note to the check's history and changes nothing. */
export type Ping = "ok" | "fail" | "log";

/** Holds the key: never log it. */
export function heartbeatUrl(key: string, slug: string, ping: Ping): string {
  return `https://hc-ping.com/${key}/${slug}${ping === "ok" ? "" : `/${ping}`}`;
}

/** Sends one check-in and answers what Healthchecks said: "OK" when it counted (a check it doesn't know also answers
 *  status 200, with "OK (not found)", so the words decide). */
export async function heartbeat(
  slug: string,
  ping: Ping,
  body = "",
  key: string | undefined = process.env.HEALTHCHECKS_PING_KEY,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  if (!key || process.env.VERCEL_ENV !== "production") return "skipped";
  try {
    const res = await fetchImpl(heartbeatUrl(key, slug, ping), {
      method: "POST",
      body: body.slice(0, 1000),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const answer = (await res.text()).trim().slice(0, 100);
    if (answer !== "OK") console.warn(`heartbeat ${slug}: Healthchecks answered "${answer}" (status ${res.status})`);
    return answer;
  } catch (e) {
    // The error's name only: a network error's message can carry the address, and with it the key
    console.warn(`heartbeat ${slug} not sent (${e instanceof Error ? e.name : "error"})`);
    return "not sent";
  }
}
