"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { TRANSLATIONS } from "./translations";
import type { Dictionary, Locale } from "./types";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Dictionary;
}

const STORAGE_KEY = "brg_portfolio_locale";

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isValidLocale(val: string | null | undefined): val is Locale {
  return val === "en" || val === "pt" || val === "de";
}

function detectInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidLocale(saved)) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  const navLang = (window.navigator.language || "").toLowerCase();
  if (navLang.startsWith("pt")) return "pt";
  if (navLang.startsWith("de")) return "de";
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Always start with "en" on first render so SSR & hydration match cleanly
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const detected = detectInitialLocale();
    if (detected !== "en") {
      setLocaleState(detected);
    }
  }, []);

  useEffect(() => {
    const htmlLang = locale === "pt" ? "pt-BR" : locale;
    document.documentElement.lang = htmlLang;
    document.title = TRANSLATIONS[locale].meta.title;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: TRANSLATIONS[locale],
    }),
    [locale, setLocale]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
