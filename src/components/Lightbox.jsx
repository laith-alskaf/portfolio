import { useCallback, useEffect, useRef } from "react";
import { usePrefs } from "../lib/prefs.jsx";

// Full-screen viewer for a project's screens, built on the native <dialog>:
// focus trap, Esc to close and the backdrop come from the browser. Arrow keys move between screens.
export default function Lightbox({ items, index, onIndex, onClose }) {
  const { t, isAr } = usePrefs();
  const ref = useRef(null);
  const open = index !== null && index >= 0;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const step = useCallback(
    (delta) => onIndex((i) => (i + delta + items.length) % items.length),
    [items.length, onIndex]
  );

  const onKey = (e) => {
    // In RTL the "next" screen is to the left.
    const fwd = isAr ? "ArrowLeft" : "ArrowRight";
    const back = isAr ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) {
      e.preventDefault();
      step(1);
    } else if (e.key === back) {
      e.preventDefault();
      step(-1);
    }
  };

  const shot = open ? items[index] : null;

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={t("secGallery")}
      onClose={onClose}
      onKeyDown={onKey}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {shot && (
        <figure className="lightbox-figure">
          <img src={shot.full} alt={shot.alt} decoding="async" />
          <figcaption>
            <span>{shot.caption}</span>
            <span className="mono" dir="ltr">
              {index + 1} / {items.length}
            </span>
          </figcaption>
        </figure>
      )}
      {items.length > 1 && (
        <>
          <button type="button" className="lightbox-nav lightbox-prev" onClick={() => step(-1)} aria-label={t("prevImage")}>
            <span aria-hidden="true">‹</span>
          </button>
          <button type="button" className="lightbox-nav lightbox-next" onClick={() => step(1)} aria-label={t("nextImage")}>
            <span aria-hidden="true">›</span>
          </button>
        </>
      )}
      <button type="button" className="lightbox-close" onClick={onClose} aria-label={t("closeImage")}>
        <span aria-hidden="true">×</span>
      </button>
    </dialog>
  );
}
