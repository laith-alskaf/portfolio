import { usePrefs } from "../lib/prefs.jsx";
import { kindKey } from "../content/projects.js";
import { cld, cldSrcSet } from "../lib/img.js";

// A project's cover: the real screenshot when there is one, otherwise a typographic cover built from its name.
export default function Cover({ project, size = "card" }) {
  const { pick, t } = usePrefs();
  const name = pick(project.text).name || project.id;

  if (project.cover) {
    return (
      <div className={`cover cover--${size}`}>
        <img
          src={cld(project.cover, size === "hero" ? 1200 : 800)}
          srcSet={cldSrcSet(project.cover, size === "hero" ? [800, 1200, 1800] : [480, 800, 1200])}
          sizes={size === "hero" ? "(max-width: 980px) 100vw, 45vw" : "(max-width: 560px) 100vw, (max-width: 980px) 50vw, 33vw"}
          alt=""
          loading={size === "hero" ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
    );
  }
  return (
    <div className={`cover cover--${size} cover--art cover--${project.kind}`} aria-hidden="true">
      <span className="cover-art-inner">
        <span className="cover-kind">{t(kindKey[project.kind])}</span>
        <span className="cover-name">{name}</span>
      </span>
    </div>
  );
}
