from pathlib import Path
import re

p = Path("admin.html")
html = p.read_text(encoding="utf-8")

# Supprime d'abord les anciens blocs mal placés pour repartir proprement
for start_m, end_m in [
    ("<!-- ROI_STUDIO_ECLAIRS_ADMIN_START -->", "<!-- ROI_STUDIO_ECLAIRS_ADMIN_END -->"),
    ("<!-- ROI_AUTO_IMPROVER_PANEL_START -->", "<!-- ROI_AUTO_IMPROVER_PANEL_END -->"),
    ("<!-- ROI_ADMIN_EXPANDED_SPACE_START -->", "<!-- ROI_ADMIN_EXPANDED_SPACE_END -->"),
]:
    html = re.sub(re.escape(start_m) + r".*?" + re.escape(end_m), "", html, flags=re.S)

inside_block = """
<!-- ROI_ADMIN_CONTROLS_INSIDE_START -->
<style id="roi-admin-inside-style">
  #roi-admin-inside-box {
    width: 100%;
    max-width: 100%;
    margin-top: 24px;
    margin-bottom: 40px;
    padding: 20px;
    border-radius: 14px;
    border: 1px solid rgba(56, 189, 248, 0.45);
    background: #0f172a;
    color: #f8fafc;
    box-sizing: border-box;
  }
</style>

<section id="roi-admin-inside-box" aria-label="Contrôles administrateur intégrés">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:12px;margin-bottom:16px;">
    <div>
      <h3 style="margin:0;font-size:18px;color:#38bdf8;">CONTRÔLES ADMINISTRATEUR — ROI_SANOH_PANEL</h3>
      <div id="roi-inside-status" style="font-size:12px;color:#94a3b8;margin-top:4px;">Chargement...</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <button type="button" id="roi-inside-toggle" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#0284c7;color:#fff;">Activer / Désactiver</button>
      <button type="button" id="roi-inside-pause" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#334155;color:#fff;">Pause / Reprendre</button>
    </div>
  </div>

  <div style="margin-bottom:16px;">
    <div style="font-size:13px;font-weight:600;color:#e2e8f0;margin-bottom:8px;">Ajouter une proposition d'amélioration à valider</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <input type="text" id="roi-inside-input" placeholder="Ex: Ajouter un nouveau contrôle..." style="flex:1;min-width:200px;padding:9px 12px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:#1e293b;color:#f8fafc;" />
      <button type="button" id="roi-inside-add" style="padding:9px 14px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#2563eb;color:#fff;">Ajouter</button>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;">
    <div style="background:#1e293b;border-radius:10px;padding:12px;border:1px solid rgba(148,163,184,0.18);">
      <h4 style="margin:0 0 8px 0;color:#38bdf8;font-size:14px;">Propositions en attente</h4>
      <div id="roi-inside-pending" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>
    <div style="background:#1e293b;border-radius:10px;padding:12px;border:1px solid rgba(148,163,184,0.18);">
      <h4 style="margin:0 0 8px 0;color:#38bdf8;font-size:14px;">Historique</h4>
      <div id="roi-inside-history" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>
  </div>
</section>

<script id="roi-admin-inside-script">
(function() {
  var KEY = "ROI_SANOH_ADMIN_INSIDE_V1";
  var def = {
    enabled: true,
    paused: false,
    pending: [
      { id: "p-1", text: "Vérifier le contrôle centralisé dans le panneau d'administration." }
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

  function render() {
    var st = load();
    var statusEl = document.getElementById("roi-inside-status");
    var pendingEl = document.getElementById("roi-inside-pending");
    var historyEl = document.getElementById("roi-inside-history");
    if (!statusEl || !pendingEl || !historyEl) return;

    var état = !st.enabled ? "Désactivé" : (st.paused ? "En pause" : "Actif");
    statusEl.textContent = "État : " + état + " | En attente : " + st.pending.length + " | Historique : " + st.history.length;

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

  document.addEventListener("DOMContentLoaded", function() {
    render();
    var bToggle = document.getElementById("roi-inside-toggle");
    var bPause = document.getElementById("roi-inside-pause");
    var bAdd = document.getElementById("roi-inside-add");
    var inp = document.getElementById("roi-inside-input");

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
  });
})();
</script>
<!-- ROI_ADMIN_CONTROLS_INSIDE_END -->
"""

# Cherche la fin du conteneur principal du panneau avant sa fermeture
anchor = 'id="bg-status-msg"'
pos = html.find(anchor)
if pos != -1:
    # Insère juste après la carte Arrière-plan, à l'intérieur du conteneur parent
    first_close = html.find("</div>", pos)
    second_close = html.find("</div>", first_close + 6) if first_close != -1 else -1
    insert_pos = (second_close + 6) if second_close != -1 else (first_close + 6 if first_close != -1 else len(html))
    html = html[:insert_pos] + "\n" + inside_block.strip() + "\n" + html[insert_pos:]
else:
    body_end = html.rfind("</body>")
    insert_pos = body_end if body_end != -1 else len(html)
    html = html[:insert_pos] + "\n" + inside_block.strip() + "\n" + html[insert_pos:]

p.write_text(html, encoding="utf-8")
print("OK : bloc inséré à l'intérieur du panneau dans admin.html")
