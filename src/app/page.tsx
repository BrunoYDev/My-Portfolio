"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { copy, projects, type Lang } from "./content";

function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}
function Logo() {
  return (
    <svg width="58" height="46" viewBox="0 0 64 50" aria-hidden="true">
      <g transform="rotate(-29 32 25)">
        <circle cx="32" cy="25" r="18" fill="currentColor" />
        <path
          d="M13 19C-26 31 89 38 51 19"
          stroke="var(--paper)"
          strokeWidth="7"
          fill="none"
        />
        <path
          d="M16 18C-31 32 95 36 48 18"
          stroke="var(--red)"
          strokeWidth="4"
          fill="none"
        />
      </g>
    </svg>
  );
}
function Star() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <path
        fill="currentColor"
        d="M40 0Q43 36 80 40Q43 44 40 80Q36 44 0 40Q36 36 40 0"
      />
    </svg>
  );
}
function Receiver({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [[channel, slide], report] = useState<[number, number]>([0, 0]);
  const project = projects[channel];
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let release: (() => void) | undefined,
      active = true;
    const canvas = ref.current!;
    if (canvas.getContext("webgl2", { alpha: true, antialias: true })) {
      import("../components/receiver")
        .then(({ mount }) => {
          if (active) {
            release = mount(canvas, report);
            setReady(true);
          }
        })
        .catch(() => setReady(false));
    }
    return () => {
      active = false;
      release?.();
    };
  }, []);
  return (
    <div className="stage">
      <div className="sun" />
      <div className="orbit" />
      <div className="orbit second" />
      <Star />
      <Star />
      <Star />
      <div className="shadow" />
      <div
        className="model"
        style={
          ready
            ? {}
            : { background: "url(/receiver.webp) center/contain no-repeat" }
        }
      >
        <canvas
          ref={ref}
          role="button"
          tabIndex={ready ? 0 : -1}
          aria-label={copy.tv[lang]}
          style={{ visibility: ready ? "visible" : "hidden" }}
        />
        <button
          className="dial"
          aria-label={copy.channel[lang]}
          title={copy.channel[lang]}
        />
        <button
          className="dial"
          aria-label={copy.picture[lang]}
          title={copy.picture[lang]}
        />
      </div>
      {ready && (
        <div className="hint" aria-live="polite">
          <a href={"#project-" + channel}>
            CH {number(channel + 1)} · {project.title} ↘
          </a>
          <span>
            ① {copy.channel[lang]} &nbsp; ② {copy.picture[lang]} {slide + 1}/
            {project.images.length}
          </span>
        </div>
      )}
    </div>
  );
}
const number = (n: number) => String(n).padStart(2, "0");
function Gallery({
  project,
  lang,
}: {
  project: (typeof projects)[number];
  lang: Lang;
}) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const count = project.images.length;
  const move = (delta: number) => setIndex((i) => (i + count + delta) % count);
  const path = project.images[index];
  const portrait =
    index < 3 && (path.startsWith("factory/") || path.startsWith("rpg/"));
  const controls = (
    <div className="controls">
      <button onClick={() => move(-1)} aria-label={copy.prev[lang]}>
        <Arrow angle={180} />
      </button>
      <span aria-live="polite">
        {number(index + 1)} / {number(count)}
      </span>
      <button onClick={() => move(1)} aria-label={copy.next[lang]}>
        <Arrow />
      </button>
    </div>
  );
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const delta = start.current - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 45) move(Math.sign(delta));
    },
  };
  const photo = (
    <Image
      key={path}
      src={"/projects/" + path + ".webp"}
      alt={project.title + " · " + (index + 1)}
      fill
      unoptimized
    />
  );
  return (
    <div
      className="gallery"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className={portrait ? "strip portrait" : "strip"} {...swipe}>
        {(portrait ? [(index + 2) % 3, index, (index + 1) % 3] : [index]).map(
          (n) => (
            <button
              key={n}
              className="shot"
              onClick={() => {
                setIndex(n);
                dialog.current?.showModal();
              }}
              aria-label={
                copy.zoom[lang] + " · " + project.title + " " + (n + 1)
              }
            >
              <Image
                src={"/projects/" + project.images[n] + ".webp"}
                alt={project.title + " · " + (n + 1)}
                fill
                unoptimized
              />
              {n === index && (
                <span>
                  <Arrow angle={-45} />
                </span>
              )}
            </button>
          ),
        )}
      </div>
      {controls}
      <dialog
        aria-label={project.title}
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          className="close"
          aria-label={copy.close[lang]}
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <div className="large" {...swipe}>
          {photo}
        </div>
        {controls}
      </dialog>
    </div>
  );
}
export default function Home() {
  const [lang, setLang] = useState<Lang>("pt");
  useEffect(() => {
    try {
      const v = localStorage.getItem("portfolio-lang");
      if (v === "de" || v === "en" || v === "pt") setLang(v);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
    document.title =
      "Bruno Garcia — " +
      copy.projects[lang] +
      " · Game Developer & AI Orchestration Engineer";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", copy.intro[lang]);
  }, [lang]);
  const tr = (key: keyof typeof copy) => copy[key][lang];
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top" aria-label="Bruno Garcia">
          <Logo />
          BRG
        </a>
        <nav>
          {(["projects", "about", "contact"] as const).map((k) => (
            <a key={k} href={"#" + k}>
              {tr(k)}
              {k === "contact" && <Arrow angle={-45} />}
            </a>
          ))}
        </nav>
        <div className="langs" role="group" aria-label={tr("language")}>
          {(["pt", "en", "de"] as const).map((l) => (
            <button
              key={l}
              lang={l}
              aria-pressed={l === lang}
              onClick={() => {
                setLang(l);
                try {
                  localStorage.setItem("portfolio-lang", l);
                } catch {}
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </header>
      <section className="hero">
        <div className="headline">
          <div className="eyebrow">
            <i /> {lang === "pt" ? "Portfólio" : "Portfolio"} &nbsp; / &nbsp;
            2026
          </div>
          <h1>
            Bruno
            <br />
            Garcia<span>.</span>
          </h1>
          <h2>
            Game Developer
            <br />
            <em>&amp;</em> AI Orchestration Engineer
          </h2>
          <p>{tr("intro")}</p>
          <div className="actions">
            <a className="primary" href="#projects">
              {tr("explore")} <Arrow angle={90} />
            </a>
            <a className="github" href="https://github.com/BrunoYDev">
              GitHub <Arrow angle={-45} />
            </a>
          </div>
        </div>
        <Receiver lang={lang} />
      </section>
      <section id="projects">
        <div className="sectionTitle">
          <Star />
          <h2>{tr("projects")}</h2>
          <sup>({number(projects.length)})</sup>
          <div className="stripes" />
        </div>
        {projects.map((project, i) => (
          <article id={"project-" + i} key={project.title}>
            <div className="details">
              <div className="category">
                <b>{number(i + 1)}</b>
                {project.type[lang]}
              </div>
              <h3>{project.title}</h3>
              <p>{project.desc[lang]}</p>
              <strong>{project.tech}</strong>
              {project.url && (
                <a href={project.url}>
                  {tr("site")} <Arrow angle={-45} />
                </a>
              )}
            </div>
            <Gallery project={project} lang={lang} />
          </article>
        ))}
      </section>
      <section id="about">
        <h2>{tr("about")}</h2>
        <p>{tr("bio")}</p>
      </section>
      <footer id="contact">
        <h2>
          {tr("contact")} <Arrow angle={-45} />
        </h2>
        <a href="mailto:bruno.rogues.garcia@gmail.com">
          bruno.rogues.garcia@gmail.com
        </a>
        <div>
          <a href="https://github.com/BrunoYDev">GitHub</a>
          <a href="https://www.linkedin.com/in/brunogarciaydev/">LinkedIn</a>
          <a href="https://ykkos2.itch.io/">itch.io</a>
          <a href="#top">{tr("up")} ↑</a>
        </div>
      </footer>
    </main>
  );
}
