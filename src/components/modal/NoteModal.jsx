import React from "react";
import { t } from "../../i18n";
import ModalHeader from "./ModalHeader.jsx";
import ModalFooter from "./ModalFooter.jsx";
import { noteModalFillsScreen } from "./noteModalLayout.js";

// The note's entrance is held until two frames in a row come on time (a 60 Hz
// frame and some slack), at most this long.
const ENTRANCE_ON_TIME_MS = 24;
const ENTRANCE_HOLD_MAX_MS = 400;
import Sheet from "../common/Sheet.jsx";
import NoteAiChatPanel from "../notes/NoteAiChatPanel.jsx";
import ModalImagesGrid from "./ModalImagesGrid.jsx";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog.jsx";
import CollaborationModal from "./CollaborationModal.jsx";
import FullscreenImageViewer from "./FullscreenImageViewer.jsx";
import OfflineCollabBanner from "./OfflineCollabBanner.jsx";
import FederationReadOnlyBanner from "./FederationReadOnlyBanner.jsx";
import NoteModalBody from "./NoteModalBody.jsx";
import NoteEditedStamp from "./NoteEditedStamp.jsx";
import useModalHistory from "../../hooks/useModalHistory.js";
import useRootFlag from "../../hooks/useRootFlag.js";
import { perfCapture } from "../../utils/perfDebug.js";
import useNoteKeyboardLayout from "../../hooks/useNoteKeyboardLayout.js";
import useNoteAttachments from "../../hooks/useNoteAttachments.js";
import ModalAttachments from "./ModalAttachments.jsx";
import useVirtualKeyboardBridge from "../../hooks/useVirtualKeyboardBridge.js";
import { getContentImages } from "../../utils/noteIcon.js";
import TI from "../../icons/editor/index.jsx";
import { modalBgFor, scrollColorsFor, solid, bgFor, toHex, audioAccentColor, compositeOver } from "../../utils/colors.js";
import { setThemeColor, currentStatusBarColor, setNavBarColor } from "../../utils/systemBars.js";

