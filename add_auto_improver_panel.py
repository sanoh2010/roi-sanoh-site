from pathlib import Path

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

module_block = """
<!-- ROI_AUTO_IMPROVER_PANEL_START -->
<section id="roi-auto-improver-panel" style="margin:28px auto 60px auto;max-width:1200px;width:100%;padding:22px;border:1px solid rgba(56,189,248,0.45);border-radius:14px;background:#0f172a;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 10px 30px rgba(2,6,23,0.65);">
  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:12px;margin-bottom:16px;">
    <div>
      <h3 style="margin:0;color:#38bdf8;font-size:18px;">🤖 AMÉLIORATIONS QUOTIDIENNES — ROI_SANOH_PANEL</h3>
      <div id="roi-imp-status" style="font-size:12px;color:#94a3b8;margin-top:4px;">Chargement...</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <button type="button" id="roi-imp-toggle-enabled" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#0284c7;color:#fff;">Activer / Désactiver</button>
      <button type="button" id="roi-imp-toggle-pause" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#334155;color:#fff;">Pause / Reprendre</button>
      <button type="button" id="roi-imp-export" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#059669;color:#fff;">Copier résumé validation</button>
    </div>
  </div>

  <div style="margin-bottom:18px;">
    <div style="font-size:14px;font-weight:600;color:#e2e8f0;margin-bottom:8px;">Ajouter une proposition d'amélioration à valider</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <input type="text" id="roi-imp-input" placeholder="Ex: Optimiser le chargement mobile et les marges..." style="flex:1;min-width:220px;padding:9px 12px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:#1e293b;color:#f8fafc;" />
      <button type="button" id="roi-imp-add" style="padding:9px 14px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#2563eb;color:#fff;">Ajouter proposition</button>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;">
    <div style="background:#1e293b;border-radius:10px;padding:14px;border:1px solid rgba(148,163,184,0.18);">
      <h4 style="margin:0 0 10px 0;color:#38bdf8;font-size:14px;">Modifications proposées (à accepter ou refuser)</h4>
      <div id="roi-imp-pending-list" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>

    <div style="background:#1e293b;border-radius:10px;padding:14px;border:1px solid rgba(148,163,184,0.18);">
      <h4 style="margin:0 0 10px 0;color:#38bdf8;font-size:14px;">Historique des décisions</h4>
      <div id="roi-imp-history-list" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>
  </div>
</section>

<script id="roi-auto-improver-script">
(function() {
  var STORAGE_KEY = "ROI_SANOH_AUTO_IMPROVER_V1";
  var defaultState = {
    enabled: true,
    paused: false,
    pending: [
      { id: "prop-1", text: "Vérifier l'affichage responsive sur Android, iPhone et ordinateur sans modifier l'identité ROI_SANOH_OFFICIEL." },
      { id: "prop-2", text: "Contrôler la rapidité de chargement des médias et l'absence d'erreurs console sur la page publique." }
    ],
    history: []
  };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
        return JSON.parse(JSON.stringify(defaultState));
      }
      var parsed = JSON.parse(raw);
      return {
        enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : true,
        paused: typeof parsed.paused === "boolean" ? parsed.paused : false,
        pending: Array.isArray(parsed.pending) ? parsed.pending : [],
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function render() {
    var st = loadState();
    var statusEl = document.getElementById("roi-imp-status");
    var pendingEl = document.getElementById("roi-imp-pending-list");
    var historyEl = document.getElementById("roi-imp-history-list");
    if (!statusEl || !pendingEl || !historyEl) return;

    var modeLabel = !st.enabled ? "Désactivé" : (st.paused ? "En pause" : "Actif");
    statusEl.textContent = "État : " + modeLabel + " | En attente : " + st.pending.length + " | Historique : " + st.history.length;

    pendingEl.innerHTML = "";
    if (st.pending.length === 0) {
      pendingEl.innerHTML = "<div style='font-size:12px;color:#94a3b8;'>Aucune proposition en attente.</div>";
    } else {
      st.pending.forEach(function(item) {
        var row = document.createElement("div");
        row.style.cssText = "padding:10px;border-radius:8px;background:#0f172a;border:1px solid rgba(148,163,184,0.2);font-size:13px;";
        var txt = document.createElement("div");
        txt.textContent = item.text;
        txt.style.marginBottom = "8px";

        var btns = document.createElement("div");
        btns.style.cssText = "display:flex;gap:8px;";

        var btnAccept = document.createElement("button");
        btnAccept.type = "button";
        btnAccept.textContent = "Accepter";
        btnAccept.style.cssText = "padding:5px 10px;border-radius:6px;border:none;cursor:pointer;background:#16a34a;color:#fff;font-weight:600;font-size:12px;";
        btnAccept.onclick = function() { decide(item.id, "Acceptée"); };

        var btnReject = document.createElement("button");
        btnReject.type = "button";
        btnReject.textContent = "Refuser";
        btnReject.style.cssText = "padding:5px 10px;border-radius:6px;border:none;cursor:pointer;background:#dc2626;color:#fff;font-weight:600;font-size:12px;";
        btnReject.onclick = function() { decide(item.id, "Refusée"); };

        btns.appendChild(btnAccept);
        btns.appendChild(btnReject);
        row.appendChild(txt);
        row.appendChild(btns);
        pendingEl.appendChild(row);
      });
    }

    historyEl.innerHTML = "";
    if (st.history.length === 0) {
      historyEl.innerHTML = "<div style='font-size:12px;color:#94a3b8;'>Aucune décision enregistrée pour le moment.</div>";
    } else {
      st.history.slice(0, 20).forEach(function(h) {
        var hRow = document.createElement("div");
        hRow.style.cssText = "padding:8px 10px;border-radius:8px;background:#0f172a;border:1px solid rgba(148,163,184,0.15);font-size:12px;";
        hRow.textContent = "[" + h.decision + " - " + h.date + "] " + h.text;
        historyEl.appendChild(hRow);
      });
    }
  }

  function decide(id, decision) {
    var st = loadState();
    var idx = st.pending.findIndex(function(x) { return x.id === id; });
    if (idx === -1) return;
    var item = st.pending.splice(idx, 1)[0];
    st.history.unshift({
      id: item.id,
      text: item.text,
      decision: decision,
      date: new Date().toLocaleString("fr-FR")
    });
    saveState(st);
    render();
  }

  document.addEventListener("DOMContentLoaded", function() {
    render();
    var tEnabled = document.getElementById("roi-imp-toggle-enabled");
    var tPause = document.getElementById("roi-imp-toggle-pause");
    var btnAdd = document.getElementById("roi-imp-add");
    var inp = document.getElementById("roi-imp-input");
    var btnExp = document.getElementById("roi-imp-export");

    if (tEnabled) {
      tEnabled.onclick = function() {
        var st = loadState();
        st.enabled = !st.enabled;
        saveState(st);
        render();
      };
    }
    if (tPause) {
      tPause.onclick = function() {
        var st = loadState();
        st.paused = !st.paused;
        saveState(st);
        render();
      };
    }
    if (btnAdd && inp) {
      btnAdd.onclick = function() {
        var val = (inp.value || "").trim();
        if (!val) return;
        var st = loadState();
        st.pending.unshift({ id: "prop-" + Date.now(), text: val });
        inp.value = "";
        saveState(st);
        render();
      };
    }
    if (btnExp) {
      btnExp.onclick = function() {
        var st = loadState();
        var accepted = st.history.filter(function(h) { return h.decision === "Acceptée"; }).map(function(h) { return "- " + h.text; });
        var summary = "ROI_SANOH — Modifications acceptées :\n" + (accepted.length ? accepted.join("\n") : "- Aucune");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary).catch(function() {});
        }
        alert(summary);
      };
    }
  });
})();
</script>
<!-- ROI_AUTO_IMPROVER_PANEL_END -->
"""

start_tag = "<!-- ROI_AUTO_IMPROVER_PANEL_START -->"
end_tag = "<!-- ROI_AUTO_IMPROVER_PANEL_END -->"
if start_tag in html and end_tag in html:
    i = html.index(start_tag)
    j = html.index(end_tag) + len(end_tag)
    html = html[:i] + module_block.strip() + html[j:]
else:
    idx = html.rfind("</body>")
    if idx != -1:
        html = html[:idx] + module_block.strip() + "\n" + html[idx:]
    else:
        html = html + "\n" + module_block.strip()

p.write_text(html, encoding="utf-8")
print("OK : module de contrôle des améliorations ajouté à admin.html")
