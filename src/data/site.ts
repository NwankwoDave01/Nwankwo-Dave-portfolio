// Everything on the home page that changes over time lives here.
// To add a project: copy one block in `projects`, put its screenshots in public/work, done.

export type Category = "AI" | "Websites" | "Video" | "UGC";

export type Project = {
  id: string;
  title: string;
  category: Category;
  /** One or two short sentences: what it is and who it is for. */
  summary: string;
  role: string;
  /** Short facts shown on larger screens. */
  points: string[];
  url: string;
  linkLabel: string;
  codeUrl?: string;
  /** Colour of the keyboard light while this project is on screen. */
  glow: string;
  /** 1280x800 screenshots, shown in order on the laptop as people scroll. */
  shots: { src: string; alt: string }[];
};

export const projects: Project[] = [
  {
    id: "booking-agent",
    title: "WhatsApp Booking Agent",
    category: "AI",
    summary:
      "An AI agent that answers customers, books, moves and cancels appointments, and keeps the diary up to date.",
    role: "Design and code. Built for WhatsApp, with a demo you can try in your browser.",
    points: [
      "Two people can never book the same time",
      "Receipts come from the booking system, not the AI",
      "Works for any business that takes appointments",
    ],
    url: "https://whatsapp-booking-agent.ebukadave2009.workers.dev/?business=dental",
    linkLabel: "Chat with it",
    codeUrl: "https://github.com/NwankwoDave01/whatsapp-booking-agent",
    glow: "#6fe3ac",
    shots: [
      { src: "/work/booking-dental.webp", alt: "Booking agent demo: a dental check-up booked by chat, shown in the clinic's diary" },
      { src: "/work/booking-car.webp", alt: "Booking agent demo: a car wash booked by chat, shown in the shop's diary" },
    ],
  },
  {
    id: "document-assistant",
    title: "Company Document Assistant",
    category: "AI",
    summary:
      "Staff ask a question and get the answer from the company's own files, with the exact sentence that proves it.",
    role: "Design and code. The demo uses a made-up company with eight documents.",
    points: [
      "Passed 48 of 50 test questions on 27 December 2026",
      "If the files do not say, it tells you so",
      "Blocks figures that are not in the files",
    ],
    url: "https://company-document-assistant.ebukadave2009.workers.dev/",
    linkLabel: "Ask it something",
    codeUrl: "https://github.com/NwankwoDave01/company-document-assistant",
    glow: "#ff8fa6",
    shots: [
      { src: "/work/documents-hotel.webp", alt: "Document assistant demo: the hotel limit for Abuja, with the sentence highlighted in the expenses update" },
      { src: "/work/documents-stolen.webp", alt: "Document assistant demo: what to do about a stolen phone, with the rule highlighted in the security policy" },
    ],
  },
  {
    id: "ts-360",
    title: "TS-360 Suite",
    category: "Websites",
    summary:
      "Sales, invoicing and accounting in one web app, so a business never has to enter the same sale three times.",
    role: "Web app for Teamsource",
    points: [
      "Deals, invoices and the books share the same records",
      "VAT is worked out and invoices are checked before signing",
      "Each company gets its own workspace, users and roles",
    ],
    url: "https://teamsourc-e-invoice.vercel.app",
    linkLabel: "Open TS-360",
    codeUrl: "https://github.com/NwankwoDave01/teamsourcE-invoice",
    glow: "#3d8bff",
    shots: [
      { src: "/work/ts-360-home.webp", alt: "TS-360 home page with the headline Every sale, all the way round" },
      { src: "/work/ts-360-invoice.webp", alt: "TS-360 demo invoice with items, VAT and a sign button" },
    ],
  },
  {
    id: "frankincense-vogue",
    title: "FrankincenseVogue",
    category: "Websites",
    summary:
      "A quiet, editorial website for a fashion house, with its collections, journal and enquiries in one place.",
    role: "Design and code",
    points: [
      "Large photography with very little around it",
      "Six collections, each with its own story",
      "A journal the house can keep adding to",
    ],
    url: "https://www.frankincensevogue.com",
    linkLabel: "Open FrankincenseVogue",
    glow: "#f0dcb4",
    shots: [
      { src: "/work/frankincense-home.webp", alt: "FrankincenseVogue home page with the headline For The Rare" },
      { src: "/work/frankincense-collections.webp", alt: "FrankincenseVogue collections page" },
      { src: "/work/frankincense-journal.webp", alt: "FrankincenseVogue journal page" },
    ],
  },
];

/** Shown as a short "building next" list. Remove a line once the project moves into `projects`. */
export const buildingNext: string[] = [
  "Receipt and invoice reader",
];

/** Real reviews only. The section stays hidden while this is empty. */
export const reviews: { quote: string; name: string; role: string }[] = [];

/** Newsletters, blogs or campaigns Dave is allowed to show. Hidden while empty. */
export const writing: { title: string; url: string }[] = [];

export const marketing = [
  {
    title: "Ads",
    body: "Google and Meta campaigns, tracked from the click to the enquiry. 50+ qualified leads so far for two Teamsource clients.",
  },
  {
    title: "Website improvements",
    body: "Faster pages, clearer wording and better search visibility for sites that are already live.",
  },
  {
    title: "Newsletters and blogs",
    body: "Regular writing that explains what a business does in plain words.",
  },
];

export const steps = [
  { title: "Talk", body: "A 15 to 30 minute call about your goals, your customers and what you have now." },
  { title: "Plan", body: "You get the scope, timeline and a fixed price in writing before any work starts." },
  { title: "Build", body: "Weekly updates, and you can message me on WhatsApp throughout." },
  { title: "Launch and improve", body: "We go live, watch the results and fix what is holding people back." },
];

export const profile = {
  name: "Nwankwo Ebuka Dave",
  email: "ebukadave2009@gmail.com",
  linkedin: "https://www.linkedin.com/in/nwankwo-ebukadave",
  github: "https://github.com/NwankwoDave01",
};

/** Keyboard light on the opening screen and in the marketing section. */
export const HOME_GLOW = "#ff9d4d";
export const MARKETING_GLOW = "#ff6f61";
