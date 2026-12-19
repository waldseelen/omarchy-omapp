# PROGRESS.md

## Current Gate Status (2026-12-19)

- All seven Node.js unit suites: **PASS**.
- `omarchy plugin validate .`: **PASS**; every QML and JS source file is within 400 lines; no hardcoded hexadecimal QML colors.
- Temporary-directory integration checks: cache deletion, symlink rejection, XDG/Lua autostart toggles, backup, purge and restore all passed.
- User confirmed the corrected Pacman purge works after restarting the shell. Clean All viewport layout has been validated statically; live UI and privileged batch execution have not been independently verified.

## 2026-12-19 — Janitor Reliability, Process Safety & Clean All

- Corrected Pacman cache cleanup to target all cached package versions (`paccache -rk0`) and verify archive bytes remaining before reporting success. Scan reports package archives rather than incomplete download directories.
- Added sequential nine-category Clean All with confirmation, per-action progression, failure summary and final rescan; placed the primary button in the existing header to preserve viewport height.
- Hardened Janitor cache deletion against symlink traversal and misleading success messages, excluded live Chromium singleton links, corrected journal rotation/vacuum and Docker failure reporting, and limited daemon cleanup to user-owned cache-only GPG agents.
- Removed session-long password storage; sudo authentication uses stdin and subsequent commands use noninteractive timestamp authentication. Fixed password field binding and action error feedback.
- Hardened process ID validation, desktop application launching, residual deletion and archive restoration; added Lua and XDG autostart toggles with stale-line validation.
- Extended regression tests for the command construction, batch progression, launch, restoration and protected paths.

## Previous Gate Status (2026-10-30)

- `omarchy plugin validate /home/hp/Work/omarchy-omapp`: **PASS** exit 0, schemaVersion 1, valid manifest & kinds/entrypoints mapping
- `for t in tests/test_*.js; do node "$t" || exit 1; done`: **PASS** 7 suites (`test_safe_ops`, `test_sudo_keeper`, `test_scanner`, `test_sorter`, `test_task_manager`, `test_leftover_hunter`, `test_extended_modules`); 0 errors
- `wc -l *.qml ui/*.qml script/*.js`: **PASS** all 25 source files ≤400 lines (max: `Omapp.qml` 400 lines, `LeftoverReviewModal.qml` 396 lines)
- `! grep -En '#[0-9a-fA-F]{6}' *.qml ui/*.qml`: **PASS** 0 hardcoded hex colors across all QML files

## 2026-10-30 — Ghost Daemon Cleaner & Purge Process Kill Hardening

- **Değişen alanlar (`path›symbol`)**:
  - `script/JanitorOps.js›buildJanitorScanScript, parseJanitorStats, buildCleanGhostDaemonsCommand, buildCleanCommand`: Added 9th System Janitor category `daemons` detecting lingering cache/VPN background processes (`gpg-agent` / `scdaemon` with `--homedir ~/.cache/` and `protonvpn` daemons) plus uninstalled Proton cache/config folders; added 1-click clean command `buildCleanGhostDaemonsCommand` to kill them and purge uninstalled residual VPN files.
  - `SystemJanitorView.qml`: Expanded bento grid to 9 cards arranged in a 3x3 layout (`columns: 3`); added "Ghost Daemons" card with live count, inline confirmation, and clean action.
  - `script/SafeOps.js›buildPurgeCommand`: Enhanced leftover purge command to invoke `fuser -k -9 "$p"` and `pkill -9 -f "$p"` before `rm -rf -- "$p"`, ensuring background processes holding file descriptors or sockets in target directories are terminated cleanly.
  - `script/LeftoverHunter.js›buildOrphanDotfilesScanScript`: Removed bare `proton` from the system whitelist so uninstalled Proton VPN directories (`~/.cache/Proton`, `~/.config/Proton`) are flagged as orphaned dotfiles.
  - `tests/test_safe_ops.js`, `tests/test_extended_modules.js`, `tests/test_leftover_hunter.js`: Updated assertions for `buildPurgeCommand` process termination prefix, `daemons` janitor scan stats & clean command, and `proton` whitelist exclusion.
