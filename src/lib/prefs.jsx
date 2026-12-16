import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ui } from "../content/ui.js";
import { navigate, routeHref, useRoute } from "./router.js";

// Two reader preferences drive the whole site:
//   lang: "en" | "ar"          (also flips direction to RTL). Comes from the URL ("/ar/..." is Arabic),
//                              so every language has its own indexable page; switching navigates.
//   mode: "everyone" | "engineer"  (plain-language story vs. technical story; also flips the visual theme)

const KEY = "laith-portfolio-prefs";
const PrefsContext = createContext(null);

function readStored() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function initialMode() {
  if (typeof window === "undefined") return "everyone";
  const stored = readStored();
  return stored.mode === "engineer" ? "engineer" : "everyone";
}

// Language a returning reader chose before (or their browser's), used once on arrival at an
// unprefixed URL. Exported for main.jsx.
export function preferredLang() {
  if (typeof window === "undefined") return "en";
  const stored = readStored();
  if (stored.lang === "ar" || stored.lang === "en") return stored.lang;
  return (navigator.language || "en").toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function PrefsProvider({ children }) {
  const route = useRoute();
  const lang = route.lang === "ar" ? "ar" : "en";
  const [mode, setModeState] = useState(initialMode);
  const prefs = useMemo(() => ({ lang, mode }), [lang, mode]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.dataset.mode = mode;
    const theme = document.querySelector('meta[name="theme-color"]');
    if (theme) theme.setAttribute("content", mode === "engineer" ? "#0a1626" : "#f3eee3");
    try {
      window.localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
      /* storage can be blocked; the site works without it */
    }
  }, [lang, mode, prefs]);

  const setLang = useCallback(
    (next) => {
      if (next === lang) return;
      try {
        window.localStorage.setItem(KEY, JSON.stringify({ lang: next, mode }));
      } catch {
        /* ignore */
      }
      navigate(routeHref(route, next));
    },
    [lang, mode, route]
  );
  const setMode = useCallback((next) => setModeState(next), []);

  const value = useMemo(() => {
    const dict = ui[lang];
    return {
      lang,
      mode,
      isAr: lang === "ar",
      isEngineer: mode === "engineer",
      setLang,
      setMode,
      t: (key) => (key in dict ? dict[key] : key),
      // pick the right language from a { en, ar } object
      pick: (obj) => (obj ? obj[lang] ?? obj.en : ""),
    };
  }, [lang, mode, setLang, setMode]);

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return ctx;
}
