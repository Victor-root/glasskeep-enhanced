import React, { Activity, useEffect, useMemo, useState } from "react";
import { contentFontTexts } from "../../utils/richText.js";

// Steps rendered once after start, each from a note of the user's of that type.
const STEPS = [
  { type: "text", viewMode: true },
  { type: "text", viewMode: false },
  { type: "checklist", viewMode: true },
  { type: "checklist", viewMode: false },
];
const STEP_MS = 400;
// Symbols drawn as text in an open note (a checklist row's remove button, the
// edited stamp's info sign): their font face is a part of its own, which the
// first note opened would otherwise load, laying the whole page out again.
const NOTE_SYMBOLS = "\u2715\u24d8";
// Emoji (flags, skin tones and joined sequences included) and the other
// characters beyond Latin and common punctuation (arrows, maths, other
// scripts): drawn for the first time, they cost a slow phone a hundred
// milliseconds and more, the fonts they come from being read then. The ones
// in the notes are drawn once, out of sight, while the warm-up runs.
const EMOJI = /\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*/gu;
const isRare = (code) => code > 0x24f && !(code >= 0x2000 && code <= 0x206f);
const MAX_GLYPHS = 200;

function notesRareGlyphs(notes) {
  const found = new Set();
  for (const note of notes) {
    const texts = [note.title, note.content, ...(Array.isArray(note.items) ? note.items.map((it) => it?.text) : [])];
    for (const text of texts) {
      if (typeof text !== "string") continue;
      const glyphs = [...text.matchAll(EMOJI)].map(([emoji]) => emoji);
      for (const char of text) if (isRare(char.codePointAt(0))) glyphs.push(char);
      for (const glyph of glyphs) {
        found.add(glyph);
        if (found.size >= MAX_GLYPHS) return [...found].join("");
      }
    }
  }
  return [...found].join("");
}

// The note modal's ref props: the hidden copy gets its own, so it never points
// the real modal's refs at its elements.
const REF_PROPS = [
  "modalScrollRef", "mBodyRef", "noteViewRef", "modalFileRef", "modalIconFileRef",
  "modalFmtBtnRef", "modalTagInputRef", "modalTagBtnRef", "suppressTagBlurRef",
  "modalColorBtnRef", "scrimClickStartRef", "modalScrollAnchorRef",
];

/**
 * Right after start, renders the note modal once per kind of note and mode,
 * hidden (React's Activity: no effect runs, nothing is shown or fetched), so
 * the first note the user opens is not also the first time that code and the
 * editor run: on a phone that first time cost about three times as much and
 * dropped frames as the note came in. The font faces a note shows (its
 * symbols, the fonts picked in its text) are loaded at the same time, and
 * the emoji and other rare characters of the notes drawn once, nearly
 * transparent. `modal` is the app's note modal element,
 * rendered here with a real note's content in place of the closed state.
 * Stops for good as soon as a note opens.
 */
export default function NoteWarmup({ modal, notes, active }) {
  const [step, setStep] = useState(0);
  const [refs] = useState(() => Object.fromEntries(REF_PROPS.map((name) => [name, React.createRef()])));

  const done = step >= STEPS.length;
  useEffect(() => {
    if (!active || !document.fonts) return;
    const load = (family, text) => {
      for (const weight of [400, 700]) {
        document.fonts.load(`${weight} 16px ${family}`, text).catch(() => { /* fallback font: nothing to load */ });
      }
    };
    load(getComputedStyle(document.body).fontFamily, NOTE_SYMBOLS);
    // The fonts picked in the notes, with the characters they show: the
    // first opening of such a note otherwise loaded them as it came in, and
    // laid the note out and drew it again once each had arrived.
    const fonts = new Map();
    for (const note of notes) {
      for (const [family, text] of contentFontTexts(note.content)) fonts.set(family, (fonts.get(family) || "") + text);
    }
    fonts.forEach((text, family) => load(family, text));
  }, [active, notes]);
  useEffect(() => {
    if (!active || done) return undefined;
    const timer = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [active, done, step]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a real note opened: the warm-up has no reason left to run
    if (!active && step > 0) setStep(STEPS.length);
  }, [active, step]);

  const { type, viewMode } = STEPS[Math.min(step, STEPS.length - 1)];
  const note = useMemo(() => notes.find((n) => n.type === type), [notes, type]);
  const glyphs = useMemo(() => (active && !done ? notesRareGlyphs(notes) : ""), [active, done, notes]);
  if (!active || done) return null;
  return (
    <>
      {glyphs && <div className="gk-glyph-warm" aria-hidden="true">{glyphs}</div>}
      {note && <Activity mode="hidden">
      {React.cloneElement(modal, {
        ...refs,
        open: true,
        isModalClosing: false,
        activeId: note.id,
        activeNoteObj: note,
        mType: note.type,
        mTitle: note.title || "",
        mBody: note.content || "",
        mItems: Array.isArray(note.items) ? note.items : [],
        mImages: Array.isArray(note.images) ? note.images : [],
        mTagList: Array.isArray(note.tags) ? note.tags : [],
        mColor: note.color || "default",
        viewMode,
      })}
      </Activity>}
    </>
  );
}
