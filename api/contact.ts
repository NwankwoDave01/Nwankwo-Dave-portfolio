// Receives both website forms and emails them to Dave through Resend.
// Needs RESEND_API_KEY in Vercel > Settings > Environment Variables.
// Optional: CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL (after a domain is verified in Resend).

const DEFAULT_TO = "ebukadave2009@gmail.com";
const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";
const MAX_BODY = 10_000;

const FIELDS = [
  { key: "name", label: "Name", max: 80, required: true },
  { key: "email", label: "Email", max: 160, required: true },
  { key: "whatsapp", label: "WhatsApp", max: 30 },
  { key: "company", label: "Company", max: 120 },
  { key: "service", label: "Service", max: 60 },
  { key: "budget", label: "Budget", max: 30 },
  { key: "timeline", label: "Timeline", max: 30 },
  { key: "source", label: "Form", max: 60 },
  { key: "utm_source", label: "Ad source", max: 120 },
  { key: "utm_medium", label: "Ad medium", max: 120 },
  { key: "utm_campaign", label: "Ad campaign", max: 120 },
  { key: "referrer", label: "Came from", max: 500 },
  { key: "message", label: "Message", max: 1000 },
] as const;

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

// Slows down repeat senders. It is per running copy of the function, so it is a speed bump, not a wall.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();
const tooMany = (ip: string) => {
  const now = Date.now();
  if (hits.size > 1000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
};

const sameSite = (request: Request) => {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
};

export async function POST(request: Request): Promise<Response> {
  if (!sameSite(request)) return json(403, { error: "forbidden" });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { error: "too_large" });

  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
  } catch {
    return json(400, { error: "invalid_json" });
  }

  // Hidden field that only bots fill in. Say ok so they do not try again.
  if (data.website) return json(200, { ok: true });

  const values: Record<string, string> = {};
  for (const field of FIELDS) {
    const value = data[field.key];
    const text = typeof value === "string" ? value.trim() : "";
    if (text.length > field.max || ("required" in field && !text)) {
      return json(400, { error: "invalid_field", field: field.key });
    }
    values[field.key] = field.key === "message" ? text : text.replace(/\s+/g, " ");
  }
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(values.email)) {
    return json(400, { error: "invalid_field", field: "email" });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return json(429, { error: "too_many" });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set");
    return json(503, { error: "not_configured" });
  }

  const text = FIELDS.filter((f) => values[f.key])
    .map((f) => (f.key === "message" ? `\nMessage:\n${values.message}` : `${f.label}: ${values[f.key]}`))
    .join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
        to: [process.env.CONTACT_TO_EMAIL || DEFAULT_TO],
        reply_to: values.email,
        subject: `New lead: ${values.name}${values.service ? ` (${values.service})` : ""}`,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[contact] Resend refused the email", res.status, (await res.text()).slice(0, 300));
      return json(502, { error: "email_failed" });
    }
  } catch (err) {
    console.error("[contact] could not reach Resend", err);
    return json(502, { error: "email_failed" });
  }

  return json(200, { ok: true });
}
