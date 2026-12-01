# 📋 Changelog

## 🚀 v2.8.0 (2026-11-19)

Headline features: **file attachments** on notes, with a **ZIP backup** that carries them, and **drag-and-drop reordering** that moves the other cards live, as in Google Keep, without shuffling the rest of the grid. Also: update **channels** with validated betas, an open note that follows the **phone keyboard** smoothly, and a round of sync fixes for text that could come back or disappear while typing.

### ➕ Added
- 📎 **File attachments** (issue #30): attach any file to a note (PDF, documents, archives, anything) from the **Attach** button of the note footer. Files are kept on your server, in their own folder beside the database, encrypted at rest when encryption is on, shared with collaborators and across federated servers, and queued while offline. They are sent in small pieces that resume after a cut connection and pass a reverse proxy's request size limit. Images, PDFs and text open in place, the rest downloads; the Android app opens them with the phone's apps. The size limit per file is set in Admin → *Attachments* (100 MB by default).
- 📦 **Backup with attachments**: *Export all notes* now builds a ZIP archive with the notes and every attached file. A switch, remembered on the device, keeps the plain JSON export without files. *Import notes* reads the ZIP as well as the JSON, and importing the same backup twice duplicates neither notes nor files.
- ✋ **Live drag-and-drop reordering**: hold a card (mouse, or a finger after a long press) and the other cards glide out of its way while you move it. In its own column the card slides between the others; over a card of another column the two trade places, and every other card keeps its column. The page scrolls when the card is held near an edge, and Escape cancels.
- ☑️ **Checklist suggestions** (issue #33): typing an item suggests the note's checked items starting with the same word; picking one unchecks it instead of adding a duplicate, its sub-items included.
- 🔐 **Sign in with the instance's provider in one click** (issue #31): with the *instance's provider only* single sign-on policy, the login button goes straight to the provider, without asking for an email first.
- 🧪 **Update channels**: Admin → server version offers *Stable* or *Beta*. Betas are published only once their tests and a rollback test against the stable release pass. Entering the beta backs the database up first, and leaving it offers only what is safe: going back now, restoring the pre-beta backup, or waiting for the next release. A *Check now* button asks GitHub for updates at once, and the changelog only opens after an update to a stable release.
- 💾 **Database safety on updates**: a copy of the database is taken whenever a different version opens it (the last five are kept), a version refuses to start on a database written in a newer format, and an update that fails puts the previous database back along with the previous version. On a native install, the new version must also stay up for 15 seconds after its restart: one that starts and then keeps crashing is rolled back the same way.
- 🔒 **Self-signed certificates in the Android app** (1.6.0): a server whose certificate Android does not recognise, a self-signed one typically, now shows its fingerprint at connection; once trusted, the app, its reminders, attachments and downloads use that exact certificate for that server. If the server's certificate changes, the app goes back to the connection screen to show the new one.
- 📺 **QR code sign-in on TV**: as on desktop, the TV sign-in shows a QR code that a signed-in phone scans, so no password has to be typed with a remote.
- ⌨️ **An open note follows the phone keyboard** (Android app and installed web app): the note slides up and down with the keyboard, as in Google Keep, and the home screen no longer shows behind it when the keyboard closes.
- 💾 **Export without the server**: when the server cannot be reached, *Export all notes* saves the notes kept on the device instead of failing, in the same JSON format as the server's export (which the import reads back). The attached files are left out, as they stay on the server, and a message says so.

### 🔄 Changed
- 💾 **Choose where backups go in the Android app** (1.6.0): *Export all notes* opens the phone's file picker to choose the folder and the name, instead of saving to Downloads straight away. Attachments and images saved from a note still go to Downloads. Where the device has no file picker, the backup goes to Downloads as before.
- 📺 **Android TV welcome page in tiles** (1.6.0): the permissions sit side by side across the screen, all of them visible at once, instead of a list to scroll down.
- 🧩 **Tighter notes grid**: each note now goes into the shortest column, so a column of long notes no longer leaves a hole beside it. The first time, some notes may sit in a different spot than before; their order is unchanged.
- 🎨 **Redesigned note footer menus** (desktop): *Color* shows each color with its name, the chosen one turning into a rounded square; *Attach* and *More options* open as panels of tiles tinted with the note's color, *Attach* turning to the logo library in the same panel, with a way back; *Tags* is a frosted panel with the note's tags on top. On phones the color sheet takes the same swatches.
- 📎 The note footer's **Image** button is now **Attach**, with a paperclip, and attached files sit at the bottom of the note.
- 🔁 **Converting between text and checklist** keeps ticks, sections (as headings) and sub-items, both ways.
- 📝 **Touching lists of the same kind merge into one** (issue #35): deleting the empty line between two numbered lists gives one list numbered on, as in Word.
- 📦 Every `npm audit` advisory is cleared, and the editor uses Tiptap's own text style again.

### 🐛 Fixed
- 🖱️ **Tooltips go away on a click** (desktop): the tooltip of a button, *More options* in a note for instance, stayed on screen after the click, over the menu it had just opened. It now goes away on the click, and comes back only once the pointer has left the button and returned.
- 🖱️ **No more jump to the bottom of a long note when deleting** (desktop): a click in the margin beside a line put the caret at the very end of the note, out of sight, so the next Backspace erased the note's last character and scrolled down to it. The click now places the caret on that line, and a selection made with the mouse and released in the margin stays selected. A change arriving from another device while the note is open no longer moves the caret either: only the changed part is replaced, and Ctrl+Z leaves it alone.
- 🔙 **Back on the sign-in screens** (Android app, PWA): from the password of a profile, the manual sign-in form, the QR code, *Create an account* or the forgotten password page, the back button returns to the previous screen instead of closing the app.
- 📱 **The sign-in page keeps clear of the navigation bar with a large system font**: its margins tighten when the room runs out, so the profile picker fits above the bar; a taller screen (password, manual sign-in) scrolls down to its footer.
- 📱 **No more blank screen when the server does not answer** (Android app 1.6.0): opened away from home on a server set up with its local address, the app stayed on an empty screen for more than a minute, then on a bare error page. After a few seconds it now shows the server screen with the address filled in and a short explanation, to try again or enter another address. Where the app works offline, it still opens offline.
- 📱 **Android app edge-to-edge everywhere for new installs** (1.6.0): a new install of the app has the portrait edge-to-edge option on, so the notes draw behind the status and navigation bars like the welcome screens; an app updated from an earlier version keeps the option as it was. Sign-in, account creation and instance unlock always draw edge-to-edge.
- ✨ **Signing in and out flow smoothly**: the sign-in page rises in once what it shows is known (no more card jumping as the passkey button or account creation arrive), lifts away when signing in while the notes come down into place, and the notes fade out on signing out. Picking an account on the sign-in page, going back to the accounts or to another account changes the card smoothly: its height follows, the new step rises in and the subtitle folds away. Placeholder cards stand in while the first notes load, instead of a "No notes yet" flash then "Loading notes...". The page's styles apply before its first frame, so it no longer shows unstyled for a moment.
- 🔐 **Signing in with the provider in the Android app no longer flickers** (1.6.0): coming back from the provider, the app reloaded the whole page with its answer, so the sign-in page blanked out, came in again, then left for the notes, with a scrollbar flashing on the way. The answer now goes to the open page, which goes straight on to the notes; an error shows on the sign-in card where it stands. The provider button no longer flickers on a tap: its label stays, its icon turns into a spinner until the provider answers.
- 📱 **No more white frames when the Android app opens** (1.6.0): its launch screen, its window and the page share the same backdrop, and the page starts in the dark theme straight away when the phone is dark.
- 📱 **New tag drawer on phones**: on touch screens the drawer takes the look of Material 3's navigation drawer, in the app's colours: it runs up under the status bar with rounded outer corners, its entries are tall rounded rows with the brand gradient on the current one, the fixed views get coloured icons, and the tags follow under a divider and their own heading. The sidebar of wide screens is unchanged.
- 📱 **Notes open, switch to editing and take typing more lightly on phones**: a note no longer pops in or flashes dark on a cold start, its entrance now waiting for its first frame; opening it no longer makes the page lay itself out several times over (window size, title height, scroll check, bar colours read on the spot); closed panels no longer redraw with every change in the app; and typing no longer rebuilds the hidden reading view of the note at every key. In the Android app (1.6.0), the screen insets are only sent to the page when they change. Right after start, the app also renders a text note and a checklist once out of sight, read and edited, so the first note opened no longer runs that code for the first time.
- 💾 **Restoring a backup no longer duplicates notes nor moves pins**: re-importing an export created again, at every import, each text note of the old format (empty ones included), the app converting its text before the server compared it with the note already there. And notes of identical content (empty ones, for instance) all took the pin and the rank of each other in turn, so every import changed some of them. Each note of the file now finds its own, and importing the same backup twice changes nothing.
- 📱 **JSON export in the Android app**: the notes-only export now goes through the app to the phone's storage, like the other files; it went through a temporary browser link the app could not read back.
- 📱 **A note no longer flashes as it opens on phones**: its text faded in on its own on top of the note's entrance, and once both ended the phone redrew the whole note at once, sometimes showing it blank for a frame. The text now only fades when switching between reading and editing, and the note keeps its own layer while open. The first note opened no longer loads a piece of font for its ✕ and ⓘ signs (loaded at start instead), which made the page lay itself out again during the entrance. The shade of the + button, invisible when closed, no longer stays over the page: its blur cost the graphics chip at every frame of a scroll, a note or a sheet coming in. The page scrollbar now follows the scroll on the graphics chip, so scrolling the notes no longer has the page restyled and redrawn at every frame, and a note tapped right after a fast scroll opens on a phone that is no longer busy catching up. The page behind a full screen note is now held still only once the note covers it, and freed as it starts leaving: doing it at once had the phone redraw what lies under the note on the first frame of the entrance. Closing a note, the notes behind it are drawn back a moment before it fades away, instead of during the fade, which stuttered. In the debug app, the smoothness trace no longer costs tens of milliseconds on the tap it measures.
- 📱 **The first opening of a rich note or a long checklist no longer stutters on phones**: the fonts picked in the notes' text are loaded at start, instead of as the note comes in, when each one arriving had the note laid out and drawn again. The whole notes grid behind no longer renders again on each change of the sync state (a save, a note opening) nor when the app comes back and finds the same profile, which landed in the middle of the note's entrance. A long checklist no longer renders all its rows again once the note is in, and its rows' drag handles are one element each instead of seven, so a list of 150 items is laid out about a quarter faster. The note's entrance now waits until the note is actually drawn (it starts nearly, not fully, transparent, so that it is drawn while held), and the emoji, arrows, maths signs and other rare characters used in the notes are drawn once out of sight at start: drawn for the first time during the entrance, they stalled it for a tenth of a second or more. In the debug app, the smoothness report is sent once the phone is idle and leaves out the pointer's comings and goings.
- 📱 **Sheets opened from a note no longer freeze on phones**: tapping a button of the note's footer (colour, tags, more options...) could make the browser lay out again, one by one, every note of the list hidden behind the open note before showing the sheet: over a second on a slow phone, enough to stutter on a fast one. While a note is open full screen, the notes behind it are now left out of rendering. Sheets also slide in as smoothly as they leave: their wide drop shadow, barely seen over the dimmed backdrop, was painted piece by piece as they came into view, and the bounce of the tapped footer button repainted the whole footer at the same time. While typing in a note, a sheet opened from its footer no longer appears on top of the keyboard then rides it down as it closes: it rises from the bottom of the screen as the keyboard goes away. Sheets with a field (tags, sharing) still sit above the keyboard while typing in them.
- 📱 **Smoother tag drawer, settings and admin panels on phones**: the notes behind them no longer scroll while one is open. A swipe reaching the end of a panel's list, or dragging its header or the shade, scrolled them, and the whole notes grid then laid out and repainted under the panel at every frame: the main cause of the stutter inside the admin panel. The settings and admin panels now slide in decelerating and out accelerating, as the drawer does, with their shade fading along instead of popping, and no longer blur the page behind on phones, where the panel covers it. Their sections unfold the same way: the content is uncovered in place while the sections below glide down, and folds back the same way. The section used to jump open in a single frame, and the whole panel was laid out and repainted at every frame of the movement; now only the opened section is laid out, once, and the movement itself runs on the graphics chip, smooth even while the phone is busy.
- 📱 **Sign-in page cut off on phones**: its height did not count the system bars, so the footer sat under the navigation bar in the Android app. The page now fits the screen whatever its size, its spacings tightening on short screens.
- 📱 **Page dots over the Connect button** (1.6.0): on the Android app's server screen, the welcome pager's dots sat on the button while the keyboard was up. They hide while typing.
- 🔢 **Numbered lists count as in Word and LibreOffice**: a list started with "5. " starts at 5; taking the number off a middle item, or pressing Enter on an empty middle item, no longer restarts the rest of the list at 1; the numbering button continues the list above. Read mode shows the same numbers as the editor.
- 📋 **Lists pasted from Word** arrive as real numbered or bulleted lists, nested as in Word, instead of paragraphs starting with "1.    ".
- ☑️ **Ctrl+A then the list button** takes the numbers or bullets off the whole note again; it numbered the empty last line instead. A selection ending at the very start of a line leaves that line out, as in Word.
- ⌨️ **Typing in lists as in Word**: Backspace at the start of an item takes its number away and keeps its text indented under the item above; Tab nests an item and types a tab anywhere else, Shift+Tab takes a nested item up a level, and neither throws the cursor out of the note any more; Delete at the end of a line brings up the next line, between a paragraph and a list too; bold and other formatting chosen on an empty line survive it leaving a list; Ctrl+Z takes back the last line rather than everything typed quickly before it.
- 📺 **TV remote lagging on large accounts**: every move of the focus made the Android WebView go over the whole page, because the TV's cards and buttons were HTML buttons. With two hundred notes a move cost 10 to 15 ms on the emulator and much more on a TV box, and opening the rail a quarter of a second. They are now focusable elements with the button role: a move takes under a millisecond, the rail opens four times faster. The focus ring of a card also runs along its very edge.
- 📺 **TV keyboard covering the form**: on the Android TV setup screen (1.6.0) and on the TV sign-in, the keyboard hid the fields below the one being typed in and the button. While it is up, the form now moves to the top of the screen, above it, with its fields and Sign in only. The TV sign-in by hand also fits the screen when profiles are offered: the slogan under it was cut off.
- 📺 **TV focus invisible in the light theme**: on the welcome page of the Android app (1.6.0) and on the notes, the focus ring was white or pale violet on white cards. It is now deep violet on the notes and near black on the app's buttons, which it hugs.
- 🤖 **Newer OpenAI models** (gpt-5, the o-series) could not be connected (issue #34): a request a model refuses for `max_tokens` or the temperature is sent again without it, and the setting is remembered.
- ✍️ **Typed words could disappear or come back**: a list of notes fetched just before a save reached the server (after a reconnection, for instance) replaced the text typed last. Copies older than a local save no longer overwrite it.
- ↩️ **Undo and redo in a checklist were never saved**: the undone items came back on reopening the note or on another device.
- 🌙 **Stuck offline after the computer slept**: when the browser closed the app's local database during sleep, every server check failed on it, so the app stayed offline, with its offline changes unsent, until the page was reloaded. A closed database is now opened again, and the app comes back online by itself.
- 📱 **Back did not leave the Android app** (1.6.0): on the notes screen, with nothing left to close, Back did nothing. It now leaves the app, as in any other app, and still closes an open note, menu or selection first.
- ☑️ **Notes jumping when multi-select opens** on a computer: entering it scrolled the notes up a notch, and leaving it with the back button or entering it with Ctrl + click moved them too. At the top of the page, the selection bar now pushes the creation buttons down below it; further down, the notes stay exactly where they were.
- 🏷️ The note's **tag dropdown did not close** on a second click held a little long, and Escape in its search field closed the note too.
- 📱 **Android: dragging a card down from the top of the list** triggered pull-to-refresh, which dropped the card and reloaded the page.
- 📱 A thin **border ran around a note opened full screen** on phones.
- 🔢 **Long digit runs** (order numbers, IBANs) were underlined as phone numbers.
- The footer's **Read mode** label could be cut off, and a popover's arrow kept its old colour over a hovered row.
- 📷 The **QR scanner's camera** could stay off after a cold start renewed the session.
- 🐳 **Docker updates** kept the old image's settings in the new container, so a beta could offer the same update again.
- 📱 **The + button was slow to open after the app had just started** on phones with many notes: the first press made the Android WebView lay out every note card off screen, close to a second. It now opens at once.
- 📱 **Android 7 to 9: saving a file closed the app** (1.6.0): exports and downloads went through a storage only Android 10 has. They now ask for the storage permission once and land in Downloads.
- The chosen card of a set of choices (themes, update channel, SSO policy) lost its frame while focused.

## 🚀 v2.7.0 (2026-10-21)

Headline feature: **single sign-on** with any OpenID Connect provider (Pocket ID, Authentik, Keycloak, Authelia, …), passkeys included, on the web and in the Android app. Also in this release: GlassKeep now runs on **Node.js 26**, installed for you by the updater, every library moves to its latest version, and the phone interface gets a large round of polish.

### ➕ Added
- 🔐 **Single sign-on (OpenID Connect)**: sign in through an identity provider (Pocket ID, Authentik, Keycloak, Authelia, Zitadel, or any standard OpenID Connect provider). An admin allows it in Admin → *Login page settings* and picks a policy: the **instance's provider only**, which the admin sets up there, or **personal providers allowed**, where each user may also declare their own in Settings → Security. Each user links their account by signing in at the provider once, then uses **Sign in with my provider** on the login screen.
- 📱 **Single sign-on in the Android app** (1.5.0): the provider opens in the phone's default browser, as a sheet over the app, so passkeys work there (Pocket ID signs in with passkeys only) and you come back to GlassKeep signed in.
- 📘 **Single sign-on setup guide** on the [project website](https://victor-root.github.io/glasskeep-enhanced/sso.html): the exact values for Pocket ID, Authentik, Keycloak and Authelia, annotated screenshots and troubleshooting.
- 📱 **Edge-to-edge in portrait** (Android app 1.5.0): a new switch in Settings → *UI Preferences* makes the status bar and the navigation bar transparent in portrait, so the notes scroll behind them. Off by default; landscape keeps its own option.
- 📲 **Phone menus as sheets**: a note's colour, tags, more options, image menu, collaboration, reminder picker and formatting tools open as bottom sheets, tinted with the note's colour; the notification and sync panels drop down as top sheets.
- ✋ **Finger-sized note footer on phones**: bigger buttons and icons, the title in the note's header, the save state along the footer, and pin moved to the ⋮ menu.

### 🔄 Changed
- 🟢 **Node.js 26** (from 24), and the Docker image moves to Debian 13. Updates now bring the Node.js version a release needs: the one-click update from the admin panel and `install.sh`'s update option install it on their own.
- 📦 **Every library on its latest version**: Vite 8, Express 5, SimpleWebAuthn 14, marked 18, bcryptjs 3, undici 8, ESLint 10, and the rest within their versions; unused packages are removed. `npm audit` reports nothing.
- 🤖 **Android app built with the current toolchain** (Gradle 9.8, AGP 9.4, Kotlin 2.4, current AndroidX); its behaviour on every Android version is unchanged.
- ✨ **Smoother phone interface**: the search bar unfolds from its icon in the header's colour, the header menu and the sidebar drawer slide in and out, and every scrollbar on touch screens is thin and follows the theme.
- ⚡ **Faster scrolling and filtering**: the notes grid, the open note and the side panels scroll without repainting on every frame (most visible on integrated graphics), and search and filters re-render note cards at a fraction of the cost.

### 🐛 Fixed
- 🎨 **The scrollbar of an open note ignored the workspace theme**: a note without a colour of its own always had a violet scrollbar; it now follows the theme, like the page's.
- 📶 **Android app stuck offline after a while in the background**, often until it was force-closed: API requests no longer go through the service worker (Chrome / WebView 123+), and the app now lets the WebView detect network changes, so connections to the server that died during sleep are dropped instead of reused.
- 📺 **Android TV: the welcome screen bounced between its two pages** when the remote went right, and the title could not be brought back once scrolled away; its buttons now show which one the remote is on, and its cards keep a readable width on a large screen.
- ⌨️ **Android: the keyboard covered the sign-in fields**: the sign-in screen now moves up just enough to keep the field being typed in visible.
- A wrong current password (password or instance passphrase change) signed you out instead of just showing the error.
- A popover closed by scrolling swallowed the next tap.
- Back in side-by-side view left the second note in its half of the screen; it now takes the whole screen, and a second back closes it.
- Read mode showed lists twice as short as the editor when their items ended with a line break.
- Removing a colour, size or font in a list or quote also removed the other text styles.
- Phones showed the keyboard shortcut in the Undo and Redo labels.
- With 3-button navigation, Android laid a white veil over the transparent navigation bar in portrait edge-to-edge.
- `install.sh` stopped before showing the access details behind a reverse proxy.
- **Side-by-side view**: the right pane now saves, follows remote edits, offers reminders and behaves like a normal note (trash, archive, restore, duplicate); closing both panes at once no longer loses what was just typed.
- A duplicated note lost its icon, and so did a note given an icon before its first save.
- Sharing a note created offline could fail; the share dialog now says sharing needs the connection.
- Android edge-to-edge: the header could sit under the status bar after a cold start.
- The selected colour's ring was cut off in the phone's colour sheet.
- The installed web app (PWA) on Android had a lavender navigation bar; it now matches the status bar (reinstall the app to see it).
- Pasting a link then typing kept the new text inside the link (fixed by the editor library update).

### 🔒 Security
- Single sign-on runs on the server (Authorization Code with PKCE, state and nonce, ID token verified against the provider's keys); the client secret never reaches a browser.
- An account is opened only by the identity it linked (issuer + subject), never by a matching e-mail; a provider never creates accounts or grants rights. Linking asks for the account password.
- A regular user's own provider must be on a public address, so no account can use the server to probe its network, unless the admin turns on *Allow providers on the local network*. The instance's provider and an admin's own may always be local.
- On Android, the provider's pages never load next to the app's native features: they open in the phone's browser, and the sign-in attempt is tied to a secret only the app holds.
- The library updates close every known vulnerability (among them a ProseMirror XSS and an IP spoofing flaw in `proxy-addr`).

### 🛠️ Upgrade

Nothing to do by hand: the one-click update (and `install.sh`'s update option) installs Node.js 26 before the new version, and Docker users get it with the new image. Single sign-on is off until an admin allows it, and the database migrates automatically on restart. Install the Android app **1.5.0** for single sign-on with passkeys; older versions keep working but open the provider inside the app, where passkeys are not available.

## 🚀 v2.6.0 (2026-09-08)

Headline feature: **cross-server collaboration**. Pair two self-hosted GlassKeep servers and share notes across them in real time. Also in this release: a full **security audit** with every finding fixed, and a batch of pre-existing bugs found during manual testing.

### ➕ Added
- 🌐 **Cross-server collaboration (federation)**: pair with another trusted GlassKeep server (Admin → *Cross-server collaboration*) and share notes with its users, live, with per-collaborator read-only/read-write access and support for several peers at once.
- 👥 **Redesigned collaborator picker**: a searchable list of real accounts instead of typing a name, with multi-select and an A-Z index.
- 🖼️ **Note icon is now personal**, like tags: your own icon, follows you if you leave a shared note.
- ☑️ **Single-level checklist indent** (Google Keep style): drag sideways or Ctrl+]/Ctrl+[.
- 🔑 **Passkey domain, confirmed from the admin panel**: no more mandatory `WEBAUTHN_RP_ID` env var.
- 🔒 **Quick instance lock + account menu** in the header.
- 🔔 **Per-category notification display filter**.
- 🌍 **Project website**, published via GitHub Pages.

### 🔒 Security
An independent audit covered the server, the Android app and the admin scripts. Every confirmed finding is fixed:
- Instance-unlock brute-force protection and its plaintext-HTTP refusal could both be bypassed via a spoofable header/value.
- The AI feature could be used to probe your private network.
- No rate limiting on login.
- Android accepted plaintext HTTP to any domain, not just local.
- Changing your password didn't revoke other devices' sessions.
- The admin CLI scripts sent secrets without verifying the server certificate.
- The passkey domain trusted a header the caller controls.
- No clickjacking protection.
- A booby-trapped note's formatting could leak the reader's IP.
- Import errors could leak internal server details.
- The Android WebView was too permissive around native bridges.
- At-rest encryption's tag-length check wasn't enforced everywhere.

### 🐛 Fixed
- Read-only collaborators couldn't tag a shared note.
- Your own tags didn't always follow you when leaving a shared note.
- Several settings didn't sync live across tabs/devices (avatar, language, login visibility, personal AI config, admin AI config, and ~10 interface preferences).
- A wrong passphrase/recovery key/password logged you out instead of just refusing.
- Backup export/import lost your pin, icon, or tags in a few cases; import messages were misleading; a corrupted file showed a raw browser error.
- Three access checks granted more than intended (a malformed read-only value, the last-admin safeguard, leaving/removing a collaborator).
- Four note actions did the opposite of what was asked (archive toggle, restore position, restore landing spot, partial type change).
- Several server errors failed silently or leaked technical details instead of a clear message.
- Session tokens expired on a hard 7-day clock regardless of activity; now renew on use, capped at 30 days.
- One-click self-update (native) could target the tracked branch's tip instead of the exact announced release.
- Mobile: the keyboard could hide what you were typing.
- Passkey list rows overlapped visually.
- Your profile (avatar/name) didn't sync across devices.
- Redundant "instance locked" toast on top of the unlock banner.

### 🛠️ Upgrade

Federation needs both servers on HTTPS with a valid certificate. Three behaviour changes to know about:
- **Docker behind a proxy**: unlock now needs an explicit `TRUST_PROXY` or a proxy forwarding `X-Forwarded-Proto`.
- **Passkeys on a public domain**: confirm the domain from Admin → *Login page settings*, or set `WEBAUTHN_RP_ID`.
- **Android pointed at a domain over `http://`**: one pass through setup, prefilled.

No new dependencies; the database migrates automatically on restart.

## v2.5.0 (2026-06-08)

### ➕ Added
- 🎨 **Login page theme (admin)**: from Admin → *Login page settings*, choose the colour theme applied to the login screen for all visitors (**GlassKeep**, **Emerald**, **Amber**, **Ruby**, **Graphite**, **Blush**). Completely independent of each user's own workspace theme; logged-in users keep their personal choice untouched.
- ⏰ **Note reminders**: set a date/time on any note via quick presets or a date picker. Fires once; changing the time to a future value re-arms it. Reminded notes show a bell pill on their card. Shared notes notify both owner and all collaborators.
- 📋 **Reminders sidebar view**: dedicated "Reminders" section in the sidebar listing all upcoming reminders ordered by date.
- 🔔 **In-app reminder delivery (SSE)**: reminder card delivered in real time over the existing SSE connection when the app is open.
- 🌐 **Web Push reminders**: browser/PWA push notification when the app is backgrounded or closed. VAPID keys are auto-generated and persisted on first boot (`~/.vapid.json` next to the DB, mode 0600); set `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` env vars to override.
- 🤖 **Android native reminders (no FCM)**: exact on-device alarms (`AlarmManager.setExactAndAllowWhileIdle`, re-armed after reboot via `ReminderBootReceiver`). A `WorkManager` periodic job (~15 min, `NetworkType.CONNECTED`) polls `GET /api/reminders/upcoming` and re-arms alarms for reminders created on other devices. No Firebase / Google Play Services dependency.
- 🔋 **Battery optimization onboarding card** (Android): optional `WelcomeScreen` card requesting `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`; never blocks setup.
- 👥 **`shared_note_deleted_with_copy` notification**: collaborators receive a notification (with an "Open" action targeting the copy) when an owner deletes a shared note but leaves them a personal copy.

### 🐛 Fixed
- **Login-screen flash on cold load**: background renders a placeholder (mean colour + BlurHash) before first paint, dark mode applied early, decorative cards no longer stack at the top on load.
- **Checklist section collapsed state now syncs across devices**: collapsed/expanded state was kept in `localStorage` (device-local). It's now persisted on the section entry (`collapsed: true`) in the note's items, so it follows the note across devices and survives refresh. Old checklists default to expanded.

### 🛠️ Upgrade

VAPID keys are generated on first boot; no manual setup needed. To enable browser/PWA push: Settings → Notifications (requires HTTPS with domain name). For Android native reminders, install APK **1.4.6** (build it or download the release). See [`REMINDERS.md`](./REMINDERS.md) for architecture and test tooling.

## 🚀 v2.4.5 (2026-05-31)

Two headline features: fully **customisable branding** (each instance can theme its login page from the UI, nothing hard-coded), and **interface colour themes**. Pick a workspace theme and the whole app chrome (header, sidebar, notes background, scrollbars, panels, icons, buttons and editor highlights) recolours coherently in light **and** dark mode, while your notes stay exactly as they are. The release also lands a big **desktop performance pass**, a **seamless desktop-PWA title bar**, a round of **mobile chrome polish**, and fixes one-click in-app updates on **Synology Container Manager / DSM**.

### ➕ Added
- 🎨 **Interface themes (workspace theme picker)**: from Settings → *UI Preferences* → *Workspace theme*, choose between **GlassKeep** (the validated default), **Emerald**, **Amber**, **Ruby**, **Graphite** and **Blush**. Each theme is a coherent recolour of the same design system: it retints the **header, sidebar, notes-area background, global scrollbars, Settings/Admin panels, section icons, active/hover states, primary buttons (and their glow), the read/edit toggle, the rich-text toolbar highlights and the search/field focus rings**, without ever touching your notes, note colours or the note cards. Fully **light + dark aware**, and the choice is **saved on the server** so it follows you across devices and reloads (with a clean fall-back to GlassKeep). The mobile PWA status bar and, where the platform allows it, the bottom navigation bar follow the active theme too.
- 🏷️ **Login page branding (admin)**: from Admin → *Login page settings*, set a custom **app name** (≤ 10 chars), **logo** and **login background image** with an adjustable **blur**. The name + logo also drive the in-app header, the browser tab title and the favicon (kept square so it isn't flattened). Everything is optional and light/dark-aware; unset values fall back to the defaults, and the content panels stay legible over any image.
- 📲 **Installable PWA adapts to your branding**: the PWA install name and icon now use the instance's custom app name and logo instead of the bundled defaults.
- ⚡ **Desktop performance pass**: the header and sidebar now use a static, **blur-free "fake-glass"** recipe (token-driven, no per-frame GPU re-raster), the floating background cards pause while you scroll and while an overlay is open, note-card callbacks are stabilised so the masonry grid no longer re-renders on unrelated state changes, and note previews/images are lighter. Scrolling, opening and closing notes feel noticeably smoother on laptops, with the glass aesthetic preserved.
- 🪟 **"Reduce transparency effects"**: a flattened, no-`backdrop-filter` rendering path (on by default) for weaker GPUs, keeping only the modal scrim blur.
- 🖥️ **Seamless desktop PWA title bar**: the installed desktop app's header and sidebar blend into the Windows title bar with no visible seam line, and the sidebar's edge no longer crosses the header.
- 📱 **Mobile chrome polish**: the header sits flush with the status bar in a single flat colour, the sidebar and the Settings/Admin/sync panels match the chrome, the **sync status opens as a full-width top sheet** (like the notifications), and a **Scan QR** entry was added to the header kebab menu.

### 🐛 Fixed
- 🐳 **One-click update on Synology (and any `root:root` docker.sock)**: the container entrypoint discovered the Docker socket's owning group at runtime but **skipped** granting access when that group was GID 0 (root), exactly how Synology DSM / Container Manager exposes it (`root:root`, no `docker` group). The unprivileged `node` user could never open the socket, so the admin panel kept showing **"Update manually"** and suggested adding a mount that was already present. The entrypoint now adds `node` to the root group when the socket is `root:root`, so one-click updates work after recreating the container once. (Hosts with a normal non-zero `docker` group, e.g. most Debian/Ubuntu setups, are unaffected.)
- 🔎 **Accurate self-update diagnostics**: the backend now distinguishes *socket missing* vs *mounted but permission denied* vs *daemon unreachable*, and the admin panel shows the matching remedy instead of always telling you to add a mount you may already have.
- 🌐 **Android app no longer escapes to the external browser**: same-host links now stay inside the in-app WebView instead of opening Brave/Chrome.
- 📶 **No more "stuck offline"**: an SSE hello/ping is now treated as proof the server is reachable, clearing a false offline state.
- 🎚️ **Multi-select button toggles correctly**: tapping it again closes the selection bar instead of scrolling the page down.
- 🌗 **Android status bar colour restored** after closing a note, instead of keeping the note's colour.
- 📱 **Header stays flush with the status bar when flinging to the top**: the native WebView overscroll bounce no longer creates a brief gap between the header and the status bar.
- 🔄 **QR scanner disables pull-to-refresh** (and the device back button closes it) so scanning isn't interrupted.

### 🛠️ Upgrade

> **Synology / Docker users:** pull the new image and recreate the container **once**: stop then start the project in Container Manager, or run `docker compose up -d --force-recreate`. After that first recreate, the **"Update now"** button appears and every future update is one-click.

## 🚀 v2.4.0 (2026-05-24)

Headline change: a **completely rewritten in-app notification system**. Every toast, error, share alert and admin event now flows through a single provider, renders as a premium LED-neon card in the floating viewport, and shows up in a new **Notification Center** panel (bell icon in the header) with full cross-device history sync over SSE. The release also lands actionable admin notifications (approve / refuse pending registrations, deletion confirmations), live cross-session sync of user settings, a mobile Notification Center with swipe-to-dismiss, a collaboration-notification pass (owners get told when collaborators walk away), an editor paste/copy polish pass, a **"Read mode for notes"** opt-out, and a major Android app maturity pass (in-app APK self-updater, first-launch welcome screen, F-Droid-aware build).

### ➕ Added
- 🔔 **Centralised notification system**: a new context provider replaces the legacy toast layer. One `notify({ variant, title, message, icon, action, persistent })` call surfaces a floating card with a 2.5 px LED-style border in the variant colour (info=blue / success=green / warning=amber / error=red), a tinted background, the right Tabler icon, and an optional inline action button
- 🪟 **Notification Center panel**: bell icon in the header shows an unread badge and opens a neutral glass panel listing the full history with per-row actions, per-row delete, and a single **"Clear all"** button. Closing the bell hides the floating stack so the panel becomes the single source of truth
- ⏳ **Countdown bar on temporary notifications**: auto-dismissing cards now show a full-width bottom-edge progress bar in the notification's variant colour, synced with the remaining display time
- 📱 **Mobile Notification Center with swipe-to-dismiss**: the panel goes full-screen on mobile, the device back button closes it, and individual cards can be swiped away
- 📡 **Cross-device history sync over SSE**: the notification history is stored server-side and replayed on every device. Opening the bell, deleting a row or clicking "Clear all" syncs across all open sessions; history also survives sign-out / sign-in cycles without duplicating cards
- ⚙️ **Notifications settings section**: dedicated panel for position (top-left / center / right + bottom variants), default duration (5 s / 10 s / 20 s / 30 s / persistent), master sound toggle and **per-category sound opt-outs** (share / access / success / warning / error / info) with a distinct icon per category
- 🔁 **Live cross-session sync of user settings**: preferences changed in one tab or device propagate over SSE to every other open session in real time, no reload required
- 🛂 **Approve / Refuse from admin pending-registration notifications**: when a new user signs up, admins get a notification with inline **Approve** and **Refuse** actions so the decision can be made without opening the admin panel
- 🗑️ **Real confirmation when deleting a user (admin)**: admin user deletion now goes through a proper confirmation flow instead of a single click
- 📣 **Admin notification when a user is deleted**: admins receive a notification whenever an account is removed, so the action is visible across the team
- 🔓 **"Open" action on retained copies after access removal**: when a note owner revokes your access but lets you keep a personal copy, the notification now exposes a direct **Open** button to jump to that copy
- 🤝 **Collaboration notifications**: the four-state revoke message (with / without copy, ex-collaborator side / owner side) plus a brand-new **"X left this note"** toast for the owner when a collaborator walks away (either by removing themselves in the collaboration modal or by deleting their copy from their own list)
- 📋 **Paste-mode preference**: Settings toggle to make Ctrl+V always paste as plain text, with the Plain / Formatted choice stacked under the relevant description
- 👁 **"Read mode for notes" toggle**: when off, text and drawing notes open directly in edit mode and the read/edit button is hidden from the modal footer; ideal for users who edit far more often than they re-read. Default stays on so existing users keep the read-by-default behaviour. Saved server-side, applied across all your devices
- 🪟 **Collapsible categories** in the Settings and Admin panels: open/closed state per category persisted in `localStorage` and synced via `PATCH /user/settings`
- 📐 **Configurable sidebar breakpoint**: the "Always show sidebar on wide screens" threshold is now a 5-preset dropdown (Tablet → Desktop, default 1280 px) instead of the hard-coded 700 px
- 🔄 **In-app APK self-updater** (APK 1.4.0+): background check against GitHub Releases on cold start, throttled to one network call every 12 h. When a newer APK is published a heads-up notification fires; tapping downloads the file silently into the app's cache and hands it to Android's native install dialog
- ⚙️ **Manual "Check for updates" in Settings → Application**: bypasses the throttle, shows the installed APK version, and surfaces a themed in-app card with Download / Later actions when an update is detected
- 👋 **First-launch welcome screen**: explains why the Android app asks for each OS permission (microphone, camera, notifications, install unknown apps) with a per-card Grant / Granted ✓ / Refused ✗ status. Sits in a 2-step swipeable pager next to the existing server-URL setup screen
- 🌐 **F-Droid-aware single APK**: runtime detection disables the in-app updater on F-Droid installs and replaces the Settings Application section with a one-tap "Open F-Droid" shortcut that lands the user on the GlassKeep page. The welcome screen also hides the install-unknown-apps and notifications cards F-Droid users don't need
- 📦 **APK filename auto-versioned**: Android Studio's Build → Build APK(s) now produces `GlassKeep-v<versionName>.apk` directly, matching the asset name the in-app updater scans for on GitHub Releases

### 🔄 Changed
- 📲 **Mobile single-tap arms code-block / inline-code copy**: touch devices used to need a long-press or two taps; one tap now arms the copy button, which auto-hides after 5 s if not used

### 🐛 Fixed
- 🔢 **Ordered-list counter resets correctly**: a numbered list that follows a real paragraph break restarts at 1 instead of continuing the previous list's numbering
- ☑️ **Checklist placeholder no longer italic**: the empty-row placeholder in checklists renders in the regular note style instead of italics
- 📝 **Cleaner rich-text → plain-text copy**: copying from the editor no longer injects large blank gaps in the plain-text output: HTML is stripped for code-block selections, bare `<li>` items are re-wrapped, and line breaks survive paste-back
- 🧰 **Rich-text toolbar stays on one line for long notes**: the toolbar no longer wraps just because a long note adds a vertical scrollbar; its width is stabilised so layout doesn't shift between short and long notes
- 🤫 **No more autofocus on existing untitled notes**: opening a saved note with no title used to drop the cursor into the body editor as if it were a new note. Cursor placement now matches saved notes regardless of title
- 🔗 **Tapping a link in a note no longer pops the mobile keyboard**: iOS / Android Chrome were focusing the underlying ProseMirror surface on the same touch event that fired the link. Capture-phase guards now block the focus while letting the link navigate through
- 🎨 **Empty drawing drafts and accidental taps ignored**: stray single taps on the drawing canvas no longer create empty drawing notes
- 🧷 **Hidden accordion content marked `aria-hidden` + `inert`** so screen readers and Tab navigation skip it
- ↩️ **Redo restores edits after autosave**: once a note had been autosaved (green check in the modal header), pressing Redo right after an Undo silently kept the undone content on screen. The rich-text editor's echo-prevention ref was left pointing at the user's last typed doc after an external `setContent`, so the redone value was treated as a self-echo and skipped. The ref now tracks what's actually installed in the editor, so redo applies the snapshot every time
- 📱 **Mobile scroll FPS lift on the notes list**: dropped the per-card backdrop blur on touch devices, memoised the masonry card render, and added `loading="lazy"` to inline note images. The desktop glass aesthetic stays unchanged

### 🛠️ Upgrade

> **If you're on v2.3.5 or above**, the update can be triggered directly from the app (Settings → Application → Check for updates).

> **If you're below v2.3.5**, use the command matching your install:

**Native install:**
```bash
curl -fsSL https://raw.githubusercontent.com/Victor-root/glasskeep-enhanced/main/install.sh | sudo bash
```

**Docker:**
```bash
docker compose pull && docker compose up -d
```

## 🚀 v2.3.7 (2026-05-18)

This release brings **passkey support to the native Android app**: fingerprint, face unlock, hardware security keys and password managers (Google Password Manager, 1Password, Bitwarden…) now work from inside the APK the same way they do in a browser. Full setup guide and the reverse-proxy edge cases live in [`PASSKEYS.md`](./PASSKEYS.md).

> ⚠️ **Both sides must be on v2.3.7+**: the Android features in this release (passkeys + cross-device QR sign-in) rely on new server endpoints. Update the server **and** install APK `1.3.0+` on every device that should benefit from them. Running APK `1.3.0` against an older server (or the new server against an older APK) will silently fall back to password-only login.

### ➕ Added
- 📱 **Cross-device QR sign-in**: log in on a borrowed PC without typing your password. The login screen now has a "Sign in with a QR code" button; the GlassKeep app on a phone you're already signed in on can scan it (Settings → "Sign in another device"), show a confirmation card with the PC's browser / IP, and approve. The PC's poll picks up a fresh JWT a couple of seconds later. Single-use 2-minute tokens, origin-bound (the phone refuses to approve QRs that point at a different GlassKeep instance), and approval requires the phone to be authenticated, so a stolen QR alone gets you nothing
- 🔑 **Native Android passkey support**: `androidx.credentials` bridge wired into the WebView so `navigator.credentials.create / get` routes through Android's Credential Manager instead of the (gimped) in-WebView WebAuthn stack
- 📖 **[`PASSKEYS.md`](./PASSKEYS.md) guide**: full walkthrough covering Madame-Michu setup, the non-standard-port reverse-proxy trap (with apache/nginx/caddy snippets), custom-build path, and an error-to-cause troubleshooting matrix
- 🚀 **Android launcher shortcuts**: long-press the app icon on the home screen for a quick-action menu: "Scanner QRCODE" (jumps straight to the QR scanner for PC sign-in), "Nouvelle note texte", "Nouvelle liste", "Nouvelle note audio". Each shortcut shipped as an adaptive icon so the rendering is consistent across Pixel / AOSP / Samsung / Oppo launchers

### 🔄 Changed
- 📱 **Mobile toasts now span the viewport**: long messages no longer crammed into a 384px column with empty gutters on each side; desktop layout untouched
- 📐 **Passkey settings section rescaled for mobile**: description and "Add a passkey" button now stack vertically (text gets the full container width, button stretches across the row on phones) instead of cramming the text into an 18ch column to the left of an inline button
- 🖥️ **Passkey list rows use full desktop width**: action buttons (Test / Rename / Delete) used to stack underneath the row info on desktop too, wasting a huge empty band on the right; rows now flip to a side-by-side layout at md:+ with actions aligned right
- 🔐 **Login screen surfaces passkey + QR buttons on the profile picker**: both shortcuts used to be hidden behind the "Manual login" link when the avatar grid was visible; they now sit right under the avatars, one tap away
- 🪟 **Themed dialogs are fully opaque**: passkey naming / confirmation modals drop the 95%-alpha + backdrop-blur in favour of solid `bg-white` / `bg-[#282828]` + a 1px card border, so the underlying settings panel stops bleeding through the dialog
- 🍔 **Kebab dropdown rescaled**: width follows the longest item (`w-max` capped at 95vw mobile / 360px desktop), each entry stays on one line (`whitespace-nowrap`), and items grow on mobile (`text-base`, `py-3.5`, `gap-3`) to give a fingertip-friendly tap target. Anchored over the kebab dots on mobile so opening the menu visually replaces the button
- 🌍 **Language picker promoted to its own section**: lives below "Checklist settings" instead of riding alongside the profile / password rows
  
### 🐛 Fixed
- 📐 **Edge-to-edge insets fixed on Android 15 WebView**: the stock Pixel WebView returns 0 for `env(safe-area-inset-*)` even in edge-to-edge mode, which left the FAB partially behind the navigation bar and the header floating under the status bar. The Activity now injects the real system-bar insets as CSS custom properties (`--android-inset-*`) read via a single `--safe-*` indirection across the whole app; the existing `env()` chain is kept as the fallback for browser / PWA contexts
- 📦 **`displayCutout` no longer overcounts the status bar**: punch-hole Pixel devices report a `displayCutout.top` a few dp taller than the visible status bar, so `maxOf(bars.top, cutout.top)` pushed the header below the actual bar bottom edge. Use `systemBars().top` directly to match Chromium's own `env()` math
- 🌍 **Untranslated "user cancelled the request" toast**: Credential Manager surfaces cancellation under several exception classes and in the user's system locale, so the prior regex (English-only `cancelled` / `aborted`) missed `canceled` (US), `annulé` (FR), `interrupted`, etc. The bridge now flags any CANCEL/INTERRUPT exception type as `NotAllowedError` and the JS fallback regex covers the remaining variants
- 🛠 **Restart / shutdown server errors localized**: `AdminPanel` now routes the server's English error text through `localizeServerError` so the admin sees a translated toast instead of the raw `data.error` string
- 🔗 **Changelog links open in the system browser**: clicking a markdown link inside the in-app changelog (e.g. the `PASSKEYS.md` reference) used to navigate the WebView to a path the SPA didn't know about and dump the user on the home screen. Relative paths now resolve against the GitHub repo and open externally via the new `AndroidTheme.openExternalUrl` bridge (with `window.open` as the browser fallback)
- 🪟 **External links open as Custom Tabs overlay**: instead of cold-launching the user's browser app (notes' external links, changelog references, …), the Android shell now uses `androidx.browser.customtabs.CustomTabsIntent`. The page appears as an overlay on top of GlassKeep with the user's default browser engine (Chrome / Brave / Firefox), back returns straight to the app, and session cookies follow them. Falls back to the legacy `ACTION_VIEW` intent on devices without a Custom Tabs provider
- 🪟 **Every dialog is fully opaque**: admin restart / shutdown progress, password change, generic confirm, delete confirm, remove-collaborator confirm, logo picker, and footer popovers now sit on solid `bg-white` / `bg-[#282828]` instead of 95–98 % alpha + backdrop blur, so the underlying panel never bleeds through
- 🌗 **Dark mode preserved across pull-to-refresh**: Android WebView's `matchMedia("(prefers-color-scheme: dark)")` always returns `false`, so refreshing while the system was in dark mode booted the app in light and stuck there. The Activity now plants `window.__isAndroidDarkMode` in `onPageStarted` (before React mounts) and the dark-mode init prefers that flag over `matchMedia`
- 📍 **Sync popover centred on mobile**: was positioned `absolute right-0` relative to a 40 px-wide icon wrapper, pushing 320 px of content off the left side of the screen. Switched to `fixed left-1/2 -translate-x-1/2` on mobile (anchored to the button on desktop)
- 📅 **Changelog modal renders full-screen on mobile + no horizontal scrollbar**: long code spans / URLs no longer push the page wider than the modal; `overflow-wrap: anywhere` + `white-space: pre-wrap` on the prose CSS contain everything, and `overflow-x: hidden` on the content container is the belt-and-braces guard
- 📋 **Changelog modal header respects the Android status bar**: on mobile fullscreen the modal sat edge-to-edge so the system status bar overlapped the title and clipped the close button. The header now applies `paddingTop: calc(var(--safe-top) + 0.75rem)`, leaving the desktop card untouched (`--safe-top` resolves to 0 there)
- ⬅️ **Android back button closes the changelog + the AI chat panel**: both overlays were missing from the central back-handling stack in `App.jsx`, so pressing back on Android while either was open backgrounded the entire app instead of dismissing the overlay. Lifted both states up and wired them through the existing `overlayOpenCount` + popstate machinery alongside the other 21 modals
- 🪪 **Login response shape now consistent across every sign-in method**: passkey login responses were missing the user's `language` preference, change-password was missing it too, and password + secret-key login flows returned `must_change_password` only when true while the other flows always returned a boolean. Aligned all five endpoints (`/api/login`, `/api/login/secret`, `/api/passkeys/login/verify`, `/api/passkeys/login/verify-and-unlock`, `/api/user/change-password`) so client-side auth state never silently loses fields after a sign-in
- 🛡️ **Admin settings persisted across server restarts**: `allowNewAccounts` and `loginSlogan` lived in a process-memory object seeded from the `ALLOW_REGISTRATION` env var at boot. Any value an admin set via the panel survived only until the next restart, after which the flag silently reverted and the login slogan went blank. Now stored in a new singleton `app_settings` table; the in-memory mirror stays for fast reads on the hot paths (every login-page hit reads the slogan) but writes also go to disk
- 🌐 **AI translation of the changelog stopped truncating on small models**: once `CHANGELOG.md` grew past ~3500 input tokens, small self-hosted LLMs (typical 7B/4B at 8K context) silently switched from translating line-by-line to *summarising* the file to fit the context. The changelog is now split on `## v...` headings and each section translated in its own prompt with `maxTokens=1500`, so small models always have plenty of headroom. Per-section cache too: bumping a version only re-translates the new section, every older release stays an instant cache hit
- 🖼️ **Maskable PWA icon for Android**: `pwa-512-maskable.png` was a byte-for-byte copy of `pwa-512.png` with the squircle baked in, so Android composed its own adaptive mask on top and rendered the installed PWA as a violet logo on a white background instead of the proper full-bleed gradient. Regenerated as a true maskable: full-bleed gradient interpolated from the original's corner samples, with the white notepad foreground confined to the safe zone
- 🇫🇷 **Missing French translation on the secret-key login screen**: "Remember your credentials?" was hard-coded English; now routed through `t("rememberCredentials")` with the French string added

### 🛠️ Upgrade

**Native install:**
```bash
curl -fsSL https://raw.githubusercontent.com/Victor-root/glasskeep-enhanced/main/install.sh | sudo bash
```

## 🚀 v2.3.6 (2026-05-16)

### ➕ Added
- 🌍 **Language picker in settings**: themed dropdown to override the auto-detected language (Automatic / Français / English), saved server-side and synced via `PATCH /user/profile`
- 🔁 **Server restart button** in the admin panel: confirmation modal, in-progress spinner, post-restart countdown, automatic hard refresh
- ⛔ **Server shutdown button** in the admin panel: same UX, polls until the server is unreachable before confirming
- 📶 **Server-unreachable indicator**: the amber "offline" badge now also appears when the browser is online but the server can't be reached
- 💬 **Clearer AI test-connection errors**: surfaces the provider's actual error message, with human-readable hints for common HTTP status codes (401 invalid key, 405 wrong base URL, 429 rate limit, etc.)

### 🔄 Changed
- 🌐 **Smarter browser-language detection**: now reads the user's prioritized list (`navigator.languages`) instead of just the browser UI locale, so Firefox / Chromium users whose preferred content language differs from the UI get the right locale automatically
- 🗄️ **HTTP caching tuned for local-first**: `stale-if-error` lets the cached app shell survive a server outage so notes remain accessible offline

### 🐛 Fixed
- 🍎 **iOS checklist keyboard bug**: tapping a section title on iPhone / iPad no longer makes the keyboard pop up and immediately close
- 🔕 **Suppressed spurious "Request timed out" toasts** on page load when the server is unreachable (the offline indicator already covers it)

### 🛠️ Upgrade

**Native install:**
```bash
curl -fsSL https://raw.githubusercontent.com/Victor-root/glasskeep-enhanced/main/install.sh | sudo bash
```

## 🚀 v2.3.5 (2026-05-15)

### ➕ Added
- ⚡ One-click in-app update from the admin panel (native + Docker)
- 🔘 "Update manually" toggle for the raw curl / docker compose commands
- 📖 "View changelog" button in the admin panel
- 📊 Live RAM / Swap / CPU gauges during a native update
- 🛑 Cancel button with snapshot-based rollback
- 🎉 Auto-pop changelog modal after a successful update
- 🌍 AI translation of the changelog with live streaming
- 🛠️ Expert "Show details" panel with the raw update log
- 🧠 Smart Node heap sizing using RAM + swap so small hosts don't OOM
- 💡 Friendly failure hints (OOM, network, permissions, disk full)
- ⚙️ `UPDATE_BRANCH` / `UPDATE_BUILD_HEAP_MB` env vars for advanced setups

### 🔄 Changed
- 📦 `install.sh` now ships a dedicated `glass-keep-updater.service`
- 🐳 `docker-compose.yml` mounts the Docker socket out of the box
- 🔒 Update dismissal is now server-side, so the modal doesn't re-pop in private browsing or on another device

### 🐛 Fixed
- ✨ Various polish and minor bug fixes

## v2.3.0 (2026-05-13)

This release introduces **Android TV support** in the companion GlassKeep Enhanced Android app, along with a full branding refresh across the project.

### ✨ Added
- 📺 **Android TV support**: the existing APK now detects leanback hardware and automatically switches to a dedicated TV layout
- 🧭 **TV-optimized navigation**: Pinterest-style grid, D-pad spatial navigation, sidebar, detail viewer, and profile-picker login flow
- 🎨 **Refreshed master logo**: new branding applied consistently across the whole project
- 🌐 **Updated web assets**: refreshed favicon (`.ico` + 16/32 PNGs), PWA icons (192 / 512 / maskable), and Apple touch icon
- 📱 **Updated Android assets**: refreshed launcher icons (5 densities + adaptive foreground)
- 📺 **Updated Android TV banner**: new TV launcher banner matching the refreshed branding
- 🛠️ **Updated first-launch setup screen**: refreshed logo integrated into the Compose setup flow

### 🐛 Fixed
- ✅ Minor bug fixes

### 📦 Android APK
The companion Android app now includes **Android TV support** and refreshed branding across mobile, PWA, and TV surfaces. Download the APK below.

### 🛠️ Upgrade

**Native install:**
```bash
curl -fsSL https://raw.githubusercontent.com/Victor-root/glasskeep-enhanced/main/install.sh | sudo bash
```

## v2.2.0 (2026-05-10)

This release introduces **audio notes** as a first-class note type in GlassKeep Enhanced.

### ✨ Added
- 🎙️ **Audio notes**: record voice memos directly in the app
- 💾 **Multiple download formats**: MP3, WAV, or original raw recording
- 📊 **Storage gauge**: visual indicator for audio usage per note (100MB limit)
- ⏱️ **Scrubber bar**: seek control for audio playback
- 📱 **Responsive recording button**: icon-only on mobile, text pill on desktop
- 🤖 **Android microphone permission bridge**: proper WebView ↔ OS permission handoff

### 🐛 Fixed
- ✅ Checklist item text alignment when entering edit mode (no more visual jump)
- 🍎 iOS Safari search bar keyboard not opening on input focus
- 🔒 Android Auto Backup leaking session data after reinstall

### 📦 Android APK
The companion Android app is bumped to **v1.1.0** (versionCode 4) with proper microphone permission support for audio notes. Download the APK below.

### 🛠️ Upgrade

**Native install:**
```bash
curl -fsSL https://raw.githubusercontent.com/Victor-root/glasskeep-enhanced/main/install.sh | sudo bash
```

## v2.1.0 (2026-05-09)

### Added
- In-app version display.
- Admin-only update check against GitHub Releases.
- Update notification when a newer version is available.
- Update instructions in the admin panel.
- Direct Android APK download link in the README.

## v2.0.0 (2026-05-08)

First official stable release of **GlassKeep Enhanced**.

This release marks the fork as its own enhanced release line, based on the original Glass Keep project but with major additions and improvements.

### Added
- Local-first / offline support
- Trash / restore
- Native Android companion app
- Internationalization foundation
- Rich-text editor with live formatting
- Smarter Google Keep import
- Settings panel revamp
- Server-side encryption
- WebAuthn passkeys
- Easier self-hosting
- Drawing mode overhaul
- Provider-agnostic AI assistant
- Side-by-side note view
- Improved multi-select dock

### Improved
- Mobile and responsive usability
- Sync behavior and cross-device reliability
- Import / export and deduplication flows
- Note creation and editing flow
- Tags, filters, and note organization
- Checklists and content interactions
- Collaboration UX guardrails
- Authentication and account handling
- Repository structure and documentation

### Notes
This is the first official stable release line for **GlassKeep Enhanced**.

The original upstream project used the `1.x` version line. This fork starts its enhanced stable release line at `v2.0.0` to reflect the scale of changes introduced since the fork.
