#!/usr/bin/env bash
# =============================================================================
#  GlassKeep — self-update script (native install)
#
#  Triggered by the admin panel via the glass-keep-updater systemd unit
#  (see install.sh). Runs independently from glass-keep.service so it
#  can stop / restart the main service without killing itself.
#
#  Status JSON is written atomically to $STATUS_FILE and read by the
#  /api/admin/self-update/status endpoint. Full output also goes to
#  $LOG_FILE.
#
#  On any failure the script rolls the working tree back to the commit
#  that was checked out at the start, rebuilds, and restarts the service
#  so the admin is never left with a half-updated install.
# =============================================================================
set -u
set -o pipefail

INSTALL_DIR="${INSTALL_DIR:-/opt/glass-keep/app}"
DATA_DIR="${DATA_DIR:-/opt/glass-keep/data}"
SERVICE_NAME="${SERVICE_NAME:-glass-keep}"
# Branch to fall back to when no target release was recorded (manual
# `systemctl start`, outside the admin panel). Can be overridden via
# /opt/glass-keep/.env (`UPDATE_BRANCH=...`) to track a custom fork or
# pre-release branch.
TARGET_BRANCH="${UPDATE_BRANCH:-main}"
# The release the admin panel actually offered, written by the
# orchestrator right before it starts this unit (see
# getTargetVersionFilePath in updateOrchestrator.js). Reading it here
# means we check out THAT tag precisely, instead of whatever currently
# sits on the tip of the tracked branch — which could be ahead of the
# last tagged release.
TARGET_VERSION_FILE="${UPDATE_TARGET_VERSION_FILE:-${DATA_DIR}/.update-target-version}"
# A beta's commit, written beside the version when the admin installs a
# beta (getTargetCommitFilePath in updateStatus.js): betas share their
# version across pushes, so only the commit names the build to check out.
TARGET_COMMIT_FILE="${UPDATE_TARGET_COMMIT_FILE:-${DATA_DIR}/.update-target-commit}"
STATUS_FILE="${UPDATE_STATUS_FILE:-${DATA_DIR}/.update-status.json}"
LOG_FILE="${UPDATE_LOG_FILE:-${DATA_DIR}/.update.log}"
LOCK_FILE="${UPDATE_LOCK_FILE:-${DATA_DIR}/.update.lock}"
# Snapshot of dist/ + node_modules/ taken right before the update
# starts. On any failure we restore from here instead of re-running
# npm install + npm run build — a rebuild would just re-hit whatever
# caused the original failure (OOM on small VMs is the classic case).
BACKUP_DIR="${UPDATE_BACKUP_DIR:-${DATA_DIR}/.update-backup}"

TOTAL_STEPS=5
STARTED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
PREV_COMMIT=""
FROM_VERSION=""
TO_VERSION=""
TARGET_VERSION=""
TARGET_COMMIT=""
ROLLED_BACK=0

# The script that starts an update is the installed release's. Once it
# has downloaded the new release, it hands over to that release's own
# script (step 1 below), which knows what the new release needs (a newer
# Node.js, say). The handed-over run inherits the log, the lock and the
# snapshot, and carries on from step 2 with the state passed here.
HANDOFF="${GK_UPDATE_HANDOFF:-}"
if [[ -n "$HANDOFF" ]]; then
    STARTED_AT="${GK_UPDATE_STARTED_AT:-$STARTED_AT}"
    PREV_COMMIT="${GK_UPDATE_PREV_COMMIT:-}"
    FROM_VERSION="${GK_UPDATE_FROM_VERSION:-}"
    TARGET_VERSION="${GK_UPDATE_TARGET_VERSION:-}"
    TARGET_COMMIT="${GK_UPDATE_TARGET_COMMIT:-}"
fi

mkdir -p "$DATA_DIR"
if [[ -z "$HANDOFF" ]]; then
    : > "$LOG_FILE"

    # Tee everything from now on into the log file.
    exec > >(tee -a "$LOG_FILE") 2>&1

    # ── Lock ─────────────────────────────────────────────────────────────────
    exec 9>"$LOCK_FILE" || { echo "[self-update] cannot open lock file $LOCK_FILE"; exit 1; }
    if ! flock -n 9; then
        echo "[self-update] another update is already running: abort."
        exit 2
    fi
