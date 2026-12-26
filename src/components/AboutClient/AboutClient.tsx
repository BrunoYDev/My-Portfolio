"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/i18n/LanguageContext";
import { playSwitchClick } from "@/lib/retroSound";
import styles from "./AboutClient.module.css";

export function AboutClient() {
  const { t } = useLanguage();

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.topRow}>
          <Link
            href="/"
            className="retro-btn"
            onClick={() => playSwitchClick()}
          >
            ← {t.about.backToDeck}
          </Link>
          <span className={styles.unitHeader}>{t.about.unitHeader}</span>
        </div>

        {/* Personnel Header Plate */}
        <section className={styles.heroPlate}>
          <div className="arc-stripe" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className={styles.heroPlateInner}>
            <div className={styles.avatarWrap}>
              <Image
                src="/me.gif"
                alt="Bruno Rodrigues Garcia bio-scanner portrait"
                width={132}
                height={132}
                className={styles.avatar}
                unoptimized
              />
            </div>
            <div className={styles.identity}>
              <h1>{t.about.title}</h1>
              <p className={styles.roleLine}>{t.about.roleLine}</p>
              <div className={styles.quickLinks}>
                <a
                  href="/bruno-garcia-cv.pdf"
                  download="Bruno R Garcia - CV.pdf"
                  className="retro-btn retro-btn-primary"
                  onClick={() => playSwitchClick()}
                >
                  {t.contact.downloadCv}
                </a>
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
              </div>
            </div>
          </div>
        </section>

        {/* Narrative Dossier Modules */}
        <div className={styles.modulesGrid}>
          <section className={styles.moduleCard}>
            <h2>{t.about.statusTitle}</h2>
            <p>{t.about.statusBody}</p>
          </section>

          <section className={styles.moduleCard}>
            <h2>{t.about.philosophyTitle}</h2>
            <p>{t.about.philosophyBody}</p>
          </section>

          <section className={`${styles.moduleCard} ${styles.moduleWide}`}>
            <h2>{t.about.aiTitle}</h2>
            <p>{t.about.aiBody}</p>
          </section>
        </div>

        {/* Full Telemetry Matrix */}
        <section className={styles.matrixSection}>
          <h2 className={styles.matrixTitle}>{t.about.matrixTitle}</h2>
          <div className={styles.matrixGrid}>
            {t.about.matrixGroups.map((group) => (
              <div key={group.title} className={styles.matrixBox}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Logs & Blog Archive */}
        <section className={styles.logsSection}>
          <div>
            <h2>{t.about.logsTitle}</h2>
            <p>{t.about.logsBody}</p>
          </div>
          <a
            href="https://brunorgarciablog.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="retro-btn retro-btn-ceramic"
            onClick={() => playSwitchClick()}
          >
            {t.about.logsLinkLabel} ↗
          </a>
        </section>
      </div>
    </main>
  );
}
