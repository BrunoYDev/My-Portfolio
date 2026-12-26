"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Locale } from "@/i18n/types";
import {
  isSfxEnabled,
  playDialTick,
  playSwitchClick,
  setSfxEnabled,
} from "@/lib/retroSound";
import styles from "./RetroNavbar.module.css";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "pt", label: "PT" },
  { code: "de", label: "DE" },
];

export function RetroNavbar() {
  const { locale, setLocale, t } = useLanguage();
  const [sfx, setSfx] = useState(() => isSfxEnabled());
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLocaleChange = (next: Locale) => {
    setLocale(next);
    playDialTick();
  };

  const handleToggleSfx = () => {
    const next = !sfx;
    setSfx(next);
    setSfxEnabled(next);
  };

  return (
    <header className={styles.header}>
      <div className="arc-stripe" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className={styles.inner}>
        <Link
          href="/"
          className={styles.brand}
          onClick={() => {
            playSwitchClick();
            setMenuOpen(false);
          }}
        >
          <span className={styles.brandBadge} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
              <ellipse
                cx="12"
                cy="12"
                rx="9"
                ry="3.6"
                transform="rotate(-28 12 12)"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <circle cx="12" cy="12" r="2.6" fill="currentColor" />
            </svg>
          </span>
          <span className={styles.brandText}>
            <strong>BRG-68</strong>
            <small>ORBITAL DECK</small>
          </span>
        </Link>

        <nav className={styles.navDesktop} aria-label="Main navigation">
          <Link href="/#deck" onClick={() => playSwitchClick()}>
            {t.nav.deck}
          </Link>
          <Link href="/#projects" onClick={() => playSwitchClick()}>
            {t.nav.projects}
          </Link>
          <Link href="/#systems" onClick={() => playSwitchClick()}>
            {t.nav.systems}
          </Link>
          <Link href="/about" onClick={() => playSwitchClick()}>
            {t.nav.dossier}
          </Link>
          <Link href="/#transmit" onClick={() => playSwitchClick()}>
            {t.nav.transmit}
          </Link>
        </nav>

        <div className={styles.controls}>
          <button
            type="button"
            className={`${styles.sfxButton} ${sfx ? styles.sfxActive : ""}`}
            onClick={handleToggleSfx}
            aria-pressed={sfx}
            title="Toggle retro analog UI sound effects"
          >
            <span className={styles.led} aria-hidden="true" />
            <span>{sfx ? t.nav.sfxOn : t.nav.sfxOff}</span>
          </button>

          <div
            className={styles.langSwitch}
            role="group"
            aria-label="Language selector"
          >
            {LOCALES.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`${styles.langBtn} ${
                  locale === item.code ? styles.langActive : ""
                }`}
                onClick={() => handleLocaleChange(item.code)}
                aria-pressed={locale === item.code}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => {
              playSwitchClick();
              setMenuOpen((prev) => !prev);
            }}
            aria-label={t.nav.menuLabel}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className={styles.navMobile} aria-label="Mobile navigation">
          <Link
            href="/#deck"
            onClick={() => {
              playSwitchClick();
              setMenuOpen(false);
            }}
          >
            01 {"//"} {t.nav.deck}
          </Link>
          <Link
            href="/#projects"
            onClick={() => {
              playSwitchClick();
              setMenuOpen(false);
            }}
          >
            02 {"//"} {t.nav.projects}
          </Link>
          <Link
            href="/#systems"
            onClick={() => {
              playSwitchClick();
              setMenuOpen(false);
            }}
          >
            03 {"//"} {t.nav.systems}
          </Link>
          <Link
            href="/about"
            onClick={() => {
              playSwitchClick();
              setMenuOpen(false);
            }}
          >
            04 {"//"} {t.nav.dossier}
          </Link>
          <Link
            href="/#transmit"
            onClick={() => {
              playSwitchClick();
              setMenuOpen(false);
            }}
          >
            05 {"//"} {t.nav.transmit}
          </Link>
        </nav>
      )}
    </header>
  );
}
