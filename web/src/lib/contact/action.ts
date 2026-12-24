"use server";

import { z } from "zod";
import { EMAIL_RE, LIMITS, type ContactResult } from "./rules";

/**
 * Formularul de contact de pe landing. E un endpoint public (fără sesiune), deci:
 * validare Zod aici, pe server; mesajul pleacă doar pe email, prin Resend, ca text simplu;
 * în loguri nu apar emailul, telefonul sau mesajul. Limitarea numărului de cereri vine
 * odată cu baza de date (TASKS.md, Faza 1).
 */

const schema = z.object({
  email: z.string().trim().max(LIMITS.email).pipe(z.email({ pattern: EMAIL_RE })),
  name: z.string().trim().max(LIMITS.name).default(""),
  phone: z.string().trim().max(LIMITS.phone).default(""),
  message: z.string().trim().max(LIMITS.message).default(""),
  website: z.string().catch(""),
  locale: z.enum(["ro", "en"]).catch("ro"),
});

const ENV = ["RESEND_API_KEY", "CONTACT_TO", "CONTACT_FROM"] as const;

export async function sendContact(input: unknown): Promise<ContactResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const emailBad = parsed.error.issues.some((i) => i.path[0] === "email");
    return { ok: false, reason: emailBad ? "email" : "send" };
  }
  const data = parsed.data;

  // Robot: răspundem ca la succes și nu trimitem nimic.
  if (data.website) return { ok: true };

  const missing = ENV.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`[contact] lipsește variabila de mediu: ${missing.join(", ")}`);
    return { ok: false, reason: "send" };
  }

  const who = data.name.replace(/\s+/g, " ") || data.email;
  const text = [
    "Mesaj nou din formularul de contact de pe landing.",
    "",
    `Email: ${data.email}`,
    `Nume: ${data.name || "-"}`,
    `Telefon: ${data.phone || "-"}`,
    `Limba paginii: ${data.locale.toUpperCase()}`,
    "",
    "Mesaj:",
    data.message || "-",
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM,
        to: [process.env.CONTACT_TO],
        reply_to: data.email,
        subject: `Contact: ${who}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => null)) as { id?: unknown; name?: unknown } | null;
    // „Mesaj trimis” doar dacă Resend a confirmat, cu id-ul emailului.
    if (res.ok && typeof body?.id === "string") return { ok: true };
    const code = typeof body?.name === "string" ? ` ${body.name}` : "";
    console.error(`[contact] Resend a refuzat mesajul: ${res.status}${code}`);
  } catch (err) {
    console.error(`[contact] Resend nu a răspuns: ${err instanceof Error ? err.name : "eroare"}`);
  }
  return { ok: false, reason: "send" };
}