fi

# ── Scheduling courtesy ──────────────────────────────────────────────────────
# Demote ourselves (and our children — nice / oom_score_adj are
# inherited via fork) so the main glass-keep process keeps a usable
# slice of CPU during the heavy build step, and so the OOM killer
# goes after the updater first if memory pressure spikes. Without
# this, on a 1-2 vCPU host the npm install + vite build can starve
# the API server enough that the admin panel stops being able to
# poll status / system gauges entirely.
renice -n 10 -p $$ >/dev/null 2>&1 || true
if [[ -w "/proc/$$/oom_score_adj" ]]; then
    echo 500 > "/proc/$$/oom_score_adj" 2>/dev/null || true
fi

# ── Node heap cap for the build ──────────────────────────────────────────────
# V8 has its OWN heap limit, totally separate from the OS-visible
# RAM + swap. By default Node settles on roughly 250 MB on a small
# host and then OOMs internally even when the kernel still has
# plenty of swap to give it. Sizing the cap from the actual usable
# memory (RAM + swap) means the build can spill into swap on tiny
# machines instead of crashing on principle.
#
# Pick the smaller of "50 % of usable memory" and 1 GB — vite for
# this project tops out around 300-500 MB heap, so going above 1 GB
# is wasteful, and going below 512 MB risks crashing even on hosts
# that DO have enough memory. UPDATE_BUILD_HEAP_MB in /opt/glass-keep/.env
# overrides the auto-detection for unusual setups.
compute_build_heap_mb() {
    if [[ -n "${UPDATE_BUILD_HEAP_MB:-}" ]]; then
        echo "$UPDATE_BUILD_HEAP_MB"
        return
    fi
    local mem_kb swap_kb total_mb heap_mb
    mem_kb=$(awk '/^MemTotal:/ {print $2}' /proc/meminfo 2>/dev/null || echo 0)
    swap_kb=$(awk '/^SwapTotal:/ {print $2}' /proc/meminfo 2>/dev/null || echo 0)
    total_mb=$(( (mem_kb + swap_kb) / 1024 ))
    heap_mb=$(( total_mb * 50 / 100 ))
    if [[ $heap_mb -lt 512 ]]; then heap_mb=512; fi
    if [[ $heap_mb -gt 1024 ]]; then heap_mb=1024; fi
    echo "$heap_mb"
}
BUILD_HEAP_MB="$(compute_build_heap_mb)"
export NODE_OPTIONS="--max-old-space-size=${BUILD_HEAP_MB}"
echo "[self-update] node heap cap: ${BUILD_HEAP_MB} MB (NODE_OPTIONS=$NODE_OPTIONS)"

# ── Status writer (atomic) ───────────────────────────────────────────────────
# Uses a small node one-liner so we get correct JSON escaping for
# arbitrary user-facing strings without re-implementing JSON in bash.
write_status() {
    local state="$1"
    local step="$2"
    local message="$3"
    local err="${4:-}"
    local now
    now="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    local terminal=0
    case "$state" in
        success|error|rolled_back) terminal=1 ;;
    esac
    STATE="$state" STEP="$step" TOTAL="$TOTAL_STEPS" MESSAGE="$message" \
    STARTED_AT="$STARTED_AT" NOW="$now" TERMINAL="$terminal" \
    FROM_VERSION="$FROM_VERSION" TO_VERSION="$TO_VERSION" \
    ERR="$err" ROLLED_BACK="$ROLLED_BACK" \
    node -e '
        const fs = require("fs");
        const path = process.env.STATUS_FILE || "'"$STATUS_FILE"'";
        const data = {
            mode: "native",
            state: process.env.STATE,
            step: parseInt(process.env.STEP, 10) || 0,
            totalSteps: parseInt(process.env.TOTAL, 10) || 0,
            message: process.env.MESSAGE || "",
            startedAt: process.env.STARTED_AT || null,
            endedAt: process.env.TERMINAL === "1" ? process.env.NOW : null,
            fromVersion: process.env.FROM_VERSION || null,
            toVersion: process.env.TO_VERSION || null,
            error: process.env.ERR || null,
            rolledBack: process.env.ROLLED_BACK === "1",
        };
        const tmp = path + ".tmp";
        fs.writeFileSync(tmp, JSON.stringify(data));
        fs.renameSync(tmp, path);
    ' STATUS_FILE="$STATUS_FILE" || true
}

