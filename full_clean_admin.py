from pathlib import Path
import re

p = Path("admin.html")

# Priorité aux sauvegardes les plus saines avant les injections récentes
backups = [
    Path("admin.html.bak-tendance-1797119983"),
    Path("admin.html.bak-boost-1797061617"),
    Path("admin.html.bak-ai-video-1797061173"),
    Path("admin.html.bak-admin-tv"),
    Path("admin.html.before_restart.bak"),
    Path("admin.html.before_account_ctrl.bak"),
    p,
]

chosen = None
for b in backups:
    if b.exists():
        chosen = b
        break

html = chosen.read_text(encoding="utf-8") if chosen else ""

# Sauvegarde de sécurité avant écrasement
Path("admin.html.before_full_wipe.bak").write_text(html, encoding="utf-8")

# Supprime tout ancien marqueur ou bloc injecté connu
cleanup_patterns = [
    r"<!-- ROI_ADMIN_CONTROLS_INSIDE_START -->.*?<!-- ROI_ADMIN_CONTROLS_INSIDE_END -->",
    r"<!-- ROI_ADMIN_ACCOUNT_CTRL_START -->.*?<!-- ROI_ADMIN_ACCOUNT_CTRL_END -->",
    r"<!-- ROI_ADMIN_UNIFIED_START -->.*?<!-- ROI_ADMIN_UNIFIED_END -->",
    r"<style id=\"roi-admin-restart-style\">.*?</style>",
    r"<script id=\"roi-admin-restart-script\">.*?</script>",
    r"<script id=\"roi-account-control-script\">.*?</script>",
    r"<style id=\"roi-admin-unified-style\">.*?</style>",
    r"<script id=\"roi-admin-unified-script\">.*?</script>",
]
for pat in cleanup_patterns:
    html = re.sub(pat, "", html, flags=re.S)

# Nettoie les retours à la ligne multiples excessifs
html = re.sub(r"\n{3,}", "\n\n", html)

p.write_text(html, encoding="utf-8")
print(f"Base propre restaurée depuis : {chosen} ({len(html)} caractères)")
