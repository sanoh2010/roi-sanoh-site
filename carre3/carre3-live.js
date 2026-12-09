(() => {
  const STORAGE_KEY = 'roi_carre3_live_stream_v4';
  const defaultState = {
    published: true,
    lastPublishedAt: Date.now(),
    streamAnchorTimestamp: Date.now(),
    audio: { enabled: false, volume: 0.8 },
    videos: [{ id: 'c3-vid-1', title: 'Prisonnier (En diffusion)', url: 'https://youtu.be/3A6OspZ12hA?si=A3BkFoUzsnoMyjCe', durationSec: 180 }],
    ads: { active: true, headline: 'Publicité', text: 'Ajoute ici tes publicités, textes, images ou liens.', imageUrl: '', linkUrl: '' }
  };
  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!p) { localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState)); return JSON.parse(JSON.stringify(defaultState)); }
      return { ...defaultState, ...p, audio: { enabled: Boolean(p?.audio?.enabled), volume: Number.isFinite(Number(p?.audio?.volume)) ? Math.min(1, Math.max(0, Number(p.audio.volume))) : 0.8 }, videos: Array.isArray(p.videos) ? p.videos : defaultState.videos, ads: { ...defaultState.ads, ...(p.ads || {}) } };
    } catch (_) { return JSON.parse(JSON.stringify(defaultState)); }
  }
  function saveState(s) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (_) {} }
  function computeLivePosition(s, now = Date.now()) {
    if (!s.videos?.length) return { video: null, index: 0, offsetSec: 0, totalElapsedSec: 0 };
    const elapsed = Math.max(0, Math.floor((now - Number(s.streamAnchorTimestamp || now)) / 1000));
    const total = s.videos.reduce((sum, v) => sum + Math.max(10, Number(v.durationSec || 180)), 0);
    let rem = total > 0 ? elapsed % total : 0;
    for (let i = 0; i < s.videos.length; i++) {
      const d = Math.max(10, Number(s.videos[i].durationSec || 180));
      if (rem < d) return { video: s.videos[i], index: i, offsetSec: rem, totalElapsedSec: elapsed };
      rem -= d;
    }
    return { video: s.videos[0], index: 0, offsetSec: 0, totalElapsedSec: elapsed };
  }
  function publishNow(s) { const n = { ...s, published: true, lastPublishedAt: Date.now() }; saveState(n); return n; }
  function getYtId(u) { const m = (u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/); return m ? m[1] : ''; }
  function applyAudio(s) {
    const en = Boolean(s?.audio?.enabled), vol = Math.min(1, Math.max(0, Number(s?.audio?.volume ?? 0.8)));
    document.querySelectorAll('video, audio').forEach(el => { try { el.volume = vol; el.muted = !en; if (en && el.paused) el.play().catch(() => {}); } catch (_) {} });
    document.querySelectorAll('iframe[src*="youtube.com/embed/"]').forEach(f => {
      try {
        f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: en ? 'unMute' : 'mute', args: [] }), '*');
        f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [Math.round(vol * 100)] }), '*');
      } catch (_) {}
    });
  }
  function mediaHtml(v, off, h, en) {
    if (!v?.url) return '<div style="padding:12px;color:#94a3b8;">Aucune vidéo</div>';
    const id = getYtId(v.url);
    if (id) return `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&mute=${en ? 0 : 1}&enablejsapi=1&start=${off}&rel=0" style="width:100%;height:${h}px;border:0;border-radius:8px;background:#000;" allow="autoplay; encrypted-media" allowfullscreen></iframe><div style="margin-top:4px;display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;"><span>Direct +${off}s</span><a href="https://youtu.be/${id}?t=${off}s" target="_blank" style="color:#93c5fd;">YouTube</a></div>`;
    return `<video data-c3v="1" src="${v.url}" controls autoplay ${en ? '' : 'muted'} playsinline style="width:100%;max-height:${h + 20}px;border-radius:8px;background:#000;"></video><div style="margin-top:4px;font-size:11px;color:#94a3b8;">Direct +${off}s</div>`;
  }
  function isAdminContextActive() {
    const openModal = document.querySelector('.admin-modal-backdrop.open, .admin-modal.open, #admin-dashboard.open, #admin-dashboard:not([style*="display: none"])');
    if (openModal) return true;
    const adminGrid = document.querySelector('#admin-squares-grid, .admin-squares-grid');
    if (adminGrid && adminGrid.offsetParent !== null) return true;
    return false;
  }
  function findPublicBox(sub) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      if (n.parentElement?.closest('.admin-modal-backdrop, .admin-modal, #admin-dashboard, .admin-big-square-box')) continue;
      if (n.nodeValue?.toLowerCase().includes(sub)) {
        let el = n.parentElement;
        for (let i = 0; i < 4 && el?.parentElement; i++) { const r = el.getBoundingClientRect(); if (r.height > 80 && r.width > 100) return el; el = el.parentElement; }
        return n.parentElement;
      }
    }
    return null;
  }
  function findPublicGrandStage() {
    const candidates = document.querySelectorAll('.big-square-box, .big-stage-wrapper');
    for (const el of candidates) {
      if (!el.closest('.admin-modal-backdrop, .admin-modal, #admin-dashboard') && el.offsetParent !== null) {
        return el;
      }
    }
    return null;
  }
  function findAdminGrandBox() {
    const candidates = document.querySelectorAll('.admin-big-square-box, .admin-modal-card .big-square-box, .admin-modal-card #big-square-display, #admin-dashboard .big-square-box, #admin-dashboard #big-square-display, .admin-big-square-body');
    for (const el of candidates) {
      if (el.offsetParent !== null) return el;
    }
    return null;
  }
  let lastPe = '', lastPubStage = '', c3On = false;
  function renderPe(s, force) {
    const box = findPublicBox('petit écran'); if (!box) return;
    let sc = box.querySelector('#c3-petit-ecran-live');
    if (!sc) {
      sc = document.createElement('div'); sc.id = 'c3-petit-ecran-live';
      sc.style.cssText = 'margin-top:10px;padding:10px;border-radius:10px;background:#050712;border:1px solid #2d3768;text-align:left;font-size:12px;';
      sc.innerHTML = '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong style="color:#93c5fd;">EN DIRECT</strong><span id="c3-pe-el" style="font-size:11px;color:#86efac;"></span></div><div id="c3-pe-t" style="font-weight:700;color:#fff;margin-bottom:6px;"></div><div id="c3-pe-s"></div>';
      box.appendChild(sc);
    }
    const pos = computeLivePosition(s);
    sc.querySelector('#c3-pe-el').textContent = `Direct +${pos.totalElapsedSec}s • ${s.audio.enabled ? 'Son ' + Math.round(s.audio.volume * 100) + '%' : 'Son OFF'}`;
    if (!pos.video) { sc.querySelector('#c3-pe-t').textContent = 'Aucune vidéo'; sc.querySelector('#c3-pe-s').innerHTML = ''; lastPe = ''; return; }
    sc.querySelector('#c3-pe-t').textContent = `${pos.video.title} (${pos.offsetSec}s/${pos.video.durationSec}s)`;
    const k = `${pos.video.id}-${pos.index}-${s.lastPublishedAt}-${s.audio.enabled ? 1 : 0}`;
    if (k !== lastPe || force) { lastPe = k; sc.querySelector('#c3-pe-s').innerHTML = mediaHtml(pos.video, pos.offsetSec, 175, s.audio.enabled); applyAudio(s); }
  }
  function renderPublicStage(s, force) {
    const stageBox = findPublicGrandStage();
    if (!stageBox) return;
    let pubEl = stageBox.querySelector('#c3-public-stage');
    if (!pubEl) {
      pubEl = document.createElement('div');
      pubEl.id = 'c3-public-stage';
      pubEl.style.cssText = 'margin-top:10px;padding:10px;border-radius:10px;background:#090d1f;border:1px solid #2d3768;text-align:left;color:#f8fafc;';
      pubEl.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><strong style="color:#38bdf8;font-size:12px;">CARRÉ 3 — DIFFUSION PUBLIQUE</strong><span id="c3-pub-title" style="font-size:12px;color:#e2e8f0;font-weight:700;"></span></div><div id="c3-pub-media"></div>';
      stageBox.appendChild(pubEl);
    }
    const pos = computeLivePosition(s);
    if (!pos.video) {
      pubEl.querySelector('#c3-pub-title').textContent = 'Aucune vidéo';
      pubEl.querySelector('#c3-pub-media').innerHTML = '';
      lastPubStage = '';
      return;
    }
    pubEl.querySelector('#c3-pub-title').textContent = `${pos.video.title} (+${pos.offsetSec}s)`;
    const k = `${pos.video.id}-${pos.index}-${s.lastPublishedAt}-${s.audio.enabled ? 1 : 0}`;
    if (k !== lastPubStage || force) {
      lastPubStage = k;
      pubEl.querySelector('#c3-pub-media').innerHTML = mediaHtml(pos.video, pos.offsetSec, 210, s.audio.enabled);
      applyAudio(s);
    }
  }
  function renderGr(force) {
    const existingRoot = document.getElementById('c3-grand-root');
    if (!c3On || !isAdminContextActive()) {
      if (existingRoot) existingRoot.remove();
      return;
    }
    const c = findAdminGrandBox();
    if (!c) return;
    if (!c.querySelector('#c3-grand-root')) {
      c.innerHTML = `<div id="c3-grand-root" style="text-align:left;padding:12px;border-radius:12px;background:#11152b;border:1px solid #2d3768;color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:10px;border-radius:8px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);">
          <div><strong id="c3-pub-st">Admin Carré 3</strong><div id="c3-clk" style="font-size:12px;color:#94a3b8;"></div></div>
          <button id="c3-pub-b" type="button" style="background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:8px 14px;font-weight:700;">Publier</button>
        </div>
        <div style="margin-bottom:10px;padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;display:grid;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:13px;">Audio &amp; Volume</strong><button id="c3gr-audio-toggle" type="button" style="padding:7px 12px;border:none;border-radius:7px;font-weight:700;"></button></div>
          <div style="display:flex;align-items:center;gap:8px;"><span style="font-size:12px;">Volume</span><input id="c3gr-audio-vol" type="range" min="0" max="100" style="flex:1;" /><span id="c3gr-audio-val" style="min-width:38px;font-size:12px;font-weight:700;color:#93c5fd;">80%</span></div>
        </div>
        <form id="c3-vf" style="display:grid;gap:8px;margin-bottom:12px;padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;">
          <strong style="font-size:13px;">Ajouter une vidéo en direct</strong>
          <input id="c3-vt" placeholder="Titre" required style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c3-vu" type="url" placeholder="Lien YouTube ou .mp4" required style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c3-vd" type="number" min="10" value="180" required style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <button type="submit" style="background:#3b82f6;color:#fff;border:none;border-radius:8px;padding:8px;font-weight:700;">+ Ajouter</button>
        </form>
        <div id="c3-pl" style="display:grid;gap:6px;margin-bottom:12px;"></div>
        <form id="c3-af" style="display:grid;gap:8px;padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;">
          <strong style="font-size:13px;">Publicité</strong>
          <input id="c3-ah" placeholder="Titre pub" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c3-at" placeholder="Texte pub" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c3-ai" type="url" placeholder="Image URL" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c3-al" type="url" placeholder="Lien URL" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <button type="submit" style="background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:8px;font-weight:700;">Publier Pub</button>
        </form>
      </div>`;
      c.querySelector('#c3gr-audio-toggle').onclick = () => { const s = loadState(); s.audio.enabled = !s.audio.enabled; saveState(s); lastPe = ''; lastPubStage = ''; renderPe(loadState(), true); renderPublicStage(loadState(), true); renderGr(true); applyAudio(loadState()); };
      c.querySelector('#c3gr-audio-vol').oninput = e => { const s = loadState(); const v = Number(e.target.value || 0); s.audio.volume = v / 100; if (v > 0) s.audio.enabled = true; saveState(s); applyAudio(loadState()); renderGr(false); };
      c.querySelector('#c3-pub-b').onclick = () => { const n = publishNow(loadState()); lastPe = ''; lastPubStage = ''; renderPe(n, true); renderPublicStage(n, true); renderGr(true); applyAudio(n); };
      c.querySelector('#c3-vf').onsubmit = e => { e.preventDefault(); const s = loadState(); s.videos.push({ id: 'c3-' + Date.now(), title: c.querySelector('#c3-vt').value.trim(), url: c.querySelector('#c3-vu').value.trim(), durationSec: Math.max(10, Number(c.querySelector('#c3-vd').value || 180)) }); lastPe = ''; lastPubStage = ''; const n = publishNow(s); e.target.reset(); c.querySelector('#c3-vd').value = '180'; renderPe(n, true); renderPublicStage(n, true); renderGr(true); applyAudio(n); };
      c.querySelector('#c3-af').onsubmit = e => { e.preventDefault(); const s = loadState(); s.ads = { active: true, headline: c.querySelector('#c3-ah').value.trim(), text: c.querySelector('#c3-at').value.trim(), imageUrl: c.querySelector('#c3-ai').value.trim(), linkUrl: c.querySelector('#c3-al').value.trim() }; const n = publishNow(s); renderPe(n, true); renderPublicStage(n, true); renderGr(true); };
    }
    const s = loadState(), pos = computeLivePosition(s), pct = Math.round(s.audio.volume * 100);
    c.querySelector('#c3-pub-st').textContent = `Admin Carré 3 — Publié (${new Date(s.lastPublishedAt).toLocaleTimeString('fr-FR')})`;
    c.querySelector('#c3-clk').textContent = `Direct continu (+${pos.totalElapsedSec}s)`;
    const btn = c.querySelector('#c3gr-audio-toggle');
    btn.textContent = s.audio.enabled ? 'Audio Activé (Couper)' : 'Audio Désactivé (Activer)';
    btn.style.background = s.audio.enabled ? '#22c55e' : '#334155'; btn.style.color = s.audio.enabled ? '#052e16' : '#fff';
    if (document.activeElement !== c.querySelector('#c3gr-audio-vol')) c.querySelector('#c3gr-audio-vol').value = String(pct);
    c.querySelector('#c3gr-audio-val').textContent = `${pct}%`;
    const pl = c.querySelector('#c3-pl'); pl.innerHTML = '';
    s.videos.forEach((v, i) => {
      const r = document.createElement('div'); r.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:6px;background:#0b1024;font-size:12px;';
      r.innerHTML = `<span>${i + 1}. ${v.title} (${v.durationSec}s)</span>`;
      const d = document.createElement('button'); d.type = 'button'; d.textContent = 'Suppr.'; d.style.cssText = 'background:#ef4444;color:#fff;border:none;border-radius:5px;padding:4px 8px;';
      d.onclick = () => { const cur = loadState(); cur.videos = cur.videos.filter(x => x.id !== v.id); lastPe = ''; lastPubStage = ''; const n = publishNow(cur); renderPe(n, true); renderPublicStage(n, true); renderGr(true); };
      r.appendChild(d); pl.appendChild(r);
    });
  }
  function sync(force = false) {
    const s = loadState();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (n.nodeValue?.includes('Espace administrateur du Carré 3 prêt.')) n.nodeValue = n.nodeValue.replace('Espace administrateur du Carré 3 prêt.', '').trim(); }
    renderPe(s, force); renderPublicStage(s, force); renderGr(force); applyAudio(s);
  }
  document.addEventListener('click', e => {
    const b = e.target?.closest?.('[data-square], button, .roi-square, .admin-square-btn'); if (!b) return;
    const l = (b.getAttribute('data-square') || b.textContent || '').trim().toLowerCase();
    if (l === '3' || l === '03' || l.includes('carré 3') || l.includes('carré 03')) {
      c3On = true;
      setTimeout(() => renderGr(true), 60);
    } else if (b.matches('[data-square], .roi-square, .admin-square-btn')) {
      c3On = false;
      renderGr(false);
    }
  });
  window.addEventListener('DOMContentLoaded', () => { sync(false); setInterval(() => sync(false), 1000); });
  window.RoiCarre3 = { STORAGE_KEY, loadState, saveState, computeLivePosition, publishNow, sync };
})();
