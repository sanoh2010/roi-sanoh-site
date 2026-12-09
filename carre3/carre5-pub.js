(() => {
  const STORAGE_KEY = 'roi_carre5_pub_v1';

  const defaultState = {
    published: true,
    lastPublishedAt: Date.now(),
    ads: {
      active: false,
      headline: '',
      text: '',
      imageUrl: '',
      linkUrl: ''
    }
  };

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!p) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
        return JSON.parse(JSON.stringify(defaultState));
      }
      return {
        ...defaultState,
        ...p,
        ads: {
          ...defaultState.ads,
          ...(p.ads || {})
        }
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  function publishAd(s) {
    const next = {
      ...s,
      published: true,
      lastPublishedAt: Date.now(),
      ads: {
        active: true,
        headline: (s?.ads?.headline || '').trim(),
        text: (s?.ads?.text || '').trim(),
        imageUrl: (s?.ads?.imageUrl || '').trim(),
        linkUrl: (s?.ads?.linkUrl || '').trim()
      }
    };
    saveState(next);
    return next;
  }

  function isAdminContextActive() {
    const openModal = document.querySelector('.admin-modal-backdrop.open, .admin-modal.open, #admin-dashboard.open, #admin-dashboard:not([style*="display: none"])');
    if (openModal) return true;
    const adminGrid = document.querySelector('#admin-squares-grid, .admin-squares-grid');
    if (adminGrid && adminGrid.offsetParent !== null) return true;
    return false;
  }

  function findAdminGrandBox() {
    const candidates = document.querySelectorAll('.admin-big-square-box, .admin-modal-card .big-square-box, .admin-modal-card #big-square-display, #admin-dashboard .big-square-box, #admin-dashboard #big-square-display, .admin-big-square-body');
    for (const el of candidates) {
      if (el.offsetParent !== null) return el;
    }
    return null;
  }

  function findPublicStage() {
    const candidates = document.querySelectorAll('.big-square-box, .big-stage-wrapper');
    for (const el of candidates) {
      if (!el.closest('.admin-modal-backdrop, .admin-modal, #admin-dashboard') && el.offsetParent !== null) {
        return el;
      }
    }
    return null;
  }

  function renderPublicAd(s) {
    const stage = findPublicStage();
    if (!stage) return;
    let pubBox = stage.querySelector('#c5-public-ad');
    const ad = s?.ads || {};
    const hasContent = Boolean(ad.active && (ad.headline || ad.text || ad.imageUrl || ad.linkUrl));

    if (!hasContent) {
      if (pubBox) pubBox.remove();
      return;
    }

    if (!pubBox) {
      pubBox = document.createElement('div');
      pubBox.id = 'c5-public-ad';
      pubBox.style.cssText = 'margin-top:10px;padding:12px;border-radius:10px;background:#090d1f;border:1px solid #2d3768;text-align:left;color:#f8fafc;';
      stage.appendChild(pubBox);
    }

    const imgHtml = ad.imageUrl
      ? `<img src="${ad.imageUrl}" alt="${ad.headline || 'Publicité'}" style="max-width:100%;max-height:180px;border-radius:8px;margin-top:8px;display:block;object-fit:cover;" />`
      : '';
    const linkHtml = ad.linkUrl
      ? `<div style="margin-top:8px;"><a href="${ad.linkUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8;font-size:12px;font-weight:700;text-decoration:underline;">Voir le lien</a></div>`
      : '';

    pubBox.innerHTML = `
      <div style="font-size:11px;color:#86efac;font-weight:700;margin-bottom:4px;">CARRÉ 5 — PUBLICITÉ</div>
      ${ad.headline ? `<div style="font-weight:700;font-size:14px;color:#fff;">${ad.headline}</div>` : ''}
      ${ad.text ? `<div style="font-size:12px;color:#cbd5e1;margin-top:4px;">${ad.text}</div>` : ''}
      ${imgHtml}
      ${linkHtml}
    `;
  }

  let c5On = false;

  function renderCarre5AdminPanel(force = false) {
    const existingRoot = document.getElementById('c5-grand-root');
    if (!c5On || !isAdminContextActive()) {
      if (existingRoot) existingRoot.remove();
      return;
    }

    const c = findAdminGrandBox();
    if (!c) return;

    if (!c.querySelector('#c5-grand-root')) {
      c.innerHTML = `<div id="c5-grand-root" style="text-align:left;padding:12px;border-radius:12px;background:#11152b;border:1px solid #2d3768;color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:10px;border-radius:8px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);">
          <div><strong id="c5-pub-st">Admin Carré 5 — Publicité</strong><div id="c5-clk" style="font-size:12px;color:#94a3b8;">Espace administrateur</div></div>
        </div>
        <form id="c5-af" style="display:grid;gap:8px;padding:10px;border-radius:10px;background:#171d3b;border:1px solid #2d3768;">
          <strong style="font-size:13px;">Publicité</strong>
          <input id="c5-ah" placeholder="Titre pub" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c5-at" placeholder="Texte pub" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c5-ai" type="url" placeholder="Image URL" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <input id="c5-al" type="url" placeholder="Lien URL" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <button type="submit" style="background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:8px;font-weight:700;">Publier Pub</button>
        </form>
      </div>`;

      c.querySelector('#c5-af').onsubmit = (e) => {
        e.preventDefault();
        const cur = loadState();
        const next = publishAd({
          ...cur,
          ads: {
            active: true,
            headline: c.querySelector('#c5-ah').value,
            text: c.querySelector('#c5-at').value,
            imageUrl: c.querySelector('#c5-ai').value,
            linkUrl: c.querySelector('#c5-al').value
          }
        });
        renderPublicAd(next);
        renderCarre5AdminPanel(true);
      };
    }

    const s = loadState();
    const ad = s.ads || defaultState.ads;
    if (force || document.activeElement !== c.querySelector('#c5-ah')) c.querySelector('#c5-ah').value = ad.headline || '';
    if (force || document.activeElement !== c.querySelector('#c5-at')) c.querySelector('#c5-at').value = ad.text || '';
    if (force || document.activeElement !== c.querySelector('#c5-ai')) c.querySelector('#c5-ai').value = ad.imageUrl || '';
    if (force || document.activeElement !== c.querySelector('#c5-al')) c.querySelector('#c5-al').value = ad.linkUrl || '';
    c.querySelector('#c5-pub-st').textContent = `Admin Carré 5 — Publicité (${new Date(s.lastPublishedAt).toLocaleTimeString('fr-FR')})`;
  }

  function syncC5(force = false) {
    const s = loadState();
    renderPublicAd(s);
    renderCarre5AdminPanel(force);
  }

  document.addEventListener('click', (e) => {
    const b = e.target?.closest?.('[data-square], button, .roi-square, .admin-square-btn');
    if (!b) return;
    const l = (b.getAttribute('data-square') || b.textContent || '').trim().toLowerCase();
    if (l === '5' || l === '05' || l.includes('carré 5') || l.includes('carré 05')) {
      c5On = true;
      setTimeout(() => renderCarre5AdminPanel(true), 60);
    } else if (b.matches('[data-square], .roi-square, .admin-square-btn')) {
      c5On = false;
      renderCarre5AdminPanel(false);
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    syncC5(false);
    setInterval(() => renderPublicAd(loadState()), 1000);
  });

  window.RoiCarre5 = { STORAGE_KEY, loadState, saveState, publishAd, syncC5 };
})();