export default function NoteModal({
  // visibility / animation
  open,
  isModalClosing,
  // split / side-by-side mode — when true, the outer scrim is suppressed
  // so a parent shell can host two NoteModal panels side-by-side under
  // a single shared scrim. The panel positions itself via flex inside
  // that shell instead of fixed-position fullscreen layout.
  splitMode,
  splitSide,    // "left" | "right" | undefined
  splitClosing, // pane-close animation flag (slide+fade out, sibling recenters)
  handoffNoTransition, // SBS left-close handoff: cuts CSS transitions for the
                       // single frame where SBS rules drop and the pane snaps
                       // back to centre, preventing a left→right kick.
  suppressOpenReplay,  // SBS right-close cleanup (mobile): suppresses the
                       // base noteModalIn replay on the survivor when the
                       // sbsMobileSurvivorFromTop animation rule drops.
  // SBS AI coordination — when this pane's AI panel is open in SBS mode,
  // it should appear in the OPPOSITE half of the screen. aiPanelSide is
  // "right" by default (the panel sits to the right of the note), or "left"
  // when this is the right pane in SBS (so the panel sits to the left,
  // taking the LEFT pane's slot).
  // sbsOppositeHidden hides this pane while the other pane's AI takes
  // over — the DOM stays mounted so internal state is preserved.
  aiPanelSide,
  sbsOppositeHidden = false,
  // theme & layout
  dark,
  windowWidth,
  isLandscapeMobile,
  isWebView,
  edgeToEdgeLandscape,
  // modal state
  activeId,
  mType,
  mTitle,
  setMTitle,
  mBody,
  setMBody,
  mColor,
  setMColor,
  viewMode,
  setViewMode,
  readModeEnabled = true,
  mImages,
  setMImages,
  mItems,
  setMItems,
  mDrawingData,
  setMDrawingData,
  mTagList,
  setMTagList,
  tagInput,
  setTagInput,
  modalTagFocused,
  setModalTagFocused,
  // refs
  modalScrollRef,
  mBodyRef,
  noteViewRef,
  modalFileRef,
  modalIconFileRef,
  modalFmtBtnRef,
  modalTagInputRef,
  modalTagBtnRef,
  suppressTagBlurRef,
  modalColorBtnRef,
  scrimClickStartRef,
  modalScrollAnchorRef,
  // derived
  activeNoteObj,
  onSetReminder,
  editedStamp,
  modalHasChanges,
  saveState,
  modalScrollable,
  tagsWithCounts,
  addTags,
  handleTagKeyDown,
  handleTagBlur,
  handleTagPaste,
  // formatting
  showModalFmt,
  setShowModalFmt,
  // color popover
  showModalColorPop,
  setShowModalColorPop,
  // reminder picker (lifted so Android back + mobile full-screen hook into
  // the central overlay stack)
  reminderPopOpen,
  setReminderPopOpen,
  reminderTimeChips,
  onReminderTimeChipsChange,
  // kebab menu
  modalKebabOpen,
  setModalKebabOpen,
  // image menu + logo picker
  imageMenuOpen,
  setImageMenuOpen,
  logoPickerOpen,
  setLogoPickerOpen,
  // confirm delete
  confirmDeleteOpen,
  setConfirmDeleteOpen,
  // saving
  savingModal,
  // collaboration
  collaborationModalOpen,
  setCollaborationModalOpen,
  addModalCollaborators,
  addCollaboratorsBatch,
  availableUsers,
  availableLoading,
  removeCollaborator,
  setCollaboratorAccess,
  loadCollaboratorsForAddModal,
  // image viewer
  imgViewOpen,
  imgViewIndex,
  mobileNavVisible,
  openImageViewer,
  closeImageViewer,
  nextImage,
  prevImage,
  resetMobileNav,
  // note context
  notes,
  currentUser,
  tagFilter,
  materializeDraftIfNeeded,
  patchNoteAttachments,
  showToast,
  showGenericConfirm,
  // handlers
  onScrimClose, // when set (SBS mode), called on backdrop click to close both panes
  closeModal,
  saveModal,
  deleteModal,
  restoreFromTrash,
  handleArchiveNote,
  handleDownloadNote,
  togglePin,
  addImagesToState,
  setNoteIconFromFile,
  removeNoteIcon,
  noteIcon,
  onPickIcon,
  logoLibrary,
  deleteLogoFromLibrary,
  isCollaborativeNote,
  syncState,
  onModalBodyClick,
  // checklist handlers
  syncChecklistItems,
  checklistInsertPosition,
  checklistRemoveSectionBehavior,
  editorToolbarMode,
  pasteMode,
  newNoteFocus,
  // note type conversion (text <-> checklist)
  onConvertNoteType,
  onDuplicateNote,
  // direct draw mode
  initialDrawMode,
  onConsumeInitialDrawMode,
  // per-note AI chat panel — owned by App, presentational here
  aiAssistantEnabled,
  noteAiOpen,
  noteAiHasBeenOpened,
  noteAiMessages,
  noteAiLoading,
  noteAiError,
  noteAiSaved,
  noteAiCanSave,
  onOpenNoteAi,
  onCloseNoteAi,
  onHideNoteAi,
  onSendNoteAiMessage,
  onStopNoteAi,
  onSaveNoteAi,
  onResetNoteAi,
}) {
  const [drawMode, setDrawMode] = React.useState("view");
  const [drawToolbarEl, setDrawToolbarEl] = React.useState(null);
  const [drawTransition, setDrawTransition] = React.useState(null); // 'entering' | 'leaving' | null
  const isDrawEdit = mType === 'draw' && drawMode === 'draw';
  const isDrawView = mType === 'draw' && drawMode !== 'draw';
  const isAudio = mType === 'audio';
  // The body fades in when the note switches between reading and editing,
  // not when the note comes in: played along with the entrance, its own
  // layer was merged back into the note's at the end, which repainted the
  // whole note at once (a blank frame on a phone).
  const bodyKey = isDrawEdit ? "draw" : viewMode ? "view" : "edit";
  const [shownBody, setShownBody] = React.useState({ key: bodyKey, open, switched: false });
  if (shownBody.key !== bodyKey || shownBody.open !== open) {
    setShownBody({ key: bodyKey, open, switched: open && shownBody.open });
  }
  // Cross-server: a mirrored note whose authority peer is unreachable /
  // locked / out of date is read-only. The note stays fully visible; only
  // editing is paused. (The server also rejects content edits as a
  // safety net.)
  const fedInfo = activeNoteObj?.federation || null;
  const fedReadOnly = !!fedInfo?.readOnly;
  // Permission read-only: the owner shared this note with the current user
  // as read-only ("read"). Folded together with the federation connectivity
  // gate into one flag the body, title and canvas all consult.
  const accessReadOnly = activeNoteObj?.access === "read";
  const noteReadOnly = fedReadOnly || accessReadOnly;
  const effViewMode = viewMode || noteReadOnly;

  // An attachment shown in the image viewer, in place of the note's images.
  const [attachmentPreview, setAttachmentPreview] = React.useState(null);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the viewer is closed from the app; this only forgets what it was showing
    if (!imgViewOpen) setAttachmentPreview(null);
  }, [imgViewOpen]);
  const previewAttachment = React.useCallback((preview) => {
    setAttachmentPreview(preview);
    openImageViewer(0);
  }, [openImageViewer]);
  const noteAttachments = useNoteAttachments({
    note: activeNoteObj,
    noteId: activeId,
    canEdit: !noteReadOnly && !activeNoteObj?.trashed && tagFilter !== "TRASHED" && mType !== "audio",
    materializeDraftIfNeeded,
    patchNoteAttachments,
    showToast,
    showGenericConfirm,
    onPreviewImage: previewAttachment,
  });

  // Files dragged over the note. The events fire for every child crossed, so
  // the overlay follows a count rather than the last one.
  const [dragDepth, setDragDepth] = React.useState(0);
  const carriesFiles = (e) => !!noteAttachments.addFiles && Array.from(e.dataTransfer?.types || []).includes("Files");
  const fileDropHandlers = {
    onDragEnter: (e) => {
      if (!carriesFiles(e)) return;
      e.preventDefault();
      setDragDepth((d) => d + 1);
    },
    onDragOver: (e) => {
      if (carriesFiles(e)) e.preventDefault();
    },
    onDragLeave: (e) => {
      if (carriesFiles(e)) setDragDepth((d) => Math.max(0, d - 1));
    },
    onDrop: (e) => {
      if (!carriesFiles(e)) return;
      e.preventDefault();
      e.stopPropagation();
      setDragDepth(0);
      noteAttachments.addFiles(e.dataTransfer.files);
    },
  };

  // Track draw mode transitions for animation
  const prevDrawEditRef = React.useRef(false);
  React.useEffect(() => {
    const wasDrawEdit = prevDrawEditRef.current;
    prevDrawEditRef.current = isDrawEdit;
    if (isDrawEdit && !wasDrawEdit) {
      setDrawTransition('entering');
    } else if (!isDrawEdit && wasDrawEdit) {
      setDrawTransition('leaving');
    }
  }, [isDrawEdit]);
  const { undo, redo, canUndo, canRedo } = useModalHistory({
    mTitle, mBody, mItems,
    setMTitle, setMBody, setMItems,
    saveItems: syncChecklistItems,
    open, activeId, mType, viewMode,
  });

  // DOM node of the slot inside ModalHeader where the rich-text toolbar is
  // portaled. Using useState-as-ref so the RichTextEditor re-renders once
  // the slot actually mounts (a useRef wouldn't trigger the re-render).
  const [toolbarSlot, setToolbarSlot] = React.useState(null);
  // Refs used for the Tab / Shift+Tab focus dance between the title
  // textarea and the rich-text editor body.
  const modalTitleInputRef = React.useRef(null);
  const richEditorRef = React.useRef(null);
  const focusModalTitle = React.useCallback(() => {
    const el = modalTitleInputRef.current;
    if (!el) return;
    el.focus();
    // Drop the caret at the end so typing continues the existing title.
    if (typeof el.value === "string") {
      const len = el.value.length;
      try { el.setSelectionRange(len, len); } catch { /* selection unsupported: focus alone is enough */ }
    }
  }, []);
  // The empty space around the text belongs to the note. Under it (a short
  // note), a tap resumes typing at its end; beside a line, it places the
  // caret on that line, as a tap on the line would: the note's end, out of
  // sight, took the next key there. A drag that selected text and ended
  // out there keeps its selection.
  const focusEditorFromBlankArea = (e) => {
    if (viewMode || mType !== "text" || noteReadOnly) return;
    if (e.target.closest(".rt-editor-content, .sticky, button, a, img, input, textarea")) return;
    const editor = richEditorRef.current;
    if (!editor || window.getSelection()?.isCollapsed === false) return;
    const text = editor.view.dom.getBoundingClientRect();
    if (e.clientY >= text.bottom) {
      editor.commands.focus("end", { scrollIntoView: false });
      return;
    }
    const hit = editor.view.posAtCoords({
      left: Math.min(Math.max(e.clientX, text.left + 1), text.right - 1),
      top: Math.max(e.clientY, text.top + 1),
    });
    if (hit) editor.commands.focus(hit.pos, { scrollIntoView: false });
  };
  // Mobile-only: the rich-text toolbar moves out of the sticky header
  // (which is too cramped on phone widths) and lives inside a bottom
  // sheet the user opens via the "Mise en forme" footer button. The
  // sheet's content div is registered here as a portal target.
  const [mobileToolbarSlot, setMobileToolbarSlot] = React.useState(null);
  const isDesktopLayout = windowWidth >= 768 && !isLandscapeMobile && !isWebView;
  const toolbarMount = isDesktopLayout ? toolbarSlot : mobileToolbarSlot;

  /* Suppress the mobile virtual keyboard while the formatting sheet
     is open. The user wants to long-press to select text and apply
     toolbar formatting without the keyboard popping up over the
     sheet. Setting inputmode="none" on the ProseMirror DOM element
     tells the OS not to raise the keyboard on focus; we also blur
     any active editor so an already-open keyboard dismisses. The
     attribute is restored when the sheet closes so plain typing
     works again. Desktop is unaffected. */
  React.useEffect(() => {
    if (isDesktopLayout) return undefined;
    if (!showModalFmt) return undefined;
    const editors = Array.from(
      modalScrollRef.current?.querySelectorAll(".rt-editor-content") || [],
    );
    if (!editors.length) return undefined;
    const previous = editors.map((el) => el.getAttribute("inputmode"));
    editors.forEach((el) => {
      el.setAttribute("inputmode", "none");
      if (document.activeElement === el) el.blur();
    });
    return () => {
      editors.forEach((el, i) => {
        if (previous[i] == null) el.removeAttribute("inputmode");
        else el.setAttribute("inputmode", previous[i]);
      });
    };
  }, [showModalFmt, isDesktopLayout, viewMode, mType, modalScrollRef]);

  /* Set draw mode when modal opens (reset to view, or honour initialDrawMode) */
  React.useEffect(() => {
    if (open) {
      if (initialDrawMode) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- resets draw mode on open/note switch and consumes the one-shot initialDrawMode in the same pass
        setDrawMode(initialDrawMode);
        if (onConsumeInitialDrawMode) onConsumeInitialDrawMode();
      } else {
        setDrawMode("view");
      }
    }
  }, [open, activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Sync PWA / Android status bar color with note color.
     No cleanup function — avoids the cleanup→default→effect→noteColor race
     that caused a flash on Android WebView. The default is set explicitly
     when `open` becomes false.

     Skip entirely while CollaborationModal is open: it renders on top of
     this modal and owns the bar itself meanwhile (own effect below it in
     the tree, so it always applies first — this one would otherwise fire
     right after on the same `dark` change and stomp its color). Listing
     `collaborationModalOpen` as a dep is what makes this effect re-run
     the moment that modal closes, putting the note's color back. */
  React.useEffect(() => {
    if (collaborationModalOpen) return;
    if (!open) {
      window.__noteModalOpen = false;
      setThemeColor(currentStatusBarColor());
      return;
    }
    window.__noteModalOpen = true;
    setThemeColor(toHex(modalBgFor(mColor, dark)));
  }, [open, mColor, dark, collaborationModalOpen]);

  /* Intercept Ctrl+Z/Y at the modal level for title-only undo.
   *
   * For the text-note body, the rich editor owns its own history and
   * keyboard shortcuts (bold/italic/strike/code/headings/lists/link/quote
   * all come from Tiptap's StarterKit keymaps). We deliberately skip those
   * here to avoid double-handling. The modal-level Ctrl+Z still works for
   * checklist/draw note title changes and anywhere outside a contenteditable.
   */
  const handleModalKeyDown = React.useCallback(
    (e) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      if (!isCtrl) return;
      const shift = e.shiftKey;
      const alt = e.altKey;

      // If the keystroke originated inside a Tiptap contenteditable we bail
      // out: the editor handles formatting and undo natively.
      const active = document.activeElement;
      if (active && active.isContentEditable) return;

      if (e.code === "KeyZ" && !shift && !alt) {
        e.preventDefault();
        undo();
        return;
      }
      if ((e.code === "KeyZ" && shift && !alt) || (e.code === "KeyY" && !shift && !alt)) {
        e.preventDefault();
        redo();
        return;
      }
    },
    [undo, redo],
  );

  // Force mobile layout when running inside Android WebView (tablets)
  const mobileLayout = noteModalFillsScreen(windowWidth, isLandscapeMobile, isWebView);

  // Full screen, the open note hides the notes: once it has come in, until it
  // starts leaving, they are left out of rendering (html[data-gk-page-covered]).
  const [cameIn, setCameIn] = React.useState(false);
  if (!open && cameIn) setCameIn(false);
  useRootFlag("data-gk-page-covered", mobileLayout && open && cameIn && !isModalClosing);

  // The page behind stays still while the note is open, its scrollbar's
  // width made up for where scrollbars take room. Full screen, only while the
  // note covers it: locking or freeing the page's scroll has the browser
  // redraw what lies under the note, which added to the note's own drawing
  // as it came in, and is done with the notes coming back before it leaves.
  const pageLocked = open && (mobileLayout ? cameIn && !isModalClosing : true);
  React.useEffect(() => {
    if (!pageLocked) return undefined;
    // Touch screens draw scrollbars over the page: nothing to make up for,
    // and measuring would lay the page out while the note opens.
    const scrollbarW = window.matchMedia?.("(pointer: coarse)").matches
      ? 0
      : window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarW > 0) document.body.style.paddingRight = `${scrollbarW}px`;
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [pageLocked]);

  // Its entrance waits until the note is drawn: laying it out and painting
  // it the first time takes long (most of all on a cold start, or with fonts
  // and emoji drawn for the first time), and an animation started with it
  // stuttered through that drawing. The note is drawn while held (nearly
  // transparent, see modalAnimations.js), and the hold ends once frames
  // come on time again, or after ENTRANCE_HOLD_MAX_MS.
  const scrimRef = React.useRef(null);
  // Debug builds of the Android app: logs how smoothly the note opens and
  // switches between reading and editing.
  React.useLayoutEffect(() => {
    if (open) perfCapture(`note ${viewMode ? "view" : "edit"}`);
  }, [open, viewMode]);
  React.useLayoutEffect(() => {
    const scrim = scrimRef.current;
    if (!open || !scrim) return undefined;
    scrim.setAttribute("data-entrance-waiting", "");
    let frames = 0;
    let last = 0;
    let started = 0;
    let onTime = 0;
    const wait = (now) => {
      frames += 1;
      if (!started) started = now;
      // The drawing only starts a frame or two after the note is laid out.
      onTime = frames > 2 && now - last < ENTRANCE_ON_TIME_MS ? onTime + 1 : 0;
      last = now;
      if (onTime >= 2 || now - started > ENTRANCE_HOLD_MAX_MS) scrim.removeAttribute("data-entrance-waiting");
      else frame = requestAnimationFrame(wait);
    };
    let frame = requestAnimationFrame(wait);
    return () => cancelAnimationFrame(frame);
  }, [open]);

  /* Android navigation bar: on the mobile layout it sits right under the
     footer, so it takes the footer's own colour (its translucent tint over
     the note's background) rather than the note's; handed back to the
     theme colour once the note closes. */
  const footerRef = React.useRef(null);
  const keyboardManaged = isWebView || (mobileLayout && "virtualKeyboard" in navigator);
  useVirtualKeyboardBridge(keyboardManaged && !isWebView && !!open);
  useNoteKeyboardLayout(keyboardManaged && !!open, modalScrollRef, footerRef);
  // Only the instance that coloured the bar hands it back, so a closed side
  // note never clears the colour the other one set.
  const navBarColoredRef = React.useRef(false);
  React.useEffect(() => {
    if (!open || !mobileLayout) {
      if (navBarColoredRef.current) setNavBarColor(null);
      navBarColoredRef.current = false;
      return;
    }
    if (!footerRef.current) return undefined;
    // Read once the note's first frame is out: earlier, the footer's style
    // would be worked out on the spot, in the middle of the note opening.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (!footerRef.current) return;
        setNavBarColor(compositeOver(getComputedStyle(footerRef.current).backgroundColor, modalBgFor(mColor, dark)));
        navBarColoredRef.current = true;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, mobileLayout, mColor, dark]);

  // Per-note AI side panel.
  //   - Desktop layout (≥1024px non-mobile): the panel sits beside the
  //     modal as a flex sibling, animating width.
  //   - Mobile / narrow layout: the panel becomes a full-screen overlay
  //     that slides in over the modal from the right.
  const noteAiSidebarLayout = !mobileLayout && windowWidth >= 1024;
  // Audio notes deliberately don't expose the AI chat panel — there's
  // nothing meaningful to ask about a raw audio blob, and the kebab/header
  // entries shouldn't appear there at all.
  const noteAiAvailable = aiAssistantEnabled && !isDrawEdit && !isAudio;
  const noteAiPanelVisible = noteAiAvailable && noteAiOpen && !isModalClosing;

  // Adaptive AI-panel width — fills whatever horizontal space is left
  // over after the modal claims its full max-w-4xl (≈ 896 px) plus a
  // small gutter on each side. Capped at MODAL_WIDTH so the panel
  // never grows wider than the note itself: on very large monitors the
  // pair stays a coherent reading width and lets the page background
  // fill the unused sides. Lower bound of 360 px keeps the panel
  // usable on the tightest screens where it's still rendered.
  const SIDE_GUTTER = 16;
  const MODAL_GAP = 8;
  const MODAL_WIDTH = 896; // Tailwind max-w-4xl in px
  // Always compute the target width when AI is available — the wrapper div
  // animates between 0 and this value regardless of noteAiPanelVisible, so
  // we need a stable target even while the panel is collapsed.
  // In SBS mode the panel takes the OPPOSITE pane's slot, so its width
  // matches the SBS pane width via a CSS variable. The browser still
  // resolves it to a concrete px value, so the wrapper width transition
  // (0 ↔ var(--sbs-pane-w)) animates as expected.
  const aiPanelWidth = (splitMode && noteAiSidebarLayout)
    ? "var(--sbs-pane-w)"
    : noteAiSidebarLayout
    ? Math.min(MODAL_WIDTH, Math.max(360, windowWidth - MODAL_WIDTH - SIDE_GUTTER * 2 - MODAL_GAP))
    : 360;

  // Mirror of the open animation — when noteAiPanelVisible flips false,
  // we keep the panel mounted briefly so the inner push-back animation
  // can play before the wrapper width collapses. The "closing" class on
  // the wrapper switches the width transition to a delayed variant so
  // the panel content gets time to slide back behind the note before
  // the wrapper starts shrinking.
  //
  // We compute `startingClose` synchronously during render (via a ref)
  // so the closing class is applied in the SAME paint where width drops
  // to 0 — otherwise the browser would apply the no-delay transition
  // first and the panel would never get to animate out.
  //
  // Skipped entirely when the whole modal is closing (isModalClosing) —
  // in that case the modal's own close animation handles the disappearance.
  const [aiClosing, setAiClosing] = React.useState(false);
  const aiCloseTimerRef = React.useRef(null);
  const prevAiVisibleRef = React.useRef(false);
  const startingAiClose =
    // eslint-disable-next-line react-hooks/refs -- previous visibility read during render on purpose so the closing class lands in the same paint (see above)
    prevAiVisibleRef.current && !noteAiPanelVisible && !isModalClosing;
  const isAiClosing = startingAiClose || aiClosing;
  React.useEffect(() => {
    prevAiVisibleRef.current = noteAiPanelVisible;
    if (startingAiClose) {
      if (aiCloseTimerRef.current) clearTimeout(aiCloseTimerRef.current);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- latches the closing state for the 620 ms timer once the render-time close is detected
      setAiClosing(true);
      aiCloseTimerRef.current = setTimeout(() => {
        setAiClosing(false);
        aiCloseTimerRef.current = null;
      }, 620);
    } else if (noteAiPanelVisible && aiClosing) {
      if (aiCloseTimerRef.current) {
        clearTimeout(aiCloseTimerRef.current);
        aiCloseTimerRef.current = null;
      }
      setAiClosing(false);
    }
  }, [noteAiPanelVisible, startingAiClose, aiClosing]);
  React.useEffect(
    () => () => {
      if (aiCloseTimerRef.current) clearTimeout(aiCloseTimerRef.current);
    },
    [],
  );

  if (!open && !isModalClosing) return null;

  // Shared by the sidebar panel (desktop) and the full-screen overlay.
  const noteAiPanelProps = {
    dark,
    mColor,
    open: noteAiPanelVisible,
    messages: noteAiMessages || [],
    loading: !!noteAiLoading,
    error: noteAiError,
    saved: !!noteAiSaved,
    canSave: !!noteAiCanSave,
    onSend: onSendNoteAiMessage,
    onStop: onStopNoteAi,
    onClose: onCloseNoteAi,
    onSave: onSaveNoteAi,
    onReset: onResetNoteAi,
  };

  return (
    <>
      <div
        ref={scrimRef}
        className={`modal-scrim note-scrim-anim${mobileLayout && !splitMode ? ' note-scrim-anim--full' : ''}${isModalClosing ? ' closing' : ''} fixed inset-0 ${mobileLayout ? 'bg-black' : 'bg-black/40 max-sm:bg-black'} z-40 flex items-center justify-center ${noteAiSidebarLayout && noteAiAvailable ? 'gap-2' : ''} overscroll-contain`}
        data-split-mode={splitMode ? "true" : undefined}
        data-split-side={splitMode ? splitSide : undefined}
        data-split-closing={splitClosing ? "true" : undefined}
        data-ai-panel-side={splitMode ? aiPanelSide : undefined}
        data-sbs-opposite-hidden={sbsOppositeHidden ? "true" : undefined}
        style={mobileLayout && !keyboardManaged
          ? { top: 'calc(-1 * var(--keyboard-pan))', bottom: 'var(--keyboard-pan)' }
          : undefined}
        onMouseDown={(e) => {
          // In SBS mode the right-scrim is pointer-events:none, so this
          // handler only fires on the left (backdrop) scrim. Track the
          // click start so a drag doesn't accidentally dismiss.
          scrimClickStartRef.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (!scrimClickStartRef.current || e.target !== e.currentTarget) {
            scrimClickStartRef.current = false;
            return;
          }
          scrimClickStartRef.current = false;
          if (splitMode && onScrimClose) {
            onScrimClose(); // close both panes
          } else if (!splitMode) {
            closeModal();
          }
        }}
      >
        <div
          data-keyboard-managed={keyboardManaged ? "" : undefined}
          className={`note-modal-anim${mobileLayout && !splitMode ? ' note-modal-anim--full' : ''}${isModalClosing ? ' closing' : ''}${handoffNoTransition ? ' note-modal-anim--sbs-handoff' : ''}${suppressOpenReplay ? ' note-modal-anim--sbs-suppress-open-replay' : ''} glass-card rounded-none shadow-none w-full max-w-none ${
            mobileLayout ? ''
            : isDrawEdit ? 'sm:w-screen sm:max-w-none sm:h-screen sm:!rounded-none'
            : isAudio ? 'sm:w-[92%] sm:max-w-2xl sm:h-[80vh] sm:rounded-2xl'
            : 'sm:w-11/12 sm:max-w-3xl lg:max-w-4xl sm:h-[95vh] sm:rounded-xl'
          }${drawTransition === 'entering' ? ' draw-expand' : drawTransition === 'leaving' ? ' draw-collapse' : ''} flex flex-col relative overflow-hidden`}
          style={{
            backgroundColor: modalBgFor(mColor, dark),
            height: mobileLayout ? '100dvh' : undefined,
            // Full screen, the card's frame would only be a hairline on the edges.
            border: mobileLayout ? 'none' : undefined,
            paddingTop: mobileLayout ? 'var(--safe-top)' : undefined,
            paddingLeft: mobileLayout && !edgeToEdgeLandscape ? 'var(--safe-left)' : undefined,
            paddingRight: mobileLayout ? 'var(--safe-right)' : undefined,
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && e.animationName.startsWith("noteModalIn")) setCameIn(true);
          }}
          onKeyDown={handleModalKeyDown}
          {...fileDropHandlers}
        >
          {dragDepth > 0 && (
            <div className="gk-attachment-drop" style={{ backgroundColor: modalBgFor(mColor, dark) }}>
              <TI.Paperclip className="tabler-icon" />
              {t("dropFilesToAttach")}
            </div>
          )}
          {/* Scroll container */}
          <div
            ref={modalScrollRef}
            data-modal-scroll
            onClick={focusEditorFromBlankArea}
            className={`relative flex-1 min-h-0 mobile-hide-scrollbar modal-scroll-themed ${isDrawEdit ? 'flex flex-col overflow-hidden' : isAudio ? 'flex flex-col overflow-hidden' : 'overflow-y-auto overflow-x-auto'}`}
            style={(() => {
              const sc = scrollColorsFor(mColor, dark);
              const noteColorBtn = (!dark && (!mColor || mColor === "default"))
                ? "#a78bfa"
                : solid(bgFor(mColor, dark));
              const noteColorOpaque = typeof noteColorBtn === "string" ? noteColorBtn.replace(/,\s*[\d.]+\)$/, ', 1)') : noteColorBtn;
              // --audio-accent is a high-contrast variant of the note color
              // for the audio player. Using --note-color directly produced
              // play buttons that blended into the modal background in dark
              // mode (note color == modal bg).
              const audioAccent = audioAccentColor(mColor, dark);
              return {
                '--sb-thumb': sc.thumb,
                '--sb-track': sc.track,
                '--note-color': noteColorBtn,
                '--note-color-opaque': noteColorOpaque,
                '--audio-accent': audioAccent,
                backgroundColor: 'inherit',
              };
            })()}
          >
            <ModalHeader
              dark={dark}
              mColor={mColor}
              mTitle={mTitle}
              setMTitle={setMTitle}
              mType={mType}
              viewMode={effViewMode}
              isDesktop={isDesktopLayout}
              isWebView={isWebView}
              // pin
              onTogglePin={togglePin}
              activeId={activeId}
              notes={notes}
              tagFilter={tagFilter}
              // close
              onClose={closeModal}
              // save
              modalHasChanges={modalHasChanges}
              savingModal={savingModal}
              onSave={saveModal}
              // drawing
              drawMode={drawMode}
              drawToolbarMount={setDrawToolbarEl}
              toolbarSlotRef={setToolbarSlot}
              titleInputRef={modalTitleInputRef}
              autoFocusTitle={!activeNoteObj && !mTitle && newNoteFocus === "title" && (mType === "text" || mType === "checklist")}
              // AI toggle in the header (mobile/non-sidebar only)
              noteAiAvailable={noteAiAvailable}
              noteAiSidebarLayout={noteAiSidebarLayout}
              noteAiOpen={noteAiOpen}
              noteAiHasBeenOpened={noteAiHasBeenOpened}
              noteAiHasMessages={(noteAiMessages || []).length > 0}
              onOpenNoteAi={onOpenNoteAi}
              onHideNoteAi={onHideNoteAi}
              // keyboard: Tab from title → body, skipping the toolbar buttons
              onTitleTab={() => {
                if (mType === "checklist") {
                  const first = document.querySelector(
                    '[data-checklist-list] textarea, [data-checklist-list] input[type="text"]'
                  );
                  if (first) first.focus();
                  return;
                }
                // Text / draw note body is the Tiptap editor — focus
                // it via its imperative API. Falls back to the legacy
                // textarea ref if the editor isn't ready yet.
                const ed = richEditorRef.current;
                if (ed && typeof ed.commands?.focus === "function") {
                  ed.commands.focus("end", { scrollIntoView: false });
                  return;
                }
                mBodyRef.current?.focus();
              }}
            />

            {!isDrawEdit && (
              /* Content images only — the optional note icon (logo
                 badge) lives in mImages with role:"icon" and is
                 managed exclusively through the footer "Image"
                 sub-menu, never as an inline modal block. */
              <ModalImagesGrid
                images={getContentImages(mImages)}
                onOpenViewer={openImageViewer}
                onRemoveImage={(id) => setMImages((prev) => prev.filter((x) => x.id !== id))}
                canRemove={mType === "checklist" || !viewMode}
              />
            )}

            <OfflineCollabBanner visible={isCollaborativeNote(activeId) && syncState === "offline"} />
            <FederationReadOnlyBanner info={fedInfo} />

            {/* Content area */}
            <NoteModalBody
              key={bodyKey}
              fadeIn={shownBody.switched}
              mType={mType}
              isDrawEdit={isDrawEdit}
              isDrawView={isDrawView}
              isAudio={isAudio}
              viewMode={viewMode}
              noteReadOnly={noteReadOnly}
              readModeEnabled={readModeEnabled}
              dark={dark}
              activeId={activeId}
              noteId={activeNoteObj?.id}
              onClick={onModalBodyClick}
              mTitle={mTitle}
              mBody={mBody}
              setMBody={setMBody}
              noteViewRef={noteViewRef}
              richEditorRef={richEditorRef}
              focusModalTitle={focusModalTitle}
              toolbarMount={toolbarMount}
              editorToolbarMode={editorToolbarMode}
              pasteMode={pasteMode}
              newNoteFocus={newNoteFocus}
              mItems={mItems}
              setMItems={setMItems}
              syncChecklistItems={syncChecklistItems}
              checklistInsertPosition={checklistInsertPosition}
              checklistRemoveSectionBehavior={checklistRemoveSectionBehavior}
              drawMode={drawMode}
              setDrawMode={setDrawMode}
              mDrawingData={mDrawingData}
              setMDrawingData={setMDrawingData}
              drawToolbarEl={drawToolbarEl}
              editedStamp={editedStamp}
              modalScrollable={modalScrollable}
              attachments={!isDrawEdit && (
                <ModalAttachments
                  attachments={noteAttachments.attachments}
                  onOpen={noteAttachments.open}
                  onDownload={noteAttachments.download}
                  onRemove={noteAttachments.remove}
                  onCancel={noteAttachments.cancel}
                  onRetry={noteAttachments.retry}
                />
              )}
            />

            {/* Absolute Edited stamp: only when NOT scrollable (hidden in
                draw edit mode and for audio notes: those use the inline
                stamp of NoteModalBody so it doesn't overlap body content). */}
            {editedStamp && !modalScrollable && !isAudio && !isDrawEdit && (
              <NoteEditedStamp
                editedStamp={editedStamp}
                activeId={activeId}
                className="absolute bottom-3 right-4 text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1.5"
                labelClassName="pointer-events-none"
              />
            )}
          </div>

          {/* Mobile-only formatting bottom sheet: hosts the rich-text
              toolbar through a portal. keepMounted so the toolbar keeps
              its target while the sheet is closed. Only relevant for text
              notes (and the inline text body of draw notes) in edit mode. */}
          {!isDesktopLayout && mType !== "checklist" && !viewMode && !(mType === 'draw' && drawMode === 'draw') && (
            <Sheet
              open={showModalFmt}
              onClose={() => setShowModalFmt(false)}
              title={t("formatting")}
              background={modalBgFor(mColor, dark)}
              keepMounted
            >
              <div ref={setMobileToolbarSlot} className="mobile-fmt-sheet-content" />
            </Sheet>
          )}

          <ModalFooter
            dark={dark}
            saveState={saveState}
            onTogglePin={togglePin}
            // Mobile: the footer's own surface runs down under the navigation
            // bar (its inset becomes the footer's bottom padding), so the bar
            // shows the footer's colour rather than the note's behind it.
            reserveNavBar={mobileLayout}
            keyboardManaged={keyboardManaged}
            rootRef={footerRef}
            addAttachments={noteAttachments.addFiles}
            isDesktop={isDesktopLayout}
            // tags
            mTagList={mTagList}
            setMTagList={setMTagList}
            tagInput={tagInput}
            setTagInput={setTagInput}
            modalTagFocused={modalTagFocused}
            setModalTagFocused={setModalTagFocused}
            modalTagInputRef={modalTagInputRef}
            modalTagBtnRef={modalTagBtnRef}
            suppressTagBlurRef={suppressTagBlurRef}
            tagsWithCounts={tagsWithCounts}
            addTags={addTags}
            handleTagKeyDown={handleTagKeyDown}
            handleTagBlur={handleTagBlur}
            handleTagPaste={handleTagPaste}
            // color
            mColor={mColor}
            setMColor={setMColor}
            modalColorBtnRef={modalColorBtnRef}
            showModalColorPop={showModalColorPop}
            setShowModalColorPop={setShowModalColorPop}
            // images
            modalFileRef={modalFileRef}
            addImagesToState={addImagesToState}
            setMImages={setMImages}
            modalIconFileRef={modalIconFileRef}
            setNoteIconFromFile={setNoteIconFromFile}
            removeNoteIcon={removeNoteIcon}
            noteIcon={noteIcon}
            onPickIcon={onPickIcon}
            logoLibrary={logoLibrary}
            deleteLogoFromLibrary={deleteLogoFromLibrary}
            // collaboration
            onOpenCollaboration={async () => {
              setCollaborationModalOpen(true);
              if (activeId) {
                await loadCollaboratorsForAddModal(activeId);
              }
            }}
            // formatting (mobile)
            modalFmtBtnRef={modalFmtBtnRef}
            showModalFmt={showModalFmt}
            setShowModalFmt={setShowModalFmt}
            // view/edit toggle
            mType={mType}
            viewMode={viewMode}
            readModeEnabled={readModeEnabled}
            readOnlyBadge={accessReadOnly && !fedReadOnly}
            onToggleViewMode={() => {
              setViewMode((v) => !v);
              setShowModalFmt(false);
            }}
            // drawing mode toggle
            drawMode={drawMode}
            onToggleDrawMode={() => setDrawMode((m) => m === "view" ? "draw" : "view")}
            onExitDrawToView={() => { setDrawMode("view"); setViewMode(readModeEnabled); }}
            modalScrollRef={modalScrollRef}
            modalScrollAnchorRef={modalScrollAnchorRef}
            // actions
            activeId={activeId}
            notes={notes}
            tagFilter={tagFilter}
            activeNoteObj={activeNoteObj}
            addModalCollaborators={addModalCollaborators}
            currentUser={currentUser}
            onDownloadNote={handleDownloadNote}
            onRestoreFromTrash={restoreFromTrash}
            onArchiveNote={handleArchiveNote}
            onSetReminder={onSetReminder}
            reminderPopOpen={reminderPopOpen}
            setReminderPopOpen={setReminderPopOpen}
            reminderTimeChips={reminderTimeChips}
            onReminderTimeChipsChange={onReminderTimeChipsChange}
            onOpenConfirmDelete={() => setConfirmDeleteOpen(true)}
            modalKebabOpen={modalKebabOpen}
            setModalKebabOpen={setModalKebabOpen}
            imageMenuOpen={imageMenuOpen}
            setImageMenuOpen={setImageMenuOpen}
            logoPickerOpen={logoPickerOpen}
            setLogoPickerOpen={setLogoPickerOpen}
            undo={undo}
            redo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
            onConvertNoteType={onConvertNoteType}
            onDuplicateNote={onDuplicateNote}
            // Per-note AI chat — kebab entry only when the panel is
            // available on this viewport (desktop ≥ 1024 px) and the user
            // has the AI assistant turned on.
            noteAiAvailable={noteAiAvailable}
            onOpenNoteAi={onOpenNoteAi}
          />

          <ConfirmDeleteDialog
            open={confirmDeleteOpen}
            isTrashed={tagFilter === "TRASHED"}
            collabOwner={
              tagFilter !== "TRASHED"
              && activeNoteObj?.user_id === currentUser?.id
              && (activeNoteObj?.collaborators?.length || 0) > 0
            }
            onClose={() => setConfirmDeleteOpen(false)}
            onConfirm={async (mode) => {
              setConfirmDeleteOpen(false);
              await deleteModal(mode);
            }}
          />

          <CollaborationModal
            open={collaborationModalOpen}
            dark={dark}
            activeId={activeId}
            notes={notes}
            currentUser={currentUser}
            addModalCollaborators={addModalCollaborators}
            offline={syncState === "offline"}
            onClose={() => setCollaborationModalOpen(false)}
            onAddCollaborators={addCollaboratorsBatch}
            availableUsers={availableUsers}
            availableLoading={availableLoading}
            onRemoveCollaborator={removeCollaborator}
            onSetCollaboratorAccess={setCollaboratorAccess}
            asSheet={!isDesktopLayout}
            sheetBackground={modalBgFor(mColor, dark)}
          />
        </div>
        {/* Per-note AI panel — wrapped in a width-animating div so the
            modal slides left/right smoothly via flex reflow. On open,
            the wrapper expands 0→target while the panel content pushes
            out from behind the note. On close, the panel content slides
            back behind the note first, then the wrapper collapses to 0.
            The .closing class adds a transition-delay so the wrapper
            shrink waits for the panel push-back. */}
        {noteAiAvailable && noteAiSidebarLayout && (
          <div
            className={`note-ai-panel-wrapper${isAiClosing ? " closing" : ""}`}
            style={{
              width: noteAiPanelVisible ? aiPanelWidth : 0,
              flexShrink: 0,
              overflow: "hidden",
              height: "95vh",
            }}
          >
            {(noteAiPanelVisible || isAiClosing) && (
              <NoteAiChatPanel {...noteAiPanelProps} />
            )}
          </div>
        )}
      </div>
      {/* Mobile / narrow-layout AI panel — full-screen overlay that
          slides in from the right above the modal scrim. Mounted as a
          sibling to the scrim so its z-index can sit above the modal
          without fighting the scrim's flex layout. */}
      {noteAiAvailable && !noteAiSidebarLayout && (noteAiPanelVisible || isAiClosing) && (
        <div
          className={`note-ai-panel-mobile fixed inset-0 z-50${isAiClosing ? " closing" : ""}`}
          style={{
            backgroundColor: modalBgFor(mColor, dark),
            top: 'calc(-1 * var(--keyboard-pan))',
            height: '100dvh',
            paddingTop: 'var(--safe-top)',
            paddingBottom: 'max(0px, var(--safe-bottom) - var(--keyboard-inset))',
            paddingLeft: 'var(--safe-left)',
            paddingRight: 'var(--safe-right)',
          }}
        >
          <NoteAiChatPanel {...noteAiPanelProps} isMobile onHide={onHideNoteAi} />
        </div>
      )}

      {/* Fullscreen Image Viewer — content images only; the icon is
          intentionally hidden from the viewer and never indexable. */}
      {(() => {
        const viewerImages = attachmentPreview ? [attachmentPreview] : getContentImages(mImages);
        if (!imgViewOpen || viewerImages.length === 0) return null;
        return (
          <FullscreenImageViewer
            images={viewerImages}
            currentIndex={Math.min(imgViewIndex, viewerImages.length - 1)}
            dark={dark}
            onClose={closeImageViewer}
            onNext={nextImage}
            onPrev={prevImage}
            mobileNavVisible={mobileNavVisible}
            onResetMobileNav={resetMobileNav}
            canRemove={!attachmentPreview && (mType === "checklist" || !viewMode)}
            onRemoveImage={(id) => setMImages((prev) => prev.filter((x) => x.id !== id))}
            onDownload={attachmentPreview ? () => noteAttachments.download(attachmentPreview.attachment) : undefined}
          />
        );
      })()}
    </>
  );
}