- **Kanıt**: 7 Node.js test suites PASS (exit 0); `wc -l` ≤400 lines across all 25 files; 0 hex colors PASS; `omarchy plugin validate .` PASS; `omarchy-restart-shell` verified.
- **Kalan boşluk**: Yok.

## 2026-10-28 — Pacman Cache Purge Fix (`-rk0`) & Janitor UI Labeling

- **Değişen alanlar (`path›symbol`)**:
  - `script/SudoKeeper.js›buildCacheCleanCommand`: Changed `paccache -rk1` to `paccache -rk0 -ruk0` (with `pacman -Scc --noconfirm` fallback) so all candidate packages in `/var/cache/pacman/pkg` are reclaimed instead of preserving 1 version of all currently installed packages.
  - `SystemJanitorView.qml`: Updated Pacman Cache card subtext to `/var/cache/pacman/pkg (purge all)` and button label to `Purge Cache`.
  - `tests/test_sudo_keeper.js`: Added unit test assertion verifying `buildCacheCleanCommand` contains `paccache -rk0`.
- **Kanıt**: 7 Node.js test suites PASS (exit 0); `wc -l` ≤400 lines across all 25 files; 0 hex colors PASS; `omarchy plugin validate .` PASS; `omarchy-restart-shell` verified.
- **Kalan boşluk**: Yok.

## 2026-10-28 — Orphan Dotfile Scanner Hardening & Backup Recovery

- **Değişen alanlar (`path›symbol`)**:
  - `script/LeftoverHunter.js›buildOrphanDotfilesScanScript`: Indexed first hyphen-token prefixes (`${p%%-*}` so `heroic-games-launcher-bin` protects `heroic`), `/usr/bin/*` & `~/.local/bin/*` executables (`nvim`, `gh`, etc.), `/usr/share/applications/*.desktop` & `~/.local/share/applications/*.desktop` entries, directory prefix matching (`${bn%%[-_]*}` so `heroic_gogdl` and `omarchy-*` are protected), and gaming/runtime caches (`heroic`, `legendary`, `proton`, `protonfixes`, `winetricks`, `wine`, `steam`, `lutris`, `antigravity`, `radv_builtin_shaders`, `tracker3`, `debuginfod_client`, `node-gyp`).
  - `tests/test_leftover_hunter.js`: Added unit test coverage for `buildOrphanDotfilesScanScript` binary, prefix, and gaming/runtime guards.
- **Kanıt**: Restored `orphans-20261028160858.tar.gz` (`~/.config/heroic`, `~/.config/nvim`, etc.) and verified `Cyberpunk 2077` (`93 GB`) + Epic/GOG auth restored; `omarchy plugin validate .` PASS (exit 0); 7 Node.js test suites PASS (exit 0); `wc -l` ≤400 lines PASS across all 25 files; 0 hex colors PASS.
- **Kalan boşluk**: Yok.

## 2026-10-28 — Hyprland Shortcut Passthrough, Dynamic Layer Focus & Shell Hide Sync

- **Değişen alanlar (`path›symbol`)**:
  - `Omapp.qml›WlrLayershell.keyboardFocus`: Switched from static `Exclusive` to dynamic `root.opened ? WlrKeyboardFocus.Exclusive : WlrKeyboardFocus.None`, guaranteeing zero keyboard grab when closed or hidden.
  - `Omapp.qml›Keys.onPressed`: Added explicit `event.modifiers & Qt.MetaModifier` interceptor; passes all Super combinations to Hyprland compositor (`event.accepted = false`), while honoring `Super+P` and `Super+Ccedilla` to close the overlay; single-key hotkeys strictly guarded by `event.modifiers === Qt.NoModifier`.
  - `Omapp.qml›close, _closing`: Synchronized close lifecycle with `omarchy-shell` via `root.shell.hide("waldseelen.omapp")` with `_closing` recursion guard so `toggle` IPC never enters an out-of-sync state.
