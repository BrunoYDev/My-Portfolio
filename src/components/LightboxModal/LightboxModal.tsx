"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useLanguage } from "@/i18n/LanguageContext";
import type { ProjectItem } from "@/i18n/types";
import { playDialTick, playSwitchClick } from "@/lib/retroSound";
import styles from "./LightboxModal.module.css";

interface LightboxModalProps {
  project: ProjectItem | null;
  slideIndex: number;
  onChangeSlide: (index: number) => void;
  onClose: () => void;
}

export function LightboxModal({
  project,
  slideIndex,
  onChangeSlide,
  onClose,
}: LightboxModalProps) {
  const { locale, t } = useLanguage();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        playSwitchClick();
        onClose();
      } else if (e.key === "ArrowLeft") {
        playDialTick();
        onChangeSlide(
          (slideIndex - 1 + project.slides.length) % project.slides.length
        );
      } else if (e.key === "ArrowRight") {
        playDialTick();
        onChangeSlide((slideIndex + 1) % project.slides.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, slideIndex, onChangeSlide, onClose]);

  if (!project) return null;

  const total = project.slides.length;
  const slide = project.slides[slideIndex] ?? project.slides[0];

  const handlePrev = () => {
    playDialTick();
    onChangeSlide((slideIndex - 1 + total) % total);
  };

  const handleNext = () => {
    playDialTick();
    onChangeSlide((slideIndex + 1) % total);
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title[locale]} CRT viewer`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playSwitchClick();
          onClose();
        }
      }}
    >
      <div className={styles.modal}>
        <div className="arc-stripe" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className={styles.topBar}>
          <div className={styles.titleBlock}>
            <span className={styles.code}>{project.code}</span>
            <h3>{project.title[locale]}</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="retro-btn"
            onClick={() => {
              playSwitchClick();
              onClose();
            }}
          >
            ✕ {t.projects.closeLightbox}
          </button>
        </div>

        <div className={styles.stage}>
          <Image
            key={slide.src}
            src={slide.src}
            alt={slide.alt[locale]}
            fill
            sizes="95vw"
            className={styles.fullImg}
          />
          {total > 1 && (
            <>
              <button
                type="button"
                className={`${styles.arrow} ${styles.prev}`}
                onClick={handlePrev}
                aria-label={t.projects.prevSlide}
              >
                ◀
              </button>
              <button
                type="button"
                className={`${styles.arrow} ${styles.next}`}
                onClick={handleNext}
                aria-label={t.projects.nextSlide}
              >
                ▶
              </button>
            </>
          )}
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.caption}>{slide.caption[locale]}</p>
          <div className={styles.thumbStrip}>
            {project.slides.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                className={`${styles.thumbBtn} ${
                  idx === slideIndex ? styles.thumbActive : ""
                }`}
                onClick={() => {
                  playDialTick();
                  onChangeSlide(idx);
                }}
                aria-label={`Slide ${idx + 1}`}
              >
                {String(idx + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
