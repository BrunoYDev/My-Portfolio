"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/i18n/LanguageContext";
import type { ProjectItem } from "@/i18n/types";
import { playDialTick, playSwitchClick } from "@/lib/retroSound";
import styles from "./ProjectCard.module.css";

interface ProjectCardProps {
  project: ProjectItem;
  onExpand: (project: ProjectItem, slideIndex: number) => void;
}

export function ProjectCard({ project, onExpand }: ProjectCardProps) {
  const { locale, t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const total = project.slides.length;
  const currentSlide = project.slides[activeIndex] ?? project.slides[0];

  const goPrev = () => {
    playDialTick();
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    playDialTick();
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  const pad = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <article
      className={`${styles.card} ${project.featured ? styles.featured : ""}`}
    >
      <div className={styles.cardHeader}>
        <div className={styles.metaRow}>
          <span className={styles.codeBadge}>{project.code}</span>
          <span className={styles.yearBadge}>{project.year}</span>
        </div>
        <div className={styles.headerRight}>
          {project.isPrivateRepo && (
            <span className={styles.classifiedBadge}>
              <span className={styles.classifiedDot} aria-hidden="true" />
              {t.projects.privateBadge}
            </span>
          )}
        </div>
      </div>

      {/* Retro-CRT Slideshow Viewport */}
      <div
        className={styles.crtFrame}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${project.title[locale]} screenshots`}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className={styles.viewport}>
          <Image
            key={currentSlide.src}
            src={currentSlide.src}
            alt={currentSlide.alt[locale]}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 580px"
            className={`${styles.slideImg} ${
              currentSlide.fit === "contain" ? styles.imgContain : styles.imgCover
            }`}
            priority={false}
          />
          <div className={styles.crtOverlay} aria-hidden="true" />

          {/* Floating top-right expand CRT button */}
          <button
            type="button"
            className={styles.expandBtn}
            onClick={() => {
              playSwitchClick();
              onExpand(project, activeIndex);
            }}
            aria-label={`${t.projects.expandView}: ${project.title[locale]}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
            <span>{t.projects.expandView}</span>
          </button>

          {/* Left / Right tactile slide arrows */}
          {total > 1 && (
            <>
              <button
                type="button"
                className={`${styles.navArrow} ${styles.navPrev}`}
                onClick={goPrev}
                aria-label={t.projects.prevSlide}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                className={`${styles.navArrow} ${styles.navNext}`}
                onClick={goNext}
                aria-label={t.projects.nextSlide}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </>
          )}
        </div>

        {/* Slide telemetry deck bar */}
        <div className={styles.slideDeck}>
          <p className={styles.caption}>{currentSlide.caption[locale]}</p>
          <div className={styles.slideControls}>
            <span className={styles.counter}>
              {pad(activeIndex)} / {String(total).padStart(2, "0")}
            </span>
            {total > 1 && (
              <div className={styles.segments} role="tablist" aria-label="Slide selector">
                {project.slides.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Slide ${idx + 1}`}
                    className={`${styles.segment} ${
                      idx === activeIndex ? styles.segmentActive : ""
                    }`}
                    onClick={() => {
                      playDialTick();
                      setActiveIndex(idx);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Project Dossier Body */}
      <div className={styles.body}>
        <h3 className={styles.title}>{project.title[locale]}</h3>
        <p className={styles.subtitle}>{project.subtitle[locale]}</p>
        <p className={styles.description}>{project.description[locale]}</p>

        <div className={styles.highlightsBox}>
          <span className={styles.highlightsLabel}>{t.projects.architectureLabel}</span>
          <ul className={styles.highlightsList}>
            {project.highlights[locale].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className={styles.stackRow}>
          {project.stack.map((tech) => (
            <span key={tech} className={styles.techChip}>
              {tech}
            </span>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className="retro-btn"
            onClick={() => {
              playSwitchClick();
              onExpand(project, activeIndex);
            }}
          >
            {t.projects.expandView}
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn retro-btn-primary"
              onClick={() => playSwitchClick()}
            >
              {t.projects.liveDemo} ↗
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn retro-btn-ceramic"
              onClick={() => playSwitchClick()}
            >
              {t.projects.viewSource} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
