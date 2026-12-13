from pathlib import Path
import re

p = Path("admin.html")

# Cherche la sauvegarde la plus propre si disponible, sinon garde admin.html
candidates = [
    Path("admin.html.before_restart.bak"),
    Path("admin.html.before_account_ctrl.bak"),
    p,
]
src = None
for c in candidates:
    if c.exists():
        src = c
        break

html = src.read_text(encoding="utf-8") if src else ""

# Sauvegarde de sécurité avant nettoyage complet
p.write_text(html, encoding="utf-8")
Path("admin.html.before_clean_reset.bak").write_text(html, encoding="utf-8")

# Supprime d'anciens blocs injectés qui pourraient créer des doublons ou conflits
patterns = [
    r"<!-- ROI_ADMIN_CONTROLS_INSIDE_START -->.*?<!-- ROI_ADMIN_CONTROLS_INSIDE_END -->",
    r"<!-- ROI_ADMIN_ACCOUNT_CTRL_START -->.*?<!-- ROI_ADMIN_ACCOUNT_CTRL_END -->",
    r"<style id=\"roi-admin-restart-style\">.*?</style>",
    r"<script id=\"roi-admin-restart-script\">.*?</script>",
    r"<script id=\"roi-account-control-script\">.*?</script>",
]
for pat in patterns:
    html = re.sub(pat, "", html, flags=re.S)

