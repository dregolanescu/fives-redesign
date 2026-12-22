"use server";

import { createHash } from "crypto";
import { isIP } from "net";
import { unstable_cache } from "next/cache";
import { headers } from "next/headers";
import { checkBotId } from "botid/server";
import { getPayloadClient } from "@/lib/payload";
import { COMPANY } from "@/lib/company";
import { classifySubmission } from "@/lib/spam-filter";

export type ContactResult =
  | { ok: true }
  | { ok: false; error: "validation" | "rate" | "server" };

export type ContactInput = {
  name: string;
  email: string;
  phone: string;
  company: string;
  projectType: string;
  message: string;
  lang: string;
  /** Honeypot: hidden from people, so only bots fill it in. */
  website: string;
  /** Milliseconds between the form appearing and the submit. */
  elapsedMs: number;
};

const LIMITS = { name: 120, email: 200, phone: 40, company: 160, projectType: 60, message: 5000 };
// A person needs a few seconds to fill the form in; a script does not.
const MIN_FILL_MS = 3000;
// Per sender (hashed IP) and for the whole site, so a flood cannot fill the inbox.
const MAX_PER_SENDER_10_MIN = 3;
const MAX_PER_SENDER_DAY = 10;
const MAX_SITE_HOUR = 30;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

/** One line, no control characters: safe for a subject line or a header. */
function line(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/** Multi-line text: keeps line breaks, drops other control characters. */
function block(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

type Sender = { ips: string[]; userAgent: string; ipHash: string };

async function readSender(): Promise<Sender> {
  const h = await headers();
  const ips = [...new Set([(h.get("x-forwarded-for") || "").split(",")[0].trim(), (h.get("x-real-ip") || "").trim()])].filter(
    (ip) => isIP(ip) !== 0,
  );
  const ipHash = createHash("sha256")
    .update(`${ips[0] || "unknown"}|${process.env.PAYLOAD_SECRET || ""}`)
    .digest("hex")
    .slice(0, 32);
  return { ips, userAgent: h.get("user-agent") || "", ipHash };
}

// Tor exit nodes, published by the Tor Project. Kept for 6 hours; if the list cannot be
// loaded the rule is simply skipped, so a problem there never blocks a real message.
const loadTorExitNodes = unstable_cache(
  async (): Promise<string[]> => {
    const res = await fetch("https://check.torproject.org/torbulkexitlist", {
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`tor list: http ${res.status}`);
    const ips = (await res.text())
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => isIP(l) !== 0);
    if (ips.length < 100) throw new Error(`tor list: only ${ips.length} addresses`);
    return ips;
  },
  ["contact-tor-exit-nodes-v1"],
  { revalidate: 21600 },
);

async function torExitNodes(): Promise<ReadonlySet<string>> {
  try {
    return new Set(await loadTorExitNodes());
  } catch (err) {
    console.error("[contact] tor list unavailable", err);
    return new Set();
  }
}

function emailBodies(d: Omit<ContactInput, "website" | "elapsedMs">) {
  const rows: [string, string][] = [
    ["Nume", d.name],
    ["Email", d.email],
    ["Telefon", d.phone || "-"],
    ["Companie", d.company || "-"],
    ["Tip proiect", d.projectType || "-"],
    ["Limba site-ului", d.lang === "en" ? "engleză" : "română"],
  ];
  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\nDetalii proiect:\n${d.message || "-"}\n\n` +
    "Mesaj trimis prin formularul de contact de pe site. Răspunde direct la acest email ca să-i scrii persoanei.";

  const cell = "padding:8px 12px;border-bottom:1px solid #e7e5e4;font-size:14px;line-height:1.5;";
  const html = `<!DOCTYPE html>
<html lang="ro"><head><meta charset="utf-8" /><title>Cerere nouă de pe site</title></head>
<body style="margin:0;padding:24px;background:#f5f5f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1c1917;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;border-top:3px solid #d4a843;">
    <tr><td style="padding:24px 24px 8px;font-size:18px;font-weight:700;">Cerere nouă de pe site</td></tr>
    <tr><td style="padding:0 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="${cell}color:#78716c;width:140px;vertical-align:top;">${escapeHtml(k)}</td><td style="${cell}">${escapeHtml(v)}</td></tr>`,
          )
          .join("\n        ")}
      </table>
    </td></tr>
    <tr><td style="padding:16px 24px 4px;font-size:13px;color:#78716c;">Detalii proiect</td></tr>
    <tr><td style="padding:0 24px 24px;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(d.message || "-")}</td></tr>
    <tr><td style="padding:16px 24px;background:#fafaf9;border-radius:0 0 8px 8px;font-size:12px;color:#78716c;">
      Mesaj trimis prin formularul de contact de pe site. Răspunde direct la acest email ca să-i scrii persoanei.
    </td></tr>
  </table>
</body></html>`;
  return { text, html };
}

export async function sendContactMessage(input: ContactInput): Promise<ContactResult> {
  // Bots: a filled honeypot or an instant submit. Answer as if it worked, keep nothing, send nothing.
  if (line(input?.website, 200) !== "") return { ok: true };
  if (!(Number(input?.elapsedMs) >= MIN_FILL_MS)) return { ok: true };

  const data = {
    name: line(input.name, LIMITS.name),
    email: line(input.email, LIMITS.email).toLowerCase(),
    phone: line(input.phone, LIMITS.phone),
    company: line(input.company, LIMITS.company),
    projectType: line(input.projectType, LIMITS.projectType),
    message: block(input.message, LIMITS.message),
    lang: input.lang === "en" ? "en" : "ro",
  };
  if (data.name.length < 2 || !EMAIL_RE.test(data.email)) return { ok: false, error: "validation" };
  // The raw values must fit too: a legitimate browser never exceeds the form's own maxLength.
  if (String(input.message ?? "").length > LIMITS.message * 2) return { ok: false, error: "validation" };

  const sender = await readSender();
  const ipHash = sender.ipHash;

  // Bot check 1, Vercel BotID: was this sent from a real browser? Basic level only, which is free.
  // If the check itself fails, the message goes on to the next checks instead of being lost.
  try {
    const verdict = await checkBotId({ advancedOptions: { checkLevel: "basic" } });
    if (verdict.isBot) {
      console.warn("[contact] blocked: botid", ipHash);
      return { ok: false, error: "server" };
    }
  } catch (err) {
    console.error("[contact] botid check failed", err);
  }

  // Bot check 2, the rules that hold on advahoo.ro: hand-written headers, random-letter text, Tor.
  // A blocked sender sees the "write to us at office@fives.ro" error, so a person wrongly caught has a way through.
  const rule = classifySubmission({
    userAgent: sender.userAgent,
    name: data.name,
    company: data.company,
    message: data.message,
    ips: sender.ips,
    torExitNodes: await torExitNodes(),
  });
  if (rule) {
    console.warn(`[contact] blocked: ${rule}`, ipHash);
    return { ok: false, error: "server" };
  }

  let payload: Awaited<ReturnType<typeof getPayloadClient>>;
  try {
    payload = await getPayloadClient();
  } catch (err) {
    console.error("[contact] payload unavailable", err);
    return { ok: false, error: "server" };
  }

  // Rate limits, counted on the stored messages. If the count itself fails, the message still goes through.
  try {
    const since = (ms: number) => new Date(Date.now() - ms).toISOString();
    const count = (where: Record<string, unknown>) =>
      payload.count({ collection: "contact-messages", where: where as never, overrideAccess: true });
    const [recent, day, site] = await Promise.all([
      count({ and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: since(10 * 60_000) } }] }),
      count({ and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: since(24 * 3_600_000) } }] }),
      count({ createdAt: { greater_than: since(3_600_000) } }),
    ]);
    if (
      recent.totalDocs >= MAX_PER_SENDER_10_MIN ||
      day.totalDocs >= MAX_PER_SENDER_DAY ||
      site.totalDocs >= MAX_SITE_HOUR
    ) {
      return { ok: false, error: "rate" };
    }
  } catch (err) {
    console.error("[contact] rate check failed", err);
  }

  // 1. Keep a copy in the admin panel, so the message survives even if the email does not arrive.
  let savedId: number | string | null = null;
  try {
    const doc = await payload.create({
      collection: "contact-messages",
      data: { ...data, emailStatus: "pending", ipHash } as never,
      overrideAccess: true,
    });
    savedId = (doc as { id: number | string }).id;
  } catch (err) {
    console.error("[contact] could not store message", err);
  }

  // 2. Email it to the company. Reply-To is the visitor, so "Reply" in the inbox answers them.
  let emailed = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const { text, html } = emailBodies(data);
      const from = process.env.RESEND_FROM || "noreply@fives.ro";
      await payload.sendEmail({
        from: `"FIVE'S Website" <${from}>`,
        to: process.env.CONTACT_TO_EMAIL || COMPANY.email,
        replyTo: data.email,
        subject: `Cerere nouă de pe site: ${data.name}${data.company ? ` (${data.company})` : ""}`,
        text,
        html,
      });
      emailed = true;
    } catch (err) {
      console.error("[contact] could not send email", err);
    }
  } else {
    console.error("[contact] RESEND_API_KEY is not set, the message was not emailed");
  }

  if (savedId !== null) {
    try {
      await payload.update({
        collection: "contact-messages",
        id: savedId,
        data: { emailStatus: emailed ? "sent" : "failed" } as never,
        overrideAccess: true,
      });
    } catch (err) {
      console.error("[contact] could not update email status", err);
    }
  }

  // The visitor sees success if the message reached the company one way or the other.
  return emailed || savedId !== null ? { ok: true } : { ok: false, error: "server" };
}
