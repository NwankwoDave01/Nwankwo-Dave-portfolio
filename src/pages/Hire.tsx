import { useEffect } from "react";
import { Link } from "react-router-dom";
import "@/components/home/home.css";
import { profile } from "@/data/site";

const jobs = [
  {
    company: "Teamsource",
    role: "Web Specialist, current",
    points: [
      "Web development and digital marketing",
      "Run Google and Meta campaigns and optimise websites for two clients",
      "50+ qualified leads from that work",
      "Automated lead follow-up with n8n",
    ],
  },
  {
    company: "Kavara Digital",
    role: "AI Content Systems and Digital Marketing",
    points: [
      "Built AI-assisted content systems for Instagram and campaigns",
      "Wrote prompt workflows for captions, hooks and campaign ideas",
    ],
  },
];

const skills = [
  ["AI", "Document search with quoted sources (RAG), booking agents with tools, testing AI answers, Cloudflare Workers AI"],
  ["Web", "React, TypeScript, JavaScript, WordPress, Shopify"],
  ["Ads", "Google Ads, Meta Ads, ClickFunnels, Systeme.io"],
  ["Search and tracking", "GA4, Search Console, Tag Manager"],
  ["CRM and automation", "n8n, HubSpot, Zoho CRM, Salesforce"],
  ["Content", "Meta Business Suite, Buffer, Hootsuite, Canva"],
];

const Hire = () => {
  useEffect(() => {
    const before = document.title;
    document.title = "Experience | Nwankwo Ebuka Dave";
    window.scrollTo(0, 0);
    return () => { document.title = before; };
  }, []);

  return (
    <div className="home min-h-screen">
      <main className="wrap part !pt-10">
        <Link to="/" className="link">Back to the portfolio</Link>
        <h1 className="mt-10 max-w-[18ch]">Experience and skills</h1>
        <p className="soft mt-5 max-w-[36rem] md:text-xl">
          Web specialist in Lagos who builds AI assistants. Open to remote roles in AI development, web development, or both.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
          <a className="key" href={`mailto:${profile.email}`}>Email me</a>
          <a className="link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
        <ul className="rows mt-16">
          {jobs.map((j) => (
            <li key={j.company}>
              <div>
                <h2 className="!text-xl">{j.company}</h2>
                <p className="soft">{j.role}</p>
              </div>
              <ul className="grid gap-2">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </li>
          ))}
          {skills.map(([title, list]) => (
            <li key={title}>
              <h2 className="!text-xl">{title}</h2>
              <p className="soft">{list}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
};

export default Hire;