clean_unified_block = """
<!-- ROI_ADMIN_UNIFIED_START -->
<style id="roi-admin-unified-style">
  #roi-admin-unified-panel {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 20px 0 48px 0 !important;
    padding: 18px !important;
    border-radius: 14px !important;
    border: 1px solid rgba(56, 189, 248, 0.45) !important;
    background: #0f172a !important;
    color: #f8fafc !important;
    box-sizing: border-box !important;
    position: relative !important;
    z-index: 10 !important;
    clear: both !important;
  }
  #roi-admin-unified-panel .roi-card {
    background: #1e293b;
    border: 1px solid rgba(148, 163, 184, 0.22);
    border-radius: 12px;
    padding: 14px;
    margin-top: 14px;
  }
  #roi-admin-unified-panel .roi-btn {
    padding: 8px 13px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    font-weight: 600;
    font-size: 13px;
    color: #ffffff;
  }
  #roi-admin-unified-panel .roi-input {
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid rgba(148, 163, 184, 0.35);
    background: #0f172a;
    color: #f8fafc;
    font-size: 13px;
    box-sizing: border-box;
  }
</style>

<div id="roi-admin-unified-panel" aria-label="Panneau de contrôle unifié">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.2);">
    <div>
      <h3 style="margin:0;font-size:17px;color:#38bdf8;">CONTRÔLE ADMINISTRATEUR CENTRAL — ROI_SANOH_PANEL</h3>
      <div id="roi-unified-status" style="font-size:12px;color:#94a3b8;margin-top:4px;">Prêt</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <button type="button" id="roi-u-restart" class="roi-btn" style="background:#0ea5e9;">Redémarrer</button>
      <button type="button" id="roi-u-toggle" class="roi-btn" style="background:#0284c7;">Activer / Désactiver</button>
      <button type="button" id="roi-u-pause" class="roi-btn" style="background:#475569;">Pause / Reprendre</button>
    </div>
  </div>

  <div class="roi-card">
    <div style="font-size:14px;font-weight:600;color:#e2e8f0;margin-bottom:8px;">Ajouter un contrôle ou une note</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <input type="text" id="roi-u-input" class="roi-input" style="flex:1;min-width:200px;" placeholder="Ex: Nouvelle action à vérifier..." />
      <button type="button" id="roi-u-add" class="roi-btn" style="background:#2563eb;">Ajouter</button>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
      <div style="background:#0f172a;border:1px solid rgba(148,163,184,0.18);border-radius:10px;padding:10px;">
        <div style="font-size:13px;font-weight:600;color:#38bdf8;margin-bottom:8px;">En attente</div>
        <div id="roi-u-pending" style="display:flex;flex-direction:column;gap:8px;"></div>
      </div>
      <div style="background:#0f172a;border:1px solid rgba(148,163,184,0.18);border-radius:10px;padding:10px;">
        <div style="font-size:13px;font-weight:600;color:#38bdf8;margin-bottom:8px;">Historique</div>
        <div id="roi-u-history" style="display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    </div>
  </div>

  <div class="roi-card">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
      <div>
        <div style="font-size:14px;font-weight:600;color:#38bdf8;">Contrôle du compte créateur</div>
        <div id="roi-u-acc-meta" style="font-size:12px;color:#94a3b8;margin-top:2px;">Compte : ROI_SANOH_OFFICIEL</div>
      </div>
      <button type="button" id="roi-u-acc-lock" class="roi-btn" style="background:#0284c7;">Verrouiller / Déverrouiller</button>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px;">
      <input type="text" id="roi-u-acc-label" class="roi-input" placeholder="Nom de l'option (ex: Profil / Badge)" />
      <input type="text" id="roi-u-acc-val" class="roi-input" placeholder="Valeur ou lien (ex: https://...)" />
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
      <button type="button" id="roi-u-acc-save" class="roi-btn" style="background:#2563eb;">Enregistrer</button>
      <button type="button" id="roi-u-acc-clear" class="roi-btn" style="background:#334155;">Effacer</button>
    </div>

    <div id="roi-u-acc-preview" style="padding:10px;border-radius:8px;background:#0f172a;border:1px solid rgba(148,163,184,0.18);font-size:12px;color:#cbd5e1;">
      Aucune donnée de compte enregistrée.
    </div>
  </div>
</div>

<script id="roi-admin-unified-script">
(function() {
  try {
    var PANEL_KEY = "ROI_SANOH_UNIFIED_PANEL_V1";
    var ACC_KEY = "ROI_SANOH_UNIFIED_ACC_V1";

    var defPanel = {
      enabled: true,
      paused: false,
      restarts: 0,
      pending: [{ id: "init-1", text: "Panneau réinitialisé proprement." }],
      history: []
    };
    var defAcc = { locked: false, label: "", value: "", updatedAt: "" };

    function readJson(key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        if (!raw) return JSON.parse(JSON.stringify(fallback));
        return Object.assign(JSON.parse(JSON.stringify(fallback)), JSON.parse(raw));
      } catch (e) {
        return JSON.parse(JSON.stringify(fallback));
      }
    }

    function writeJson(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    function ensureVisible() {
      var el = document.getElementById("roi-admin-unified-panel");
      if (!el) return;
      el.style.setProperty("display", "block", "important");
      el.style.setProperty("visibility", "visible", "important");
      el.style.setProperty("opacity", "1", "important");
      var cur = el.parentElement;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        var st = window.getComputedStyle(cur);
        if (st.display === "none") cur.style.setProperty("display", "block", "important");
        if (st.visibility === "hidden") cur.style.setProperty("visibility", "visible", "important");
        cur = cur.parentElement;
      }
    }

    function decide(id, decision) {
      var st = readJson(PANEL_KEY, defPanel);
      var idx = st.pending.findIndex(function(x) { return x.id === id; });
      if (idx === -1) return;
      var item = st.pending.splice(idx, 1)[0];
      st.history.unshift({
        id: item.id,
        text: item.text,
        decision: decision,
        date: new Date().toLocaleString("fr-FR")
      });
      writeJson(PANEL_KEY, st);
      renderAll();
    }

    function renderPanel() {
      var st = readJson(PANEL_KEY, defPanel);
      var statusEl = document.getElementById("roi-unified-status");
      var pendEl = document.getElementById("roi-u-pending");
      var histEl = document.getElementById("roi-u-history");
      if (!statusEl || !pendEl || !histEl) return;

      var mode = !st.enabled ? "Désactivé" : (st.paused ? "En pause" : "Actif");
      statusEl.textContent = "État : " + mode + " | Redémarrages : " + st.restarts + " | En attente : " + st.pending.length;

      pendEl.innerHTML = "";
      if (!st.pending.length) {
        pendEl.innerHTML = "<div style='font-size:12px;color:#94a3b8;'>Rien en attente.</div>";
      } else {
        st.pending.forEach(function(item) {
          var row = document.createElement("div");
          row.style.cssText = "padding:8px;border-radius:8px;background:#1e293b;border:1px solid rgba(148,163,184,0.18);font-size:12px;";
          var txt = document.createElement("div");
          txt.textContent = item.text;
          txt.style.marginBottom = "6px";

          var btns = document.createElement("div");
          btns.style.cssText = "display:flex;gap:6px;";

          var bOk = document.createElement("button");
          bOk.type = "button";
          bOk.textContent = "Valider";
          bOk.style.cssText = "padding:4px 9px;border-radius:6px;border:none;cursor:pointer;background:#16a34a;color:#fff;font-size:11px;font-weight:600;";
          bOk.onclick = function() { decide(item.id, "Validé"); };

          var bNo = document.createElement("button");
          bNo.type = "button";
          bNo.textContent = "Retirer";
          bNo.style.cssText = "padding:4px 9px;border-radius:6px;border:none;cursor:pointer;background:#dc2626;color:#fff;font-size:11px;font-weight:600;";
          bNo.onclick = function() { decide(item.id, "Retiré"); };

          btns.appendChild(bOk);
          btns.appendChild(bNo);
          row.appendChild(txt);
          row.appendChild(btns);
          pendEl.appendChild(row);
        });
      }

      histEl.innerHTML = "";
      if (!st.history.length) {
        histEl.innerHTML = "<div style='font-size:12px;color:#94a3b8;'>Aucun historique.</div>";
      } else {
        st.history.slice(0, 15).forEach(function(h) {
          var itemDiv = document.createElement("div");
          itemDiv.style.cssText = "padding:8px;border-radius:8px;background:#1e293b;border:1px solid rgba(148,163,184,0.14);font-size:12px;";
          itemDiv.textContent = "[" + h.decision + "] " + h.text + " (" + h.date + ")";
          histEl.appendChild(itemDiv);
        });
      }
    }

    function renderAcc() {
      var acc = readJson(ACC_KEY, defAcc);
      var metaEl = document.getElementById("roi-u-acc-meta");
      var prevEl = document.getElementById("roi-u-acc-preview");
      var lblEl = document.getElementById("roi-u-acc-label");
      var valEl = document.getElementById("roi-u-acc-val");
      if (!metaEl || !prevEl) return;

      metaEl.textContent = "Compte : ROI_SANOH_OFFICIEL | " + (acc.locked ? "Verrouillé" : "Modifiable");
      if (lblEl && !lblEl.value && acc.label) lblEl.value = acc.label;
      if (valEl && !valEl.value && acc.value) valEl.value = acc.value;

      if (!acc.label && !acc.value) {
        prevEl.textContent = "Aucune donnée de compte enregistrée.";
      } else {
        prevEl.textContent = (acc.label || "Option") + " : " + (acc.value || "-") + (acc.updatedAt ? " (" + acc.updatedAt + ")" : "");
      }
    }

    function renderAll() {
      ensureVisible();
      renderPanel();
      renderAcc();
    }

    function bind() {
      var bRestart = document.getElementById("roi-u-restart");
      var bToggle = document.getElementById("roi-u-toggle");
      var bPause = document.getElementById("roi-u-pause");
      var bAdd = document.getElementById("roi-u-add");
      var inp = document.getElementById("roi-u-input");

      var bLock = document.getElementById("roi-u-acc-lock");
      var bSave = document.getElementById("roi-u-acc-save");
      var bClear = document.getElementById("roi-u-acc-clear");
      var lblEl = document.getElementById("roi-u-acc-label");
      var valEl = document.getElementById("roi-u-acc-val");

      if (bRestart) {
        bRestart.onclick = function() {
          var st = readJson(PANEL_KEY, defPanel);
          st.restarts = (st.restarts || 0) + 1;
          writeJson(PANEL_KEY, st);
          renderAll();
        };
      }
      if (bToggle) {
        bToggle.onclick = function() {
          var st = readJson(PANEL_KEY, defPanel);
          st.enabled = !st.enabled;
          writeJson(PANEL_KEY, st);
          renderAll();
        };
      }
      if (bPause) {
        bPause.onclick = function() {
          var st = readJson(PANEL_KEY, defPanel);
          st.paused = !st.paused;
          writeJson(PANEL_KEY, st);
          renderAll();
        };
      }
      if (bAdd && inp) {
        bAdd.onclick = function() {
          var v = (inp.value || "").trim();
          if (!v) return;
          var st = readJson(PANEL_KEY, defPanel);
          st.pending.unshift({ id: "p-" + Date.now(), text: v });
          inp.value = "";
          writeJson(PANEL_KEY, st);
          renderAll();
        };
      }
      if (bLock) {
        bLock.onclick = function() {
          var acc = readJson(ACC_KEY, defAcc);
          acc.locked = !acc.locked;
          writeJson(ACC_KEY, acc);
          renderAll();
        };
      }
      if (bSave) {
        bSave.onclick = function() {
          var acc = readJson(ACC_KEY, defAcc);
          if (acc.locked) return;
          acc.label = lblEl ? (lblEl.value || "").trim() : "";
          acc.value = valEl ? (valEl.value || "").trim() : "";
          acc.updatedAt = new Date().toLocaleString("fr-FR");
          writeJson(ACC_KEY, acc);
          renderAll();
        };
      }
      if (bClear) {
        bClear.onclick = function() {
          var acc = readJson(ACC_KEY, defAcc);
          if (acc.locked) return;
          if (lblEl) lblEl.value = "";
          if (valEl) valEl.value = "";
          writeJson(ACC_KEY, JSON.parse(JSON.stringify(defAcc)));
          renderAll();
        };
      }
    }

    function boot() {
      bind();
      renderAll();
      setTimeout(renderAll, 300);
      setTimeout(renderAll, 1000);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
    window.addEventListener("load", renderAll);
    document.addEventListener("click", function() {
      setTimeout(ensureVisible, 120);
    });
  } catch (err) {
    // Évite tout blocage de page en cas d'erreur
  }
})();
</script>
<!-- ROI_ADMIN_UNIFIED_END -->
"""

body_end = html.rfind("</body>")
if body_end != -1:
    html = html[:body_end] + "\n" + clean_unified_block.strip() + "\n" + html[body_end:]
else:
    html = html + "\n" + clean_unified_block.strip() + "\n"

p.write_text(html, encoding="utf-8")
print("OK : admin.html nettoyé et reconstruit proprement")
