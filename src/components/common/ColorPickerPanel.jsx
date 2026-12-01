import React, { useRef } from "react";
import { createPortal } from "react-dom";
import { trColorName, solid, bgFor } from "../../utils/colors.js";
import useAnchoredPanel from "../../hooks/useAnchoredPanel.js";

const PANEL_W = 284;

/** ---------- Color Picker Panel ---------- */
// `tint`: the note's background, which the panel takes a hint of.
export default function ColorPickerPanel({ anchorRef, open, onClose, colors, selectedColor, darkMode, onSelect, tint }) {
  const panelRef = useRef(null);
  const pos = useAnchoredPanel({ open, anchorRef, panelRef, onClose, width: PANEL_W, minSpaceBelow: 260 });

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
        padding: "16px 12px 14px",
        ...(pos.dropUp
          ? { bottom: window.innerHeight - pos.top }
          : { top: pos.top }),
        ...(tint && { "--gk-pop-tint": tint }),
      }}
    >
      <ColorSwatchGrid
        colors={colors}
        selectedColor={selectedColor}
        darkMode={darkMode}
        onSelect={(name) => { onSelect(name); onClose(); }}
      />
    </div>,
    document.body
  );
}

/** The swatches with their names, shared by the desktop panel above and
 *  the mobile note color sheet. The chosen one turns into a rounded square. */
export function ColorSwatchGrid({ colors, selectedColor, darkMode, onSelect }) {
  return (
    <div className="gk-swatch-grid">
      {colors.map((name) => {
        const selected = selectedColor === name;
        return (
          <button
            key={name}
            type="button"
            className={`gk-swatch${selected ? " gk-swatch--on" : ""}`}
            onClick={(e) => { e.stopPropagation(); onSelect(name); }}
            aria-pressed={selected}
          >
            <span className="gk-swatch-dot" style={{ backgroundColor: solid(bgFor(name, darkMode)) }}>
              {selected && (
                <svg
                  className="w-5 h-5 drop-shadow-sm"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ color: name === "default" ? "var(--gk-chrome-accent)" : "#fff" }}
                >
                  <path d="M5 12l5 5l10 -10" />
                </svg>
              )}
            </span>
            <span className="gk-swatch-name">{trColorName(name)}</span>
          </button>
        );
      })}
    </div>
  );
}
