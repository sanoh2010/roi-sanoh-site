from pathlib import Path
import re

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

# Supprime l'ancien bloc de contrôle compte s'il existe
html = re.sub(
    r"<!-- ROI_ADMIN_ACCOUNT_CTRL_START -->.*?<!-- ROI_ADMIN_ACCOUNT_CTRL_END -->",
    "",
    html,
    flags=re.S
)

account_block = """
<!-- ROI_ADMIN_ACCOUNT_CTRL_START -->
<div id="roi-account-control-card" style="margin-top:18px;padding:16px;border-radius:12px;background:#1e293b;border:1px solid rgba(56,189,248,0.35);color:#f8fafc;">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
    <div>
      <h4 style="margin:0;font-size:15px;color:#38bdf8;">Contrôle du compte créateur (brouillon admin)</h4>
      <div id="roi-account-status" style="font-size:12px;color:#94a3b8;margin-top:3px;">Compte : ROI_SANOH_OFFICIEL | Mode : Brouillon local</div>
    </div>
    <button type="button" id="roi-account-toggle-lock" style="padding:7px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#0284c7;color:#fff;">Verrouiller / Déverrouiller l'option</button>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:12px;">
    <input type="text" id="roi-account-label" placeholder="Nom ou libellé de l'option compte (ex: Badge vérifié / Lien profil)" style="padding:9px 11px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#f8fafc;" />
    <input type="text" id="roi-account-value" placeholder="Valeur ou lien associé (ex: https://...)" style="padding:9px 11px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#f8fafc;" />
  </div>

  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
    <button type="button" id="roi-account-save" style="padding:8px 14px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#2563eb;color:#fff;">Enregistrer dans l'admin</button>
    <button type="button" id="roi-account-clear" style="padding:8px 14px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#334155;color:#fff;">Effacer le brouillon</button>
  </div>

  <div id="roi-account-preview" style="padding:10px 12px;border-radius:8px;background:#0f172a;border:1px solid rgba(148,163,184,0.18);font-size:12px;color:#cbd5e1;">
    Aucune option de compte enregistrée pour le moment.
  </div>
</div>

<script id="roi-account-control-script">
(function() {
  var KEY = "ROI_SANOH_ACCOUNT_CTRL_V1";
  var def = { locked: false, label: "", value: "", updatedAt: "" };

  function loadAcc() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return Object.assign({}, def);
      var d = JSON.parse(raw);
      return {
        locked: Boolean(d.locked),
        label: typeof d.label === "string" ? d.label : "",
        value: typeof d.value === "string" ? d.value : "",
        updatedAt: typeof d.updatedAt === "string" ? d.updatedAt : ""
      };
    } catch (e) {
      return Object.assign({}, def);
    }
  }

  function saveAcc(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }

  function renderAcc() {
    var d = loadAcc();
    var stEl = document.getElementById("roi-account-status");
    var prevEl = document.getElementById("roi-account-preview");
    var lblInp = document.getElementById("roi-account-label");
    var valInp = document.getElementById("roi-account-value");
    if (!stEl || !prevEl) return;

    stEl.textContent = "Compte : ROI_SANOH_OFFICIEL | État : " + (d.locked ? "Verrouillé" : "Modifiable");
    if (lblInp && !lblInp.value && d.label) lblInp.value = d.label;
    if (valInp && !valInp.value && d.value) valInp.value = d.value;

    if (!d.label && !d.value) {
      prevEl.textContent = "Aucune option de compte enregistrée pour le moment.";
    } else {
      prevEl.textContent = "Option : " + (d.label || "(sans nom)") + " | Valeur : " + (d.value || "(vide)") + (d.updatedAt ? " | MAJ : " + d.updatedAt : "");
    }
  }

  function initAcc() {
    var host = document.getElementById("roi-admin-restart-box") || document.getElementById("roi-admin-dynamic-controls");
    var card = document.getElementById("roi-account-control-card");
    if (host && card && card.parentElement !== host) {
      host.appendChild(card);
    }

    var bLock = document.getElementById("roi-account-toggle-lock");
    var bSave = document.getElementById("roi-account-save");
    var bClear = document.getElementById("roi-account-clear");
    var lblInp = document.getElementById("roi-account-label");
    var valInp = document.getElementById("roi-account-value");

    if (bLock) {
      bLock.onclick = function() {
        var d = loadAcc();
        d.locked = !d.locked;
        saveAcc(d);
        renderAcc();
      };
    }
    if (bSave) {
      bSave.onclick = function() {
        var d = loadAcc();
        if (d.locked) return;
        d.label = lblInp ? (lblInp.value || "").trim() : "";
        d.value = valInp ? (valInp.value || "").trim() : "";
        d.updatedAt = new Date().toLocaleString("fr-FR");
        saveAcc(d);
        renderAcc();
      };
    }
    if (bClear) {
      bClear.onclick = function() {
        var d = loadAcc();
        if (d.locked) return;
        if (lblInp) lblInp.value = "";
        if (valInp) valInp.value = "";
        saveAcc(Object.assign({}, def));
        renderAcc();
      };
    }
    renderAcc();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAcc);
  } else {
    initAcc();
  }
  setTimeout(initAcc, 500);
})();
</script>
<!-- ROI_ADMIN_ACCOUNT_CTRL_END -->
"""

target_end = "<!-- ROI_ADMIN_CONTROLS_INSIDE_END -->"
if target_end in html:
    idx = html.index(target_end)
    html = html[:idx] + account_block.strip() + "\n" + html[idx:]
else:
    body_idx = html.rfind("</body>")
    insert_at = body_idx if body_idx != -1 else len(html)
    html = html[:insert_at] + "\n" + account_block.strip() + "\n" + html[insert_at:]

p.write_text(html, encoding="utf-8")
print("OK : contrôle de compte ajouté dans la zone admin")
