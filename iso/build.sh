#!/bin/bash
# PaceOS — ISO sperimentale legacy (non è la release Desktop/NAS PaceOS).
# La ISO attuale include XFCE e la vecchia demo browser; non integra ancora Pace Shell,
# filesystem nativo PaceOS, servizi NAS, App Center o installer validato.
# La compilazione è bloccata per evitare ISO premature. Sbloccare solo per test manuali.
set -euo pipefail

if [[ "${PACEOS_BUILD_EXPERIMENTAL_ISO:-}" != "1" ]]; then
  echo "Build ISO disabilitata: PaceOS non ha ancora superato i test della demo Desktop/NAS." >&2
  echo "Questo script produce solo un'immagine sperimentale XFCE, non la release PaceOS." >&2
  echo "Per test isolati autorizzati: PACEOS_BUILD_EXPERIMENTAL_ISO=1 sudo -E ./build.sh" >&2
  exit 2
fi

ISO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$ISO_DIR/.." && pwd)"
OUT="$ISO_DIR/out"

for cmd in lb debootstrap; do
  command -v "$cmd" >/dev/null 2>&1 || {
    echo "Dipendenza mancante: $cmd. Installare live-build e debootstrap." >&2
    exit 1
  }
done

if [[ ! -d "$ROOT_DIR/website/demo" ]]; then
  echo "Cartella website/demo non trovata: impossibile includere la demo web." >&2
  exit 1
fi

mkdir -p "$OUT"
cd "$ISO_DIR"

echo "[1/4] Configurazione live-build Debian 12"
lb config \
  --distribution bookworm \
  --architectures amd64 \
  --binary-images iso-hybrid \
  --debian-installer live \
  --debian-installer-gui true \
  --iso-application "PaceOS" \
  --iso-volume "PACEOS_0_1_0" \
  --iso-preparer "PaceOS Team" \
  --iso-publisher "PaceOS" \
  --archive-areas "main contrib non-free non-free-firmware" \
  --bootappend-live "boot=live components quiet splash username=paceos hostname=paceos"

echo "[2/4] Pacchetti desktop e NAS"
mkdir -p config/package-lists
cat > config/package-lists/paceos.list.chroot <<'PACKAGES'
xfce4
xfce4-terminal
lightdm
network-manager
firefox-esr
samba
nfs-kernel-server
openssh-server
docker.io
docker-compose
btrfs-progs
zfsutils-linux
mdadm
cockpit
htop
neofetch
git
curl
sudo
PACKAGES

echo "[3/4] Branding e demo browser"
mkdir -p config/hooks/normal
cat > config/hooks/normal/999-paceos-branding.hook.chroot <<'HOOK'
#!/bin/bash
set -e
echo "PaceOS 0.1.0-demo" > /etc/paceos-version
echo "paceos" > /etc/hostname
HOOK
chmod +x config/hooks/normal/999-paceos-branding.hook.chroot

mkdir -p config/includes.chroot/opt/paceos
rm -rf config/includes.chroot/opt/paceos/web
cp -a "$ROOT_DIR/website/demo" config/includes.chroot/opt/paceos/web

echo "[4/4] Compilazione ISO (può richiedere tempo e banda)"
lb build

ISO_FILE="live-image-amd64.hybrid.iso"
if [[ ! -f "$ISO_FILE" ]]; then
  echo "Build terminata ma ISO attesa non trovata: $ISO_FILE" >&2
  exit 1
fi
mv -f "$ISO_FILE" "$OUT/paceos-amd64.iso"

echo "ISO creata:"
ls -lh "$OUT/paceos-amd64.iso"
echo "Per provarla: qemu-system-x86_64 -m 4096 -cdrom '$OUT/paceos-amd64.iso'"
