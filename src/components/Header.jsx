import { usePrefs } from "../lib/prefs.jsx";
import { homeHref, routeHref, useRoute } from "../lib/router.js";

const NAV = [
  ["work", "navWork"],
  ["offer", "navOffer"],
  ["journey", "navJourney"],
  ["contact", "navContact"],
];

export default function Header({ onNav }) {
  const { t, lang, setLang, mode, setMode } = usePrefs();
  const route = useRoute();
  const other = lang === "ar" ? "en" : "ar";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          className="brand"
          href={homeHref(lang)}
          aria-label="Laith Alskaf"
          onClick={(e) => {
            e.preventDefault();
            onNav("top");
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            LA
          </span>
          <span className="brand-text">
            <strong>Laith Alskaf</strong>
            <small>{t("brandRole")}</small>
          </span>
        </a>

        <nav className="main-nav" aria-label={t("navLabel")}>
          {NAV.map(([id, key]) => (
            <button key={id} type="button" className="nav-link" onClick={() => onNav(id)}>
              {t(key)}
            </button>
          ))}
        </nav>

        <div className="controls">
          <div className="seg" role="group" aria-label={t("modeLabel")}>
            <button type="button" aria-pressed={mode === "everyone"} onClick={() => setMode("everyone")}>
              {t("modeEveryone")}
            </button>
            <button type="button" aria-pressed={mode === "engineer"} onClick={() => setMode("engineer")}>
              {t("modeEngineer")}
            </button>
          </div>
          {/* A real link to the same page in the other language (crawlable), handled in-app on click. */}
          <a
            className="lang-btn"
            href={routeHref(route, other)}
            hrefLang={other}
            lang={other}
            aria-label={t("langSwitchToLabel")}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              setLang(other);
            }}
          >
            {t("langSwitchTo")}
          </a>
        </div>
      </div>
    </header>
  );
}
