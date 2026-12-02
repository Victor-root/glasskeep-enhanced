// Rich-text storage, migration and rendering helpers.
//
// Source of truth for new text notes: ProseMirror/Tiptap JSON, wrapped with a
// versioned envelope so we can evolve the format later without guessing.
//
//     { "v": 1, "format": "tiptap", "doc": { "type": "doc", "content": [...] } }
//
// The envelope is JSON-stringified and stored in the existing `notes.content`
// column. The server, sync engine and IndexedDB layer all treat `content` as
// opaque, so no schema change is required.
//
// Legacy text notes keep working: they hold raw Markdown in `content`. We
// detect them lazily (anything that doesn't parse to our envelope is legacy)
// and convert on-the-fly for display. Persisting a legacy note through the
// rich editor upgrades it in place.

import { getSchema, getHTMLFromFragment } from "@tiptap/core";
import { DOMParser as ProseMirrorDOMParser, Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Transform } from "@tiptap/pm/transform";
import DOMPurify from "dompurify";
import { installStyleGuard } from "./safeStyle.js";
import { marked as markedParser } from "marked";
import { RENDER_EXTENSIONS } from "../components/richtext/richTextSchema.js";
import { joinAdjacentLists } from "../components/richtext/extensions/JoinAdjacentLists.js";
import { withListStarts } from "../components/richtext/extensions/ListNumbering.js";

const marked =
  typeof markedParser === "function" ? { parse: markedParser } : markedParser;

// The `style` attribute is allowed through below so the editor's colours
// and alignment survive. Without this filter it would also carry
// `url(...)`, which turns a shared note into a beacon for its author.
// See src/utils/safeStyle.js.
installStyleGuard(DOMPurify);

// ProseMirror schema behind every static render and Markdown migration.
// Resolving it from the extensions is costly and generateHTML/generateJSON
// (@tiptap/html) redid it on every call, once per note card each time the
// grid rendered (every search keystroke, every filter). Built on first use.
let renderSchema = null;
function getRenderSchema() {
  if (!renderSchema) renderSchema = getSchema(RENDER_EXTENSIONS);
  return renderSchema;
}

const RICH_FORMAT_VERSION = 1;
const RICH_FORMAT_NAME = "tiptap";

/** Empty Tiptap doc — used as a safe default when content is missing. */
export function emptyRichDoc() {
  return { type: "doc", content: [{ type: "paragraph" }] };
}

/** Wrap a ProseMirror doc in our versioned envelope. */
function wrapRichDoc(doc) {
  return { v: RICH_FORMAT_VERSION, format: RICH_FORMAT_NAME, doc };
}

/** Serialize an envelope (or doc) for storage in `notes.content`. */
// One string per doc object: the editor's doc of each key typed is serialized
// by the note, then compared with what comes back, without a second pass.
const serialized = new WeakMap();

export function serializeRichContent(docOrEnvelope) {
  if (docOrEnvelope && serialized.has(docOrEnvelope)) return serialized.get(docOrEnvelope);
  const envelope =
    docOrEnvelope && docOrEnvelope.format === RICH_FORMAT_NAME
      ? docOrEnvelope
      : wrapRichDoc(docOrEnvelope || emptyRichDoc());
  const text = JSON.stringify(envelope);
  if (docOrEnvelope && typeof docOrEnvelope === "object") serialized.set(docOrEnvelope, text);
  return text;
}

/**
 * True when the stored string looks like our rich envelope.
 * Legacy Markdown (plain strings, `# heading`, `- bullet`, etc.) returns
 * false — that's how we know we need to migrate on read.
 */
export function isRichContent(content) {
  if (typeof content !== "string") return false;
  const trimmed = content.trimStart();
  if (!trimmed.startsWith("{")) return false;
  try {
    const parsed = JSON.parse(content);
    return (
      parsed &&
      typeof parsed === "object" &&
      parsed.format === RICH_FORMAT_NAME &&
      parsed.doc &&
      parsed.doc.type === "doc"
    );
  } catch {
    return false;
  }
}

