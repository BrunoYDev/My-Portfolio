"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/i18n/LanguageContext";
import type { PillarId, ProjectCategory, ProjectItem } from "@/i18n/types";
import { PROJECTS } from "@/data/projects";
import { ProjectCard } from "@/components/ProjectCard/ProjectCard";
import { LightboxModal } from "@/components/LightboxModal/LightboxModal";
import { playChannelBlip, playDialTick, playSwitchClick } from "@/lib/retroSound";
import styles from "./HomeClient.module.css";

const RetroCRTScene = dynamic(
  () => import("@/components/Three/RetroCRTScene"),
  {
    ssr: false,
    loading: () => (
      <div className={styles.canvasSkeleton}>
        <span>INITIALIZING CRT TUBE...</span>
      </div>
    ),
  }
);

const AtomicGyroScene = dynamic(
  () => import("@/components/Three/AtomicGyroScene"),
  {
    ssr: false,
    loading: () => (
      <div className={styles.canvasSkeleton}>
        <span>CALIBRATING ATOMIC GYRO...</span>
      </div>
    ),
  }
);

const TapeDeckScene = dynamic(
  () => import("@/components/Three/TapeDeckScene"),
  {
    ssr: false,
    loading: () => (
      <div className={styles.canvasSkeleton}>
        <span>LOADING MAG-TAPE DECK...</span>
      </div>
    ),
  }
);

const CATEGORY_ORDER: ProjectCategory[] = ["all", "ai", "gamedev", "systems"];

