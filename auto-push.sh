#!/data/data/com.termux/files/usr/bin/bash
set -e
cd ~/roi-sanoh-site
git pull --rebase origin main || true
git add -A
if git diff --cached --quiet; then
  echo "Rien à publier."
  exit 0
fi
git commit -m "Auto update color background $(date '+%Y-%m-%d %H:%M')"
git push origin main
echo "Publié automatiquement."
