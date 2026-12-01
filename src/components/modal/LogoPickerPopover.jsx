import React, { useRef } from "react";
import { createPortal } from "react-dom";
import { t } from "../../i18n";
import useAnchoredPanel from "../../hooks/useAnchoredPanel.js";

const PANEL_W = 280;

/**
 * Logo picker popover.
 *
 * Shows a grid of every logo in the user's persistent logo library
 * (independent of the notes that reference them) plus a dashed "+"
 * tile that triggers the OS file picker. Each tile has a small ×
 * badge revealed on hover that removes the logo from the library
 * (notes already using it keep their own copy).
 *
 * A soft panel like the other footer menus, tinted with the note's colour
 * (`tint`) when it opens from a note.
 */
export default function LogoPickerPopover({
  anchorRef,
  open,
  onClose,
  tint,
  logos = [],
  selectedSrc,
  onPickExisting,
  onUploadNew,
  onDeleteLogo,
}) {
  const panelRef = useRef(null);
  const pos = useAnchoredPanel({ open, anchorRef, panelRef, onClose, width: PANEL_W, minSpaceBelow: 280, followScroll: true });

  if (!open) return null;
  return createPortal(
    <div
      ref={panelRef}
      className="gk-soft-pop"
      style={{
        position: "fixed",
        left: pos.left,
        zIndex: 99999,
        width: PANEL_W,
        ...(pos.dropUp
          ? { bottom: window.innerHeight - pos.top }
          : { top: pos.top }),
        ...(tint && { "--gk-pop-tint": tint }),
      }}
    >
      <LogoGrid
        logos={logos}
        selectedSrc={selectedSrc}
        onPick={(logo) => { onPickExisting?.(logo); onClose?.(); }}
        onUpload={() => { onUploadNew?.(); onClose?.(); }}
        onDelete={onDeleteLogo}
      />
    </div>,
    document.body
  );
}

/** The library's logos and the upload tile, in the logo picker above and in
 *  the attach menu's logo view. */
export function LogoGrid({ logos, selectedSrc, onPick, onUpload, onDelete }) {
  return (
    <>
      <div className="gk-logo-grid">
        {logos.map((logo) => {
          const isSelected = selectedSrc && logo.src === selectedSrc;
          return (
            <div key={logo.id || logo.src} className="gk-logo-cell">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPick(logo);
                }}
                aria-label={logo.name || t("noteIcon")}
                aria-pressed={!!isSelected}
                data-tooltip={logo.name || t("noteIcon")}
                className={`gk-logo-tile${isSelected ? " gk-logo-tile--on" : ""}`}
              >
                <img src={logo.src} alt={logo.name || ""} draggable={false} />
              </button>
              {onDelete && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(logo.id);
                  }}
                  aria-label={t("deleteLogo")}
                  data-tooltip={t("deleteLogo")}
                  className="gk-logo-del"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 6l12 12" />
                    <path d="M6 18L18 6" />
                  </svg>
                </button>
              )}
            </div>
          );
        })}

        {/* Upload tile, always last: dashed, it reads as "add new". */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUpload();
          }}
          aria-label={t("addLogo")}
          data-tooltip={t("addLogo")}
          className="gk-logo-tile gk-logo-add"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 8h.01" />
            <path d="M20.964 12.806a9 9 0 0 0 -8.964 -9.806a9 9 0 0 0 -9 9a9 9 0 0 0 9.397 8.991" />
            <path d="M4 15l4 -4c.928 -.893 2.072 -.893 3 0l4 4" />
            <path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0" />
            <path d="M16 19.33h6" />
            <path d="M19 16.33v6" />
          </svg>
        </button>
      </div>

      {logos.length === 0 && <div className="gk-logo-empty">{t("noLogosYet")}</div>}
    </>
  );
}