- **Kanıt**: `omarchy plugin validate .` PASS (exit 0), 7 Node.js test suites PASS (exit 0), `wc -l Omapp.qml` = 400 lines PASS, 0 hex colors PASS, `omarchy-restart-shell` verified, `omapp` toggle on/off verified with `hyprctl layers`.
- **Kalan boşluk**: Yok.

## 2026-10-28 — Sudo `TS_PPID` Outer-Argv Elevation, `stdin` EOF Streaming & Detached Argv Fix

- **Değişen alanlar (`path›symbol`)**:
  - `script/SudoKeeper.js`, `script/JanitorOps.js`, `script/StartupServices.js`, `script/TaskControl.js`, `script/TaskManager.js`: Moved `["sudo", "-S", "-p", "", ...]` to `argv[0]` across all privileged commands (`buildOrphanCleanCommand`, `buildCacheCleanCommand`, `buildCleanJournalCommand`, `buildUninstallCommand`, `buildBatchUninstallCommand`, `buildDowngradeCommand`, `buildServiceActionCommand`, `buildKillCommand`, `buildFreezeCommand`, `buildReniceCommand`, `buildAffinityCommand`) so `sudo` never runs inside a child `bash -c` subshell with a mismatched `PPID`.
  - `Omapp.qml›pipeSudoKey, runWithSudoStdin, sudoAuthProc, actionRunnerProc, uninstallProc, taskActionProc`: Added in-memory `sudoSessionKey` streaming over `stdin` with immediate `stdinEnabled = false` (`EOF`) on `onStarted`; replaced all broken `Util.execDetached(array)` calls with `Quickshell.execDetached(array)` and `taskActionProc`; surfaced `2>&1` stdout errors when `actErr.text` is empty; reloaded live shell via `omarchy-shell shell rescanPlugins`.
  - `OmappBarWidget.qml`: Replaced `Util.execDetached([...])` fallback with `Quickshell.execDetached([...])`.
  - `tests/test_sudo_keeper.js`, `tests/test_task_manager.js`, `tests/test_extended_modules.js`: Updated unit test assertions for outer `["sudo", "-S", "-p", "", ...]` command vectors.
- **Kanıt**: `omarchy plugin validate .` PASS (exit 0), `omarchy-shell shell rescanPlugins` PASS (0 QML warnings/errors), 7 Node.js test suites PASS (exit 0), `wc -l` ≤400 lines PASS across all 25 source files, 0 hex colors PASS.
- **Kalan boşluk**: Yok.

## 2026-10-28 — Sudo Root Persistence, Modal Focus & Janitor Feedback Hardening

- **Değişen alanlar (`path›symbol`)**:
  - `Omapp.qml›sudoAuthProc, sudoKeepaliveTimer, lockSudo, onSudoClicked`: Switched authentication from subshell pipeline to direct `["sudo", "-S", "-v"]` with `stdinEnabled: true` so the root ticket binds directly to the `omarchy-shell` parent process; added 45s keepalive timer running `sudo -n -v`; added `lockSudo()` executing `sudo -k` to drop root privileges; unified header button toggle.
  - `SudoPromptModal.qml›onIsOpenChanged, Keys.onEscapePressed`: Enforced autofocus via `Qt.callLater(pwdInput.forceActiveFocus)` whenever modal opens; added Escape key handler to cancel without deadlocks.
  - `script/SudoKeeper.js›buildOrphanCleanCommand, buildCacheCleanCommand`: Added `2>&1` stderr capture and fallback execution branches so pacman/paccache/orphan errors are surfaced to `actionRunnerProc`.
  - `script/JanitorOps.js›buildCleanJournalCommand, parseJanitorStats`: Unmuted `journalctl --vacuum-size=100M` errors (`2>&1`) and normalized orphan card display format.
  - `SystemJanitorView.qml`: Renamed card 8 title to "Broken Symlinks" for strict functional accuracy.
  - `Omapp.qml›actionRunnerProc.onExited`: Added successful fallback status when commands exit 0 without stdout (ensuring backup restore gives immediate feedback).
