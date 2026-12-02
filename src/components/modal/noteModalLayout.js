// The note modal fills the screen on phones, in a short landscape window and
// in the Android app (tablets included); elsewhere it is a centred card.
export const noteModalFillsScreen = (windowWidth, isLandscapeMobile, isWebView) =>
  windowWidth < 640 || isLandscapeMobile || isWebView;

// Full screen, the notes behind come back this long before the note starts
// leaving (the stylesheet delays its closing animation as much): drawn back
// during the fade, they made it stutter on a phone.
export const NOTE_UNCOVER_MS = 50;
