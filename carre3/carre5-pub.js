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
      return true;
    } catch (_) {
      return false;
    }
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
    const ok = saveState(next);
    return { state: next, saved: ok };
  }

  function compressImageFile(file, maxWidth = 900, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('Aucun fichier'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Lecture impossible'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(String(reader.result || ''));
        img.onload = () => {
          let w = img.width || maxWidth;
          let h = img.height || maxWidth;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          const out = canvas.toDataURL(mime, quality);
          resolve(out);
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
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
      ? `<img src="${ad.imageUrl}" alt="${ad.headline || 'Publicité'}" style="max-width:100%;max-height:220px;border-radius:8px;margin-top:8px;display:block;object-fit:cover;" />`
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
  let draftImageUrl = '';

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
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <label for="c5-afile" style="background:#3b82f6;color:#fff;padding:8px 12px;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;">Choisir image téléphone</label>
            <input id="c5-afile" type="file" accept="image/*" style="display:none;" />
            <button id="c5-aclear-img" type="button" style="background:#334155;color:#fff;border:none;border-radius:7px;padding:8px 10px;font-size:12px;font-weight:700;">Effacer image</button>
          </div>
          <input id="c5-ai" type="text" placeholder="Image URL ou image du téléphone" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <div id="c5-apreview" style="display:none;padding:6px;border-radius:8px;background:#090d1f;border:1px solid #334155;"></div>
          <input id="c5-al" type="url" placeholder="Lien URL" style="padding:8px;border-radius:6px;border:1px solid #334155;background:#090d1f;color:#fff;" />
          <button type="submit" style="background:#22c55e;color:#052e16;border:none;border-radius:8px;padding:8px;font-weight:700;">Publier Pub</button>
          <div id="c5-status-msg" style="font-size:12px;color:#86efac;min-height:16px;"></div>
        </form>
      </div>`;

      const fileInput = c.querySelector('#c5-afile');
      const imgInput = c.querySelector('#c5-ai');
      const previewBox = c.querySelector('#c5-apreview');
      const statusMsg = c.querySelector('#c5-status-msg');

      const updatePreview = (val) => {
        const clean = (val || '').trim();
        if (!clean) {
          previewBox.style.display = 'none';
          previewBox.innerHTML = '';
          return;
        }
        previewBox.style.display = 'block';
        previewBox.innerHTML = `<img src="${clean}" alt="Aperçu" style="max-width:100%;max-height:140px;border-radius:6px;display:block;object-fit:cover;" />`;
      };

      fileInput.onchange = async (e) => {
        const file = e.target?.files?.[0];
        if (!file) return;
        statusMsg.style.color = '#93c5fd';
        statusMsg.textContent = 'Chargement de l’image depuis le téléphone...';
        try {
          const dataUrl = await compressImageFile(file);
          draftImageUrl = dataUrl;
          imgInput.value = dataUrl;
          updatePreview(dataUrl);
          statusMsg.style.color = '#86efac';
          statusMsg.textContent = 'Image prête. Clique sur "Publier Pub" pour diffuser.';
        } catch (_) {
          statusMsg.style.color = '#fca5a5';
          statusMsg.textContent = 'Impossible de charger cette image.';
        }
      };

      imgInput.oninput = (e) => {
        draftImageUrl = e.target.value;
        updatePreview(draftImageUrl);
      };

      c.querySelector('#c5-aclear-img').onclick = () => {
        draftImageUrl = '';
        fileInput.value = '';
        imgInput.value = '';
        updatePreview('');
        statusMsg.style.color = '#cbd5e1';
        statusMsg.textContent = 'Image effacée.';
      };

      c.querySelector('#c5-af').onsubmit = (e) => {
        e.preventDefault();
        const cur = loadState();
        const chosenImg = imgInput.value.trim() || draftImageUrl.trim();
        const res = publishAd({
          ...cur,
          ads: {
            active: true,
            headline: c.querySelector('#c5-ah').value,
            text: c.querySelector('#c5-at').value,
            imageUrl: chosenImg,
            linkUrl: c.querySelector('#c5-al').value
          }
        });
        if (!res.saved) {
          statusMsg.style.color = '#fca5a5';
          statusMsg.textContent = 'Image trop lourde pour le stockage local, choisis une image plus légère.';
          return;
        }
        statusMsg.style.color = '#86efac';
        statusMsg.textContent = 'Publicité publiée !';
        renderPublicAd(res.state);
        renderCarre5AdminPanel(true);
      };
    }

    const s = loadState();
    const ad = s.ads || defaultState.ads;
    const hEl = c.querySelector('#c5-ah');
    const tEl = c.querySelector('#c5-at');
    const iEl = c.querySelector('#c5-ai');
    const lEl = c.querySelector('#c5-al');
    const pBox = c.querySelector('#c5-apreview');

    if (force || document.activeElement !== hEl) hEl.value = ad.headline || '';
    if (force || document.activeElement !== tEl) tEl.value = ad.text || '';
    if (force || document.activeElement !== iEl) {
      iEl.value = ad.imageUrl || '';
      draftImageUrl = ad.imageUrl || '';
    }
    if (force || document.activeElement !== lEl) lEl.value = ad.linkUrl || '';

    if (draftImageUrl) {
      pBox.style.display = 'block';
      pBox.innerHTML = `<img src="${draftImageUrl}" alt="Aperçu" style="max-width:100%;max-height:140px;border-radius:6px;display:block;object-fit:cover;" />`;
    } else {
      pBox.style.display = 'none';
      pBox.innerHTML = '';
    }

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

  window.addEventListener('DOMContentLoaded', () => {
    syncC5(false);
    setInterval(() => renderPublicAd(loadState()), 1000);
  });

  window.RoiCarre5 = { STORAGE_KEY, loadState, saveState, publishAd, syncC5 };
})();
