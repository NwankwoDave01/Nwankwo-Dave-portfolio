import { useState } from "react";
import { Mail, Send, Linkedin, ArrowRight, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { supabase } from "@/integrations/supabase/client";
import { buildWhatsAppUrl } from "@/lib/landingConfig";

const EMPTY_FORM = { name: "", email: "", whatsapp: "", message: "", website: "" };

const FIELDS = [
  { id: "name", label: "Your Name", type: "text", placeholder: "John Doe", required: true, minLength: 1, maxLength: 80, autoComplete: "name" },
  { id: "email", label: "Your Email", type: "email", placeholder: "john@example.com", required: true, minLength: 3, maxLength: 160, autoComplete: "email" },
  { id: "whatsapp", label: "WhatsApp Number (optional)", type: "tel", placeholder: "+234 800 000 0000", required: false, minLength: 4, maxLength: 30, autoComplete: "tel" },
] as const;

const Contact = () => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [failed, setFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.15 });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setFailed(false);

    try {
      const params = new URLSearchParams(window.location.search);
      const { error } = await supabase.from("leads").insert({
        name: formData.name.trim(),
        email: formData.email.trim(),
        // The leads table needs these columns, so say plainly when they were not asked for.
        whatsapp: formData.whatsapp.trim() || "Not given",
        service: "Contact form message",
        budget: "Not given",
        timeline: "Not given",
        context: formData.message.trim(),
        source: "contact-form",
        // Hidden field that only bots fill in.
        status: formData.website ? "spam" : "new",
        utm_source: params.get("utm_source")?.slice(0, 120) ?? null,
        utm_medium: params.get("utm_medium")?.slice(0, 120) ?? null,
        utm_campaign: params.get("utm_campaign")?.slice(0, 120) ?? null,
        referrer: document.referrer.slice(0, 500) || null,
      });
      if (error) throw error;

      toast.success("Message sent! I'll get back to you soon.");
      setFormData(EMPTY_FORM);
    } catch (err) {
      console.error("[contact] message was not saved", err);
      // Keep what the visitor typed and give them another way to reach me.
      setFailed(true);
      toast.error("Your message did not send. Please use WhatsApp or email instead.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative" ref={ref}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

      <div className="section-container">
        <div className="max-w-4xl mx-auto">
          <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <p className="section-label">
              <span className="w-8 h-px bg-accent inline-block" />
              Contact
            </p>
            <h2 className="section-title">Let's Build Something Together</h2>
            <p className="section-subtitle max-w-xl mx-auto mt-4">
              Looking for a specialist to optimize your web presence, manage paid campaigns, or build automation systems? Let's talk.
            </p>
          </div>

          <div className={`grid lg:grid-cols-5 gap-12 transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            {/* Contact form */}
            <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                {FIELDS.map((field) => (
                  <div key={field.id} className={field.id === "whatsapp" ? "sm:col-span-2" : undefined}>
                    <label htmlFor={field.id} className="block text-sm font-medium text-foreground mb-2">
                      {field.label}
                    </label>
                    <input
                      type={field.type}
                      id={field.id}
                      name={field.id}
                      value={formData[field.id]}
                      onChange={handleChange}
                      required={field.required}
                      minLength={field.minLength}
                      maxLength={field.maxLength}
                      autoComplete={field.autoComplete}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-all text-sm"
                      placeholder={field.placeholder}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  maxLength={1000}
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-all resize-none text-sm"
                  placeholder="Tell me about your project or goals..."
                />
              </div>

              {/* Hidden from people; bots tend to fill it in */}
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              {failed && (
                <p role="alert" className="text-sm text-foreground">
                  Your message did not send.{" "}
                  <a
                    href={buildWhatsAppUrl(`\n\nName: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline"
                  >
                    Send it on WhatsApp
                  </a>{" "}
                  or email me at ebukadave2009@gmail.com.
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-hero w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
                <Send size={16} />
              </button>
            </form>

            {/* Contact info */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h3 className="font-display font-semibold text-foreground text-sm mb-3">Email</h3>
                <a
                  href="mailto:ebukadave2009@gmail.com"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors group"
                >
                  <Mail size={16} />
                  ebukadave2009@gmail.com
                  <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </a>
              </div>

              <div>
                <h3 className="font-display font-semibold text-foreground text-sm mb-3">LinkedIn</h3>
                <a
                  href="https://www.linkedin.com/in/nwankwo-ebukadave"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors group"
                >
                  <Linkedin size={16} />
                  nwankwo-ebukadave
                  <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </a>
              </div>

              <div>
                <h3 className="font-display font-semibold text-foreground text-sm mb-3">Location</h3>
                <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin size={16} />
                  Lagos, Nigeria · Open to Remote
                </p>
              </div>

              {/* Availability */}
              <div className="p-5 rounded-xl glass-card">
                <div className="flex items-center gap-2 mb-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-sm font-medium text-emerald-400">
                    Available for Opportunities
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Open to remote roles, freelance projects, and consulting engagements worldwide.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
