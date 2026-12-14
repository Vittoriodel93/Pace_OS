#!/bin/bash
# Pubblica le modifiche locali sul ramo main del repository PaceOS.
# Usa l'autenticazione Git già configurata (credential manager o SSH).
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel 2>/dev/null)" || {
  echo "Errore: eseguire questo script dentro una copia Git del repository." >&2
  exit 1
}
cd "$ROOT_DIR"

EXPECTED="https://github.com/Vittoriodel93/Pace_OS.git"
REMOTE="$(git remote get-url origin 2>/dev/null || true)"
case "$REMOTE" in
  "$EXPECTED"|"git@github.com:Vittoriodel93/Pace_OS.git") ;;
  *)
    echo "Remote origin inatteso: $REMOTE" >&2
    echo "Interrompo per evitare di pubblicare nel repository sbagliato." >&2
    exit 1
    ;;
esac

BRANCH="$(git branch --show-current)"
if [[ "$BRANCH" != "main" ]]; then
  echo "Selezionare il ramo main prima di pubblicare (ramo attuale: $BRANCH)." >&2
  exit 1
fi

git add -A
if git diff --cached --quiet; then
  echo "Nessuna modifica da pubblicare."
  exit 0
fi

git commit -m "PaceOS: aggiorna demo, script ISO e documentazione"
git push -u origin main