node_major() {
    node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0
}

node_version() {
    node -p 'process.versions.node' 2>/dev/null || echo 0
}

# Whether version $1 is older than version $2 (x.y.z).
version_lt() {
    [[ "$1" != "$2" && "$(printf '%s\n%s\n' "$1" "$2" | sort -V | head -n1)" == "$1" ]]
}

# What the panel shows for a build: a beta's version carries its commit,
# since betas share their version (buildLabel in services/buildInfo.js).
build_label() {
    if [[ "$1" == *-* && -n "$2" ]]; then echo "$1+${2:0:7}"; else echo "$1"; fi
}

read_version_from_pkg() {
    # Reads .version from package.json without needing npm/jq.
    node -e '
        try {
            console.log(require("'"$1"'").version || "");
        } catch (e) { console.log(""); }
    ' 2>/dev/null || echo ""
}

# Take a snapshot of the install dir's "built" state (dist/ and
# node_modules/) so a failed update can be reversed by just moving
# the snapshot back in place — no second npm install + npm run build
# pass that would just re-hit whatever caused the original failure
# (the OOM-during-build case on small VMs being the obvious
# motivator). Same-filesystem hardlinks are used when possible so
# the snapshot costs effectively zero disk space; we fall back to a
# real copy if dist/ or node_modules/ live on a different mount.
take_snapshot() {
    rm -rf "$BACKUP_DIR"
    mkdir -p "$BACKUP_DIR"
    # When this run started: a database copy newer than this was taken
    # by the version this run installed (see restore_database).
    touch "$BACKUP_DIR/STARTED"
    for sub in dist node_modules; do
        if [[ -d "$INSTALL_DIR/$sub" ]]; then
            if cp -al "$INSTALL_DIR/$sub" "$BACKUP_DIR/$sub" 2>/dev/null; then
                echo "[self-update] snapshot: hardlinked $sub"
            else
                echo "[self-update] snapshot: cross-FS fallback, copying $sub"
                cp -a "$INSTALL_DIR/$sub" "$BACKUP_DIR/$sub"
            fi
        fi
    done
    # Also stash package.json + lock so the running app's manifest
    # always matches the dist + node_modules we put back.
    [[ -f "$INSTALL_DIR/package.json" ]] && cp "$INSTALL_DIR/package.json" "$BACKUP_DIR/package.json"
    [[ -f "$INSTALL_DIR/package-lock.json" ]] && cp "$INSTALL_DIR/package-lock.json" "$BACKUP_DIR/package-lock.json"
    # And the previous git commit so a cancel handler (which doesn't
    # have access to this script's variables) can git-reset the
    # working tree back to the pre-update state.
    echo "$PREV_COMMIT" > "$BACKUP_DIR/PREV_COMMIT"
    # And the Node major the snapshot's native modules were built for.
    node_major > "$BACKUP_DIR/NODE_MAJOR"
}

# A run that upgraded Node and then failed restores node_modules built
# for the previous Node, whose native modules the new one refuses to
# load: rebuild them. Must run before the snapshot is wiped.
rebuild_if_node_changed() {
    local before
    before="$(cat "$BACKUP_DIR/NODE_MAJOR" 2>/dev/null || true)"
    if [[ -n "$before" && "$before" != "$(node_major)" ]]; then
        echo "[self-update] Node changed from v$before to v$(node_major): rebuilding native modules"
        (cd "$INSTALL_DIR" && npm rebuild --silent) || true
    fi
}

