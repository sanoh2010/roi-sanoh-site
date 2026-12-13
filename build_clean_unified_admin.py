from pathlib import Path
import re

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

# Sécurité : évite de doubler si relancé
html = re.sub(
    r"<!-- ROI_CLEAN_UNIFIED_START -->.*?<!-- ROI_CLEAN_UNIFIED_END -->",
    "",
    html,
    flags=re.S,
)

unified_block = """
<!-- ROI_CLEAN_UNIFIED_START -->
<style id="roi-clean-unified-style">
  #roi-clean-quick-admin {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 18px 0 48px 0 !important;
    padding: 16px !important;
    border-radius: 12px !important;
    border: 1px solid rgba(56, 189, 248, 0.4) !important;
    background: #111827 !important;
    color: #f9fafb !important;
    box-sizing: border-box !important;
    clear: both !important;
  }
  #roi-clean-quick-admin .roi-box {
    background: #1f2937;
    border: 1px solid rgba(156, 163, 175, 0.2);
    border-radius: 10px;
    padding: 12px;
    margin-top: 12px;
  }
  #roi-clean-quick-admin .roi-btn {
    padding: 7px 12px;
    border-radius: 7px;
    border: none;
    cursor: pointer;
    font-weight: 600;
    font-size: 12px;
    color: #ffffff;
  }
  #roi-clean-quick-admin .roi-input {
    padding: 8px 11px;
    border-radius: 7px;
    border: 1px solid rgba(156, 163, 175, 0.35);
    background: #111827;
    color: #f9fafb;
    font-size: 12px;
    box-sizing: border-box;
  }
</style>

<div id="roi-clean-quick-admin" aria-label="Nouvelle administration rapide unifiée">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-bottom:10px;border-bottom:1px solid rgba(156,163,175,0.2);">
    <div>
      <div style="font-size:15px;font-weight:700;color:#38bdf8;">Nouvelle administration rapide — ROI_SANOH_OFFICIEL</div>
      <div id="roi-q-status" style="font-size:12px;color:#9ca3af;margin-top:3px;">Prêt</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;">
      <button type="button" id="roi-q-restart" class="roi-btn" style="background:#0284c7;">Redémarrer</button>
      <button type="button" id="roi-q-toggle" class="roi-btn" style="background:#2563eb;">Activer / Désactiver</button>
      <button type="button" id="roi-q-pause" class="roi-btn" style="background:#4b5563;">Pause / Reprendre</button>
    </div>
  </div>

  <!-- Contrôles et file en attente / historique -->
  <div class="roi-box">
    <div style="font-size:13px;font-weight:700;color:#e5e7eb;margin-bottom:8px;">Contrôles rapides &amp; actions</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
      <input type="text" id="roi-q-task-input" class="roi-input" style="flex:1;min-width:190px;" placeholder="Ajouter un contrôle ou une action rapide..." />
      <button type="button" id="roi-q-task-add" class="roi-btn" style="background:#2563eb;">Ajouter</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
      <div style="background:#111827;border:1px solid rgba(156,163,175,0.18);border-radius:8px;padding:10px;">
        <div style="font-size:12px;font-weight:700;color:#38bdf8;margin-bottom:6px;">En attente</div>
        <div id="roi-q-pending" style="display:flex;flex-direction:column;gap:6px;"></div>
      </div>
      <div style="background:#111827;border:1px solid rgba(156,163,175,0.18);border-radius:8px;padding:10px;">
        <div style="font-size:12px;font-weight:700;color:#38bdf8;margin-bottom:6px;">Historique</div>
        <div id="roi-q-history" style="display:flex;flex-direction:column;gap:6px;"></div>
      </div>
    </div>
  </div>

  <!-- Compte créateur -->
  <div class="roi-box">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <div>
        <div style="font-size:13px;font-weight:700;color:#38bdf8;">Compte créateur</div>
        <div id="roi-q-acc-meta" style="font-size:12px;color:#9ca3af;">ROI_SANOH_OFFICIEL</div>
      </div>
      <button type="button" id="roi-q-acc-lock" class="roi-btn" style="background:#0284c7;">Verrouiller / Déverrouiller</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-bottom:8px;">
      <input type="text" id="roi-q-acc-label" class="roi-input" placeholder="Libellé (ex: Canal / Badge)" />
      <input type="text" id="roi-q-acc-val" class="roi-input" placeholder="Valeur ou lien" />
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
      <button type="button" id="roi-q-acc-save" class="roi-btn" style="background:#2563eb;">Enregistrer</button>
      <button type="button" id="roi-q-acc-clear" class="roi-btn" style="background:#374151;">Effacer</button>
    </div>
    <div id="roi-q-acc-preview" style="padding:8px;border-radius:7px;background:#111827;border:1px solid rgba(156,163,175,0.18);font-size:12px;color:#d1d5db;">
      Aucune donnée de compte enregistrée.
    </div>
  </div>

  <!-- Gagnez beaucoup d'argent (organisation locale des sources/idées) -->
  <div class="roi-box">
    <div style="font-size:13px;font-weight:700;color:#38bdf8;margin-bottom:6px;">Gagnez beaucoup d'argent</div>
    <div style="font-size:12px;color:#9ca3af;margin-bottom:8px;">
      Enregistre ici tes sources de revenus, liens partenaires ou idées à tester (stockage local dans ton navigateur).
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:8px;">
      <input type="text" id="roi-q-earn-name" class="roi-input" placeholder="Source (ex: Affiliation / Sponsor)" />
      <input type="text" id="roi-q-earn-target" class="roi-input" placeholder="Objectif ou lien (ex: 500$ / https://...)" />
      <button type="button" id="roi-q-earn-add" class="roi-btn" style="background:#16a34a;">Ajouter</button>
    </div>
    <div id="roi-q-earn-list" style="display:flex;flex-direction:column;gap:6px;"></div>
  </div>
</div>

<script id="roi-clean-unified-script">
(function() {
  try {
    var K_STATE = "ROI_CLEAN_ADMIN_STATE_V1";
    var K_ACC = "ROI_CLEAN_ADMIN_ACC_V1";
    var K_EARN = "ROI_CLEAN_ADMIN_EARN_V1";

    var defState = {
      enabled: true,
      paused: false,
      restarts: 0,
      pending: [{ id: "init-1", text: "Bloc unifié actif et propre." }],
      history: []
    };
    var defAcc = { locked: false, label: "", value: "", updatedAt: "" };

    function loadObj(key, fb) {
      try {
        var raw = localStorage.getItem(key);
        if (!raw) return JSON.parse(JSON.stringify(fb));
        return Object.assign(JSON.parse(JSON.stringify(fb)), JSON.parse(raw));
      } catch (e) {
        return JSON.parse(JSON.stringify(fb));
      }
    }

    function saveObj(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    function loadArr(key) {
      try {
        var raw = localStorage.getItem(key);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) {
        return [];
      }
    }

    function saveArr(key, arr) {
      try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) {}
    }

    function showPanel() {
      var box = document.getElementById("roi-clean-quick-admin");
      if (!box) return;
      box.style.setProperty("display", "block", "important");
      box.style.setProperty("visibility", "visible", "important");
      box.style.setProperty("opacity", "1", "important");
      var p = box.parentElement;
      while (p && p !== document.body && p !== document.documentElement) {
        var st = window.getComputedStyle(p);
        if (st.display === "none") p.style.setProperty("display", "block", "important");
        if (st.visibility === "hidden") p.style.setProperty("visibility", "visible", "important");
        p = p.parentElement;
      }
    }

    function moveTask(id, decision) {
      var st = loadObj(K_STATE, defState);
      var idx = st.pending.findIndex(function(x) { return x.id === id; });
      if (idx === -1) return;
      var item = st.pending.splice(idx, 1)[0];
      st.history.unshift({
        id: item.id,
        text: item.text,
        decision: decision,
        date: new Date().toLocaleString("fr-FR")
      });
      saveObj(K_STATE, st);
      render();
    }

    function renderState() {
      var st = loadObj(K_STATE, defState);
      var statusEl = document.getElementById("roi-q-status");
      var pendEl = document.getElementById("roi-q-pending");
      var histEl = document.getElementById("roi-q-history");
      if (!statusEl || !pendEl || !histEl) return;

      var mode = !st.enabled ? "Désactivé" : (st.paused ? "En pause" : "Actif");
      statusEl.textContent = "État : " + mode + " | Redémarrages : " + st.restarts + " | En attente : " + st.pending.length;

      pendEl.innerHTML = "";
      if (!st.pending.length) {
        pendEl.innerHTML = "<div style='font-size:12px;color:#9ca3af;'>Aucun élément en attente.</div>";
      } else {
        st.pending.forEach(function(item) {
          var wrap = document.createElement("div");
          wrap.style.cssText = "padding:7px;border-radius:7px;background:#1f2937;border:1px solid rgba(156,163,175,0.16);font-size:12px;";
          var t = document.createElement("div");
          t.textContent = item.text;
          t.style.marginBottom = "5px";

          var row = document.createElement("div");
          row.style.cssText = "display:flex;gap:6px;";

          var ok = document.createElement("button");
          ok.type = "button";
          ok.textContent = "Valider";
          ok.style.cssText = "padding:4px 8px;border-radius:6px;border:none;cursor:pointer;background:#16a34a;color:#fff;font-size:11px;font-weight:600;";
          ok.onclick = function() { moveTask(item.id, "Validé"); };

          var no = document.createElement("button");
          no.type = "button";
          no.textContent = "Retirer";
          no.style.cssText = "padding:4px 8px;border-radius:6px;border:none;cursor:pointer;background:#dc2626;color:#fff;font-size:11px;font-weight:600;";
          no.onclick = function() { moveTask(item.id, "Retiré"); };

          row.appendChild(ok);
          row.appendChild(no);
          wrap.appendChild(t);
          wrap.appendChild(row);
          pendEl.appendChild(wrap);
        });
      }

      histEl.innerHTML = "";
      if (!st.history.length) {
        histEl.innerHTML = "<div style='font-size:12px;color:#9ca3af;'>Aucun historique.</div>";
      } else {
        st.history.slice(0, 15).forEach(function(h) {
          var div = document.createElement("div");
          div.style.cssText = "padding:7px;border-radius:7px;background:#1f2937;border:1px solid rgba(156,163,175,0.14);font-size:12px;";
          div.textContent = "[" + h.decision + "] " + h.text + " (" + h.date + ")";
          histEl.appendChild(div);
        });
      }
    }

    function renderAcc() {
      var acc = loadObj(K_ACC, defAcc);
      var meta = document.getElementById("roi-q-acc-meta");
      var prev = document.getElementById("roi-q-acc-preview");
      var lbl = document.getElementById("roi-q-acc-label");
      var val = document.getElementById("roi-q-acc-val");
      if (!meta || !prev) return;

      meta.textContent = "ROI_SANOH_OFFICIEL | " + (acc.locked ? "Verrouillé" : "Modifiable");
      if (lbl && !lbl.value && acc.label) lbl.value = acc.label;
      if (val && !val.value && acc.value) val.value = acc.value;

      if (!acc.label && !acc.value) {
        prev.textContent = "Aucune donnée de compte enregistrée.";
      } else {
        prev.textContent = (acc.label || "Option") + " : " + (acc.value || "-") + (acc.updatedAt ? " (" + acc.updatedAt + ")" : "");
      }
    }

    function renderEarn() {
      var listEl = document.getElementById("roi-q-earn-list");
      if (!listEl) return;
      var items = loadArr(K_EARN);
      listEl.innerHTML = "";
      if (!items.length) {
        listEl.innerHTML = "<div style='font-size:12px;color:#9ca3af;'>Aucune source enregistrée pour le moment.</div>";
        return;
      }
      items.forEach(function(it, idx) {
        var row = document.createElement("div");
        row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:7px;background:#111827;border:1px solid rgba(156,163,175,0.18);font-size:12px;";

        var txt = document.createElement("div");
        txt.textContent = (it.name || "Source") + (it.target ? " — " + it.target : "");

        var del = document.createElement("button");
        del.type = "button";
        del.textContent = "Supprimer";
        del.style.cssText = "padding:4px 8px;border-radius:6px;border:none;cursor:pointer;background:#dc2626;color:#fff;font-size:11px;font-weight:600;";
        del.onclick = function() {
          var next = loadArr(K_EARN);
          next.splice(idx, 1);
          saveArr(K_EARN, next);
          renderEarn();
        };

        row.appendChild(txt);
        row.appendChild(del);
        listEl.appendChild(row);
      });
    }

    function render() {
      showPanel();
      renderState();
      renderAcc();
      renderEarn();
    }

    function wire() {
      var bRestart = document.getElementById("roi-q-restart");
      var bToggle = document.getElementById("roi-q-toggle");
      var bPause = document.getElementById("roi-q-pause");
      var bAddTask = document.getElementById("roi-q-task-add");
      var inpTask = document.getElementById("roi-q-task-input");

      var bLock = document.getElementById("roi-q-acc-lock");
      var bSaveAcc = document.getElementById("roi-q-acc-save");
      var bClearAcc = document.getElementById("roi-q-acc-clear");
      var inpLbl = document.getElementById("roi-q-acc-label");
      var inpVal = document.getElementById("roi-q-acc-val");

      var bAddEarn = document.getElementById("roi-q-earn-add");
      var inpEarnName = document.getElementById("roi-q-earn-name");
      var inpEarnTarget = document.getElementById("roi-q-earn-target");

      if (bRestart) {
        bRestart.onclick = function() {
          var st = loadObj(K_STATE, defState);
          st.restarts = (st.restarts || 0) + 1;
          saveObj(K_STATE, st);
          render();
        };
      }
      if (bToggle) {
        bToggle.onclick = function() {
          var st = loadObj(K_STATE, defState);
          st.enabled = !st.enabled;
          saveObj(K_STATE, st);
          render();
        };
      }
      if (bPause) {
        bPause.onclick = function() {
          var st = loadObj(K_STATE, defState);
          st.paused = !st.paused;
          saveObj(K_STATE, st);
          render();
        };
      }
      if (bAddTask && inpTask) {
        bAddTask.onclick = function() {
          var val = (inpTask.value || "").trim();
          if (!val) return;
          var st = loadObj(K_STATE, defState);
          st.pending.unshift({ id: "t-" + Date.now(), text: val });
          inpTask.value = "";
          saveObj(K_STATE, st);
          render();
        };
      }
      if (bLock) {
        bLock.onclick = function() {
          var acc = loadObj(K_ACC, defAcc);
          acc.locked = !acc.locked;
          saveObj(K_ACC, acc);
          render();
        };
      }
      if (bSaveAcc) {
        bSaveAcc.onclick = function() {
          var acc = loadObj(K_ACC, defAcc);
          if (acc.locked) return;
          acc.label = inpLbl ? (inpLbl.value || "").trim() : "";
          acc.value = inpVal ? (inpVal.value || "").trim() : "";
          acc.updatedAt = new Date().toLocaleString("fr-FR");
          saveObj(K_ACC, acc);
          render();
        };
      }
      if (bClearAcc) {
        bClearAcc.onclick = function() {
          var acc = loadObj(K_ACC, defAcc);
          if (acc.locked) return;
          if (inpLbl) inpLbl.value = "";
          if (inpVal) inpVal.value = "";
          saveObj(K_ACC, JSON.parse(JSON.stringify(defAcc)));
          render();
        };
      }
      if (bAddEarn && inpEarnName) {
        bAddEarn.onclick = function() {
          var n = (inpEarnName.value || "").trim();
          var tg = inpEarnTarget ? (inpEarnTarget.value || "").trim() : "";
          if (!n && !tg) return;
          var arr = loadArr(K_EARN);
          arr.unshift({ name: n || "Source", target: tg });
          saveArr(K_EARN, arr);
          inpEarnName.value = "";
          if (inpEarnTarget) inpEarnTarget.value = "";
          renderEarn();
        };
      }
    }

    function init() {
      wire();
      render();
      setTimeout(render, 300);
      setTimeout(render, 1000);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
    window.addEventListener("load", render);
    document.addEventListener("click", function() {
      setTimeout(showPanel, 120);
    });
  } catch (e) {}
})();
</script>
<!-- ROI_CLEAN_UNIFIED_END -->
"""

idx = html.rfind("</body>")
if idx != -1:
    html = html[:idx] + "\n" + unified_block.strip() + "\n" + html[idx:]
else:
    html = html + "\n" + unified_block.strip() + "\n"

p.write_text(html, encoding="utf-8")
print("OK : bloc unifié ajouté proprement à admin.html")
