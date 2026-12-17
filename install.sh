#!/bin/sh
set -eu

REPO="${STRATABOX_REPO:-stratabox/stratabox}"
VERSION="${STRATABOX_VERSION:-latest}"
RELEASE_BASE_URL="${STRATABOX_RELEASE_BASE_URL:-}"

if [ -n "${STRATABOX_INSTALL_DIR:-}" ]; then
  INSTALL_DIR="${STRATABOX_INSTALL_DIR}"
elif [ "$(id -u)" -eq 0 ]; then
  INSTALL_DIR="/usr/local/bin"
else
  INSTALL_DIR="${HOME}/.local/bin"
fi

OS=$(uname -s)
case "${OS}" in
  Linux) ;;
  Darwin)
    cat >&2 <<'EOF'
Error: StrataBox cannot run natively on macOS (Darwin).
StrataBox relies on Linux 6.12+ kernel primitives (erofs, cgroups v2, eBPF, KVM).

Recommended on Apple Silicon / Intel Mac:
  1. Start an Ubuntu 24.04 Linux VM using OrbStack or Lima:
       orb create ubuntu:noble stratabox && orb -m stratabox
     or:
       limactl start template://ubuntu-24.04 && limactl shell ubuntu-24.04
     Then run the installer inside the VM:
       curl -fsSL https://stratabox.github.io/install.sh | sh
  2. Or run in a privileged Linux container:
       docker run --rm -it --privileged ubuntu:24.04 bash
EOF
    exit 1
    ;;
  *)
    printf 'Error: unsupported operating system: %s (StrataBox requires Linux).\n' "${OS}" >&2
    exit 1
    ;;
esac

RAW_ARCH=$(uname -m)
case "${RAW_ARCH}" in
  x86_64|amd64)
    ARCH="x86_64"
    ;;
  aarch64|arm64)
    ARCH="aarch64"
    ;;
  *)
    printf 'Error: unsupported CPU architecture: %s (expected x86_64 or aarch64).\n' "${RAW_ARCH}" >&2
    exit 1
    ;;
esac

if ! command -v curl >/dev/null 2>&1; then
  printf 'Error: curl is required to download StrataBox release artifacts.\n' >&2
  exit 1
fi

if ! command -v tar >/dev/null 2>&1; then
  printf 'Error: tar is required to extract StrataBox release artifacts.\n' >&2
  exit 1
fi

TMP_DIR=$(mktemp -d)
cleanup() {
  rm -rf "${TMP_DIR}"
}
trap cleanup EXIT
trap 'cleanup; exit 129' HUP
trap 'cleanup; exit 130' INT
trap 'cleanup; exit 143' TERM

if [ -n "${RELEASE_BASE_URL}" ]; then
  BASE_URL="${RELEASE_BASE_URL%/}"
  if [ "${VERSION}" = "latest" ]; then
    curl -fsSL "${BASE_URL}/SHA256SUMS.txt" -o "${TMP_DIR}/SHA256SUMS.txt"
    ARCHIVE=$(awk -v arch="${ARCH}" '$2 ~ ("^\\*?stratabox-.*-linux-" arch "\\.tar\\.gz$") { sub(/^\*/, "", $2); print $2; exit }' "${TMP_DIR}/SHA256SUMS.txt")
    if [ -z "${ARCHIVE}" ]; then
      printf 'Error: could not determine latest archive for linux-%s from %s/SHA256SUMS.txt\n' "${ARCH}" "${BASE_URL}" >&2
      exit 1
    fi
    TAG="${ARCHIVE#stratabox-}"
    TAG="${TAG%-linux-${ARCH}.tar.gz}"
  else
    TAG="${VERSION}"
    ARCHIVE="stratabox-${TAG}-linux-${ARCH}.tar.gz"
  fi
