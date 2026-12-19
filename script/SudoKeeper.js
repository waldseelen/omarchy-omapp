// SudoKeeper.js — Session-long sudo authentication, batch uninstall (#13), and downgrade (#14)

var CORE_PROTECTED = {
  "base": true, "linux": true, "linux-omarchy": true, "linux-lts": true,
  "linux-zen": true, "linux-firmware": true, "systemd": true, "glibc": true,
  "gcc-libs": true, "bash": true, "coreutils": true, "sudo": true,
  "pacman": true, "hyprland": true, "quickshell": true, "quickshell-git": true,
  "omarchy": true, "uwsm": true, "wayland": true, "pipewire": true
};

function isSafePkgName(name) {
  if (!name || typeof name !== "string") return false;
  var clean = name.trim();
  if (CORE_PROTECTED[clean.toLowerCase()]) return false;
  return /^[a-zA-Z0-9@._+-]+$/.test(clean);
}

function getStatusCheckCommand() {
  return ["sudo", "-n", "true"];
}

function getAuthCommand() {
  return ["sudo", "-S", "-p", "", "-v"];
}

function getAuthPipeCommand() {
  return ["bash", "-c", 'IFS= read -r p; printf "%s\\n" "$p" | exec sudo -S -p "" -v'];
}

function wrapSudoStdin(cmd, hasKey) {
  if (!cmd || !Array.isArray(cmd)) return null;
  if (cmd[0] === "sudo") {
    return ["sudo", "-n"].concat(cmd.slice(cmd[1] === "-S" ? 2 : 1));
  }
  return cmd;
}

function getKeepaliveScript(parentPid) {
  var pid = parseInt(parentPid, 10);
  if (isNaN(pid) || pid <= 0) {
    return "while true; do sudo -n -v 2>/dev/null || exit 0; sleep 50; done";
  }
  return "while kill -0 " + pid + " 2>/dev/null; do sudo -n -v 2>/dev/null || exit 0; sleep 50; done";
}

function buildUninstallCommand(packageName, category) {
  if (!packageName || typeof packageName !== "string") return null;
  var safeName = packageName.trim();
  if (category === "flatpak") {
    if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) return null;
    return ["flatpak", "uninstall", "-y", safeName];
  }
  if (!isSafePkgName(safeName)) return null;
  return ["sudo", "-S", "-p", "", "pacman", "-Rns", "--noconfirm", safeName];
}

function buildBatchUninstallCommand(pkgList) {
  if (!pkgList || !Array.isArray(pkgList) || pkgList.length === 0) return null;
  var valid = [];
  for (var i = 0; i < pkgList.length; i++) {
    var name = String(pkgList[i] || "").trim();
    if (isSafePkgName(name) && valid.indexOf(name) === -1) {
      valid.push(name);
    }
  }
  if (valid.length === 0) return null;
  return ["sudo", "-S", "-p", "", "pacman", "-Rns", "--noconfirm"].concat(valid);
}

function buildDowngradeCommand(archivePath) {
  if (!archivePath || typeof archivePath !== "string") return null;
  var clean = archivePath.trim();
  if (!clean.startsWith("/var/cache/pacman/pkg/") || clean.indexOf("..") !== -1 || !/\.pkg\.tar\.(zst|xz|gz)$/.test(clean)) {
    return null;
  }
  return ["sudo", "-S", "-p", "", "pacman", "-U", "--noconfirm", clean];
}

function buildOrphanCleanCommand() {
  return [
    "sudo", "-S", "-p", "", "bash", "-c",
    'orphans=$(pacman -Qtdq); status=$?; if [ "$status" -ne 0 ] && [ "$status" -ne 1 ]; then exit "$status"; fi; if [ -n "$orphans" ]; then for pkg in $orphans; do case "$pkg" in base|linux*|systemd*|glibc|gcc-libs|bash|coreutils|sudo|pacman|hyprland*|quickshell*|omarchy*|uwsm|wayland*|pipewire*|wireplumber|dbus*|networkmanager) echo "CLEAN_ERR:Protected package $pkg"; exit 1;; esac; done; pacman -R --noconfirm $orphans 2>&1 && echo "CLEAN_OK:Pruned orphan packages"; else echo "CLEAN_OK:No orphan packages to prune"; fi'
  ];
}

function buildOrphanPruneCommand() {
  return buildOrphanCleanCommand();
}

function buildCacheCleanCommand() {
  return [
    "sudo", "-S", "-p", "", "bash", "-c",
    'set -o pipefail; if command -v paccache >/dev/null 2>&1; then paccache -rk0 -c /var/cache/pacman/pkg || exit $?; else pacman -Scc --noconfirm || exit $?; fi; remaining=$(find /var/cache/pacman/pkg -maxdepth 1 -type f -name "*.pkg.tar.*" -printf "%s\\n" | awk \'{s+=$1} END {printf "%.0f",s+0}\') || exit $?; if [ "$remaining" != 0 ]; then echo "CLEAN_ERR:Package cache still contains $remaining bytes"; exit 1; fi; echo "CLEAN_OK:Purged pacman package cache"'
  ];
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getStatusCheckCommand: getStatusCheckCommand,
    getAuthCommand: getAuthCommand,
    getAuthPipeCommand: getAuthPipeCommand,
    wrapSudoStdin: wrapSudoStdin,
    getKeepaliveScript: getKeepaliveScript,
    buildUninstallCommand: buildUninstallCommand,
    buildBatchUninstallCommand: buildBatchUninstallCommand,
    buildDowngradeCommand: buildDowngradeCommand,
    buildOrphanCleanCommand: buildOrphanCleanCommand,
    buildOrphanPruneCommand: buildOrphanPruneCommand,
    buildCacheCleanCommand: buildCacheCleanCommand
  };
}