/**
 * Extract the ProseMirror doc out of stored content.
 * Returns null if the content isn't a valid rich envelope.
 */
export function parseRichDoc(content) {
  if (!isRichContent(content)) return null;
  try {
    return JSON.parse(content).doc;
  } catch {
    return null;
  }
}

/** Strict allow-list for DOMPurify — matches the legacy markdown sanitizer
 *  closely but adds what Tiptap can legitimately produce (color, alignment,
 *  sub/sup, highlight, font size, font family). */
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    "a", "b", "strong", "i", "em", "del", "s", "u",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "br", "hr",
    "ul", "ol", "li",
    "blockquote",
    "pre", "code",
    "sub", "sup",
    "mark",
    "span", "div",
    // Task-list (checkbox list) rendering: TaskItem emits a
    // <li data-type="taskItem"><label><input type=checkbox><span/></label>
    // <div>…</div></li> structure. label + input are needed for read mode.
    "label", "input",
  ],
  ALLOWED_ATTR: [
    "href", "title", "class", "target", "rel", "start", "style",
    "data-color", "data-text-align",
    "data-indent",
    "data-underline-style", "data-underline-color",
    // Task lists only. `data-type` distinguishes taskList/taskItem nodes,
    // `data-checked` carries the checkbox state, and the input needs
    // type/checked/disabled. No event handlers, no broad data-* opening.
    "data-type", "data-checked",
    "type", "checked", "disabled",
  ],
  // `style` is allowed above so Tiptap's color/alignment/font rendering
  // survives sanitization. Keep this narrow — no tags with scripting or
  // arbitrary url attributes.
  ALLOW_DATA_ATTR: false,
};

/** Render a Tiptap doc to sanitized HTML. */
export function richDocToHTML(doc) {
  if (!doc) return "";
  try {
    // A line break ending a block collapses in static HTML, where the
    // editor shows the empty line it opens (ProseMirror's trailing
    // break): add the same break so read mode keeps that line. Touching
    // lists of a kind are shown as one, as the editor makes them, and
    // ordered lists show the numbers the editor shows.
    const schema = getRenderSchema();
    const node = withListStarts(joinAdjacentLists(new Transform(ProseMirrorNode.fromJSON(schema, doc)))).doc;
    const raw = getHTMLFromFragment(node.content, schema).replace(/<br\s*\/?>(<\/(?:p|h[1-6])>)/g, "<br><br>$1");
    return DOMPurify.sanitize(raw, SANITIZE_CONFIG);
  } catch {
    return "";
  }
}

/** The font families a note's text is set in (the editor's font menu), each
 *  with the text it shows in it: Map family -> text. Empty for content
 *  that picks none. */
export function contentFontTexts(content) {
  const fonts = new Map();
  if (typeof content !== "string" || !content.includes('"fontFamily"')) return fonts;
  const walk = (node) => {
    if (!node) return;
    if (node.type === "text" && node.text) {
      const family = node.marks?.find((m) => m.type === "textStyle" && m.attrs?.fontFamily)?.attrs.fontFamily;
      if (family) fonts.set(family, (fonts.get(family) || "") + node.text);
      return;
    }
    if (Array.isArray(node.content)) node.content.forEach(walk);
  };
  walk(parseRichDoc(content));
  return fonts;
}