else
  if [ "${VERSION}" = "latest" ]; then
    TAG=""
    EFFECTIVE_URL=$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/${REPO}/releases/latest" 2>/dev/null || true)
    case "${EFFECTIVE_URL}" in
      */tag/*)
        TAG="${EFFECTIVE_URL##*/tag/}"
        TAG="${TAG%%[/?#]*}"
        ;;
    esac
    if [ -z "${TAG}" ] || [ "${TAG}" = "latest" ]; then
      API_JSON=$(curl -fsSL -H "Accept: application/vnd.github+json" "https://api.github.com/repos/${REPO}/releases/latest" 2>/dev/null || true)
      if [ -n "${API_JSON}" ]; then
        TAG=$(printf '%s\n' "${API_JSON}" | sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)
      fi
    fi
    if [ -z "${TAG}" ]; then
      printf 'Error: failed to resolve latest release tag for %s; set STRATABOX_VERSION explicitly.\n' "${REPO}" >&2
      exit 1
    fi
  else
    TAG="${VERSION}"
  fi
  BASE_URL="https://github.com/${REPO}/releases/download/${TAG}"
  ARCHIVE="stratabox-${TAG}-linux-${ARCH}.tar.gz"
fi

if [ ! -f "${TMP_DIR}/SHA256SUMS.txt" ]; then
  printf 'Downloading %s/SHA256SUMS.txt...\n' "${BASE_URL}"
  curl -fsSL "${BASE_URL}/SHA256SUMS.txt" -o "${TMP_DIR}/SHA256SUMS.txt"
fi

printf 'Downloading %s/%s...\n' "${BASE_URL}" "${ARCHIVE}"
curl -fsSL "${BASE_URL}/${ARCHIVE}" -o "${TMP_DIR}/${ARCHIVE}"

EXPECTED_LINE=$(awk -v f="${ARCHIVE}" '$2 == f || $2 == ("*" f) { print; exit }' "${TMP_DIR}/SHA256SUMS.txt")
if [ -z "${EXPECTED_LINE}" ]; then
  printf 'Error: checksum entry for %s not found in SHA256SUMS.txt\n' "${ARCHIVE}" >&2
  exit 1
fi
printf '%s\n' "${EXPECTED_LINE}" > "${TMP_DIR}/target.sha256"

if command -v sha256sum >/dev/null 2>&1; then
  if ! (cd "${TMP_DIR}" && sha256sum -c target.sha256 >/dev/null); then
    printf 'Error: SHA-256 checksum verification failed for %s\n' "${ARCHIVE}" >&2
    exit 1
  fi
elif command -v shasum >/dev/null 2>&1; then
  if ! (cd "${TMP_DIR}" && shasum -a 256 -c target.sha256 >/dev/null); then
    printf 'Error: SHA-256 checksum verification failed for %s\n' "${ARCHIVE}" >&2
    exit 1
  fi
else
  printf 'Error: sha256sum or shasum is required to verify download checksum.\n' >&2
  exit 1
fi

mkdir -p "${TMP_DIR}/extract"
tar -xzf "${TMP_DIR}/${ARCHIVE}" -C "${TMP_DIR}/extract"

STAGE_DIR="${TMP_DIR}/extract/stratabox-${TAG}-linux-${ARCH}"
if [ -d "${STAGE_DIR}" ]; then
  SRC_DIR="${STAGE_DIR}"
else
  SRC_DIR="${TMP_DIR}/extract"
fi

mkdir -p "${INSTALL_DIR}"
for bin in stratabox stratabox-daemon stratabox-agent; do
  if [ ! -f "${SRC_DIR}/${bin}" ]; then
    printf 'Error: expected binary %s not found inside %s\n' "${bin}" "${ARCHIVE}" >&2
    exit 1
  fi
  cp "${SRC_DIR}/${bin}" "${INSTALL_DIR}/${bin}.tmp.$$"
  chmod 0755 "${INSTALL_DIR}/${bin}.tmp.$$"
  mv -f "${INSTALL_DIR}/${bin}.tmp.$$" "${INSTALL_DIR}/${bin}"
done

printf 'Installed StrataBox %s (%s) to %s\n' "${TAG}" "${ARCH}" "${INSTALL_DIR}"

if ! command -v mkfs.erofs >/dev/null 2>&1; then
  printf 'Tip: mkfs.erofs was not found in PATH; install erofs-utils (e.g. sudo apt-get install -y erofs-utils) to pack EROFS layers.\n'
fi

case ":${PATH}:" in
  *":${INSTALL_DIR}:"*) ;;
  *)
    printf 'Reminder: %s is not in PATH. Add it with:\n  export PATH="%s:%s"\n' "${INSTALL_DIR}" "${INSTALL_DIR}" '$PATH'
    ;;
esac

"${INSTALL_DIR}/stratabox" --version
