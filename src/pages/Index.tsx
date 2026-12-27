import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import "@/components/home/home.css";
import ContactForm from "@/components/home/ContactForm";
import {
  HOME_GLOW, MARKETING_GLOW, buildingNext, marketing, profile, projects, reviews, steps, writing,
  type Category,
} from "@/data/site";
import { detectViewMode, saveViewMode, type ViewMode } from "@/lib/viewMode";

const LaptopStage = lazy(() => import("@/components/scene/LaptopStage"));

/** If the 3D part cannot load or crashes, show the light version instead. */
class Fallback extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const ORDER: Category[] = ["AI", "Websites", "Video", "UGC"];
const filters = ORDER.filter((c) => projects.some((p) => p.category === c));

const Index = () => {
  const [view, setView] = useState<ViewMode>(detectViewMode);
  const [load3d, setLoad3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<Category | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => (filter ? projects.filter((p) => p.category === filter) : projects), [filter]);
  const is3d = view === "3d";

  const goLight = useCallback(() => setView("light"), []);
  const onReady = useCallback(() => setReady(true), []);

  // Text first: the 3D code is only requested once the page itself has loaded.
  useEffect(() => {
    if (!is3d) return;
    let timer = 0;
    const start = () => {
      const font = '600 100px "Archivo Variable"';
      const go = () => setLoad3d(true);
      timer = window.setTimeout(() => document.fonts.load(font).then(go, go), 50);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [is3d]);

  // Buttons and links take the colour of the keyboard light for the panel in view.
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) el.style.setProperty("--glow", (e.target as HTMLElement).dataset.glow!);
        }),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    el.querySelectorAll("[data-glow]").forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [shown, view]);

  const switchView = () => {
    const next: ViewMode = is3d ? "light" : "3d";
    saveViewMode(next);
    setReady(false);
    setView(next);
    window.scrollTo(0, 0);
  };

  return (
    <div className="home" data-view={view} ref={root}>
      <header className="top">
        <div className="wrap">
          <a href="#top" className="font-semibold inline-flex items-center min-h-11">Nwankwo Dave</a>
          <nav aria-label="Main">
            <a href="#projects">Projects</a>
            <a href="#marketing" className="max-sm:!hidden">Marketing</a>
            <a href="#how" className="max-sm:!hidden">How I work</a>
            <a href="#about" className="max-sm:!hidden">About</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <div className="stage" data-stage>
          {is3d && (
            <div className="track" aria-hidden="true">
              <div className={`canvas ${ready ? "ready" : ""}`}>
                {load3d && (
                  <Fallback onError={goLight}>
                    <Suspense fallback={null}>
                      <LaptopStage projects={shown} onReady={onReady} onLost={goLight} />
                    </Suspense>
                  </Fallback>
                )}
              </div>
            </div>
          )}

          <section className="panel hero" data-beat data-glow={HOME_GLOW}>
            <div className="hold wrap">
              <div className="duo">
                <div className="copy">
                  <h1>I build AI assistants that answer your customers and your staff.</h1>
                  <p className="soft mt-5 max-w-[34rem] md:text-xl">
                    I am Dave, in Lagos. They work from your own prices, diary and documents.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                    <a href="#contact" className="key">Start a project</a>
                    <a href="#projects" className="link">See my work</a>
                  </div>
                </div>
                {!is3d && (
                  <img src="/work/laptop.webp" width={1100} height={1030} alt="" className="still" />
                )}
              </div>
            </div>
          </section>

          <div id="projects" className="relative">
            {filters.length > 1 && (
              <div className="filters">
                <div className="wrap flex flex-wrap gap-2" role="group" aria-label="Filter projects">
                  {[null, ...filters].map((c) => (
                    <button
                      key={c ?? "all"}
                      type="button"
                      aria-pressed={filter === c}
                      onClick={() => {
                        flushSync(() => setFilter(c)); // the page changes length first, then we jump
                        document.getElementById("projects")?.scrollIntoView({ behavior: "instant" });
                      }}
                      className={`min-h-11 rounded-lg px-4 font-semibold ${filter === c ? "bg-[#f3f0ea] text-black" : "bg-[#17171a]"}`}
                    >
                      {c ?? "All"}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {shown.map((p) => (
              <section key={p.id} className="panel project" data-beat data-shots={p.shots.length} data-glow={p.glow} aria-labelledby={p.id}>
                <div className="hold wrap">
                  <div className="duo">
                    <div className="copy">
                      <h2 id={p.id}>{p.title}</h2>
                      <p className="mt-4 md:text-xl">{p.summary}</p>
                      <ul className="points soft mt-6">
                        {p.points.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                      <p className="soft mt-4 md:mt-6">{p.role}</p>
                      <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2">
                        <a className="key" href={p.url} target="_blank" rel="noopener noreferrer">{p.linkLabel}</a>
                        {p.codeUrl && (
                          <a className="link" href={p.codeUrl} target="_blank" rel="noopener noreferrer">See the code</a>
                        )}
                      </div>
                    </div>
                    {!is3d && (
                      <img className="shot" src={p.shots[0].src} alt={p.shots[0].alt} width={1280} height={800} loading="lazy" />
                    )}
                  </div>
                </div>
              </section>
            ))}
          </div>

          <section id="marketing" className="panel market" data-beat data-glow={MARKETING_GLOW}>
            <div className="hold wrap">
              <div className="copy">
                <h2>Then I help people find it.</h2>
                <dl className="mt-6 grid gap-4 md:mt-8 md:gap-6">
                  {marketing.map((m) => (
                    <div key={m.title}>
                      <dt className="font-semibold md:text-xl">{m.title}</dt>
                      <dd className="soft mt-1">{m.body}</dd>
                    </div>
                  ))}
                </dl>
                {writing.length > 0 && (
                  <ul className="mt-6">
                    {writing.map((w) => (
                      <li key={w.url}>
                        <a className="link" href={w.url} target="_blank" rel="noopener noreferrer">{w.title}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        </div>

        <div data-glow={HOME_GLOW}>
          {buildingNext.length > 0 && (
            <section className="part wrap split !pb-0">
              <h2>Building next</h2>
              <div>
                <p className="soft max-w-[36rem]">
                  One more AI tool. It goes up here when it works and has been tested.
                </p>
                <ul className="mt-6 grid gap-2 text-xl font-semibold md:text-2xl">
                  {buildingNext.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            </section>
          )}

          <section id="how" className="part wrap split">
            <div>
              <h2>How I work</h2>
              <Link to="/work-with-dave" className="link mt-5">Services and prices</Link>
            </div>
            <ol className="rows">
              {steps.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p className="soft">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>

          {reviews.length > 0 && (
            <section className="part wrap split !pt-0">
              <h2>What clients say</h2>
              <ul className="grid gap-10">
                {reviews.map((r) => (
                  <li key={r.name}>
                    <blockquote className="text-xl md:text-2xl">{r.quote}</blockquote>
                    <p className="soft mt-3">{r.name}, {r.role}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section id="about" className="part wrap split !pt-0">
            <div>
              <h2>About</h2>
              <img src="/work/dave.webp" width={176} height={176} loading="lazy" alt="Dave's profile picture, an illustration" className="mt-8 h-36 w-36 rounded-full md:h-44 md:w-44" />
            </div>
            <div className="grid max-w-[38rem] gap-5 md:text-xl">
              <p>I am Nwankwo Ebuka Dave. I work at Teamsource as a web specialist, across web development and digital marketing.</p>
              <p className="soft">
                Most people do one or the other. Doing both means the site I build already has the ads, the search and the
                enquiry form thought through, and you deal with one person.
              </p>
              <p className="soft">I now build AI assistants for businesses, and I test each one before I show it. I also write newsletters and blogs.</p>
              <p><Link to="/hire" className="link">Hiring for your team? See my experience</Link></p>
            </div>
          </section>

          <section id="contact" className="part border-t border-[var(--line)]">
            <div className="wrap split">
              <div>
                <h2>Tell me what you need</h2>
                <p className="soft mt-5 max-w-[26rem]">
                  A new site, an AI tool or more enquiries from the site you have. A few sentences is enough to start.
                </p>
                <p className="mt-6">
                  <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a>
                </p>
              </div>
              <ContactForm />
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-[var(--line)]">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8">
          <p className="soft">© {new Date().getFullYear()} {profile.name}</p>
          <div className="flex flex-wrap items-center gap-x-6">
            <a className="link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <Link className="link" to="/hire">For employers</Link>
            <button type="button" className="link" onClick={switchView}>
              {is3d ? "Turn 3D off" : "Turn 3D on"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
