// Desktop popovers of the note modal footer: the soft panels (colour,
// attach, logo, more options: tinted with the note's colour through
// --gk-pop-tint, tiles and rows with a coloured icon blob), the frosted tag
// panel, and the colour swatches shared with the phone colour sheet.
// Only opacity and transform animate, on the compositor.
// Part of the global stylesheet, assembled in order by ../globalCSS.js.

export const footerPopoversCSS = `
@keyframes gkPopIn {
  from { opacity: 0; transform: translateY(4px) scale(0.98); }
}
.gk-soft-pop,
.gk-glass-pop {
  box-sizing: border-box;
  animation: gkPopIn 160ms cubic-bezier(0.2, 0.9, 0.3, 1);
}
@media (prefers-reduced-motion: reduce) {
  .gk-soft-pop,
  .gk-glass-pop { animation: none; }
}

/* ── Soft panel ── */
.gk-soft-pop {
  border-radius: 26px;
  padding: 12px;
  background: color-mix(in srgb, var(--gk-pop-tint, #fff) 60%, #fff);
  border: 1px solid rgb(30 27 46 / 0.06);
  box-shadow: 0 28px 56px -20px rgb(40 30 100 / 0.38), 0 4px 12px rgb(30 20 80 / 0.08);
  color: rgb(30 27 46);
}
html.dark .gk-soft-pop {
  background: color-mix(in srgb, var(--gk-pop-tint, #282828) 22%, #1b1926);
  border-color: rgb(255 255 255 / 0.08);
  box-shadow: 0 28px 56px -16px rgb(0 0 0 / 0.65);
  color: rgb(241 239 250);
}
.gk-soft-tiles {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 8px;
}
.gk-soft-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 84px;
  padding: 10px 6px;
  border-radius: 18px;
  border: 1px solid rgb(30 27 46 / 0.07);
  background: rgb(255 255 255 / 0.78);
  color: inherit;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  cursor: pointer;
  transition: background-color 150ms, transform 150ms;
}
.gk-soft-tile--lg {
  min-height: 100px;
  font-size: 13px;
}
html.dark .gk-soft-tile {
  border-color: rgb(255 255 255 / 0.08);
  background: rgb(255 255 255 / 0.06);
}
.gk-soft-tile:active { transform: scale(0.97); }
.gk-soft-rows {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.gk-soft-tiles + .gk-soft-rows { margin-top: 8px; }
.gk-soft-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 46px;
  padding: 0 8px;
  border: none;
  border-radius: 16px;
  background: transparent;
  color: inherit;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color 150ms;
}
@media (hover: hover) {
  .gk-soft-tile:hover { background: #fff; }
  html.dark .gk-soft-tile:hover { background: rgb(255 255 255 / 0.11); }
  .gk-soft-row:hover { background: rgb(255 255 255 / 0.7); }
  html.dark .gk-soft-row:hover { background: rgb(255 255 255 / 0.08); }
}
.gk-soft-tile:focus-visible,
.gk-soft-row:focus-visible {
  outline: 2px solid var(--gk-chrome-accent);
  outline-offset: 2px;
}
/* The icon in a rounded square of its own colour (set on the blob). */
.gk-soft-blob {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: color-mix(in srgb, currentColor 16%, transparent);
}
.gk-soft-tile--lg .gk-soft-blob {
  width: 44px;
  height: 44px;
  border-radius: 15px;
}
.gk-soft-row .gk-soft-blob {
  width: 32px;
  height: 32px;
  border-radius: 11px;
}
.gk-soft-blob svg {
  width: 19px;
  height: 19px;
}
.gk-soft-tile--lg .gk-soft-blob svg {
  width: 22px;
  height: 22px;
}
.gk-soft-row .gk-soft-blob svg {
  width: 18px;
  height: 18px;
}

/* ── Colour swatches (desktop panel and phone sheet) ── */
.gk-swatch-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px 4px;
}
.gk-swatch {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.gk-swatch:focus-visible { outline: none; }
.gk-swatch-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 22px;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1);
  transition: border-radius 250ms ease, box-shadow 200ms ease, transform 150ms ease;
}
html.dark .gk-swatch-dot { box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.12); }
@media (hover: hover) {
  .gk-swatch:hover .gk-swatch-dot { transform: scale(1.06); }
}
.gk-swatch:active .gk-swatch-dot { transform: scale(0.95); }
.gk-swatch--on .gk-swatch-dot,
html.dark .gk-swatch--on .gk-swatch-dot {
  border-radius: 15px;
  box-shadow: 0 0 0 3px var(--gk-chrome-accent);
}
.gk-swatch:focus-visible .gk-swatch-dot {
  outline: 2px solid var(--gk-chrome-accent);
  outline-offset: 3px;
}
.gk-swatch-name {
  max-width: 100%;
  overflow: hidden;
  font-size: 11px;
  line-height: 1.2;
  white-space: nowrap;
  text-overflow: ellipsis;
  opacity: 0.7;
}
.gk-swatch--on .gk-swatch-name {
  font-weight: 700;
  opacity: 1;
}

/* A panel with several views (the attach menu and its logo library), all of
   the menu's size: the view shown slides in from the side it comes from (not
   when the panel opens: it only fades in, like the other menus). The library
   scrolls within that size. */
.gk-soft-pop--views {
  box-sizing: content-box;
  padding: 0;
  overflow: hidden;
}
.gk-pop-view {
  box-sizing: border-box;
  padding: 12px;
}
.gk-pop-view--logos {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-bottom: 0;
}
/* Room for the delete badges, which stick out of their tiles, and for the
   last row's shadow above the panel's edge. */
.gk-pop-view-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin: 0 -12px;
  padding: 6px 18px 12px;
  scrollbar-width: thin;
}
.gk-pop-view--logos .gk-logo-grid {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}
.gk-pop-view--forward { animation: gkViewForward 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.gk-pop-view--back { animation: gkViewBack 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }
@keyframes gkViewForward {
  from { opacity: 0; transform: translateX(28px); }
}
@keyframes gkViewBack {
  from { opacity: 0; transform: translateX(-28px); }
}
@media (prefers-reduced-motion: reduce) {
  .gk-pop-view--forward,
  .gk-pop-view--back { animation: none; }
}
.gk-pop-view-head {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
  margin: -4px 0 4px -4px;
  font-size: 13px;
  font-weight: 600;
}
.gk-pop-back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background-color 150ms;
}
.gk-pop-back svg {
  width: 18px;
  height: 18px;
}
@media (hover: hover) {
  .gk-pop-back:hover { background: rgb(255 255 255 / 0.7); }
  html.dark .gk-pop-back:hover { background: rgb(255 255 255 / 0.08); }
}
.gk-pop-back:focus-visible {
  outline: 2px solid var(--gk-chrome-accent);
  outline-offset: 2px;
}

/* ── Logo picker ── */
.gk-logo-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
.gk-logo-cell {
  position: relative;
}
.gk-logo-tile {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1;
  padding: 6px;
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid rgb(30 27 46 / 0.07);
  background: rgb(255 255 255 / 0.78);
  cursor: pointer;
  transition: background-color 150ms, transform 150ms, box-shadow 200ms;
}
html.dark .gk-logo-tile {
  border-color: rgb(255 255 255 / 0.08);
  background: rgb(255 255 255 / 0.06);
}
.gk-logo-tile img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 10px;
}
.gk-logo-tile:active { transform: scale(0.95); }
.gk-logo-tile--on,
html.dark .gk-logo-tile--on {
  box-shadow: 0 0 0 3px var(--gk-chrome-accent);
}
.gk-logo-tile:focus-visible {
  outline: 2px solid var(--gk-chrome-accent);
  outline-offset: 2px;
}
.gk-logo-add {
  border: 2px dashed rgb(30 27 46 / 0.2);
  background: transparent;
  color: rgb(30 27 46 / 0.45);
}
html.dark .gk-logo-add {
  border-color: rgb(255 255 255 / 0.22);
  background: transparent;
  color: rgb(255 255 255 / 0.5);
}
.gk-logo-add svg {
  width: 24px;
  height: 24px;
}
.gk-logo-del {
  position: absolute;
  top: -6px;
  right: -6px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border-radius: 10px;
  border: 2px solid #fff;
  background: #ef4444;
  color: #fff;
  cursor: pointer;
  opacity: 0;
  transform: scale(0.8);
  transition: opacity 150ms, transform 150ms, background-color 150ms;
}
html.dark .gk-logo-del { border-color: #1b1926; }
.gk-logo-del svg {
  width: 10px;
  height: 10px;
}
.gk-logo-cell:hover .gk-logo-del,
.gk-logo-del:focus-visible {
  opacity: 1;
  transform: scale(1);
}
@media (hover: hover) {
  .gk-logo-tile:hover { background: #fff; }
  html.dark .gk-logo-tile:hover { background: rgb(255 255 255 / 0.11); }
  .gk-logo-add:hover,
  html.dark .gk-logo-add:hover {
    border-color: var(--gk-chrome-accent);
    background: transparent;
    color: var(--gk-chrome-accent);
  }
  .gk-logo-del:hover { background: #dc2626; }
}
.gk-logo-empty {
  margin-top: 12px;
  font-size: 12px;
  text-align: center;
  opacity: 0.6;
}

/* ── Frosted tag panel ── */
.gk-glass-pop {
  border-radius: 20px;
  padding: 10px;
  background: rgb(255 255 255 / 0.78);
  -webkit-backdrop-filter: blur(22px) saturate(1.5);
  backdrop-filter: blur(22px) saturate(1.5);
  border: 1px solid rgb(255 255 255 / 0.95);
  box-shadow: 0 24px 48px -16px rgb(60 40 140 / 0.38), 0 2px 6px rgb(30 20 80 / 0.08), inset 0 1px 0 rgb(255 255 255 / 0.9);
  color: rgb(30 27 46);
}
html.dark .gk-glass-pop {
  background: rgb(34 30 52 / 0.78);
  border-color: rgb(255 255 255 / 0.09);
  box-shadow: 0 24px 48px -12px rgb(0 0 0 / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.06);
  color: rgb(241 239 250);
}
.gk-tagpop-search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  border-radius: 12px;
  background: rgb(255 255 255 / 0.75);
  border: 1px solid rgb(30 27 46 / 0.09);
  transition: border-color 150ms;
}
html.dark .gk-tagpop-search {
  background: rgb(255 255 255 / 0.05);
  border-color: rgb(255 255 255 / 0.09);
}
.gk-tagpop-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px 4px 2px;
}
.gk-tagpop-chips .gk-tag-chip {
  height: 26px;
  padding: 0 4px 0 10px;
  border-radius: 13px;
  border: none;
  font-size: 12px;
}
.gk-tagpop-chips .gk-tag-chip-remove {
  width: 18px;
  height: 18px;
  font-size: 14px;
}
.gk-tagpop-label {
  padding: 10px 6px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.6;
}
.gk-tagpop-list {
  max-height: 13rem;
  overflow-y: auto;
}
.gk-tagpop-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 36px;
  padding: 0 8px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: background-color 150ms;
}
.gk-tagpop-count {
  font-size: 12px;
  opacity: 0.6;
  font-variant-numeric: tabular-nums;
}
.gk-tagpop-create {
  margin-top: 4px;
  border-top: 1px solid rgb(30 27 46 / 0.08);
  border-radius: 0 0 10px 10px;
  color: #0d9488;
  font-weight: 600;
}
html.dark .gk-tagpop-create {
  border-top-color: rgb(255 255 255 / 0.08);
  color: #2dd4bf;
}
.gk-tagpop-empty {
  padding: 8px;
  font-size: 13px;
  opacity: 0.6;
}
`;
