from pathlib import Path
import re

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

patterns = [
    r"<!-- ROI_STUDIO_ECLAIRS_ADMIN_START -->.*?<!-- ROI_STUDIO_ECLAIRS_ADMIN_END -->",
    r"<!-- ROI_AUTO_IMPROVER_PANEL_START -->.*?<!-- ROI_AUTO_IMPROVER_PANEL_END -->",
    r"<!-- ROI_ADMIN_EXPANDED_SPACE_START -->.*?<!-- ROI_ADMIN_EXPANDED_SPACE_END -->",
    r"<!-- ROI_ADMIN_CONTROLS_INSIDE_START -->.*?<!-- ROI_ADMIN_CONTROLS_INSIDE_END -->",
    r"<!-- ROI_ADMIN_ACCOUNT_CTRL_START -->.*?<!-- ROI_ADMIN_ACCOUNT_CTRL_END -->",
    r"<!-- ROI_ADMIN_UNIFIED_START -->.*?<!-- ROI_ADMIN_UNIFIED_END -->",
    r"<!-- ROI_CLEAN_UNIFIED_START -->.*?<!-- ROI_CLEAN_UNIFIED_END -->",
    r"<style id=\"roi-.*?\".*?</style>",
    r"<script id=\"roi-.*?\".*?</script>",
]

for pat in patterns:
    html = re.sub(pat, "", html, flags=re.S)

p.write_text(html, encoding="utf-8")
print("OK : admin.html nettoyé de tous les anciens ajouts ROI")