export function HomeClient() {
  const { t } = useLanguage();
  const [crtChannel, setCrtChannel] = useState(0);
  const [roleIndex, setRoleIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("all");
  const [activePillar, setActivePillar] = useState<PillarId>("ai");
  const [tapeBoosted, setTapeBoosted] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const [lightboxState, setLightboxState] = useState<{
    project: ProjectItem | null;
    slideIndex: number;
  }>({ project: null, slideIndex: 0 });

  useEffect(() => {
    const rolesCount = t.hero.rotatingRoles.length;
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % rolesCount);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [t.hero.rotatingRoles.length]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const currentPillar =
    t.systems.pillars.find((p) => p.id === activePillar) ?? t.systems.pillars[0];

  const handleCopyEmail = async () => {
    playSwitchClick();
    try {
      await navigator.clipboard.writeText("bruno.rogues.garcia@gmail.com");
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      window.location.href = "mailto:bruno.rogues.garcia@gmail.com";
    }
  };

  return (
    <div className={styles.page}>
      {/* =======================================================
          SECTOR 01 // ORBITAL HERO & 3D RETROFUTURISTIC CRT TV
         ======================================================= */}
      <section id="deck" className={styles.heroSection}>
        <div className={styles.container}>
          <div className={styles.heroGrid}>
            {/* Left Command Readout */}
            <div className={styles.heroCopy}>
              <div className={styles.unitStrip}>
                <span className={styles.unitCode}>{t.hero.unitTag}</span>
                <span className={styles.statusPill}>
                  <span className={styles.liveLed} aria-hidden="true" />
                  {t.hero.statusOnline}
                </span>
              </div>

              <p className={styles.greeting}>{t.hero.greeting}</p>
              <h1 className={styles.heroName}>{t.hero.name}</h1>

              {/* Buzzword AI + Game Dev Rotating Telemetry Bar */}
              <div className={styles.roleConsole}>
                <span className={styles.rolePrefix} aria-hidden="true">
                  ▶
                </span>
                <div className={styles.roleReadout} aria-live="polite">
                  <span key={roleIndex} className={styles.roleText}>
                    {t.hero.rotatingRoles[roleIndex % t.hero.rotatingRoles.length]}
                  </span>
                </div>
              </div>

              <p className={styles.primaryRoleSub}>{t.hero.primaryRole}</p>
              <p className={styles.heroSummary}>{t.hero.summary}</p>

              <div className={styles.heroActions}>
                <a
                  href="#projects"
                  className="retro-btn retro-btn-primary"
                  onClick={() => playSwitchClick()}
                >
                  {t.hero.ctaProjects} ↓
                </a>
                <Link
                  href="/about"
                  className="retro-btn retro-btn-ceramic"
                  onClick={() => playSwitchClick()}
                >
                  {t.hero.ctaDossier}
                </Link>
                <a
                  href="/bruno-garcia-cv.pdf"
                  download="Bruno R Garcia - CV.pdf"
                  className="retro-btn"
                  onClick={() => playSwitchClick()}
                >
                  {t.hero.ctaCv}
                </a>
              </div>

              {/* Analog Telemetry Strip */}
              <div className={styles.telemetryRow}>
                <div className={styles.telemetryCell}>
                  <span>{t.hero.telemetry.locationLabel}</span>
                  <strong>{t.hero.telemetry.locationValue}</strong>
                </div>
                <div className={styles.telemetryCell}>
                  <span>{t.hero.telemetry.focusLabel}</span>
                  <strong>{t.hero.telemetry.focusValue}</strong>
                </div>
                <div className={styles.telemetryCell}>
                  <span>{t.hero.telemetry.uptimeLabel}</span>
                  <strong>{t.hero.telemetry.uptimeValue}</strong>
                </div>
              </div>
            </div>

            {/* Right 3D Space-Age CRT Television Bay */}
            <div className={styles.crtBay}>
              <div className={styles.crtBayHeader}>
                <span>{t.hero.crtLabel}</span>
                <span className={styles.channelBadge}>
                  {t.hero.channels[crtChannel]?.code} {"//"}{" "}
                  {t.hero.channels[crtChannel]?.label}
                </span>
              </div>

              <div className={styles.crtStage}>
                <RetroCRTScene channel={crtChannel} className={styles.crtCanvas} />
              </div>

              <div className={styles.crtControls}>
                <p className={styles.crtHint}>{t.hero.crtHint}</p>
                <div
                  className={styles.channelGrid}
                  role="group"
                  aria-label="CRT Channel Selector"
                >
                  {t.hero.channels.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={`${styles.channelBtn} ${
                        crtChannel === ch.id ? styles.channelActive : ""
                      }`}
                      onClick={() => {
                        playChannelBlip();
                        setCrtChannel(ch.id);
                      }}
                      aria-pressed={crtChannel === ch.id}
                    >
                      <strong>{ch.code}</strong>
                      <span>{ch.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
          SECTOR 02 // MISSION ARCHIVE (REAL PROJECTS + CAROUSELS)
         ======================================================= */}
      <section id="projects" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.sectorTag}>{t.projects.sectorCode}</span>
              <h2 className={styles.sectionTitle}>{t.projects.title}</h2>
              <p className={styles.sectionSubtitle}>{t.projects.subtitle}</p>
            </div>

            <div
              className={styles.filterBar}
              role="group"
              aria-label="Filter projects by category"
            >
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`${styles.filterBtn} ${
                    activeCategory === cat ? styles.filterActive : ""
                  }`}
                  onClick={() => {
                    playDialTick();
                    setActiveCategory(cat);
                  }}
                  aria-pressed={activeCategory === cat}
                >
                  {t.projects.filters[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.projectsGrid}>
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onExpand={(proj, slideIdx) =>
                  setLightboxState({ project: proj, slideIndex: slideIdx })
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================
          SECTOR 03 // TECHNICAL ARSENAL + 3D ATOMIC GYROSCOPE
         ======================================================= */}
      <section id="systems" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.sectorTag}>{t.systems.sectorCode}</span>
              <h2 className={styles.sectionTitle}>{t.systems.title}</h2>
              <p className={styles.sectionSubtitle}>{t.systems.subtitle}</p>
            </div>
          </div>

          <div className={styles.systemsDeck}>
            {/* Interactive 3D Atomic Gyroscope Core */}
            <div className={styles.gyroBay}>
              <div className={styles.bayHeader}>
                <span>{t.systems.gyroLabel}</span>
                <span className={styles.vectorTag}>{currentPillar.code}</span>
              </div>
              <div className={styles.gyroStage}>
                <AtomicGyroScene
                  activePillar={activePillar}
                  className={styles.gyroCanvas}
                />
              </div>
              <p className={styles.bayHint}>{t.systems.gyroHint}</p>
            </div>

            {/* Pillar Selector & Skill Readout */}
            <div className={styles.pillarConsole}>
              <div className={styles.pillarTabs} role="tablist">
                {t.systems.pillars.map((pillar) => (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={activePillar === pillar.id}
                    className={`${styles.pillarTab} ${
                      activePillar === pillar.id ? styles.pillarTabActive : ""
                    }`}
                    onClick={() => {
                      playChannelBlip();
                      setActivePillar(pillar.id);
                    }}
                  >
                    <span className={styles.pillarCode}>{pillar.code}</span>
                    <strong>{pillar.title}</strong>
                    <small>{pillar.tagline}</small>
                  </button>
                ))}
              </div>

              <div className={styles.pillarDetail}>
                <div className="arc-stripe" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className={styles.pillarDetailBody}>
                  <h3>{currentPillar.title}</h3>
                  <p>{currentPillar.description}</p>
                  <div className={styles.skillGrid}>
                    {currentPillar.skills.map((skill) => (
                      <span key={skill} className={styles.skillBadge}>
                        <span className={styles.skillDot} aria-hidden="true" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
          SECTOR 04 // PERSONNEL DOSSIER PREVIEW
         ======================================================= */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.dossierCard}>
            <div className={styles.dossierScanner}>
              <span className={styles.scannerLabel}>
                {t.dossierPreview.scannerLabel}
              </span>
              <div className={styles.avatarFrame}>
                <Image
                  src="/me.gif"
                  alt="Bruno Rodrigues Garcia retro bio-scanner portrait"
                  width={180}
                  height={180}
                  className={styles.avatar}
                  unoptimized
                />
                <div className={styles.scannerLine} aria-hidden="true" />
              </div>
              <div className={styles.statGrid}>
                {t.dossierPreview.stats.map((st) => (
                  <div key={st.label} className={styles.statBox}>
                    <span>{st.label}</span>
                    <strong>{st.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.dossierBody}>
              <span className={styles.sectorTag}>
                {t.dossierPreview.sectorCode}
              </span>
              <h2 className={styles.sectionTitle}>{t.dossierPreview.title}</h2>
              <p className={styles.dossierLead}>{t.dossierPreview.subtitle}</p>
              <p className={styles.dossierText}>
                {t.dossierPreview.bioParagraph1}
              </p>
              <p className={styles.dossierText}>
                {t.dossierPreview.bioParagraph2}
              </p>
              <div className={styles.dossierActions}>
                <Link
                  href="/about"
                  className="retro-btn retro-btn-primary"
                  onClick={() => playSwitchClick()}
                >
                  {t.dossierPreview.readFull} →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
          SECTOR 05 // TRANSMISSION CONSOLE + 3D MAGNETIC TAPE DECK
         ======================================================= */}
      <section id="transmit" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.contactDeck}>
            <div className={styles.contactInfo}>
              <span className={styles.sectorTag}>{t.contact.sectorCode}</span>
              <h2 className={styles.sectionTitle}>{t.contact.title}</h2>
              <p className={styles.sectionSubtitle}>{t.contact.subtitle}</p>

              <div className={styles.availabilityBanner}>
                <span className={styles.liveLed} aria-hidden="true" />
                <span>{t.contact.availability}</span>
              </div>

              <span className={styles.channelsLabel}>
                {t.contact.directChannels}
              </span>

              <div
                className={styles.commsGrid}
                onMouseEnter={() => setTapeBoosted(true)}
                onMouseLeave={() => setTapeBoosted(false)}
              >
                <a
                  href="https://github.com/BrunoYDev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-btn"
                  onClick={() => playSwitchClick()}
                >
                  GITHUB ↗
                </a>
                <a
                  href="https://www.linkedin.com/in/brunogarciaydev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-btn"
                  onClick={() => playSwitchClick()}
                >
                  LINKEDIN ↗
                </a>
                <a
                  href="https://ykkos2.itch.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-btn"
                  onClick={() => playSwitchClick()}
                >
                  ITCH.IO ↗
                </a>
                <a
                  href="mailto:bruno.rogues.garcia@gmail.com"
                  className="retro-btn"
                  onClick={() => playSwitchClick()}
                >
                  EMAIL ↗
                </a>
                <button
                  type="button"
                  className="retro-btn"
                  onClick={handleCopyEmail}
                >
                  {emailCopied ? t.contact.copiedEmail : t.contact.copyEmail}
                </button>
                <a
                  href="/bruno-garcia-cv.pdf"
                  download="Bruno R Garcia - CV.pdf"
                  className="retro-btn retro-btn-primary"
                  onClick={() => playSwitchClick()}
                >
                  {t.contact.downloadCv}
                </a>
              </div>
            </div>

            {/* 3D Dual-Reel Magnetic Tape Deck */}
            <div
              className={styles.tapeBay}
              onMouseEnter={() => setTapeBoosted(true)}
              onMouseLeave={() => setTapeBoosted(false)}
            >
              <div className={styles.bayHeader}>
                <span>{t.contact.tapeLabel}</span>
                <span className={styles.liveLed} aria-hidden="true" />
              </div>
              <div className={styles.tapeStage}>
                <TapeDeckScene
                  boosted={tapeBoosted}
                  className={styles.tapeCanvas}
                />
              </div>
              <p className={styles.bayHint}>{t.contact.tapeStatus}</p>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
          FOOTER
         ======================================================= */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <span>{t.footer.station}</span>
            <span>{t.footer.builtWith}</span>
            <span>
              © {new Date().getFullYear()} {t.footer.rights}
            </span>
          </div>
        </div>
      </footer>

      <LightboxModal
        project={lightboxState.project}
        slideIndex={lightboxState.slideIndex}
        onChangeSlide={(idx) =>
          setLightboxState((prev) => ({ ...prev, slideIndex: idx }))
        }
        onClose={() => setLightboxState({ project: null, slideIndex: 0 })}
      />
    </div>
  );
}
