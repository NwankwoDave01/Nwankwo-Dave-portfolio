import { useState } from "react";
import { profile } from "@/data/site";
import { buildWhatsAppUrl } from "@/lib/landingConfig";
import { sendLead } from "@/lib/sendLead";

const EMPTY = { name: "", email: "", whatsapp: "", message: "", website: "" };

const ContactForm = () => {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      await sendLead({ ...form, source: "contact-form" });
      setForm(EMPTY);
      setState("sent");
    } catch (err) {
      console.error("[contact] message was not sent", err);
      setState("failed"); // keep what they typed
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          Name
          <input name="name" value={form.name} onChange={change} required maxLength={80} autoComplete="name" />
        </label>
        <label className="field">
          Email
          <input name="email" type="email" value={form.email} onChange={change} required maxLength={160} autoComplete="email" />
        </label>
      </div>
      <label className="field">
        <div>WhatsApp number <span>(optional)</span></div>
        <input name="whatsapp" type="tel" value={form.whatsapp} onChange={change} maxLength={30} autoComplete="tel" />
      </label>
      <label className="field">
        What do you need?
        <textarea name="message" value={form.message} onChange={change} required maxLength={1000} rows={5} />
      </label>
      {/* Hidden from people; bots tend to fill it in */}
      <input name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" className="key" disabled={state === "sending"}>
          {state === "sending" ? "Sending" : "Send message"}
        </button>
        <a className="link" href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
          Message me on WhatsApp
        </a>
      </div>
      <div role="status">
        {state === "sent" && <p>Message sent. I will reply to your email.</p>}
        {state === "failed" && (
          <p>
            Your message did not send, and nothing you typed is lost.{" "}
            <a
              className="underline"
              href={buildWhatsAppUrl(`\n\nName: ${form.name}\nEmail: ${form.email}\n\n${form.message}`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Send it on WhatsApp
            </a>{" "}
            or email {profile.email}.
          </p>
        )}
      </div>
    </form>
  );
};

export default ContactForm;