# Move a directory from the snapshot back into the install dir. Uses
# `mv` on the same filesystem (instant rename) when possible, falls
# back to a copy + delete if a cross-FS snapshot was made.
restore_from_snapshot() {
    local sub="$1"
    if [[ ! -e "$BACKUP_DIR/$sub" ]]; then
        return
    fi
    rm -rf "$INSTALL_DIR/$sub"
    if mv "$BACKUP_DIR/$sub" "$INSTALL_DIR/$sub" 2>/dev/null; then
        echo "[self-update] restored $sub from snapshot"
    else
        cp -a "$BACKUP_DIR/$sub" "$INSTALL_DIR/$sub"
        rm -rf "$BACKUP_DIR/$sub"
        echo "[self-update] restored $sub from snapshot (cross-FS)"
    fi
}

# The database as it was before this run. The version it installed copies
# the database before migrating it, whenever it opens one last opened by
# another build (db/dbSafety.js), naming the copy after that build: a copy
# named after the build this run replaces, taken since it started, is
# that one. A database the new version upgraded could otherwise be one
# the restored version refuses to open. Untouched when there is none.
restore_database() {
    local db_file="${DB_FILE:-${DATA_DIR}/notes.db}"
    local dir from_safe copy
    dir="$(dirname "$db_file")/backups"
    from_safe="${FROM_VERSION//[^0-9A-Za-z.+-]/_}"
    [[ -f "$BACKUP_DIR/STARTED" && -d "$dir" ]] || return 0
    copy="$(find "$dir" -maxdepth 1 -name "auto-*-from-${from_safe}.db" -newer "$BACKUP_DIR/STARTED" | sort | tail -n1)"
    [[ -n "$copy" ]] || return 0
    echo "[self-update] restoring the database from $copy"
    systemctl stop "$SERVICE_NAME" || true
    cp "$copy" "${db_file}.rollback-tmp" \
        && rm -f "${db_file}-wal" "${db_file}-shm" \
        && mv "${db_file}.rollback-tmp" "$db_file"
}

# ── Rollback ─────────────────────────────────────────────────────────────────
# Restores the install dir from the pre-update snapshot, restarts the
# service. Crucially we DO NOT re-run npm install or npm run build —
# whatever caused the update to fail (OOM, disk pressure, missing
# tooling…) would just bite us a second time. Best-effort throughout.
rollback() {
    if [[ -z "$PREV_COMMIT" ]]; then
        echo "[self-update] no previous commit recorded — skipping rollback"
        return
    fi
    echo "[self-update] rolling back to $PREV_COMMIT"
    write_status "rolling_back" 0 "Restoring previous version..." ""
    (
        cd "$INSTALL_DIR" || exit 1
        git reset --hard "$PREV_COMMIT" || true
    )
    # Restore the artifacts from the snapshot. If the snapshot is
    # incomplete for some reason (rare: someone deleted it, the
    # snapshot step itself failed silently…) we DON'T rebuild — we
    # just restart what's there and let the operator deal with it.
    restore_from_snapshot dist
    restore_from_snapshot node_modules
    if [[ -f "$BACKUP_DIR/package.json" ]]; then
        cp "$BACKUP_DIR/package.json" "$INSTALL_DIR/package.json"
    fi
    if [[ -f "$BACKUP_DIR/package-lock.json" ]]; then
        cp "$BACKUP_DIR/package-lock.json" "$INSTALL_DIR/package-lock.json"
    fi
    rebuild_if_node_changed
    restore_database || true
    # Snapshot served its purpose — wipe whatever's left so we don't
    # leak disk usage onto the data dir between updates.
    rm -rf "$BACKUP_DIR"
    # restart (not start): with the new step order the main service
    # may still be running on the half-updated checkout, so we always
    # bounce it to make sure it's running the restored code.
    systemctl restart "$SERVICE_NAME" || true
    ROLLED_BACK=1
}

