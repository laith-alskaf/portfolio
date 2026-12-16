import { useMemo, useState } from "react";
import { usePrefs } from "../lib/prefs.jsx";
import { projects, kinds, kindKey } from "../content/projects.js";
import ProjectCard from "./ProjectCard.jsx";

const FEATURED = 9;

export default function Work() {
  const { t, isEngineer } = usePrefs();
  const [kind, setKind] = useState("all");
  const [expanded, setExpanded] = useState(false);

  const shown = useMemo(() => (kind === "all" ? projects : projects.filter((p) => p.kind === kind)), [kind]);
  const present = kinds.filter((k) => projects.some((p) => p.kind === k));
  const collapsed = kind === "all" && !expanded;

  return (
    <section id="work" className="section">
      <div className="container">
        <header className="section-head">
          <p className="kicker">{t("workKicker")}</p>
          <h2 className="display h2">{isEngineer ? t("workTitleEngineer") : t("workTitleEveryone")}</h2>
          <p className="lead">{isEngineer ? t("workIntroEngineer") : t("workIntroEveryone")}</p>
        </header>

        <div className="filters" role="group" aria-label={t("navWork")}>
          {["all", ...present].map((k) => (
            <button key={k} type="button" className="chip-btn" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k === "all" ? t("filterAll") : t(kindKey[k])}
            </button>
          ))}
          <span className="filter-count mono" aria-live="polite">
            {collapsed ? Math.min(FEATURED, shown.length) : shown.length} {t("showingCount")}
          </span>
        </div>

        {/* The first FEATURED projects show by default; the rest stay in the HTML (hidden) so every
            project page keeps a crawlable link from the home page. Filtering always shows everything. */}
        <ul className="card-grid" id="work-grid">
          {shown.map((p, i) => (
            <li key={p.id} hidden={collapsed && i >= FEATURED}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>

        {kind === "all" && shown.length > FEATURED && (
          <div className="work-more">
            <button
              type="button"
              className="btn btn-ghost"
              aria-expanded={expanded}
              aria-controls="work-grid"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? t("showFewerWork") : `${t("showAllWork")} (${shown.length})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
