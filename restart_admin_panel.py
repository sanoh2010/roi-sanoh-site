from pathlib import Path
import re

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

# Nettoyer l'ancien bloc inside s'il existe
html = re.sub(
    r"<!-- ROI_ADMIN_CONTROLS_INSIDE_START -->.*?<!-- ROI_ADMIN_CONTROLS_INSIDE_END -->",
    "",
    html,
    flags=re.S
)

clean_block = """
<!-- ROI_ADMIN_CONTROLS_INSIDE_START -->
<style id="roi-admin-restart-style">
  #roi-admin-restart-box {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 24px 0 48px 0 !important;
    padding: 20px !important;
    border-radius: 14px !important;
    border: 1px solid rgba(56, 189, 248, 0.5) !important;
    background: #0f172a !important;
    color: #f8fafc !important;
    box-sizing: border-box !important;
    position: relative !important;
    z-index: 10 !important;
  }
</style>

<div id="roi-admin-restart-box" aria-label="Panneau de contrôle redémarré">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:12px;margin-bottom:16px;">
    <div>
      <h3 style="margin:0;font-size:18px;color:#38bdf8;">CONTRÔLES ADMINISTRATEUR — ROI_SANOH_PANEL</h3>
      <div id="roi-restart-status" style="font-size:12px;color:#94a3b8;margin-top:4px;">Initialisation...</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <button type="button" id="roi-restart-btn" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#0ea5e9;color:#fff;">Redémarrer le panneau</button>
      <button type="button" id="roi-restart-toggle" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#0284c7;color:#fff;">Activer / Désactiver</button>
      <button type="button" id="roi-restart-pause" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#334155;color:#fff;">Pause / Reprendre</button>
    </div>
  </div>

  <div style="margin-bottom:16px;">
    <div style="font-size:13px;font-weight:600;color:#e2e8f0;margin-bottom:8px;">Ajouter une proposition ou un contrôle à valider</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <input type="text" id="roi-restart-input" placeholder="Ex: Ajouter un nouveau contrôle..." style="flex:1;min-width:200px;padding:9px 12px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:#1e293b;color:#f8fafc;" />
      <button type="button" id="roi-restart-add" style="padding:9px 14px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#2563eb;color:#fff;">Ajouter</button>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;">
    <div style="background:#1e293b;border-radius:10px;padding:12px;border:1px solid rgba(148,163,184,0.18);">
      <h4 style="margin:0 0 8px 0;color:#38bdf8;font-size:14px;">Propositions en attente</h4>
      <div id="roi-restart-pending" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>
    <div style="background:#1e293b;border-radius:10px;padding:12px;border:1px solid rgba(148,163,184,0.18);">
      <h4 style="margin:0 0 8px 0;color:#38bdf8;font-size:14px;">Historique</h4>
      <div id="roi-restart-history" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>
  </div>
</div>

<script id="roi-admin-restart-script">
(function() {
  var KEY = "ROI_SANOH_ADMIN_RESTART_V1";
  var def = {
    enabled: true,
    paused: false,
    restarts: 0,
    pending: [
      { id: "p-1", text: "Contrôle centralisé prêt dans le panneau d'administration." }
    ],
    history: []
  };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) {
        localStorage.setItem(KEY, JSON.stringify(def));
        return JSON.parse(JSON.stringify(def));
      }
      var d = JSON.parse(raw);
      return {
        enabled: typeof d.enabled === "boolean" ? d.enabled : true,
        paused: typeof d.paused === "boolean" ? d.paused : false,
        restarts: typeof d.restarts === "number" ? d.restarts : 0,
        pending: Array.isArray(d.pending) ? d.pending : [],
        history: Array.isArray(d.history) ? d.history : []
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(def));
    }
  }

  function save(st) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  function decide(id, label) {
    var st = load();
    var idx = st.pending.findIndex(function(x) { return x.id === id; });
    if (idx === -1) return;
    var item = st.pending.splice(idx, 1)[0];
    st.history.unshift({ id: item.id, text: item.text, decision: label, date: new Date().toLocaleString("fr-FR") });
    save(st);
    render();
  }

  function forceEnsureVisible() {
    var box = document.getElementById("roi-admin-restart-box");
    if (!box) return;
    box.style.setProperty("display", "block", "important");
    box.style.setProperty("visibility", "visible", "important");
    box.style.setProperty("opacity", "1", "important");

    // S'assurer que les parents immédiats ne masquent pas le bloc
    var parent = box.parentElement;
    while (parent && parent !== document.body && parent !== document.documentElement) {
      var cs = window.getComputedStyle(parent);
      if (cs.display === "none") {
        parent.style.setProperty("display", "block", "important");
      }
      if (cs.visibility === "hidden") {
        parent.style.setProperty("visibility", "visible", "important");
      }
      parent = parent.parentElement;
    }
  }

  function render() {
    forceEnsureVisible();
    var st = load();
    var statusEl = document.getElementById("roi-restart-status");
    var pendingEl = document.getElementById("roi-restart-pending");
    var historyEl = document.getElementById("roi-restart-history");
    if (!statusEl || !pendingEl || !historyEl) return;

    var état = !st.enabled ? "Désactivé" : (st.paused ? "En pause" : "Actif");
    statusEl.textContent = "État : " + état + " | Redémarrages : " + st.restarts + " | En attente : " + st.pending.length + " | Historique : " + st.history.length;

    pendingEl.innerHTML = "";
    if (!st.pending.length) {
      pendingEl.innerHTML = "<div style='font-size:12px;color:#94a3b8;'>Aucune proposition en attente.</div>";
    } else {
      st.pending.forEach(function(item) {
        var box = document.createElement("div");
        box.style.cssText = "padding:10px;border-radius:8px;background:#0f172a;border:1px solid rgba(148,163,184,0.2);font-size:13px;";
        var t = document.createElement("div");
        t.textContent = item.text;
        t.style.marginBottom = "8px";

        var row = document.createElement("div");
        row.style.cssText = "display:flex;gap:8px;";

        var ok = document.createElement("button");
        ok.type = "button";
        ok.textContent = "Accepter";
        ok.style.cssText = "padding:5px 10px;border-radius:6px;border:none;cursor:pointer;background:#16a34a;color:#fff;font-size:12px;font-weight:600;";
        ok.onclick = function() { decide(item.id, "Acceptée"); };

        var no = document.createElement("button");
        no.type = "button";
        no.textContent = "Refuser";
        no.style.cssText = "padding:5px 10px;border-radius:6px;border:none;cursor:pointer;background:#dc2626;color:#fff;font-size:12px;font-weight:600;";
        no.onclick = function() { decide(item.id, "Refusée"); };

        row.appendChild(ok);
        row.appendChild(no);
        box.appendChild(t);
        box.appendChild(row);
        pendingEl.appendChild(box);
      });
    }

    historyEl.innerHTML = "";
    if (!st.history.length) {
      historyEl.innerHTML = "<div style='font-size:12px;color:#94a3b8;'>Aucune décision enregistrée.</div>";
    } else {
      st.history.slice(0, 20).forEach(function(h) {
        var hbox = document.createElement("div");
        hbox.style.cssText = "padding:8px 10px;border-radius:8px;background:#0f172a;border:1px solid rgba(148,163,184,0.15);font-size:12px;";
        hbox.textContent = "[" + h.decision + " - " + h.date + "] " + h.text;
        historyEl.appendChild(hbox);
      });
    }
  }

  function bindEvents() {
    var bRestart = document.getElementById("roi-restart-btn");
    var bToggle = document.getElementById("roi-restart-toggle");
    var bPause = document.getElementById("roi-restart-pause");
    var bAdd = document.getElementById("roi-restart-add");
    var inp = document.getElementById("roi-restart-input");

    if (bRestart) {
      bRestart.onclick = function() {
        var st = load();
        st.restarts = (st.restarts || 0) + 1;
        save(st);
        forceEnsureVisible();
        render();
      };
    }
    if (bToggle) {
      bToggle.onclick = function() {
        var st = load();
        st.enabled = !st.enabled;
        save(st);
        render();
      };
    }
    if (bPause) {
      bPause.onclick = function() {
        var st = load();
        st.paused = !st.paused;
        save(st);
        render();
      };
    }
    if (bAdd && inp) {
      bAdd.onclick = function() {
        var v = (inp.value || "").trim();
        if (!v) return;
        var st = load();
        st.pending.unshift({ id: "p-" + Date.now(), text: v });
        inp.value = "";
        save(st);
        render();
      };
    }
  }

  function boot() {
    bindEvents();
    render();
    setTimeout(render, 400);
    setTimeout(render, 1200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("load", render);
  document.addEventListener("click", function() {
    setTimeout(forceEnsureVisible, 150);
  });
})();
</script>
<!-- ROI_ADMIN_CONTROLS_INSIDE_END -->
"""

# Insérer juste après la section Arrière-plan si présente, sinon avant </body>
anchor = 'id="bg-status-msg"'
pos = html.find(anchor)
if pos != -1:
    first_close = html.find("</div>", pos)
    second_close = html.find("</div>", first_close + 6) if first_close != -1 else -1
    insert_pos = (second_close + 6) if second_close != -1 else (first_close + 6 if first_close != -1 else len(html))
    html = html[:insert_pos] + "\n" + clean_block.strip() + "\n" + html[insert_pos:]
else:
    body_end = html.rfind("</body>")
    insert_pos = body_end if body_end != -1 else len(html)
    html = html[:insert_pos] + "\n" + clean_block.strip() + "\n" + html[insert_pos:]

p.write_text(html, encoding="utf-8")
print("OK : panneau redémarré et bloc de contrôles injecté proprement")