# ── Error trap ───────────────────────────────────────────────────────────────
on_error() {
    local exit_code=$?
    local last_step="${CURRENT_STEP:-0}"
    local err_msg="${CURRENT_ACTION:-update failed} (exit $exit_code)"
    echo "[self-update] ERROR during step $last_step: $err_msg"
    rollback
    if [[ "$ROLLED_BACK" == "1" ]]; then
        write_status "rolled_back" "$last_step" "Previous version restored after a failed update." "$err_msg"
    else
        write_status "error" "$last_step" "Update failed." "$err_msg"
    fi
    exit "$exit_code"
}
trap on_error ERR

CURRENT_STEP=0
CURRENT_ACTION="initializing"

# A handed-over run starts at step 2: the run that handed over already
# prepared, snapshotted and downloaded.
if [[ -z "$HANDOFF" ]]; then
    # ── Preflight ────────────────────────────────────────────────────────────
    FROM_VERSION="$(read_version_from_pkg "$INSTALL_DIR/package.json")"

    # Consumed once: a stale leftover from an aborted run must never be
    # picked up by a later, unrelated invocation (e.g. someone running
    # `systemctl start` by hand for support).
    if [[ -f "$TARGET_VERSION_FILE" ]]; then
        TARGET_VERSION="$(tr -d '[:space:]' < "$TARGET_VERSION_FILE" 2>/dev/null || true)"
        rm -f "$TARGET_VERSION_FILE"
    fi
    if [[ -f "$TARGET_COMMIT_FILE" ]]; then
        TARGET_COMMIT="$(tr -d '[:space:]' < "$TARGET_COMMIT_FILE" 2>/dev/null || true)"
        rm -f "$TARGET_COMMIT_FILE"
    fi

    write_status "preparing" 0 "Preparing update..." ""

    if [[ ! -d "$INSTALL_DIR/.git" ]]; then
        echo "[self-update] $INSTALL_DIR is not a git checkout: refusing to update."
        write_status "error" 0 "Install directory is not a git checkout." "missing .git"
        exit 1
    fi

    PREV_COMMIT="$(cd "$INSTALL_DIR" && git rev-parse HEAD 2>/dev/null || true)"
    echo "[self-update] previous commit: $PREV_COMMIT"
    FROM_VERSION="$(build_label "$FROM_VERSION" "$PREV_COMMIT")"

    if [[ -n "$TARGET_COMMIT" && ! "$TARGET_COMMIT" =~ ^[0-9a-f]{40}$ ]]; then
        echo "[self-update] invalid target commit: $TARGET_COMMIT"
        write_status "error" 0 "Update failed." "invalid target commit"
        exit 1
    fi

    # Snapshot the current built artifacts so a failed update can be
    # undone without rebuilding (the rebuild would just re-hit OOM /
    # whatever caused the original failure). Cheap thanks to hardlinks
    # when the install dir + data dir share a filesystem.
    take_snapshot

    # Step order rationale: we do all the "heavy" work (git pull, npm
    # install, npm build) BEFORE stopping the service. The frontend is
    # polling /api/admin/self-update/status, so as long as glass-keep is
    # up the user sees real-time progress. We only cut the service for
    # the final restart, which is brief (~2 s). Running git/npm in place
    # is safe because the live Node process keeps its modules in memory:
    # it doesn't re-read source files at runtime, so we can update them
    # under its feet without breaking anything.

    # ── Step 1: pull the latest code ─────────────────────────────────────────
    CURRENT_STEP=1
    CURRENT_ACTION="downloading the latest version"
    write_status "fetching" "$CURRENT_STEP" "Downloading the latest version..." ""
    (
        cd "$INSTALL_DIR"
        # Guard against local edits leaking into the rebuild.
        if [[ -n "$TARGET_COMMIT" && "$TARGET_COMMIT" == "$PREV_COMMIT" ]]; then
            # A beta already checked out (its Node.js catch-up).
            echo "[self-update] already on ${TARGET_COMMIT}: nothing to download"
        elif [[ -n "$TARGET_COMMIT" ]]; then
            # A beta: the exact commit the beta workflow validated,
            # wherever its branch has moved since.
            echo "[self-update] target beta: v${TARGET_VERSION} at ${TARGET_COMMIT}"
            git fetch --depth=1 origin "$TARGET_COMMIT"
            git reset --hard "$TARGET_COMMIT"
        elif [[ -n "$TARGET_VERSION" && "$TARGET_VERSION" == "$FROM_VERSION" ]]; then
            # Started by the running release for itself (its Node.js
            # catch-up): its code is already here, wherever it came from.
            echo "[self-update] already on v${TARGET_VERSION}: nothing to download"
        elif [[ -n "$TARGET_VERSION" ]]; then
            # The exact release the admin was offered: fetch and check out
            # its tag, never the tracked branch's current tip, which may
            # already be ahead of the last tagged release.
            echo "[self-update] target release: v${TARGET_VERSION}"
            # Forced (+): a local tag ref of the same name left over from an
            # earlier attempt must not silently win over what origin actually
            # has for that tag today. Without the +, git rejects the update
            # instead of failing loudly, and the reset below would then run
            # against stale data.
            git fetch --depth=1 origin "+refs/tags/v${TARGET_VERSION}:refs/tags/v${TARGET_VERSION}"
            git reset --hard "refs/tags/v${TARGET_VERSION}"
        else
            # No release recorded: a manual `systemctl start`, outside the
            # admin panel. Fall back to the tracked branch, as before.
            echo "[self-update] no target release recorded, falling back to branch: $TARGET_BRANCH"
            git fetch --depth=1 origin "$TARGET_BRANCH"
            git reset --hard "origin/$TARGET_BRANCH"
        fi
    )
