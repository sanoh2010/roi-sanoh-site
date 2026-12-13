from pathlib import Path

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

block = """
<!-- ROI_ADMIN_EXPANDED_SPACE_START -->
<style id="roi-admin-expanded-space-style">
  body,
  .admin-wrap,
  .admin-panel,
  .admin-container,
  .panel-wrap,
  main.admin-main {
    max-width: 1440px !important;
    width: 98% !important;
    margin-left: auto !important;
    margin-right: auto !important;
    padding-left: 18px !important;
    padding-right: 18px !important;
    padding-bottom: 180px !important;
    min-height: 120vh !important;
    overflow: visible !important;
  }
  .admin-card,
  .admin-section,
  .panel-card,
  .card {
    max-width: 100% !important;
    padding: 20px !important;
    margin-bottom: 24px !important;
    overflow: visible !important;
  }
  #roi-admin-controls-hub {
    max-width: 1380px !important;
    width: 100% !important;
    margin: 28px auto 80px auto !important;
    padding: 22px !important;
    border-radius: 14px;
    border: 1px solid rgba(148, 163, 184, 0.35);
    background: rgba(15, 23, 42, 0.92);
    color: #f8fafc;
    box-sizing: border-box;
  }
</style>

<section id="roi-admin-controls-hub" aria-label="Espace de contrôles administrateur">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:12px;margin-bottom:14px;">
    <div>
      <h3 style="margin:0;font-size:18px;color:#38bdf8;">Espace de contrôles administrateur</h3>
      <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Zone élargie prête pour ajouter de nouveaux contrôles sans toucher au public sans validation.</div>
    </div>
  </div>
  <div id="roi-admin-dynamic-controls" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;"></div>
</section>
<!-- ROI_ADMIN_EXPANDED_SPACE_END -->
"""

start_tag = "<!-- ROI_ADMIN_EXPANDED_SPACE_START -->"
end_tag = "<!-- ROI_ADMIN_EXPANDED_SPACE_END -->"

if start_tag in html and end_tag in html:
    i = html.index(start_tag)
    j = html.index(end_tag) + len(end_tag)
    html = html[:i] + block.strip() + html[j:]
else:
    idx = html.rfind("</body>")
    if idx != -1:
        html = html[:idx] + block.strip() + "\n" + html[idx:]
    else:
        html = html + "\n" + block.strip()

p.write_text(html, encoding="utf-8")
print("OK : espace administrateur agrandi dans admin.html")