/** Walk a Tiptap doc and return a plain-text version (for previews / search). */
function richDocToPlain(doc) {
  if (!doc) return "";
  const parts = [];
  const walk = (node) => {
    if (!node) return;
    if (node.type === "text" && node.text) {
      parts.push(node.text);
      return;
    }
    if (node.type === "hardBreak") {
      parts.push("\n");
      return;
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) walk(child);
      // Block-level separators: paragraphs, headings, list items, blockquotes.
      if (
        node.type === "paragraph" ||
        node.type === "heading" ||
        node.type === "listItem" ||
        node.type === "taskItem" ||
        node.type === "blockquote" ||
        node.type === "codeBlock"
      ) {
        parts.push("\n");
      }
    }
  };
  walk(doc);
  return parts.join("").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Convert raw plain text to a Tiptap doc, preserving the user's line
 * breaks. Used for content sources that are guaranteed plain text
 * (e.g. Google Keep's textContent), where running marked() loses
 * single \n line breaks (joined as space) and double \n\n separators
 * (collapsed to paragraph break with no empty paragraph in between).
 *
 *   single "\n"   → hardBreak inside the current paragraph,
 *   double "\n\n" → an empty paragraph between the two real ones,
 *                   so the dense view (which renders empty paragraphs
 *                   via :empty::before) keeps the visible blank line.
 */
export function plainTextToRichDoc(text) {
  const src = typeof text === "string" ? text : "";
  if (!src) return emptyRichDoc();
  const blocks = src.split(/\n\s*\n/);
  const content = [];
  for (let bi = 0; bi < blocks.length; bi++) {
    const lines = blocks[bi].split("\n");
    const inline = [];
    for (let li = 0; li < lines.length; li++) {
      if (lines[li]) inline.push({ type: "text", text: lines[li] });
      if (li < lines.length - 1) inline.push({ type: "hardBreak" });
    }
    content.push(inline.length ? { type: "paragraph", content: inline } : { type: "paragraph" });
    if (bi < blocks.length - 1) content.push({ type: "paragraph" });
  }
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

/**
 * Convert legacy Markdown content (or anything else treated as plain text)
 * into a Tiptap doc. Pipeline: Markdown → HTML (marked) → DOMPurify → Tiptap
 * JSON (ProseMirror DOMParser on the shared schema). Empty input yields an
 * empty doc.
 */
export function legacyMarkdownToRichDoc(markdown) {
  const src = typeof markdown === "string" ? markdown : "";
  if (!src.trim()) return emptyRichDoc();
  try {
    const rawHtml = marked.parse(src, { breaks: true });
    const cleanHtml = DOMPurify.sanitize(rawHtml, SANITIZE_CONFIG);
    const body = new window.DOMParser().parseFromString(cleanHtml, "text/html").body;
    const doc = ProseMirrorDOMParser.fromSchema(getRenderSchema()).parse(body).toJSON();
    if (doc && doc.type === "doc") return doc;
    return emptyRichDoc();
  } catch {
    return emptyRichDoc();
  }
}

/**
 * Best-effort read of a note's text body as a Tiptap doc, regardless of whether
 * it's already rich or still legacy Markdown. Never throws.
 */
export function contentToRichDoc(content) {
  if (content == null) return emptyRichDoc();
  const richDoc = parseRichDoc(content);
  if (richDoc) return richDoc;
  return legacyMarkdownToRichDoc(String(content));
}

/** Render any note content (rich or legacy) to sanitized HTML. */
export function contentToHTML(content) {
  const doc = contentToRichDoc(content);
  return richDocToHTML(doc);
}

/** Like contentToHTML but caps the doc to its first `maxBlocks` top-level
 *  nodes. Card previews are clipped to a fixed max-height, so rendering a
 *  whole note (e.g. 10 code blocks) just to hide most of it wastes layout
 *  + paint on scroll. A handful of blocks always overflows the preview,
 *  so the visible result is identical while heavy notes stay cheap. */
export function contentToHTMLPreview(content, maxBlocks = 8) {
  const doc = contentToRichDoc(content);
  if (doc && Array.isArray(doc.content) && doc.content.length > maxBlocks) {
    return richDocToHTML({ ...doc, content: doc.content.slice(0, maxBlocks) });
  }
  return richDocToHTML(doc);
}

/** Render any note content (rich or legacy) to a plain-text preview string. */
export function contentToPlain(content) {
  if (content == null) return "";
  if (isRichContent(content)) return richDocToPlain(parseRichDoc(content));
  // Legacy markdown: strip syntax cheaply — we don't want to pull marked just
  // for preview. Regex strip of the markers used by the old toolbar.
  return String(content)
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```/g, ""))
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^---+$/gm, "");
}