fi

TO_VERSION="$(read_version_from_pkg "$INSTALL_DIR/package.json")"
echo "[self-update] new package.json version: ${TO_VERSION:-unknown}"

if [[ -n "$TARGET_VERSION" && "$TO_VERSION" != "$TARGET_VERSION" ]]; then
    CURRENT_ACTION="v${TARGET_VERSION} reports version ${TO_VERSION:-unknown}, not ${TARGET_VERSION}"
    false
fi
TO_VERSION="$(build_label "$TO_VERSION" "$TARGET_COMMIT")"

# ── Hand over to the new release's script ────────────────────────────────────
# Only to a script that knows how to take over (one older than this
# mechanism would start a whole new update). execfail: a failed exec
# goes through the error trap and rolls back instead of exiting.
NEW_SCRIPT="$INSTALL_DIR/scripts/self-update.sh"
if [[ -z "$HANDOFF" ]] && grep -q "GK_UPDATE_HANDOFF" "$NEW_SCRIPT" 2>/dev/null; then
    CURRENT_ACTION="handing over to the new version's update script"
    echo "[self-update] handing over to the update script of v${TO_VERSION:-unknown}"
    shopt -s execfail
    GK_UPDATE_HANDOFF=1 \
    GK_UPDATE_STARTED_AT="$STARTED_AT" \
    GK_UPDATE_PREV_COMMIT="$PREV_COMMIT" \
    GK_UPDATE_FROM_VERSION="$FROM_VERSION" \
    GK_UPDATE_TARGET_VERSION="$TARGET_VERSION" \
    GK_UPDATE_TARGET_COMMIT="$TARGET_COMMIT" \
    exec bash "$NEW_SCRIPT"
fi

