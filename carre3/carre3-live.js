(() => {
  const STORAGE_KEY = 'roi_carre3_live_stream_v3';

  const defaultState = {
    published: true,
    lastPublishedAt: Date.now(),
    streamAnchorTimestamp: Date.now(),
    videos: [
      {
        id: 'c3-vid-1',
        title: 'Prisonnier (En diffusion)',
        url: 'https://youtu.be/3A6OspZ12hA?si=A3BkFoUzsnoMyjCe',
        durationSec: 180
      }
    ],
    ads: {
      active: true,
      headline: 'Publicité',
      text: 'Ajoute ici tes publicités, textes, images ou liens.',
      imageUrl: '',
      linkUrl: ''
    }
  };

  function cloneDef() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDef();
      const parsed = JSON.parse(raw);
      const base = cloneDef();
      return {
        ...base,
        ...parsed,
        videos: Array.isArray(parsed.videos) ? parsed.videos : base.videos,
        ads: { ...base.ads, ...(parsed.ads || {}) }
      };
    } catch (_) {
      return cloneDef();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function computeLivePosition(state, nowMs = Date.now()) {
    if (!state.videos || !state.videos.length) {
      return { video: null, index: 0, offsetSec: 0 };
    }
    const anchor = Number(state.streamAnchorTimestamp || nowMs);
    const elapsedSec = Math.max(0, Math.floor((nowMs - anchor) / 1000));
    const totalCycleSec = state.videos.reduce(
      (sum, v) => sum + Math.max(10, Number(v.durationSec || 180)),
      0
    );
    let rem = elapsedSec % totalCycleSec;
    for (let i = 0; i < state.videos.length; i++) {
      const dur = Math.max(10, Number(state.videos[i].durationSec || 180));
      if (rem < dur) {
        return { video: state.videos[i], index: i, offsetSec: rem };
      }
      rem -= dur;
    }
    return { video: state.videos[0], index: 0, offsetSec: 0 };
  }

  function publishNow(state) {
    const next = {
      ...state,
      published: true,
      lastPublishedAt: Date.now()
    };
    saveState(next);
    window.dispatchEvent(new CustomEvent('carre3:published', { detail: next }));
    return next;
  }

  function getYouTubeEmbedUrl(url, startSec = 0) {
    if (!url) return '';
    const s = Math.max(0, Math.floor(Number(startSec || 0)));
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);
    if (m && m[1]) {
      return `https://www.youtube.com/embed/${m[1]}?autoplay=1&mute=1&start=${s}&rel=0`;
    }
    return '';
  }

  function isAdminModeActive() {
    if (document.body && (document.body.classList.contains('admin-mode') || document.body.dataset.admin === 'true')) {
      return true;
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = node.nodeValue ? node.nodeValue.trim().toLowerCase() : '';
      if (t.includes('espace administrateur') || t.includes('panneau administrateur')) {
        const el = node.parentElement;
        if (el && el.offsetParent !== null) return true;
      }
    }
    return false;
  }

  function findCarre3AdminTarget() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = node.nodeValue ? node.nodeValue.trim() : '';
      if (!t) continue;
      if (t.includes('Espace administrateur du Carré 3 prêt.') || t === 'Admin — Carré 3') {
        const el = node.parentElement;
        if (el && el.offsetParent !== null) {
          return el;
        }
      }
    }
    return null;
  }

  let carre3Selected = false;
  let lastRenderedVideoKey = '';

  function renderCarre3Admin(forcePlayerReload = false) {
    if (!carre3Selected || !isAdminModeActive()) return;
    const target = findCarre3AdminTarget();
    if (!target) return;

    if (!target.querySelector('#c3-admin-app')) {
      target.innerHTML = `
        <div id="c3-admin-app" style="text-align:left;padding:12px;border-radius:12px;background:#11152b;border:1px solid #2d3768;color:#f8fafc;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;padding:10px;border-radius:8px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);">
            <div>
              <strong id="c3-pub-status">Admin Carré 3 — Direct Continu</strong>
              <div id="c3-clock" style="font-size:12px;color:#94a3b8;">Avance continue sans pause...</div>
            </div>
            <button id="c3-publish-btn" type="button" style="background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer;">Publier</button>
          </div>

          <div id="c3-player-wrap" style="margin-bottom:12px;background:#050712;border:1px solid #232b52;border-radius:10px;padding:10px;">
            <div id="c3-now-title" style="font-weight:700;margin-bottom:4px;">Aucune vidéo</div>
            <div id="c3-now-meta" style="font-size:12px;color:#94a3b8;margin-bottom:8px;"></div>
            <div id="c3-media-slot"></div>
          </div>

          <form id="c3-video-form" style="display:grid;gap:8px;margin-bottom:14px;padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;">
            <strong style="font-size:14px;">Ajouter une vidéo en direct continu</strong>
            <input id="c3-vid-title" type="text" placeholder="Titre de la vidéo" required style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
            <input id="c3-vid-url" type="url" placeholder="Lien vidéo (YouTube ou .mp4)" required style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
            <input id="c3-vid-dur" type="number" min="10" value="180" required style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
            <button type="submit" style="background:#3b82f6;color:#fff;border:none;border-radius:8px;padding:9px 12px;font-weight:700;cursor:pointer;">+ Ajouter à la diffusion continue</button>
          </form>

          <div style="margin-bottom:14px;">
            <strong style="font-size:13px;">Liste des vidéos en continu</strong>
            <div id="c3-playlist" style="display:grid;gap:6px;margin-top:8px;"></div>
          </div>

          <form id="c3-ad-form" style="display:grid;gap:8px;padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;">
            <strong style="font-size:14px;">Publicité (Texte, Image, Lien)</strong>
            <input id="c3-ad-head-in" type="text" placeholder="Titre publicité" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
            <textarea id="c3-ad-txt-in" rows="2" placeholder="Texte publicitaire..." style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;"></textarea>
            <input id="c3-ad-img-in" type="url" placeholder="URL image publicitaire (optionnel)" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
            <input id="c3-ad-link-in" type="url" placeholder="Lien publicitaire (optionnel)" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
            <button type="submit" style="background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:9px 12px;font-weight:700;cursor:pointer;">Enregistrer &amp; Publier</button>
          </form>
        </div>
      `;

      target.querySelector('#c3-publish-btn').addEventListener('click', () => {
        publishNow(loadState());
        renderCarre3Admin(true);
      });

      target.querySelector('#c3-video-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = target.querySelector('#c3-vid-title').value.trim();
        const url = target.querySelector('#c3-vid-url').value.trim();
        const durationSec = Math.max(10, Number(target.querySelector('#c3-vid-dur').value || 180));
        if (!title || !url) return;
        const cur = loadState();
        cur.videos.push({ id: 'c3-' + Date.now(), title, url, durationSec });
        cur.streamAnchorTimestamp = Date.now();
        lastRenderedVideoKey = '';
        publishNow(cur);
        e.target.reset();
        target.querySelector('#c3-vid-dur').value = '180';
        renderCarre3Admin(true);
      });

      target.querySelector('#c3-ad-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const cur = loadState();
        cur.ads = {
          active: true,
          headline: target.querySelector('#c3-ad-head-in').value.trim(),
          text: target.querySelector('#c3-ad-txt-in').value.trim(),
          imageUrl: target.querySelector('#c3-ad-img-in').value.trim(),
          linkUrl: target.querySelector('#c3-ad-link-in').value.trim()
        };
        publishNow(cur);
        renderCarre3Admin(true);
      });
    }

    const state = loadState();
    const pos = computeLivePosition(state);
    const t = new Date(state.lastPublishedAt).toLocaleTimeString('fr-FR');
    const pubEl = target.querySelector('#c3-pub-status');
    if (pubEl) pubEl.textContent = `Admin Carré 3 — Publié (${t})`;

    const headIn = target.querySelector('#c3-ad-head-in');
    const txtIn = target.querySelector('#c3-ad-txt-in');
    const imgIn = target.querySelector('#c3-ad-img-in');
    const linkIn = target.querySelector('#c3-ad-link-in');
    if (headIn && document.activeElement !== headIn) headIn.value = state.ads.headline || '';
    if (txtIn && document.activeElement !== txtIn) txtIn.value = state.ads.text || '';
    if (imgIn && document.activeElement !== imgIn) imgIn.value = state.ads.imageUrl || '';
    if (linkIn && document.activeElement !== linkIn) linkIn.value = state.ads.linkUrl || '';

    const listEl = target.querySelector('#c3-playlist');
    if (listEl) {
      listEl.innerHTML = '';
      state.videos.forEach((v, idx) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border-radius:8px;background:#0b1024;border:1px solid #2a3361;';
        const left = document.createElement('div');
        left.innerHTML = `<div style="font-weight:700;font-size:13px;">${idx + 1}. ${v.title}</div><div style="font-size:11px;color:#94a3b8;word-break:break-all;">${v.url} (${v.durationSec}s)</div>`;
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = 'Suppr.';
        del.style.cssText = 'background:#ef4444;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-weight:700;cursor:pointer;';
        del.addEventListener('click', () => {
          const cur = loadState();
          cur.videos = cur.videos.filter(item => item.id !== v.id);
          cur.streamAnchorTimestamp = Date.now();
          lastRenderedVideoKey = '';
          saveState(cur);
          renderCarre3Admin(true);
        });
        row.appendChild(left);
        row.appendChild(del);
        listEl.appendChild(row);
      });
    }

    const titleEl = target.querySelector('#c3-now-title');
    const metaEl = target.querySelector('#c3-now-meta');
    const slotEl = target.querySelector('#c3-media-slot');
    const clockEl = target.querySelector('#c3-clock');
    const elapsed = Math.max(0, Math.floor((Date.now() - Number(state.streamAnchorTimestamp || Date.now())) / 1000));
    if (clockEl) clockEl.textContent = `Lecture continue sans pause (+${elapsed}s)`;

    if (!pos.video) {
      if (titleEl) titleEl.textContent = 'Aucune vidéo en direct';
      if (metaEl) metaEl.textContent = '';
      if (slotEl) slotEl.innerHTML = '';
      lastRenderedVideoKey = '';
      return;
    }

    if (titleEl) titleEl.textContent = pos.video.title;
    if (metaEl) metaEl.textContent = `Piste ${pos.index + 1}/${state.videos.length} • Position continue : ${pos.offsetSec}s`;

    const key = `${pos.video.id}-${pos.index}`;
    if ((key !== lastRenderedVideoKey || forcePlayerReload) && slotEl) {
      lastRenderedVideoKey = key;
      const yt = getYouTubeEmbedUrl(pos.video.url, pos.offsetSec);
      if (yt) {
        slotEl.innerHTML = `<iframe src="${yt}" style="width:100%;height:210px;border:0;border-radius:8px;" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      } else {
        slotEl.innerHTML = `<video src="${pos.video.url}" controls autoplay muted playsinline style="width:100%;max-height:220px;border-radius:8px;"></video>`;
      }
    }
  }

  document.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-square], button, .roi-square') : null;
    if (!btn) return;
    const sqAttr = (btn.getAttribute('data-square') || '').trim();
    const txt = (btn.textContent || '').trim().toLowerCase();

    if (sqAttr === '3' || txt === 'carré 3') {
      carre3Selected = true;
      lastRenderedVideoKey = '';
      setTimeout(() => renderCarre3Admin(true), 60);
    } else if (sqAttr || txt.startsWith('carré ')) {
      carre3Selected = false;
    }
  });

  setInterval(() => {
    if (carre3Selected && isAdminModeActive()) {
      renderCarre3Admin(false);
    }
  }, 1000);

  window.RoiCarre3 = {
    STORAGE_KEY,
    loadState,
    saveState,
    computeLivePosition,
    publishNow,
    renderCarre3Admin
  };
})();
