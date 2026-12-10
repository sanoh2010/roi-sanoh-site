(function() {
  const STORAGE_KEY = 'roi_public_live_stats_v1';
  const SESSION_KEY = 'roi_public_session_active_v1';

  const defaultData = () => ({
    visits: 0,
    uniqueVisitors: 0,
    totalSeconds: 0,
    totalClicks: 0,
    clicksByTarget: {},
    events: []
  });

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultData(), parsed, {
        clicksByTarget: parsed.clicksByTarget || {},
        events: Array.isArray(parsed.events) ? parsed.events : []
      });
    } catch (_) {
      return defaultData();
    }
  }

  function saveStats(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm ' + String(rem).padStart(2, '0') + 's';
    return m + 'm ' + String(rem).padStart(2, '0') + 's';
  }

  function nowTime() {
    const d = new Date();
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function pushEvent(data, text) {
    data.events.unshift({ time: nowTime(), text: text });
    if (data.events.length > 25) data.events.length = 25;
  }

  function isAdminViewVisible() {
    const bodyText = (document.body && document.body.innerText) || '';
    return bodyText.includes('Espace Administrateur') || bodyText.includes('Page Administrateur');
  }

  function recordVisitIfPublic() {
    if (isAdminViewVisible()) return;
    if (sessionStorage.getItem(SESSION_KEY)) return;
    sessionStorage.setItem(SESSION_KEY, '1');
    const data = loadStats();
    data.visits += 1;
    data.uniqueVisitors += 1;
    pushEvent(data, 'Nouvelle visite sur le site public');
    saveStats(data);
  }

  setInterval(() => {
    if (isAdminViewVisible()) return;
    if (document.hidden) return;
    const data = loadStats();
    data.totalSeconds += 1;
    saveStats(data);
  }, 1000);

  function describeElement(el) {
    if (!el) return 'Élément inconnu';
    const label =
      el.getAttribute('aria-label') ||
      el.getAttribute('title') ||
      el.getAttribute('data-label') ||
      (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 45);
    if (label) return label;
    if (el.id) return '#' + el.id;
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] : '';
    return el.tagName.toLowerCase() + (cls ? '.' + cls : '');
  }

  document.addEventListener('click', (ev) => {
    if (isAdminViewVisible()) return;
    const target = ev.target && ev.target.closest ? ev.target.closest('a, button, [role="button"], .carre, [data-carre], div, section') : ev.target;
    if (!target || (target.id && target.id.startsWith('roi-c6-'))) return;
    const clickable = ev.target.closest('a, button, [role="button"], input, select, [onclick], [data-carre]') || ev.target;
    const name = describeElement(clickable);
    const data = loadStats();
    data.totalClicks += 1;
    data.clicksByTarget[name] = (data.clicksByTarget[name] || 0) + 1;
    pushEvent(data, 'Clic : ' + name);
    saveStats(data);
  }, true);

  function isCarre6Selected() {
    const all = Array.from(document.querySelectorAll('button, a, div, span'));
    for (const el of all) {
      const txt = (el.textContent || '').trim();
      if (txt === 'Carré 6' || txt === 'Carre 6') {
        const style = window.getComputedStyle(el);
        const bg = style.backgroundColor || '';
        const active =
          el.classList.contains('active') ||
          el.classList.contains('selected') ||
          el.getAttribute('aria-selected') === 'true' ||
          el.getAttribute('aria-pressed') === 'true' ||
          /rgb\(\s*(2[0-4]\d|25[0-5]),\s*(4\d|5\d|6\d|7\d|8\d|9\d|10\d),\s*(9\d|10\d|11\d|12\d|13\d|14\d)|#e11d48|#f43f5e|#ef4444|pink|rose/i.test(bg);
        if (active) return true;
      }
    }
    const bodyText = (document.body && document.body.innerText) || '';
    return bodyText.includes('Admin — Carré 6') || bodyText.includes('Espace administrateur du Carré 6');
  }

  function findLargeSquareContainer() {
    const candidates = Array.from(document.querySelectorAll('div, section, main, article')).filter((el) => {
      if (el.id === 'roi-c6-stats-panel' || el.closest('#roi-c6-stats-panel')) return false;
      const r = el.getBoundingClientRect();
      const t = (el.innerText || '');
      return r.height > 220 && r.width > 240 && (t.includes('Carré 6') || t.includes('Espace Administrateur') || t.includes('Page Administrateur'));
    });
    candidates.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height);
    return candidates[0] || document.body;
  }

  function renderCarre6Panel() {
    const existing = document.getElementById('roi-c6-stats-panel');
    if (!isCarre6Selected()) {
      if (existing) existing.style.display = 'none';
      return;
    }

    const container = findLargeSquareContainer();
    let panel = existing;
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'roi-c6-stats-panel';
      panel.style.cssText = 'width:100%;max-width:none;box-sizing:border-box;margin:12px 0;padding:14px;border-radius:12px;background:#090e22;border:1px solid #38bdf8;color:#f8fafc;display:grid;gap:12px;font-family:system-ui,sans-serif;';
    }
    panel.style.display = 'grid';
    if (panel.parentElement !== container) {
      container.appendChild(panel);
    }

    const data = loadStats();
    const avgSec = data.visits > 0 ? Math.round(data.totalSeconds / data.visits) : 0;
    const topTargets = Object.entries(data.clicksByTarget)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);

    const topHtml = topTargets.length
      ? topTargets.map(([label, count]) =>
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:8px;background:#111833;border:1px solid #1e293b;font-size:13px;gap:8px;">' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(label) + '</span>' +
            '<strong style="color:#38bdf8;flex-shrink:0;">' + count + ' clic(s)</strong>' +
          '</div>'
        ).join('')
      : '<div style="padding:10px;border-radius:8px;background:#111833;color:#94a3b8;font-size:13px;">Aucun clic enregistré sur le public pour le moment.</div>';

    const eventsHtml = data.events.length
      ? data.events.slice(0, 10).map((ev) =>
          '<div style="display:flex;gap:8px;padding:6px 10px;border-radius:8px;background:#111833;font-size:12px;">' +
            '<span style="color:#38bdf8;flex-shrink:0;">[' + escapeHtml(ev.time) + ']</span>' +
            '<span style="color:#e2e8f0;">' + escapeHtml(ev.text) + '</span>' +
          '</div>'
        ).join('')
      : '<div style="padding:10px;border-radius:8px;background:#111833;color:#94a3b8;font-size:12px;">En attente d\'activité en direct...</div>';

    panel.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        '<div>' +
          '<div style="font-size:15px;font-weight:700;color:#38bdf8;">Statistiques en Direct — Carré 6</div>' +
          '<div style="font-size:12px;color:#94a3b8;">Activité du site public mise à jour en temps réel</div>' +
        '</div>' +
        '<button id="roi-c6-reset-btn" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #ef4444;background:#2a1018;color:#fca5a5;font-size:12px;font-weight:600;cursor:pointer;">Réinitialiser</button>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">' +
        statCard('Visites public', String(data.visits)) +
        statCard('Personnes / sessions', String(data.uniqueVisitors)) +
        statCard('Temps total public', formatDuration(data.totalSeconds)) +
        statCard('Temps moyen / visite', formatDuration(avgSec)) +
        statCard('Total clics public', String(data.totalClicks)) +
        statCard('Éléments cliqués', String(Object.keys(data.clicksByTarget).length)) +
      '</div>' +
      '<div style="display:grid;gap:6px;">' +
        '<div style="font-size:13px;font-weight:700;color:#f8fafc;">Sur quoi les visiteurs cliquent (en direct)</div>' +
        topHtml +
      '</div>' +
      '<div style="display:grid;gap:6px;">' +
        '<div style="font-size:13px;font-weight:700;color:#f8fafc;">Flux en direct des événements</div>' +
        eventsHtml +
      '</div>';

    const resetBtn = document.getElementById('roi-c6-reset-btn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        saveStats(defaultData());
        renderCarre6Panel();
      };
    }
  }

  function statCard(title, val) {
    return '<div style="padding:10px;border-radius:10px;background:#111833;border:1px solid #1e293b;display:grid;gap:3px;">' +
      '<span style="font-size:11px;color:#94a3b8;">' + escapeHtml(title) + '</span>' +
      '<strong style="font-size:16px;color:#f8fafc;">' + escapeHtml(val) + '</strong>' +
    '</div>';
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  recordVisitIfPublic();
  setInterval(() => {
    recordVisitIfPublic();
    renderCarre6Panel();
  }, 1500);
  window.addEventListener('load', () => {
    recordVisitIfPublic();
    renderCarre6Panel();
  });
})();
