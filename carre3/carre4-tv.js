(() => {
  const STORAGE_KEY = 'roi_carre4_tv_stream_v1';

  const defaultTvState = {
    published: true,
    lastPublishedAt: Date.now(),
    streamAnchorTimestamp: Date.now(),
    audio: { enabled: false, volume: 0.8 },
    channels: [
      {
        id: 'tv1',
        name: 'TV — Chaîne TV 1',
        url: '',
        durationSec: 3600
      }
    ]
  };

  function loadTvState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!p) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultTvState));
        return JSON.parse(JSON.stringify(defaultTvState));
      }
      return {
        ...defaultTvState,
        ...p,
        audio: {
          enabled: Boolean(p?.audio?.enabled),
          volume: Number.isFinite(Number(p?.audio?.volume))
            ? Math.min(1, Math.max(0, Number(p.audio.volume)))
            : 0.8
        },
        channels: Array.isArray(p.channels) && p.channels.length ? p.channels : defaultTvState.channels
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(defaultTvState));
    }
  }

  function saveTvState(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  function getYtId(u) {
    const m = (u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  function computeOffset(s, dur = 3600) {
    const elapsed = Math.max(0, Math.floor((Date.now() - Number(s.streamAnchorTimestamp || Date.now())) / 1000));
    const d = Math.max(10, Number(dur || 3600));
    return elapsed % d;
  }

  function tvMediaHtml(ch, offsetSec, enabled) {
    if (!ch?.url) {
      return '<div style="padding:14px;text-align:center;color:#94a3b8;font-size:12px;">Écran TV prêt — ajoute un lien TV dans Carré 4.</div>';
    }
    const id = getYtId(ch.url);
    if (id) {
      return `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&mute=${enabled ? 0 : 1}&enablejsapi=1&start=${offsetSec}&rel=0" style="width:100%;height:190px;border:0;border-radius:8px;background:#000;" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
    return `<video src="${ch.url}" controls autoplay ${enabled ? '' : 'muted'} playsinline style="width:100%;max-height:210px;border-radius:8px;background:#000;"></video>`;
  }

  function isAdminContextActive() {
    const modal = document.querySelector('.admin-modal-backdrop.open, .admin-modal.open, #admin-dashboard.open, #admin-dashboard:not([style*="display: none"])');
    if (modal) return true;
    const adminGrid = document.querySelector('#admin-squares-grid, .admin-squares-grid');
    if (adminGrid && adminGrid.offsetParent !== null) return true;
    return false;
  }

  function findPublicTvFrame() {
    const direct = document.getElementById('roi-tv-screen-frame');
    if (direct && !direct.closest('.admin-modal-backdrop, .admin-modal, #admin-dashboard')) {
      return direct;
    }
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.parentElement?.closest('.admin-modal-backdrop, .admin-modal, #admin-dashboard')) continue;
      const t = (n.nodeValue || '').toLowerCase();
      if (t.includes('chaîne tv 1') || t.includes('écran tv prêt')) {
        let el = n.parentElement;
        for (let i = 0; i < 4 && el?.parentElement; i++) {
          const r = el.getBoundingClientRect();
          if (r.height > 90 && r.width > 100) return el;
          el = el.parentElement;
        }
        return n.parentElement;
      }
    }
    return null;
  }

  function findAdminGrandBox() {
    const candidates = document.querySelectorAll('.admin-modal-card .big-square-box, .admin-modal-card #big-square-display, #admin-dashboard .big-square-box, #admin-dashboard #big-square-display, .admin-big-square-body');
    for (const el of candidates) {
      if (el.offsetParent !== null) return el;
    }
    return null;
  }

  function fixLabelsCarre4() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeValue && n.nodeValue.includes('ajoute un lien TV dans Carré 2')) {
        n.nodeValue = n.nodeValue.replace(/ajoute un lien TV dans Carré 2/gi, 'ajoute un lien TV dans Carré 4');
      }
    }
  }

  let c4On = false;
  let lastTvKey = '';

  function renderPublicTv(s, force = false) {
    fixLabelsCarre4();
    const box = findPublicTvFrame();
    if (!box) return;
    const ch = s.channels[0];
    const off = computeOffset(s, ch?.durationSec);
    let slot = box.querySelector('#c4-tv-live-slot');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'c4-tv-live-slot';
      slot.style.cssText = 'margin-top:8px;';
      box.appendChild(slot);
    }
    const key = `${ch?.url || ''}-${s.lastPublishedAt}-${s.audio.enabled ? 1 : 0}`;
    if (key !== lastTvKey || force) {
      lastTvKey = key;
      slot.innerHTML = ch?.url ? tvMediaHtml(ch, off, s.audio.enabled) : '';
    }
  }

  function renderCarre4AdminPanel(force = false) {
    if (!c4On || !isAdminContextActive()) return;
    const c = findAdminGrandBox();
    if (!c) return;

    if (!c.querySelector('#c4-grand-root')) {
      c.innerHTML = `<div id="c4-grand-root" style="text-align:left;padding:12px;border-radius:12px;background:#11152b;border:1px solid #2d3768;color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:10px;border-radius:8px;background:rgba(59,130,246,0.14);border:1px solid rgba(59,130,246,0.4);">
          <div><strong id="c4-st">Admin Carré 4 — TV — Chaîne TV 1</strong><div style="font-size:12px;color:#94a3b8;">Espace administrateur — Direct continu sans retour en arrière</div></div>
          <button id="c4-pub" type="button" style="background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:8px 14px;font-weight:700;">Publier</button>
        </div>
        <form id="c4-tv-form" style="display:grid;gap:8px;margin-bottom:12px;padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;">
          <strong style="font-size:13px;">Configurer TV — Chaîne TV 1 (Carré 4)</strong>
          <input id="c4-tv-name" placeholder="Nom de la chaîne" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c4-tv-url" type="url" placeholder="Lien TV (YouTube, flux ou .mp4)" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c4-tv-dur" type="number" min="10" value="3600" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <button type="submit" style="background:#3b82f6;color:#fff;border:none;border-radius:8px;padding:8px;font-weight:700;">Enregistrer &amp; Diffuser sur TV 1</button>
        </form>
        <div style="padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span id="c4-aud-lbl" style="font-size:12px;">Audio TV</span>
          <button id="c4-aud-btn" type="button" style="padding:7px 12px;border:none;border-radius:7px;font-weight:700;"></button>
        </div>
      </div>`;

      c.querySelector('#c4-pub').onclick = () => {
        const s = loadTvState();
        s.published = true;
        s.lastPublishedAt = Date.now();
        saveTvState(s);
        lastTvKey = '';
        renderPublicTv(s, true);
        renderCarre4AdminPanel(true);
      };

      c.querySelector('#c4-tv-form').onsubmit = (e) => {
        e.preventDefault();
        const s = loadTvState();
        s.channels[0] = {
          id: 'tv1',
          name: c.querySelector('#c4-tv-name').value.trim() || 'TV — Chaîne TV 1',
          url: c.querySelector('#c4-tv-url').value.trim(),
          durationSec: Math.max(10, Number(c.querySelector('#c4-tv-dur').value || 3600))
        };
        s.lastPublishedAt = Date.now();
        saveTvState(s);
        lastTvKey = '';
        renderPublicTv(s, true);
        renderCarre4AdminPanel(true);
      };

      c.querySelector('#c4-aud-btn').onclick = () => {
        const s = loadTvState();
        s.audio.enabled = !s.audio.enabled;
        saveTvState(s);
        lastTvKey = '';
        renderPublicTv(s, true);
        renderCarre4AdminPanel(true);
      };
    }

    const s = loadTvState();
    const ch = s.channels[0] || defaultTvState.channels[0];
    if (document.activeElement !== c.querySelector('#c4-tv-name')) c.querySelector('#c4-tv-name').value = ch.name || 'TV — Chaîne TV 1';
    if (document.activeElement !== c.querySelector('#c4-tv-url')) c.querySelector('#c4-tv-url').value = ch.url || '';
    if (document.activeElement !== c.querySelector('#c4-tv-dur')) c.querySelector('#c4-tv-dur').value = String(ch.durationSec || 3600);
    c.querySelector('#c4-st').textContent = `Admin Carré 4 — ${ch.name} (${new Date(s.lastPublishedAt).toLocaleTimeString('fr-FR')})`;
    c.querySelector('#c4-aud-lbl').textContent = `Audio TV : ${s.audio.enabled ? 'Activé' : 'Désactivé'}`;
    const ab = c.querySelector('#c4-aud-btn');
    ab.textContent = s.audio.enabled ? 'Couper' : 'Activer';
    ab.style.background = s.audio.enabled ? '#22c55e' : '#334155';
    ab.style.color = s.audio.enabled ? '#052e16' : '#fff';
  }

  function syncC4(force = false) {
    const s = loadTvState();
    renderPublicTv(s, force);
    renderCarre4AdminPanel(force);
  }

  document.addEventListener('click', (e) => {
    const b = e.target?.closest?.('[data-square], button, .roi-square, .admin-square-btn');
    if (!b) return;
    const l = (b.getAttribute('data-square') || b.textContent || '').trim().toLowerCase();
    if (l === '4' || l === '04' || l.includes('carré 4') || l.includes('carré 04')) {
      c4On = true;
      setTimeout(() => renderCarre4AdminPanel(true), 60);
    } else if (b.matches('[data-square], .roi-square, .admin-square-btn')) {
      c4On = false;
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    renderPublicTv(loadTvState(), false);
    setInterval(() => renderPublicTv(loadTvState(), false), 1000);
  });

  window.RoiCarre4 = { STORAGE_KEY, loadTvState, saveTvState, syncC4 };
})();
