export type Lead = {
  name: string;
  email: string;
  whatsapp?: string;
  company?: string;
  service?: string;
  budget?: string;
  timeline?: string;
  message?: string;
  source: string;
  /** Hidden field that only bots fill in. */
  website?: string;
};

/** Emails a lead through /api/contact. Throws if it was not sent. */
export const sendLead = async (lead: Lead) => {
  const params = new URLSearchParams(window.location.search);
  const utm = (key: string) => params.get(key)?.slice(0, 120) ?? "";

  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...lead,
      utm_source: utm("utm_source"),
      utm_medium: utm("utm_medium"),
      utm_campaign: utm("utm_campaign"),
      referrer: document.referrer.slice(0, 500),
    }),
  });

  // Check the body too: a missing function would return the home page with status 200.
  const result = await res.json().catch(() => null);
  if (!res.ok || result?.ok !== true) {
    throw new Error(`Lead not sent (${res.status}, ${result?.error ?? "no reply"})`);
  }
};
