import React from "react";
import Popover from "../common/Popover.jsx";
import Sheet, { SheetRow } from "../common/Sheet.jsx";
import { t } from "../../i18n";
import { LogoIcon } from "../../icons/index.jsx";
import TI from "../../icons/editor/index.jsx";

/**
 * Sub-menu opened when the user clicks the "Image" action in the modal
 * footer. Offers two clearly separated choices:
 *   1. Add an image  → regular content image flow
 *   2. Add a logo    → note icon flow (compact visual identifier)
 *
 * A popover of tiles tinted with the note's colour (`sheetBackground`), or
 * a bottom sheet (`asSheet`, mobile layout) on that background.
 */
export default function AddImageMenu({
  anchorRef,
  open,
  onClose,
  dark,
  hasIcon,
  onAddImage,
  onAddIcon,
  onRemoveIcon,
  onAddFiles,
  asSheet = false,
  sheetBackground,
}) {
  const items = [
    {
      key: "image",
      color: dark ? "#7dd3fc" : "#0284c7",
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 11.5L11 14.51 14.5 10l4.5 6H5l3.5-4.5z" />
        </svg>
      ),
      label: t("addAnImage"),
      shortLabel: t("image"),
      run: onAddImage,
    },
    {
      key: "logo",
      color: dark ? "#c4b5fd" : "#7c3aed",
      // Tabler · photo-circle-plus (circular outline)
      icon: <LogoIcon className="w-4 h-4 shrink-0" />,
      label: hasIcon ? t("replaceLogo") : t("addLogo"),
      shortLabel: t("logo"),
      run: onAddIcon,
    },
    onAddFiles && {
      key: "file",
      color: dark ? "#fbbf24" : "#b45309",
      icon: <TI.Paperclip className="tabler-icon w-4 h-4 shrink-0" />,
      label: t("attachFile"),
      shortLabel: t("file"),
      run: onAddFiles,
    },
    hasIcon && {
      key: "removeLogo",
      color: dark ? "#f87171" : "#dc2626",
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 6h18" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        </svg>
      ),
      label: t("removeLogo"),
      run: onRemoveIcon,
    },
  ].filter(Boolean);
  const runItem = (item) => { item.run(); onClose?.(); };

  if (asSheet) {
    return (
      <Sheet open={open} onClose={onClose} title={t(onAddFiles ? "attach" : "image")} background={sheetBackground}>
        {items.map((item) => (
          <SheetRow key={item.key} icon={item.icon} color={item.color} label={item.label} onClick={() => runItem(item)} />
        ))}
      </Sheet>
    );
  }

  const tiles = items.filter((item) => item.shortLabel);
  const rows = items.filter((item) => !item.shortLabel);
  return (
    <Popover anchorRef={anchorRef} open={open} onClose={onClose}>
      <div
        className="gk-soft-pop"
        style={{ width: tiles.length * 96 + 16, "--gk-pop-tint": sheetBackground }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gk-soft-tiles">
          {tiles.map((item) => (
            <button key={item.key} type="button" className="gk-soft-tile gk-soft-tile--lg" aria-label={item.label} onClick={() => runItem(item)}>
              <span className="gk-soft-blob" style={{ color: item.color }}>{item.icon}</span>
              {item.shortLabel}
            </button>
          ))}
        </div>
        {rows.length > 0 && (
          <div className="gk-soft-rows">
            {rows.map((item) => (
              <button key={item.key} type="button" className="gk-soft-row" onClick={() => runItem(item)}>
                <span className="gk-soft-blob" style={{ color: item.color }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </Popover>
  );
}