# ── Step 2: Node.js runtime ──────────────────────────────────────────────────
# The release names the oldest Node.js it runs on (package.json engines):
# a newer major, or a patch release that fixes a security flaw.
# Upgrading before the install gets the native modules built for it.
CURRENT_STEP=2
CURRENT_ACTION="upgrading Node.js"
REQUIRED_NODE="$(cd "$INSTALL_DIR" && node -p 'require("./server/services/semver").requiredNodeVersion(require("./package.json")) || ""' 2>/dev/null || true)"
REQUIRED_NODE_MAJOR="${REQUIRED_NODE%%.*}"
if [[ -n "$REQUIRED_NODE" ]] && version_lt "$(node_version)" "$REQUIRED_NODE"; then
    write_status "upgrading_runtime" "$CURRENT_STEP" "Upgrading Node.js to v${REQUIRED_NODE}..." ""
    echo "[self-update] upgrading Node.js from $(node --version) to v${REQUIRED_NODE} or later"
    curl -fsSL "https://deb.nodesource.com/setup_${REQUIRED_NODE_MAJOR}.x" | bash -
    # Waits for an apt run already holding the lock (unattended upgrades)
    # instead of failing the update on it.
    DEBIAN_FRONTEND=noninteractive apt-get install -y -o DPkg::Lock::Timeout=300 nodejs
    echo "[self-update] Node.js is now $(node --version)"
    if version_lt "$(node_version)" "$REQUIRED_NODE"; then
        CURRENT_ACTION="Node.js v${REQUIRED_NODE} could not be installed"
        false
    fi
fi

# ── Step 3: install dependencies ─────────────────────────────────────────────
CURRENT_STEP=3
CURRENT_ACTION="installing dependencies"
write_status "installing" "$CURRENT_STEP" "Installing dependencies..." ""
(
    cd "$INSTALL_DIR"
    # systemd starts us with NODE_ENV=production (from /opt/glass-keep/.env),
    # which makes npm strip devDependencies, including vite and
    # @vitejs/plugin-react, both of which are needed by the next step's
    # `vite build`. Scope NODE_ENV=development to just this command and
    # pass --include=dev for belt-and-suspenders so the build that follows
    # has everything it needs.
    # npm ci installs exactly the release's lockfile into a fresh
    # node_modules, so native modules are always built for the Node that
    # runs them, and the checkout's package-lock.json is never rewritten.
    NODE_ENV=development npm ci --silent --include=dev
)

# ── Step 4: build the front-end ──────────────────────────────────────────────
CURRENT_STEP=4
CURRENT_ACTION="building the application"
write_status "building" "$CURRENT_STEP" "Building the application..." ""
(
    cd "$INSTALL_DIR"
    npm run build
)

# ── Step 5: restart the service ──────────────────────────────────────────────
# This is the only moment the app is unreachable. The frontend will
# briefly show "waiting for the server" here before resuming.
CURRENT_STEP=5
CURRENT_ACTION="restarting the service"
write_status "starting_service" "$CURRENT_STEP" "Restarting the service..." ""
systemctl restart "$SERVICE_NAME"

# The new version has to stay up: running with the same process for
# STABLE_SECONDS in a row. One that crashes once started is restarted by
# systemd (Restart=always) and would look active at a single glance,
# while it keeps falling over on data it may already have migrated: it
# is rolled back, database included, like any failed update. A slow host
# gets until STARTUP_TIMEOUT for that.
STABLE_SECONDS="${UPDATE_STABLE_SECONDS:-15}"
STARTUP_TIMEOUT="${UPDATE_STARTUP_TIMEOUT:-90}"
stable_pid=""
stable_for=0
waited=0
while (( stable_for < STABLE_SECONDS && waited < STARTUP_TIMEOUT )); do
    sleep 1
    waited=$((waited + 1))
    pid="$(systemctl show -p MainPID --value "$SERVICE_NAME" 2>/dev/null || echo 0)"
    if systemctl is-active --quiet "$SERVICE_NAME" && [[ "$pid" != "0" ]]; then
        if [[ "$pid" == "$stable_pid" ]]; then
            stable_for=$((stable_for + 1))
        else
            stable_pid="$pid"
            stable_for=0
        fi
    else
        stable_pid=""
        stable_for=0
    fi
done
if (( stable_for < STABLE_SECONDS )); then
    CURRENT_ACTION="service failed to start after update"
    false
fi

# ── Success ──────────────────────────────────────────────────────────────────
trap - ERR
# Update worked — the snapshot served its purpose and is just disk
# usage at this point. Wipe it.
rm -rf "$BACKUP_DIR"
write_status "success" "$TOTAL_STEPS" "Update completed successfully." ""
echo "[self-update] done."
exit 0
