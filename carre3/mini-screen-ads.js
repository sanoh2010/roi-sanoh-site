(() => {
  const KEY = 'roi_mini_screen_c2_c5_v1';
  const defaultStyle = { fontFamily: 'system-ui, -apple-system, sans-serif', fontSize: '15px', textColor: '#ffffff', fontWeight: '700', fontStyle: 'normal', textAlign: 'center' };
  const defaultData = { mode: 'c2', c2: { title: '', videoUrl: '' }, c5: { headline: '', text: '', imageUrl: '', linkUrl: '', style: { ...defaultStyle } } };
  let activeAdminSquare = null;

  function loadData() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY) || 'null') || {};
      return { mode: r.mode === 'c5' ? 'c5' : 'c2', c2: { ...defaultData.c2, ...(r.c2 || {}) }, c5: { ...defaultData.c5, ...(r.c5 || {}), style: { ...defaultStyle, ...((r.c5 && r.c5.style) || {}) } } };
    } catch (_) { return JSON.parse(JSON.stringify(defaultData)); }
  }

  function saveData(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (_) { return false; }
  }

  function readImageFile(file, maxW = 800, q = 0.8) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('no file'));
      const r = new FileReader();
      r.onerror = reject;
      r.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(String(r.result || ''));
        img.onload = () => {
          let w = img.width || maxW, h = img.height || maxW;
          if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', q));
        };
        img.src = String(r.result || '');
      };
      r.readAsDataURL(file);
    });
  }

  function isEmbedUrl(u) { return /youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|vimeo\.com\//i.test(u || ''); }
  function toEmbedUrl(u) {
    const yt = (u || '').match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    const vm = (u || '').match(/vimeo\.com\/(\d+)/);
    return vm ? `https://player.vimeo.com/video/${vm[1]}` : u;
  }

  function renderMiniFrame() {
    const frame = document.getElementById('roi-mini-video-frame');
    if (!frame) return;
    const d = loadData();
    const hasC2 = Boolean(d.c2.videoUrl);
    const hasC5 = Boolean(d.c5.headline || d.c5.text || d.c5.imageUrl);
    if (!hasC2 && !hasC5) return;

    let mode = d.mode;
    if (mode === 'c2' && !hasC2 && hasC5) mode = 'c5';
    if (mode === 'c5' && !hasC5 && hasC2) mode = 'c2';

    const bar = (hasC2 && hasC5)
      ? `<div style="display:flex;gap:6px;margin-bottom:6px;justify-content:center;">
          <button type="button" data-roi-mode="c2" style="padding:3px 8px;border-radius:6px;border:1px solid #38bdf8;background:${mode==='c2'?'#0284c7':'#0f172a'};color:#fff;font-size:11px;font-weight:700;">Pub Vidéo (C2)</button>
          <button type="button" data-roi-mode="c5" style="padding:3px 8px;border-radius:6px;border:1px solid #22c55e;background:${mode==='c5'?'#16a34a':'#0f172a'};color:#fff;font-size:11px;font-weight:700;">Pub Image (C5)</button>
        </div>` : '';

    let html = '';
    if (mode === 'c2' && hasC2) {
      const media = isEmbedUrl(d.c2.videoUrl)
        ? `<iframe src="${toEmbedUrl(d.c2.videoUrl)}" style="width:100%;height:150px;border:0;border-radius:8px;" allow="autoplay; encrypted-media" allowfullscreen></iframe>`
        : `<video src="${d.c2.videoUrl}" controls playsinline style="width:100%;max-height:160px;border-radius:8px;background:#000;"></video>`;
      html = `${d.c2.title ? `<div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-bottom:5px;text-align:center;">${d.c2.title}</div>` : ''}${media}`;
    } else if (mode === 'c5' && hasC5) {
      const st = d.c5.style || defaultStyle;
      const css = `font-family:${st.fontFamily};font-size:${st.fontSize};color:${st.textColor};font-weight:${st.fontWeight};font-style:${st.fontStyle};text-align:${st.textAlign};`;
      html = `${d.c5.headline ? `<div style="${css}line-height:1.25;">${d.c5.headline}</div>` : ''}${d.c5.text ? `<div style="${css}font-size:12px;margin-top:4px;line-height:1.3;">${d.c5.text}</div>` : ''}${d.c5.imageUrl ? `<img src="${d.c5.imageUrl}" alt="Pub Carré 5" style="width:100%;max-height:145px;object-fit:cover;border-radius:8px;margin-top:6px;display:block;" />` : ''}${d.c5.linkUrl ? `<div style="margin-top:6px;text-align:center;"><a href="${d.c5.linkUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8;font-size:11px;font-weight:700;">Ouvrir le lien</a></div>` : ''}`;
    }
    if (!html) return;
    frame.innerHTML = `<div style="width:100%;padding:6px;">${bar}${html}</div>`;
    frame.querySelectorAll('[data-roi-mode]').forEach((b) => {
      b.onclick = () => { const cur = loadData(); cur.mode = b.getAttribute('data-roi-mode'); saveData(cur); renderMiniFrame(); };
    });
  }

  function findTargetBox() {
    const list = document.querySelectorAll('.admin-big-square-box, .admin-big-square-body, #admin-dashboard .big-square-box');
    for (const el of list) { if (el.offsetParent !== null) return el; }
    return null;
  }

  
  function hideLegacyC2Box() {
    document.querySelectorAll('div, section, form').forEach((el) => {
      if (el.id === 'roi-c2-c5-mini-panel' || el.closest('#roi-c2-c5-mini-panel')) return;
      const t = (el.textContent || '');
      if (
        (t.includes('Espace TV & Liens Vidéo') || t.includes('Tous les liens TV ajoutés') || t.includes('Ajouter un lien TV / Chaîne')) &&
        t.length < 1600 &&
        el.offsetParent !== null
      ) {
        el.style.display = 'none';
      }
    });
  }

  function syncAdminPanel() {
    const existing = document.getElementById('roi-c2-c5-mini-panel');
    if (activeAdminSquare !== '2' && activeAdminSquare !== '5') {
      if (existing) existing.remove();
      return;
    }
    const box = findTargetBox();
    if (!box) { if (existing) existing.remove(); return; }

    if (existing && existing.getAttribute('data-sq') !== activeAdminSquare) {
      existing.remove();
    }

    const d = loadData();
    let panel = document.getElementById('roi-c2-c5-mini-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'roi-c2-c5-mini-panel';
      panel.setAttribute('data-sq', activeAdminSquare);
      panel.style.cssText = 'width:100%;max-width:none;box-sizing:border-box;margin-top:12px;padding:14px;border-radius:12px;background:#0b1024;border:1px solid #38bdf8;color:#f8fafc;display:grid;gap:10px;';box-sizing:border-box;margin-top:12px;padding:14px;border-radius:12px;background:#0b1024;border:1px solid #38bdf8;color:#f8fafc;display:grid;gap:10px;';padding:10px;border-radius:10px;background:#0b1024;border:1px solid #334155;color:#f8fafc;display:grid;gap:8px;';

      if (activeAdminSquare === '2') {
        panel.innerHTML = `
          <div style="font-size:12px;font-weight:700;color:#38bdf8;">Carré 2 — Publicité Vidéo (Petit Écran Vidéo)</div>
          <input id="mc2-title" placeholder="Titre de la pub vidéo" style="padding:7px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:12px;" />
          <input id="mc2-url" placeholder="Lien vidéo (MP4 / YouTube)" style="padding:7px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:12px;" />
          <label style="background:#0284c7;color:#fff;padding:7px 10px;border-radius:6px;font-size:12px;font-weight:700;text-align:center;cursor:pointer;">
            Galerie téléphone (Vidéo)
            <input id="mc2-file" type="file" accept="video/*" style="display:none;" />
          </label>
          <button id="mc2-pub" type="button" style="background:#38bdf8;color:#04131d;border:none;border-radius:6px;padding:8px;font-weight:700;font-size:12px;">Publier Vidéo sur Petit Écran</button>
          <div id="mc-status" style="font-size:11px;color:#86efac;min-height:14px;"></div>
        `;
        box.appendChild(panel);
        panel.querySelector('#mc2-title').value = d.c2.title || '';
        panel.querySelector('#mc2-url').value = (d.c2.videoUrl || '').startsWith('blob:') ? '' : (d.c2.videoUrl || '');
        let vBlob = (d.c2.videoUrl || '').startsWith('blob:') ? d.c2.videoUrl : '';
        const stEl = panel.querySelector('#mc-status');
        panel.querySelector('#mc2-file').onchange = (e) => {
          const f = e.target?.files?.[0];
          if (f) { vBlob = URL.createObjectURL(f); stEl.textContent = `Vidéo prête : ${f.name}`; }
        };
        panel.querySelector('#mc2-pub').onclick = () => {
          const url = panel.querySelector('#mc2-url').value.trim() || vBlob;
          if (!url) { stEl.textContent = 'Ajoute un lien ou une vidéo téléphone.'; return; }
          const cur = loadData();
          cur.mode = 'c2';
          cur.c2 = { title: panel.querySelector('#mc2-title').value.trim(), videoUrl: url };
          saveData(cur);
          renderMiniFrame();
          stEl.textContent = 'Pub vidéo Carré 2 publiée sur le Petit Écran Vidéo.';
        };
      } else if (activeAdminSquare === '5') {
        const st = d.c5.style || defaultStyle;
        panel.innerHTML = `
          <div style="font-size:12px;font-weight:700;color:#4ade80;">Carré 5 — Publicité Image & Texte Stylé (Petit Écran Vidéo)</div>
          <input id="mc5-head" placeholder="Titre pub image" style="padding:7px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:12px;" />
          <input id="mc5-txt" placeholder="Texte modifiable de la pub" style="padding:7px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:12px;" />
          <input id="mc5-img" placeholder="Lien/URL image" style="padding:7px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:12px;" />
          <label style="background:#2563eb;color:#fff;padding:7px 10px;border-radius:6px;font-size:12px;font-weight:700;text-align:center;cursor:pointer;">
            Galerie téléphone (Image)
            <input id="mc5-file" type="file" accept="image/*" style="display:none;" />
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
            <select id="mc5-font" style="padding:6px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:11px;">
              <option value="system-ui, -apple-system, sans-serif">Moderne</option>
              <option value="Georgia, serif">Classique</option>
              <option value="Impact, sans-serif">Affiche</option>
              <option value="'Courier New', monospace">Mono</option>
            </select>
            <select id="mc5-size" style="padding:6px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:11px;">
              <option value="13px">Petit</option>
              <option value="15px">Normal</option>
              <option value="19px">Grand</option>
            </select>
            <input id="mc5-color" type="color" value="#ffffff" style="width:100%;height:30px;border:none;background:transparent;padding:0;" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
            <select id="mc5-weight" style="padding:6px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:11px;">
              <option value="700">Gras</option>
              <option value="400">Normal</option>
            </select>
            <select id="mc5-italic" style="padding:6px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:11px;">
              <option value="normal">Droit</option>
              <option value="italic">Italique</option>
            </select>
            <select id="mc5-align" style="padding:6px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:11px;">
              <option value="center">Centre</option>
              <option value="left">Gauche</option>
              <option value="right">Droite</option>
            </select>
          </div>
          <input id="mc5-link" placeholder="Lien URL (optionnel)" style="padding:7px;border-radius:6px;border:1px solid #334155;background:#060916;color:#fff;font-size:12px;" />
          <button id="mc5-pub" type="button" style="background:#22c55e;color:#052e16;border:none;border-radius:6px;padding:8px;font-weight:700;font-size:12px;">Publier Image sur Petit Écran</button>
          <div id="mc-status" style="font-size:11px;color:#86efac;min-height:14px;"></div>
        `;
        box.appendChild(panel);
        panel.querySelector('#mc5-head').value = d.c5.headline || '';
        panel.querySelector('#mc5-txt').value = d.c5.text || '';
        panel.querySelector('#mc5-img').value = (d.c5.imageUrl || '').startsWith('data:') ? '' : (d.c5.imageUrl || '');
        panel.querySelector('#mc5-font').value = st.fontFamily;
        panel.querySelector('#mc5-size').value = st.fontSize;
        panel.querySelector('#mc5-color').value = st.textColor;
        panel.querySelector('#mc5-weight').value = st.fontWeight;
        panel.querySelector('#mc5-italic').value = st.fontStyle;
        panel.querySelector('#mc5-align').value = st.textAlign;
        panel.querySelector('#mc5-link').value = d.c5.linkUrl || '';

        let imgData = (d.c5.imageUrl || '').startsWith('data:') ? d.c5.imageUrl : '';
        const stEl = panel.querySelector('#mc-status');
        panel.querySelector('#mc5-file').onchange = async (e) => {
          const f = e.target?.files?.[0];
          if (f) { imgData = await readImageFile(f); stEl.textContent = 'Image téléphone prête.'; }
        };
        panel.querySelector('#mc5-pub').onclick = () => {
          const img = panel.querySelector('#mc5-img').value.trim() || imgData;
          const cur = loadData();
          cur.mode = 'c5';
          cur.c5 = {
            headline: panel.querySelector('#mc5-head').value.trim(),
            text: panel.querySelector('#mc5-txt').value.trim(),
            imageUrl: img,
            linkUrl: panel.querySelector('#mc5-link').value.trim(),
            style: {
              fontFamily: panel.querySelector('#mc5-font').value,
              fontSize: panel.querySelector('#mc5-size').value,
              textColor: panel.querySelector('#mc5-color').value,
              fontWeight: panel.querySelector('#mc5-weight').value,
              fontStyle: panel.querySelector('#mc5-italic').value,
              textAlign: panel.querySelector('#mc5-align').value
            }
          };
          const ok = saveData(cur);
          renderMiniFrame();
          stEl.textContent = ok ? 'Pub image Carré 5 publiée sur le Petit Écran Vidéo.' : 'Image trop lourde, choisis une image plus légère.';
        };
      }
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target?.closest?.('button, [data-square], .roi-square, .admin-square-btn');
    if (!btn) return;
    const raw = (btn.getAttribute('data-square') || btn.textContent || '').trim().toLowerCase();
    if (raw === '2' || raw === '02' || raw === 'carré 2' || raw === 'carré 02') {
      activeAdminSquare = '2';
      setTimeout(syncAdminPanel, 50);
    } else if (raw === '5' || raw === '05' || raw === 'carré 5' || raw === 'carré 05') {
      activeAdminSquare = '5';
      setTimeout(syncAdminPanel, 50);
    } else if (/^carré\s*\d+$/.test(raw) || /^\d+$/.test(raw)) {
      activeAdminSquare = null;
      hideLegacyC2Box();
    syncAdminPanel();
    } else if (raw.includes('fermer') || raw.includes('retour site public')) {
      activeAdminSquare = null;
      syncAdminPanel();
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    renderMiniFrame();
    setInterval(() => {
      syncAdminPanel();
      renderMiniFrame();
    }, 800);
  });
})();