- **Kanıt**: `omarchy plugin validate` PASS (exit 0), 7 Node.js test suites PASS (exit 0), `wc -l` ≤400 lines PASS across all 25 source files, 0 hex colors PASS.
- **Kalan boşluk**: Yok.

## 2026-10-28 — Touchpad Sensitivity & Smooth Kinetic Scrolling Overhaul

- **Değişen alanlar (`path›symbol`)**:
  - `TaskManagerView.qml`: Added dedicated `WheelHandler` with `1.8x` fine `pixelDelta` amplification and `50px` notch stepping; added `scrollActiveTimer` (1200ms) to lock background timer refreshes during active scrolling (`isUserScrolling`); tuned physics with `pixelAligned: false`, `flickDeceleration: 750`, `maximumFlickVelocity: 6000`.
  - `ui/AppsView.qml`, `ui/StartupServicesView.qml`: Configured `WheelHandler` and optimized physics parameters (`pixelAligned: false`, `flickDeceleration: 750`, `maximumFlickVelocity: 6000`).
  - `SystemJanitorView.qml`, `AppInspector.qml`, `ui/TaskInspector.qml`, `LeftoverReviewModal.qml`: Equipped all `Flickable` containers with `WheelHandler` and fluid kinetic scrolling parameters.
- **Kanıt**: `omarchy plugin validate` PASS (exit 0), 7 Node.js test suites PASS (exit 0), `wc -l` ≤400 lines PASS across all 25 source files, 0 hex colors PASS.
- **Kalan boşluk**: Yok.

## 2026-10-28 — Omarchy Plugin Marketplace Compliance & BarWidget Refactor

- **Değişen alanlar (`path›symbol`)**:
  - `OmappBarWidget.qml`: Refactored base component from `Panel` to `BarWidget` and `WidgetButton` (`qs.Ui`), adhering to Omarchy's official bar widget contract; added tooltip, click registration via `bar.run(...)`, and native hover handling.
  - `README.md`: Documented official marketplace installation (`omarchy plugin add`), removal (`omarchy plugin remove`), and direct Omarchy Shell IPC summon routes.
  - `ARCHITECTURE.md`: Registered `BarWidget` and `WidgetButton` under `qs.Ui` primitive dependencies.
- **Kanıt**: `omarchy plugin validate` PASS (exit 0), 7 Node.js test suites PASS (exit 0), `wc -l` ≤400 lines PASS, 0 hex colors PASS.
- **Kalan boşluk**: Yok.

## 2026-10-28 — System Janitor Verification, Inline Confirmation & Feedback Banner

- **Değişen alanlar (`path›symbol`)**:
  - `script/SudoKeeper.js›buildCacheCleanCommand, buildOrphanCleanCommand`: Updated Pacman cache cleaner to `paccache -rk1 && paccache -ruk0` (with `pacman -Sc --noconfirm` fallback) and added structured `CLEAN_OK:` completion output.
  - `script/JanitorOps.js›buildJanitorScanScript, parseJanitorStats, buildCleanCommand`: Aligned scanned vs. cleaned directory paths for `yay`/`paru`, `dev` (`_cacache`, `_logs`, `_npx`), and `browser`; normalized empty directory `<=16 KiB` metadata to `0 B`; added `size` alias for backup objects and `CLEAN_OK:` status output.
  - `script/LeftoverHunter.js›buildOrphanDotfilesScanScript`: Added desktop/system cache whitelist (`mesa_shader_cache`, `fontconfig`, `omarchy`, `hypr`, etc.) and scanned both `~/.cache` and `~/.config`.
  - `SystemJanitorView.qml`, `Omapp.qml`: Added 2-step inline `Confirm Clean / Cancel` guard on all 8 Janitor cards and backup `Restore`, live `Cleaning...` state, `Rescan` button, and a status feedback banner; fixed missing `SafeOps` argument in `scanOrphanDotfiles()`.
