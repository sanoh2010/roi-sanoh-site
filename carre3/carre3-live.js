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
      if (!raw) {
        const init = cloneDef();
        init.streamAnchorTimestamp = Date.now();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
        return init;
      }
      const parsed = JSON.parse(raw);
      const base = cloneDef();
      return {
        ...base,
        ...parsed,
        streamAnchorTimestamp: Number(parsed.streamAnchorTimestamp || Date.now()),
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

  // Avance continue vers l'avant sans pause ni retour en arrière
  function computeLivePosition(state, nowMs = Date.now()) {
    if (!state.videos || !state.videos.length) {
      return { video: null, index: 0, offsetSec: 0, totalElapsedSec: 0 };
    }
    const anchor = Number(state.streamAnchorTimestamp || nowMs);
    const totalElapsedSec = Math.max(0, Math.floor((nowMs - anchor) / 1000));
    const totalCycleSec = state.videos.reduce(
      (sum, v) => sum + Math.max(10, Number(v.durationSec || 180)),
      0
    );
    let rem = totalCycleSec > 0 ? (totalElapsedSec % totalCycleSec) : 0;
    for (let i = 0; i < state.videos.length; i++) {
      const dur = Math.max(10, Number(state.videos[i].durationSec || 180));
      if (rem < dur) {
        return { video: state.videos[i], index: i, offsetSec: rem, totalElapsedSec };
      }
      rem -= dur;
    }
    return { video: state.videos[0], index: 0, offsetSec: 0, totalElapsedSec };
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

  function getYouTubeId(url) {
    if (!url) return '';
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);
    return m && m[1] ? m[1] : '';
  }

  function getYouTubeEmbedUrl(url, startSec = 0) {
    const id = getYouTubeId(url);
    if (!id) return '';
    const s = Math.max(0, Math.floor(Number(startSec || 0)));
    return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&start=${s}&rel=0`;
  }

  function buildMediaMarkup(video, offsetSec, heightPx = 190) {
    if (!video || !video.url) {
      return `<div style="padding:14px;text-align:center;color:#94a3b8;">Aucune vidéo en direct</div>`;
    }
    const ytUrl = getYouTubeEmbedUrl(video.url, offsetSec);
    const ytId = getYouTubeId(video.url);
    if (ytUrl) {
      return `
        <iframe src="${ytUrl}" style="width:100%;height:${heightPx}px;border:0;border-radius:8px;background:#000;" allow="autoplay; encrypted-media" allowfullscreen></iframe>
        <div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11px;color:#94a3b8;">
          <span>Direct continu : +${offsetSec}s</span>
          <a href="https://youtu.be/${ytId}?t=${offsetSec}s" target="_blank" rel="noopener noreferrer" style="color:#93c5fd;text-decoration:underline;">Ouvrir sur YouTube</a>
        </div>
      `;
    }
    return `
      <video data-c3-video="1" data-start-sec="${offsetSec}" src="${video.url}" controls autoplay muted playsinline style="width:100%;max-height:${heightPx + 20}px;border-radius:8px;background:#000;"></video>
      <div style="margin-top:6px;font-size:11px;color:#94a3b8;">Direct continu : +${offsetSec}s</div>
    `;
  }

  function findBoxByLabel(labelSubstring) {
    const targetLower = labelSubstring.toLowerCase();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const txt = node.nodeValue ? node.nodeValue.trim().toLowerCase() : '';
      if (txt && txt.includes(targetLower)) {
        let el = node.parentElement;
        for (let i = 0; i < 4 && el && el.parentElement; i++) {
          const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
          if (rect && rect.height > 80 && rect.width > 100) {
            return el;
          }
          el = el.parentElement;
        }
        return node.parentElement;
      }
    }
    return null;
  }

  let lastPetitScreenKey = '';

  // Sortie du film en direct continu dans "Petit Écran Vidéo" (à gauche)
  function renderPetitEcranVideo(state, forceReload = false) {
    const petitBox = findBoxByLabel('petit écran');
    if (!petitBox) return;

    let screen = petitBox.querySelector('#c3-petit-ecran-live');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'c3-petit-ecran-live';
      screen.style.cssText = 'margin-top:10px;padding:10px;border-radius:10px;background:#050712;border:1px solid #2d3768;text-align:left;font-size:12px;';
      screen.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
          <strong style="color:#93c5fd;">EN DIRECT (Sans retour en arrière)</strong>
          <span id="c3-pe-elapsed" style="font-size:11px;color:#86efac;"></span>
        </div>
        <div id="c3-pe-title" style="font-weight:700;color:#fff;margin-bottom:6px;"></div>
        <div id="c3-pe-slot"></div>
      `;
      petitBox.appendChild(screen);
    }

    const pos = computeLivePosition(state);
    const elapsedEl = screen.querySelector('#c3-pe-elapsed');
    const titleEl = screen.querySelector('#c3-pe-title');
    const slotEl = screen.querySelector('#c3-pe-slot');

    if (elapsedEl) {
      elapsedEl.textContent = `Direct +${pos.totalElapsedSec}s`;
    }

    if (!pos.video) {
      if (titleEl) titleEl.textContent = 'Aucune vidéo en diffusion';
      if (slotEl) slotEl.innerHTML = '';
      lastPetitScreenKey = '';
      return;
    }

    if (titleEl) {
      titleEl.textContent = `${pos.video.title} (${pos.offsetSec}s / ${pos.video.durationSec}s)`;
    }

    const key = `${pos.video.id}-${pos.index}-${state.lastPublishedAt}`;
    if ((key !== lastPetitScreenKey || forceReload) && slotEl) {
      lastPetitScreenKey = key;
      slotEl.innerHTML = buildMediaMarkup(pos.video, pos.offsetSec, 175);
      const vid = slotEl.querySelector('video[data-c3-video="1"]');
      if (vid) {
        vid.addEventListener('loadedmetadata', () => {
          try {
            if (Math.abs(vid.currentTime - pos.offsetSec) > 2) {
              vid.currentTime = Math.min(pos.offsetSec, Math.max(0, (vid.duration || pos.offsetSec) - 1));
            }
          } catch (_) {}
        });
      }
    }
  }

  function cleanReadyText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.includes('Espace administrateur du Carré 3 prêt.')) {
        node.nodeValue = node.nodeValue.replace('Espace administrateur du Carré 3 prêt.', '').trim();
      }
    }
  }

  function findGrandCarreTarget() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const txt = node.nodeValue ? node.nodeValue.trim().toLowerCase() : '';
      if (!txt) continue;
      if (
        txt.includes('grand carré') ||
        txt.includes('espace administrateur du carré 3') ||
        txt === 'admin — carré 3'
      ) {
        let el = node.parentElement;
        for (let i = 0; i < 3 && el && el.parentElement; i++) {
          const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
          if (rect && rect.height >= 160) {
            return el;
          }
          el = el.parentElement;
        }
        return node.parentElement;
      }
    }
    return null;
  }

  let carre3Active = false;
  let lastGrandVideoKey = '';

  function renderCarre3GrandPanel(forceReload = false) {
    if (!carre3Active) return;
    const containerEl = findGrandCarreTarget();
    if (!containerEl) return;

    if (!containerEl.querySelector('#c3-grand-root')) {
      containerEl.innerHTML = `
        <div id="c3-grand-root" style="text-align:left;padding:12px;border-radius:12px;background:#11152b;border:1px solid #2d3768;color:#f8fafc;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;padding:10px;border-radius:8px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);">
            <div>
              <strong id="c3-pub-status">Admin Carré 3 — Direct Continu</strong>
              <div id="c3-clock" style="font-size:12px;color:#94a3b8;">Lecture continue vers l'avant...</div>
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

      containerEl.querySelector('#c3-publish-btn').addEventListener('click', () => {
        const cur = loadState();
        publishNow(cur);
        syncAllUI(true);
      });

      containerEl.querySelector('#c3-video-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = containerEl.querySelector('#c3-vid-title').value.trim();
        const url = containerEl.querySelector('#c3-vid-url').value.trim();
        const durationSec = Math.max(10, Number(containerEl.querySelector('#c3-vid-dur').value || 180));
        if (!title || !url) return;
        const cur = loadState();
        cur.videos.push({ id: 'c3-' + Date.now(), title, url, durationSec });
        if (!cur.streamAnchorTimestamp) {
          cur.streamAnchorTimestamp = Date.now();
        }
        lastGrandVideoKey = '';
        lastPetitScreenKey = '';
        publishNow(cur);
        e.target.reset();
        containerEl.querySelector('#c3-vid-dur').value = '180';
        syncAllUI(true);
      });

      containerEl.querySelector('#c3-ad-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const cur = loadState();
        cur.ads = {
          active: true,
          headline: containerEl.querySelector('#c3-ad-head-in').value.trim(),
          text: containerEl.querySelector('#c3-ad-txt-in').value.trim(),
          imageUrl: containerEl.querySelector('#c3-ad-img-in').value.trim(),
          linkUrl: containerEl.querySelector('#c3-ad-link-in').value.trim()
        };
        publishNow(cur);
        syncAllUI(true);
      });
    }

    const state = loadState();
    const pos = computeLivePosition(state);
    const t = new Date(state.lastPublishedAt).toLocaleTimeString('fr-FR');
    const pubEl = containerEl.querySelector('#c3-pub-status');
    if (pubEl) pubEl.textContent = `Admin Carré 3 — Publié (${t})`;

    const headIn = containerEl.querySelector('#c3-ad-head-in');
    const txtIn = containerEl.querySelector('#c3-ad-txt-in');
    const imgIn = containerEl.querySelector('#c3-ad-img-in');
    const linkIn = containerEl.querySelector('#c3-ad-link-in');
    if (headIn && document.activeElement !== headIn) headIn.value = state.ads.headline || '';
    if (txtIn && document.activeElement !== txtIn) txtIn.value = state.ads.text || '';
    if (imgIn && document.activeElement !== imgIn) imgIn.value = state.ads.imageUrl || '';
    if (linkIn && document.activeElement !== linkIn) linkIn.value = state.ads.linkUrl || '';

    const listEl = containerEl.querySelector('#c3-playlist');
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
          lastGrandVideoKey = '';
          lastPetitScreenKey = '';
          publishNow(cur);
          syncAllUI(true);
        });
        row.appendChild(left);
        row.appendChild(del);
        listEl.appendChild(row);
      });
    }

    const titleEl = containerEl.querySelector('#c3-now-title');
    const metaEl = containerEl.querySelector('#c3-now-meta');
    const slotEl = containerEl.querySelector('#c3-media-slot');
    const clockEl = containerEl.querySelector('#c3-clock');
    if (clockEl) clockEl.textContent = `Lecture continue sans retour en arrière (+${pos.totalElapsedSec}s)`;

    if (!pos.video) {
      if (titleEl) titleEl.textContent = 'Aucune vidéo en direct';
      if (metaEl) metaEl.textContent = '';
      if (slotEl) slotEl.innerHTML = '';
      lastGrandVideoKey = '';
      return;
    }

    if (titleEl) titleEl.textContent = pos.video.title;
    if (metaEl) metaEl.textContent = `Piste ${pos.index + 1}/${state.videos.length} • Direct continu : ${pos.offsetSec}s`;

    const key = `${pos.video.id}-${pos.index}`;
    if ((key !== lastGrandVideoKey || forceReload) && slotEl) {
      lastGrandVideoKey = key;
      slotEl.innerHTML = buildMediaMarkup(pos.video, pos.offsetSec, 200);
    }
  }

  function syncAllUI(forceReload = false) {
    const state = loadState();
    cleanReadyText();
    renderPetitEcranVideo(state, forceReload);
    renderCarre3GrandPanel(forceReload);
  }

  document.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-square], button, .roi-square') : null;
    if (!btn) return;
    const label = (btn.getAttribute('data-square') || btn.textContent || '').trim().toLowerCase();
    if (label === '3' || label === 'carré 3' || label.includes('carré 3')) {
      carre3Active = true;
      lastGrandVideoKey = '';
      setTimeout(() => syncAllUI(true), 60);
    } else if (btn.matches('[data-square], .roi-square')) {
      carre3Active = false;
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    syncAllUI(false);
    setInterval(() => syncAllUI(false), 1000);
  });

  window.RoiCarre3 = {
    STORAGE_KEY,
    loadState,
    saveState,
    computeLivePosition,
    publishNow,
    syncAllUI
  };
})();
