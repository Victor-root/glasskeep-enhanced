import React, { useLayoutEffect, useRef, useState } from "react";
import Popover from "../common/Popover.jsx";
import Sheet, { SheetRow } from "../common/Sheet.jsx";
import { t } from "../../i18n";
import { LogoIcon } from "../../icons/index.jsx";
import TI from "../../icons/editor/index.jsx";
import { LogoGrid } from "./LogoPickerPopover.jsx";

/**
 * Sub-menu opened when the user clicks the "Image" action in the modal
 * footer. Offers two clearly separated choices:
 *   1. Add an image  → regular content image flow
 *   2. Add a logo    → note icon flow (compact visual identifier)
 *
 * A popover of tiles tinted with the note's colour (`sheetBackground`), or
 * a bottom sheet (`asSheet`, mobile layout) on that background. In the
 * popover, the logo tile turns the same panel to the logo library (`logos`),
 * with a way back.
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
  logos = [],
  selectedLogo,
  onPickLogo,
  onUploadLogo,
  onDeleteLogo,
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

  return (
    <Popover anchorRef={anchorRef} open={open} onClose={onClose}>
      <AttachPanel
        items={items}
        runItem={runItem}
        tint={sheetBackground}
        logos={logos}
        selectedLogo={selectedLogo}
        onPickLogo={(logo) => { onPickLogo(logo); onClose?.(); }}
        onUploadLogo={() => { onUploadLogo(); onClose?.(); }}
        onDeleteLogo={onDeleteLogo}
      />
    </Popover>
  );
}

/* The popover's two views: the menu and the logo library. The panel keeps the
   menu's size in both, the library scrolling within it, and the view slides
   in from the side it comes from. Mounted only while the popover is open, so
   it reopens on the menu. */
function AttachPanel({ items, runItem, tint, logos, selectedLogo, onPickLogo, onUploadLogo, onDeleteLogo }) {
  const [view, setView] = useState("menu");
  // How the view shown came in: none when the panel opens, "forward" or
  // "back" once the user moved from one view to the other.
  const [slide, setSlide] = useState(null);
  // The menu's height, which the library view takes as well.
  const [height, setHeight] = useState(null);
  const viewRef = useRef(null);
  useLayoutEffect(() => {
    if (view !== "menu") return undefined;
    const el = viewRef.current;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [view]);

  const tiles = items.filter((item) => item.shortLabel);
  const rows = items.filter((item) => !item.shortLabel);
  const width = tiles.length * 96 + 16;
  const open = (next, direction) => { setSlide(direction); setView(next); };
  const pick = (item) => (item.key === "logo" ? open("logos", "forward") : runItem(item));

  return (
    <div
      className="gk-soft-pop gk-soft-pop--views"
      style={{ width, height: height ?? undefined, "--gk-pop-tint": tint }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        ref={viewRef}
        key={view}
        className={`gk-pop-view gk-pop-view--${view}${slide ? ` gk-pop-view--${slide}` : ""}`}
        style={{ width }}
      >
        {view === "logos" ? (
          <>
            <div className="gk-pop-view-head">
              <button type="button" className="gk-pop-back" aria-label={t("back")} onClick={() => open("menu", "back")}>
                <TI.ChevronLeft className="tabler-icon" />
              </button>
              {t("logo")}
            </div>
            <div className="gk-pop-view-scroll">
              <LogoGrid
                logos={logos}
                selectedSrc={selectedLogo}
                onPick={onPickLogo}
                onUpload={onUploadLogo}
                onDelete={onDeleteLogo}
              />
            </div>
          </>
        ) : (
          <>
            <div className="gk-soft-tiles">
              {tiles.map((item) => (
                <button key={item.key} type="button" className="gk-soft-tile gk-soft-tile--lg" aria-label={item.label} onClick={() => pick(item)}>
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
          </>
        )}
      </div>
    </div>
  );
}