- **Kanıt**: 7 Node.js test suite PASS, `wc -l` ≤400 lines PASS, 0 hex colors PASS.
- **Kalan boşluk**: Yok.

## 2026-10-28 — OMAPP Pro 30-Feature Expansion & Modular Architecture

- **Değişen alanlar (`path›symbol`)**:
  - `script/SafeOps.js›isProtectedCorePackage, buildRestoreBackupCommand`: Core package uninstall guard (#20) and `.tar.gz` backup restore command builder (#16).
  - `script/SudoKeeper.js›buildUninstallCommand, buildBatchUninstallCommand, buildDowngradeCommand`: Flatpak removal (#12), multi-package batch removal (#13), and cached `.pkg.tar.zst` downgrade (#14).
  - `script/Scanner.js›buildInventoryScanScript, parseInventory, buildPackageDeepInspectScript`: User config/cache footprint (#11), Flatpak & AppImage discovery (#12), >30-day unused flag (#15), `pacman -Qlq` file list (#14), and `pactree` dependency tree (#19).
  - `script/Sorter.js›filterItems, sortItems`: Pinned-first sorting (#30), `userdata`/`total` footprint sorting (#11), and `flatpak`/`unused` category filters (#12, #15).
  - `script/TaskManager.js›buildProcessScanScript, parseSystemHeaderStats, parseProcessOutput, groupTasksByApp`: Live system telemetry (#2), `/proc/<pid>/io` Disk B/s (#5), frozen `T` state & nice value (#3, #4), and collapsible process grouping by app (#1).
  - `script/TaskControl.js›buildFreezeCommand, buildReniceCommand, buildAffinityCommand, parseProcessDetails`: Process `SIGSTOP`/`SIGCONT` (#4), `renice`/`taskset` (#3), `ss -tulnp` listening ports (#10), and `journalctl _PID` logs (#9).
  - `script/StartupServices.js›buildServicesScanScript, parseServicesOutput, buildServiceActionCommand`: 4th tab systemd user/system services, `systemd-analyze blame` impact (#7), Hyprland/XDG autostart (#6), and unit control/logs (#8, #9).
  - `script/JanitorOps.js›buildJanitorScanScript, buildCleanCommand`: 8-card System Janitor for Journal vacuum (#21), Dev caches (#22), Docker prune (#23), Broken symlinks & `.pacnew` (#24), Safe browser caches (#25), and backup list (#16).
  - `script/LeftoverHunter.js›buildPreviewCommand, buildOrphanDotfilesScanScript`: Leftover file/folder preview (#18) and orphaned `~/.cache` scanner (#17).
  - `script/StateStore.js`, `script/ModelSync.js`: Persistent user preferences (#28, #30) and in-place `ListModel` sync.
  - `Omapp.qml`, `OmappHeader.qml`, `OmappBarWidget.qml`, `AppGridRow.qml`, `AppInspector.qml`, `TaskManagerView.qml`, `SystemJanitorView.qml`, `LeftoverReviewModal.qml`, `ui/*.qml`: Modular QML UI (all ≤400 lines, 0 hex colors) implementing all 30 features including right-click context menu (#26), keybind footer (#27), and Omarchy bar widget (#29).
- **Kanıt**: 7 Node.js test suite PASS, `wc -l` ≤400 lines PASS, 0 hex colors PASS.
- **Kalan boşluk**: Yok.
