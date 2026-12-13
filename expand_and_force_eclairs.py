from pathlib import Path
import re

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

expand_css = """
/* ROI_ADMIN_SPACE_AND_FORCE_ECLAIRS_START */
<style id="roi-admin-space-force-style">
  .admin-wrap,
  .admin-panel,
  .admin-container,
  .panel-wrap,
  main.admin-main {
    max-width: 1280px !important;
    width: 96% !important;
    padding-left: 20px !important;
    padding-right: 20px !important;
    padding-bottom: 140px !important;
    margin-left: auto !important;
    margin-right: auto !important;
    min-height: 100vh !important;
    overflow: visible !important;
  }
  .admin-card,
  .admin-section,
  .panel-card,
  .card {
    max-width: 100% !important;
    padding-bottom: 24px !important;
    margin-bottom: 24px !important;
  }
  #roi-studio-eclairs-panel {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    position: relative !important;
    z-index: 50 !important;
    max-width: 1200px !important;
    width: 100% !important;
    margin: 28px auto 60px auto !important;
    padding: 22px !important;
  }
</style>
<script id="roi-admin-force-eclairs-script">
(function() {
  function placeAndShowPanel() {
    var panel = document.getElementById("roi-studio-eclairs-panel");
    if (!panel) return;
    panel.style.setProperty("display", "block", "important");
    panel.style.setProperty("visibility", "visible", "important");
    panel.style.setProperty("opacity", "1", "important");

    var wrap = document.querySelector(".admin-wrap") ||
               document.querySelector(".admin-panel") ||
               document.querySelector("#admin-panel");
    if (wrap && panel.parentElement !== wrap) {
      wrap.appendChild(panel);
    }
    var cur = panel.parentElement;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      var st = window.getComputedStyle(cur);
      if (st.display === "none") {
        cur.style.setProperty("display", "block", "important");
      }
      if (st.visibility === "hidden") {
        cur.style.setProperty("visibility", "visible", "important");
      }
      cur = cur.parentElement;
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", placeAndShowPanel);
  } else {
    placeAndShowPanel();
  }
  setInterval(placeAndShowPanel, 1200);
})();
</script>
<!-- ROI_ADMIN_SPACE_AND_FORCE_ECLAIRS_END -->
"""

start_tag = "<!-- ROI_ADMIN_SPACE_AND_FORCE_ECLAIRS_START -->"
end_tag = "<!-- ROI_ADMIN_SPACE_AND_FORCE_ECLAIRS_END -->"
if start_tag in html and end_tag in html:
    i = html.index(start_tag)
    j = html.index(end_tag) + len(end_tag)
    html = html[:i] + expand_css.strip() + html[j:]
else:
    idx = html.rfind("</body>")
    if idx != -1:
        html = html[:idx] + expand_css.strip() + "\n" + html[idx:]
    else:
        html = html + "\n" + expand_css.strip()

p.write_text(html, encoding="utf-8")
print("OK : espace admin élargi et affichage du studio forcé dans admin.html")
