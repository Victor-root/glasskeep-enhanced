<div align="center">

[![Latest release](https://img.shields.io/github/v/release/Victor-root/glasskeep-enhanced?style=for-the-badge\&logo=github\&label=release)](https://github.com/Victor-root/glasskeep-enhanced/releases)
[![Last update](https://img.shields.io/github/last-commit/Victor-root/glasskeep-enhanced/main?style=for-the-badge\&logo=git\&label=last%20update)](https://github.com/Victor-root/glasskeep-enhanced/commits/main)
[![Active development](https://img.shields.io/badge/Active-development-2ea44f?style=for-the-badge\&logo=rocket\&logoColor=white)](https://github.com/Victor-root/glasskeep-enhanced/commits/main)

[![Easy install](https://img.shields.io/badge/Easy-install%20script-2ea44f?style=for-the-badge\&logo=gnubash\&logoColor=white)](https://github.com/Victor-root/glasskeep-enhanced#-installation)
[![Docker](https://img.shields.io/badge/Docker-GHCR-2496ED?style=for-the-badge\&logo=docker\&logoColor=white)](https://github.com/Victor-root/glasskeep-enhanced#-docker-installation)
[![Android](https://img.shields.io/badge/Android-APK-3DDC84?style=for-the-badge\&logo=android\&logoColor=white)](https://github.com/Victor-root/glasskeep-enhanced/releases/download/v2.8.0/GlassKeep-v1.6.0.apk)
[![Android TV](https://img.shields.io/badge/Android%20TV-supported-3DDC84?style=for-the-badge\&logo=androidtv\&logoColor=white)](https://github.com/Victor-root/glasskeep-enhanced/releases/download/v2.8.0/GlassKeep-v1.6.0.apk)
[![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8?style=for-the-badge\&logo=pwa\&logoColor=white)](https://github.com/Victor-root/glasskeep-enhanced)

<a href="https://victor-root.github.io/glasskeep-enhanced/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/website-dark.webp"><img width="820" alt="The GlassKeep website: the feature list, real screenshots, the six workspace themes, and the install instructions" src=".github/assets/website-light.webp" /></picture></a>

**[victor-root.github.io/glasskeep-enhanced](https://victor-root.github.io/glasskeep-enhanced/)**: full feature list, real screenshots, the six workspace themes and the install instructions.

</div>

# ✨ GlassKeep

> A self-hosted, local-first notes app with offline support, safer note management, great mobile usability, straightforward self-hosting and a native Android app.
>
> Originally based on [Glass Keep](https://github.com/nikunjsingh93/react-glass-keep).

---

## 🎯 Features

* 🔄 **Local-first**: works offline, installable as a PWA
* ✏️ **Text notes** with a live-formatting editor, **checklists**, **drawings**, **audio notes**, images and **file attachments**
* 🗑️ **Trash and restore**, import / export (ZIP backup with attachments, JSON, Google Keep Takeout)
* 👥 **Multi-user**, with real-time collaboration, even across two paired servers
* 🪟 Side-by-side note reading and comparison
* ⏰ **Reminders** with notifications everywhere, even on the closed Android app
* 🤖 Optional **AI assistant** on any OpenAI-compatible endpoint
* 🔐 **Passkeys**, **single sign-on**, at-rest encryption, secret recovery key
* 📱 **Android app** and 📺 **Android TV** layout
* 🚀 **One-click updates** and a **beta channel** from the admin panel
* 🌍 Several languages, easy to extend

The complete list is in [`IMPROVEMENTS.md`](./IMPROVEMENTS.md).

---

## 📱 Android app + 📺 Android TV

The same APK runs on phones, tablets and Android TV: the app picks the TV layout (made for the couch and the D-pad) on its own. It is a WebView wrapper around your server, so it does not change with every release.

[Download latest Android APK](https://github.com/Victor-root/glasskeep-enhanced/releases/download/v2.8.0/GlassKeep-v1.6.0.apk)

[![Get it on Omnify](https://victor-root.github.io/Omnify/assets/get-it-on-omnify.svg)](https://victor-root.github.io/Omnify/add?url=https%3A%2F%2Fgithub.com%2FVictor-root%2Fglasskeep-enhanced) <a href="https://github.com/Victor-root/glasskeep-enhanced/releases"><img src="docs/badges/get-it-on-github.svg" alt="Get it on GitHub"/></a>

Current APK version: `1.6.0` · source in the `android/` directory.

> 🔑 Passkeys work natively in the app from APK `1.3.0` with server `v2.3.7` or later. Setup guide and troubleshooting: [`PASSKEYS.md`](./PASSKEYS.md).

---

## 🖥 Installation

<details open>
<summary><b>🐧 Recommended native installation (Debian / Ubuntu / Proxmox LXC)</b></summary>

Run as **root** on a clean Debian-based system:

```bash
curl -fsSL https://raw.githubusercontent.com/Victor-root/glasskeep-enhanced/main/install.sh | sudo bash
```

The script is designed to make installation as simple as possible:

* it directly offers **install / update / uninstall**
* it asks for the important information up front
* it creates the admin account
* it generates the configuration automatically
* it sets up the systemd service
* it can handle **HTTPS** depending on your setup:

  * **reverse proxy**
  * **self-signed certificate**
  * **custom SSL certificate**
* it optionally sets up **at-rest encryption** to protect notes in the database (you can enable it later from the admin panel if you prefer)

> This is the main installation method recommended for this project.

<details>
<summary>⚠️ <b>Two settings to check on your reverse proxy</b></summary>

**Raise the request size limit.** Notes carry their images inline, so a note
with a couple of photos is several MB. GlassKeep itself accepts up to 160 MB,
but nginx refuses anything over **1 MB** by default and answers `413` before
the request ever reaches it. That breaks image uploads, imports, and
cross-server sharing of notes with pictures. In your `server { … }` block:

```nginx
client_max_body_size 160m;
```

Caddy has no such limit by default; Apache uses `LimitRequestBody 0`; on
Traefik it is unlimited unless you set `buffering.maxRequestBodyBytes`.

File attachments are limited separately, in the admin panel (100 MB by
default): if you raise that past 160 MB, raise this limit with it.

**Keep custom error pages away from `/api/`.** If your proxy replaces upstream
error responses with its own pages, GlassKeep's answers stop reaching the
browser. The app says *why* a request failed in the response body, so a wrong
passphrase, a rejected recovery key or a taken email all arrive as an HTML page
the app cannot read, and the screen can only fall back to a vague message. In
nginx this is `proxy_intercept_errors on;` combined with `error_page`; turn it
off where the API lives:

```nginx
location /api/ {
    proxy_intercept_errors off;
    proxy_pass http://127.0.0.1:8080;
    # … your existing proxy_set_header lines
}
```

Your pretty pages keep working everywhere else. On Traefik the equivalent is
scoping the `errors` middleware so it does not cover `/api/`; Caddy's
`handle_errors` should likewise skip it.

</details>

</details>

---

<a id="-docker-installation"></a>

<details>
<summary><b>🐳 Docker installation</b></summary>

Docker is also available, especially for NAS and similar environments. The same `docker-compose.yml` works whether you deploy from a terminal or from a graphical interface. Pick the one that matches your setup.

#### 📋 The compose file

```yaml
services:
  glasskeep:
    image: ghcr.io/victor-root/glasskeep-enhanced:latest
    container_name: glasskeep
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      ADMIN_EMAIL: "your-admin-username"
      ADMIN_PASSWORD: "choose-a-strong-password"
      # Optional, for passkeys on a public domain (see the passkey note).
      # WEBAUTHN_RP_ID: "notes.example.com"
    volumes:
      - ./data:/data
      # Lets the admin panel update the container in one click.
      - /var/run/docker.sock:/var/run/docker.sock
```

Once the container is up, open `http://<your-host>:8080` and sign in with the admin username and password you chose.

<details>
<summary>🔑 <b>Passkeys behind a reverse proxy</b></summary>

A passkey is tied to a domain name, and the server will not read that name off the requests it receives, since whoever sends a request writes it. Confirm your domain once from the admin panel, under **Login page settings**, or uncomment `WEBAUTHN_RP_ID` in the compose file to pin it there instead. Both work; on a local address there is nothing to do at all.

</details>

#### 🚀 Deploy

<details>
<summary><b>🖥️ Command line (Linux / macOS / WSL)</b></summary>

Edit the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values below, then paste the whole block into your terminal. It creates the folder, writes the compose file and starts the container in one go.

```bash
mkdir -p ~/glasskeep && cd ~/glasskeep && cat > docker-compose.yml <<'EOF'
services:
  glasskeep:
    image: ghcr.io/victor-root/glasskeep-enhanced:latest
    container_name: glasskeep
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      ADMIN_EMAIL: "your-admin-username"
      ADMIN_PASSWORD: "choose-a-strong-password"
      # Optional, for passkeys on a public domain (see the passkey note).
      # WEBAUTHN_RP_ID: "notes.example.com"
    volumes:
      - ./data:/data
      # Lets the admin panel update the container in one click.
      - /var/run/docker.sock:/var/run/docker.sock
EOF
docker compose up -d
```

> 🐳 **Don't have Docker yet?**
>
> * **Linux**: one-liner that works on Debian / Ubuntu / Fedora / Arch / …:
>
>   ```bash
>   curl -fsSL https://get.docker.com | sudo sh
>   ```
>
> * **macOS / Windows**: install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and make sure it's running before continuing.

</details>

<details>
<summary><b>🐙 Portainer</b></summary>

1. Open Portainer → select your environment → **Stacks** → **Add stack**
2. Give it a name (e.g. `glasskeep`)
3. Choose **Web editor** and paste the compose file above
4. Edit the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values
5. Click **Deploy the stack**

The container appears in the **Containers** tab once it's pulled and started.

</details>

<details>
<summary><b>📦 Synology (Container Manager / DSM 7.2+)</b></summary>

1. Open **Container Manager** → **Project** → **Create**
2. Set **Project name** to `glasskeep` and **Path** to a folder of your choice (e.g. `/docker/glasskeep`)
3. **Source** → **Create docker-compose.yml** and paste the compose file above
4. Edit the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values
5. Click **Next** → **Done**

On DSM the Docker socket is owned by `root:root` (there is no `docker` group). GlassKeep's entrypoint detects this and grants the in-container `node` user access to it automatically, so the in-app **"Update now"** button works after the container's first start, no extra setup. If you added the socket mount to an **existing** project, recreate the container once (stop then start the project in Container Manager, or `docker compose up -d --force-recreate`) so the entrypoint can apply the permission.

</details>

<details>
<summary><b>🟧 Unraid</b></summary>

The simplest route is the **Compose Manager** plugin (Community Apps):

1. Install **Compose Manager** from Community Apps if you don't have it
2. Go to the **Docker** tab → **Add New Stack** → name it `glasskeep`
3. Click the gear → **Edit Stack** → **Compose** and paste the compose file above
4. Adjust the `ADMIN_*` values, click **Save**
5. Click **Compose Up**

You can also use the native **Add Container** form, but the compose route preserves the Docker-socket mount for one-click updates.

</details>

<details>
<summary><b>🏠 CasaOS</b></summary>

1. Click the **➕** icon on the dashboard → **Install a customized app** → **Import**
2. Paste the compose file above
3. Edit the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values
4. Click **Install**

The app shows up on the dashboard with a launcher tile pointing to port 8080.

</details>

<details>
<summary><b>🛟 TrueNAS SCALE</b></summary>

TrueNAS SCALE doesn't ship a generic compose UI, so the simplest route is the built-in shell:

1. Open **System Settings** → **Shell**
2. Create a folder for the stack: `mkdir -p /mnt/<your-pool>/glasskeep && cd $_`
3. Paste the compose file above into `docker-compose.yml`
4. Run `docker compose up -d`

</details>

<details>
<summary><b>🔄 Update</b></summary>

The easiest way is to open the admin panel and click **"Update now"**: the new image is pulled and the container is replaced automatically. Your data is preserved.

If you prefer the command line:

```bash
cd ~/glasskeep && docker compose pull && docker compose up -d
```

> 💡 **Existing install without one-click updates?** Add `- /var/run/docker.sock:/var/run/docker.sock` under the `volumes:` block of your `docker-compose.yml` (or redeploy from the current example above, keeping your `ADMIN_*` values and your `./data` volume), then re-deploy once. The in-app **Update now** button takes over from there.

</details>

</details>

---

## 🧪 Beta channel

Want new features early? In the admin panel, under **Server version → Update channel**, pick **Beta**: GlassKeep backs your database up, then installs the latest beta with the usual one-click update. Every beta passes the test suites and a rollback test first, and you can go back to **Stable** at any time.

> 📘 How betas are published and how your data stays safe: [`BETA.md`](./BETA.md)

---

## 🤖 AI assistant

GlassKeep connects to any **OpenAI-compatible** endpoint (Ollama, Open WebUI, LiteLLM, OpenAI, OpenRouter, …) for a **global AI search** and a **per-note assistant**. Admins can turn it off, set a server-side provider, or let each user bring their own.

> ⚠️ Notes sent to a remote provider leave your instance. For sensitive data, prefer a local setup.

> 📘 Setup guide: [`AI_CHANGES.md`](./AI_CHANGES.md)

---

## 🔐 Single sign-on (OpenID Connect)

Users can sign in through an OpenID Connect provider (Authentik, Keycloak, Authelia, Zitadel, Pocket ID, …). The admin turns on **Allow single sign-on** and picks the policy; everyone links their account in **Settings → Security**. The flow runs on the server (Authorization Code + PKCE).

> 📘 Setup guide with screenshots: [victor-root.github.io/glasskeep-enhanced/sso.html](https://victor-root.github.io/glasskeep-enhanced/sso.html) · in text, with troubleshooting: [`SSO.md`](./SSO.md)

---

<details>
<summary><b>🌍 Adding a new language</b></summary>

1. Copy `src/i18n/locales/en.js` to a new file, e.g. `src/i18n/locales/it.js`, and translate all values
2. In `src/i18n/index.js`:

   * import the new locale: `import { it } from "./locales/it";`
   * add the language code to `SUPPORTED_LANGUAGES`: `export const SUPPORTED_LANGUAGES = ["fr", "en", "it"];`
   * add the native display name to `LANGUAGE_NATIVE_LABELS`: `it: "Italiano"`
   * extend the dict selector: `const dict = locale === "fr" ? fr : locale === "it" ? it : en;`
3. In `server/routes/profileRoutes.js`, add the new code to the validation allowlist in `PATCH /api/user/profile` (the line that checks `lang !== "fr" && lang !== "en"`)
4. Rebuild the app: `npm run build`

The language selector in the settings panel shows the new option automatically. Missing keys fall back to English.

</details>

<details>
<summary><b>🔐 Security notes</b></summary>

* `JWT_SECRET` is generated automatically by the native install script; if you run the server outside the script, provide your own valid secret
* serving the app behind HTTPS is recommended
* treat the recovery secret key like a password

</details>

<details>
<summary><b>🗺️ Roadmap</b></summary>

* More translations with better RTL language support
* The Android app on **F-Droid**

</details>

---

## 💜 Support

GlassKeep is free, and will stay that way. I build it in my spare time, because I love open source and self-hosting.

The simplest way to help costs nothing: **⭐ star the repository**. It helps other people find GlassKeep, and it shows me the project is worth the time I put into it. A bug report or a translation helps a lot too.

And if you feel like giving something back, you can, entirely optional:

- **Bitcoin (BTC)**: `bc1q0juq85jc0ja56uw6y3vgr027czsw26cam926tn`
- **Monero (XMR)**: `8BwqFRk7ofSLkYq2gtRyWEBQit86C58M6SebpEL7kP5R2vWPsAUGobGDMfR3aKA1jHJ5Qp8qbYyNLZLFv9z6YBdaKixGyPt`

---

## 🙏 About this project

GlassKeep started from [Glass Keep](https://github.com/nikunjsingh93/react-glass-keep) by [nikunjsingh93](https://github.com/nikunjsingh93), a project I genuinely liked. What began as a French translation grew into a much broader project, with its own direction and clear attribution to the original. Thanks to its author for the foundation.

Thanks also to [@Rikhtar](https://github.com/Rikhtar) for active testing, bug reports and UX feedback.

## 📝 License

MIT. Originally based on [Glass Keep](https://github.com/nikunjsingh93/react-glass-keep) by [nikunjsingh93](https://github.com/nikunjsingh93); the original attribution remains preserved in the project.
