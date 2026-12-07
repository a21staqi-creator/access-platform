#!/usr/bin/env bash
set -Eeuo pipefail

REPO_URL="https://github.com/a21staqi-creator/access-platform.git"
VERSION="${ACCESS_VERSION:-main}"
INSTALL_DIR="/opt/access-agent"
ENV_DIR="/etc/access-agent"
ENV_FILE="${ENV_DIR}/access-agent.env"
SERVICE_FILE="/etc/systemd/system/access-agent.service"
TMP_DIR=""

log() { printf '[ACCESS] %s\n' "$*"; }
fail() { printf '[ACCESS] ERROR: %s\n' "$*" >&2; exit 1; }
cleanup() { [[ -z "${TMP_DIR}" ]] || rm -rf -- "${TMP_DIR}"; }
trap cleanup EXIT

[[ "${EUID}" -eq 0 ]] || fail "Run as root: sudo bash install-readonly-agent.sh"
[[ -r /etc/os-release ]] || fail "Cannot identify Linux distribution."
. /etc/os-release
[[ "${ID:-}" == "ubuntu" || "${ID:-}" == "debian" || " ${ID_LIKE:-} " == *" debian "* ]] || fail "Supported targets: Debian and Ubuntu."
command -v systemctl >/dev/null 2>&1 || fail "systemd is required."
command -v git >/dev/null 2>&1 || fail "Install git using your OS package manager first."
command -v node >/dev/null 2>&1 || fail "Node.js 20+ is required; install it from a trusted OS/vendor source first."
NODE_BIN="$(command -v node)"
NODE_MAJOR="$("$NODE_BIN" -p 'Number(process.versions.node.split(".")[0])')"
[[ "$NODE_MAJOR" -ge 20 ]] || fail "Node.js 20+ required; found $("$NODE_BIN" --version)."

if [[ -e "$ENV_FILE" && "${ACCESS_FORCE:-0}" != "1" ]]; then
  fail "$ENV_FILE already exists. Refusing to overwrite credentials. Set ACCESS_FORCE=1 only if you intend to replace the existing enrollment."
fi

API_URL="${ACCESS_API_URL:-}"
NODE_ID="${ACCESS_NODE_ID:-}"
AGENT_TOKEN="${ACCESS_AGENT_TOKEN:-}"
INTERVAL="${ACCESS_AGENT_INTERVAL_MS:-60000}"

if [[ -z "$API_URL" || -z "$NODE_ID" || -z "$AGENT_TOKEN" ]]; then
  [[ -r /dev/tty ]] || fail "Set ACCESS_API_URL, ACCESS_NODE_ID and ACCESS_AGENT_TOKEN in the environment, or run interactively."
  printf 'ACCESS API HTTPS URL: ' >/dev/tty
  IFS= read -r API_URL </dev/tty
  printf 'ACCESS node ID: ' >/dev/tty
  IFS= read -r NODE_ID </dev/tty
  printf 'One-time Agent token (input hidden): ' >/dev/tty
  IFS= read -r -s AGENT_TOKEN </dev/tty
  printf '\n' >/dev/tty
fi

[[ "$API_URL" =~ ^https://[A-Za-z0-9.-]+(:[0-9]{1,5})?(/[A-Za-z0-9._~/-]*)?$ ]] || fail "ACCESS_API_URL must be an HTTPS origin/path without query, fragment or whitespace."
[[ "$NODE_ID" =~ ^[A-Za-z0-9_-]{8,128}$ ]] || fail "ACCESS_NODE_ID has an invalid format."
[[ "$AGENT_TOKEN" =~ ^[A-Za-z0-9._~-]{32,512}$ ]] || fail "ACCESS_AGENT_TOKEN has an invalid format or is too short."
[[ "$INTERVAL" =~ ^[0-9]+$ ]] || fail "ACCESS_AGENT_INTERVAL_MS must be an integer."
(( INTERVAL >= 30000 && INTERVAL <= 600000 )) || fail "Heartbeat interval must be between 30000 and 600000 milliseconds."

if ! getent group access-agent >/dev/null 2>&1; then
  groupadd --system access-agent
fi
if ! id access-agent >/dev/null 2>&1; then
  useradd --system --gid access-agent --home-dir /nonexistent --shell /usr/sbin/nologin access-agent
elif ! id -nG access-agent | tr ' ' '\\n' | grep -qx access-agent; then
  usermod -a -G access-agent access-agent
fi

TMP_DIR="$(mktemp -d)"
log "Fetching ACCESS source version: $VERSION"
git clone --quiet --depth 1 --filter=blob:none --sparse --branch "$VERSION" "$REPO_URL" "$TMP_DIR/repo"
git -C "$TMP_DIR/repo" sparse-checkout set agent
[[ -s "$TMP_DIR/repo/agent/agent.mjs" ]] || fail "Agent source not found in selected version."
[[ -s "$TMP_DIR/repo/agent/providers/xray.mjs" && -s "$TMP_DIR/repo/agent/providers/sing-box.mjs" ]] || fail "Provider read-only validators are missing."

install -d -o root -g access-agent -m 0750 "$INSTALL_DIR"
install -d -o root -g access-agent -m 0750 "$ENV_DIR"
install -m 0644 -o root -g root "$TMP_DIR/repo/agent/agent.mjs" "$INSTALL_DIR/agent.mjs"
install -d -o root -g root -m 0755 "$INSTALL_DIR/providers"
install -m 0644 -o root -g root "$TMP_DIR/repo/agent/providers/xray.mjs" "$INSTALL_DIR/providers/xray.mjs"
install -m 0644 -o root -g root "$TMP_DIR/repo/agent/providers/sing-box.mjs" "$INSTALL_DIR/providers/sing-box.mjs"
install -m 0644 -o root -g root "$TMP_DIR/repo/agent/access-agent.service.example" "$SERVICE_FILE"

umask 077
{
  printf 'ACCESS_API_URL=%s\n' "$API_URL"
  printf 'ACCESS_NODE_ID=%s\n' "$NODE_ID"
  printf 'ACCESS_AGENT_TOKEN=%s\n' "$AGENT_TOKEN"
  printf 'ACCESS_AGENT_INTERVAL_MS=%s\n' "$INTERVAL"
} > "$ENV_FILE"
chown root:access-agent "$ENV_FILE"
chmod 0640 "$ENV_FILE"

# Run with a dedicated unprivileged account; the Agent has no remote command channel.
sed -i 's/^User=root$/User=access-agent/; s/^Group=root$/Group=access-agent/' "$SERVICE_FILE"
sed -i "s|^ExecStart=.*|ExecStart=$NODE_BIN $INSTALL_DIR/agent.mjs|" "$SERVICE_FILE"
systemctl daemon-reload
systemctl enable --now access-agent.service
sleep 2
if ! systemctl is-active --quiet access-agent.service; then
  systemctl --no-pager --full status access-agent.service || true
  fail "Agent service did not become active. Inspect journalctl -u access-agent."
fi

log "Read-only Agent installed and running as the unprivileged access-agent user."
log "Check status: systemctl status access-agent"
log "View logs: journalctl -u access-agent -n 50 --no-pager"
log "This installer does not install or configure VPN engines, firewall rules, or customer connectivity."
