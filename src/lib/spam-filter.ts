/**
 * Server-side spam rules for the contact form. Pure functions, no I/O.
 *
 * Ported from the filter that runs on advahoo.ro (advahoo-antispam 1.0.0). Its rules were
 * written from the spam that actually got through there in September 2026: scripts that
 * write their own headers, random-letter text in every field, and Tor exit nodes.
 */
export type SpamRule = "ua_empty" | "ua_quoted" | "gibberish" | "tor";

export type Submission = {
  userAgent: string;
  name: string;
  company: string;
  message: string;
  /** Client IP addresses (x-forwarded-for, x-real-ip). */
  ips: string[];
  /** Tor exit nodes; empty when the list could not be loaded. */
  torExitNodes: ReadonlySet<string>;
};

const isUpper = (ch: string) => ch >= "A" && ch <= "Z";

/**
 * Upper/lower case changes between neighbouring letters. The first pair is skipped,
 * so a capitalised name does not count: "McDonald" = 2, "gcwOqfDzZQazmyxctteWCZCD" = 9.
 */
export function caseSwitches(s: string): number {
  let switches = 0;
  for (let i = 2; i < s.length; i++) {
    if (isUpper(s[i - 1]) !== isUpper(s[i])) switches++;
  }
  return switches;
}

/** Random text: one token of 8 to 64 ASCII letters, no spaces, with at least 3 case changes. */
export function isGibberish(value: string): boolean {
  const s = String(value ?? "").trim();
  if (!/^[A-Za-z]{8,64}$/.test(s)) return false;
  return caseSwitches(s) >= 3;
}

/** Name of the rule a submission breaks, or null when it looks like a person wrote it. */
export function classifySubmission(sub: Submission): SpamRule | null {
  // 1. No User-Agent, or one wrapped in quotes. No browser does that; it is the signature
  //    of a script that writes its headers by hand.
  const ua = String(sub.userAgent ?? "").trim();
  if (ua === "") return "ua_empty";
  if (/^\\?["']|["']$/.test(ua)) return "ua_quoted";

  // 2. Random letters in the name AND in another text field. On advahoo the second field is
  //    the message; here the message is optional, so the company field counts as well.
  if (isGibberish(sub.name) && (isGibberish(sub.message) || isGibberish(sub.company))) return "gibberish";

  // 3. Tor exit node.
  if (sub.torExitNodes.size > 0 && sub.ips.some((ip) => sub.torExitNodes.has(ip))) return "tor";

  return null;
}
