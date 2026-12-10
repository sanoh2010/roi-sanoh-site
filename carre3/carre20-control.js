(function() {
  const PANEL_ID = 'roi-c20-control-panel';
  const STATE_KEY = 'roi_c20_public_controls_v1';

  const defaultControls = () => ({
    bannerText: '',
    bannerDisabled: false,
    bannerDeleted: false,
    miniScreenDisabled: false,
    statsDisabled: false,
    customNotice: ''
  });

  function loadControls() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return defaultControls();
      return Object.assign(defaultControls(), JSON.parse(raw));
    } catch (_) {
      return defaultControls();
    }
  }

  function saveControls(ctrl) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(ctrl));
    } catch (_) {}
  }

  function applyControlsToPublic(ctrl) {
    const bannerSelectors = ['#roi-top-banner', '.roi-top-banner', '[data-roi-banner]'];
    bannerSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (ctrl.bannerDeleted) {
          el.remove();
          return;
        }
        if (typeof ctrl.bannerText === 'string' && ctrl.bannerText.trim() !== '') {
          const textTarget = el.querySelector('span, p, strong, a') || el;
          textTarget.textContent = ctrl.bannerText;
        }
        el.style.setProperty('display', ctrl.bannerDisabled ? 'none' : '', 'important');
      });
    });

    const miniFrame = document.getElementById('roi-mini-video-frame');
    if (miniFrame) {
      miniFrame.style.setProperty('display', ctrl.miniScreenDisabled ? 'none' : '', 'important');
    }

    const statsPanel = document.getElementById('roi-c6-stats-panel');
    if (statsPanel && ctrl.statsDisabled) {
      statsPanel.style.setProperty('display', 'none', 'important');
    }

    let noticeEl = document.getElementById('roi-c20-public-notice');
    if (ctrl.customNotice && ctrl.customNotice.trim() !== '') {
      if (!noticeEl) {
        noticeEl = document.createElement('div');
        noticeEl.id = 'roi-c20-public-notice';
        noticeEl.style.cssText = 'margin:10px auto;max-width:960px;padding:10px 14px;border-radius:10px;background:#0f172a;border:1px solid #38bdf8;color:#f8fafc;font-size:13px;text-align:center;font-family:system-ui,sans-serif;';
        const bodyText = (document.body && document.body.innerText) || '';
        const isAdmin = bodyText.includes('Espace Administrateur') || bodyText.includes('Page Administrateur');
        if (!isAdmin && document.body.firstElementChild) {
          document.body.insertBefore(noticeEl, document.body.firstElementChild.nextSibling || document.body.firstElementChild);
        }
      }
      if (noticeEl) {
        noticeEl.textContent = ctrl.customNotice;
        noticeEl.style.display = 'block';
      }
    } else if (noticeEl) {
      noticeEl.remove();
    }
  }

  function isCarre20Selected() {
    const bodyText = (document.body && document.body.innerText) || '';
    if (/Admins*[—-]s*Carr[ée]s*20/i.test(bodyText)) return true;
    const all = Array.from(document.querySelectorAll('button, a, div, span'));
    for (const el of all) {
      const txt = (el.textContent || '').trim();
      if (txt === 'Carré 20' || txt === 'Carre 20') {
        const st = window.getComputedStyle(el);
        const active =
          el.classList.contains('active') ||
          el.classList.contains('selected') ||
          el.getAttribute('aria-selected') === 'true' ||
          el.getAttribute('aria-pressed') === 'true' ||
          /139,s*92,s*246|124,s*58,s*237|236,s*72,s*153|244,s*63,s*94|239,s*68,s*68|34,s*197,s*94|22,s*163,s*74|74,s*222,s*128/i.test(st.backgroundColor || '');
        if (active) return true;
      }
    }
    return false;
  }

  function hideLeakedCarre2BlocksWhenNotOnCarre2() {
    const bodyText = (document.body && document.body.innerText) || '';
    const isAdmin = bodyText.includes('Espace Administrateur') || bodyText.includes('Page Administrateur');
    if (!isAdmin) return;

    const c20Active = isCarre20Selected();
    if (!c20Active) return;

    const phrases = [
      'lien de la vidéo (petit écran en haut)',
      'ajouter un lien tv / chaîne',
      'tous les liens tv ajoutés',
      'chaine tv 1 (en diffusion)'
    ];

    const els = Array.from(document.querySelectorAll('div, section, article, p, h1, h2, h3'));
    for (const el of els) {
      if (el.id === PANEL_ID || el.closest('#' + PANEL_ID)) continue;
      const t = (el.textContent || '').trim().toLowerCase();
      if (t === 'admin — carré 2 (espace tv & liens vidéo)' || t === 'admin - carré 2 (espace tv & liens vidéo)') {
        el.style.setProperty('display', 'none', 'important');
      }
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < 460 && phrases.some((p) => t.includes(p))) {
        el.style.setProperty('display', 'none', 'important');
      }
    }
  }

  function fixMobileOverflow() {
    if (document.documentElement) {
      document.documentElement.style.setProperty('overflow-x', 'hidden', 'important');
      document.documentElement.style.setProperty('max-width', '100vw', 'important');
    }
    if (document.body) {
      document.body.style.setProperty('overflow-x', 'hidden', 'important');
      document.body.style.setProperty('max-width', '100vw', 'important');
    }
  }

  function findLargeSquareContainer() {
    const candidates = Array.from(document.querySelectorAll('div, section, main, article')).filter((el) => {
      if (el.id === PANEL_ID || el.closest('#roi-c6-stats-panel')) return false;
      const r = el.getBoundingClientRect();
      const t = el.innerText || '';
      return r.height > 200 && r.width > 220 && (t.includes('Carré 20') || t.includes('Espace Administrateur') || t.includes('Page Administrateur'));
    });
    candidates.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height);
    return candidates[0] || document.body;
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderCarre20Panel() {
    fixMobileOverflow();
    const ctrl = loadControls();
    applyControlsToPublic(ctrl);

    const existing = document.getElementById(PANEL_ID);
    if (!isCarre20Selected()) {
      if (existing) existing.style.display = 'none';
      return;
    }

    hideLeakedCarre2BlocksWhenNotOnCarre2();

    const container = findLargeSquareContainer();
    let panel = existing;
    if (!panel) {
      panel = document.createElement('div');
      panel.id = PANEL_ID;
      document.body.appendChild(panel);
    }

    panel.style.cssText = [
      'width:100%',
      'max-width:100%',
      'box-sizing:border-box',
      'margin:12px 0',
      'padding:14px',
      'border-radius:12px',
      'background:#090e22',
      'border:1px solid #38bdf8',
      'color:#f8fafc',
      'display:grid',
      'gap:12px',
      'font-family:system-ui,sans-serif',
      'position:relative',
      'left:0',
      'right:0'
    ].join(';');

    if (container && panel.parentElement !== container) {
      container.appendChild(panel);
    }

    const activeInput = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.id : null;
    const prevNoticeVal = document.getElementById('roi-c20-notice-input') ? document.getElementById('roi-c20-notice-input').value : ctrl.customNotice;
    const prevBannerVal = document.getElementById('roi-c20-banner-input') ? document.getElementById('roi-c20-banner-input').value : ctrl.bannerText;

    panel.innerHTML =
      '<div>' +
        '<div style="font-size:15px;font-weight:700;color:#38bdf8;">Contrôle Central — Carré 20</div>' +
        '<div style="font-size:12px;color:#94a3b8;">Écrire, modifier, couper/arrêter ou supprimer les éléments liés au public</div>' +
      '</div>' +

      '<div style="padding:10px;border-radius:10px;background:#111833;border:1px solid #1e293b;display:grid;gap:8px;">' +
        '<div style="font-size:13px;font-weight:700;">Message / Bloc public (Écrire & Modifier)</div>' +
        '<input id="roi-c20-notice-input" type="text" placeholder="Écrire un texte à afficher sur le public..." value="' + esc(prevNoticeVal) + '" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#090e22;color:#f8fafc;font-size:13px;" />' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button id="roi-c20-save-notice" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;font-size:12px;font-weight:600;cursor:pointer;">Publier / Modifier</button>' +
          '<button id="roi-c20-del-notice" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #ef4444;background:#2a1018;color:#fca5a5;font-size:12px;font-weight:600;cursor:pointer;">Supprimer le message</button>' +
        '</div>' +
      '</div>' +

      '<div style="padding:10px;border-radius:10px;background:#111833;border:1px solid #1e293b;display:grid;gap:8px;">' +
        '<div style="font-size:13px;font-weight:700;">Bannière supérieure du site</div>' +
        '<input id="roi-c20-banner-input" type="text" placeholder="Modifier le texte de la bannière..." value="' + esc(prevBannerVal) + '" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#090e22;color:#f8fafc;font-size:13px;" />' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button id="roi-c20-save-banner" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;font-size:12px;font-weight:600;cursor:pointer;">Modifier bannière</button>' +
          '<button id="roi-c20-toggle-banner" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #f59e0b;background:#291d06;color:#fde68a;font-size:12px;font-weight:600;cursor:pointer;">' + (ctrl.bannerDisabled ? 'Réactiver bannière' : 'Couper / Arrêter bannière') + '</button>' +
          '<button id="roi-c20-del-banner" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #ef4444;background:#2a1018;color:#fca5a5;font-size:12px;font-weight:600;cursor:pointer;">Supprimer bannière</button>' +
        '</div>' +
      '</div>' +

      '<div style="padding:10px;border-radius:10px;background:#111833;border:1px solid #1e293b;display:grid;gap:8px;">' +
        '<div style="font-size:13px;font-weight:700;">Couper / Arrêter ou Supprimer les modules</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button id="roi-c20-toggle-mini" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #f59e0b;background:#291d06;color:#fde68a;font-size:12px;font-weight:600;cursor:pointer;">' + (ctrl.miniScreenDisabled ? 'Réactiver Petit Écran' : 'Couper Petit Écran') + '</button>' +
          '<button id="roi-c20-toggle-stats" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #f59e0b;background:#291d06;color:#fde68a;font-size:12px;font-weight:600;cursor:pointer;">' + (ctrl.statsDisabled ? 'Réactiver Stats Carré 6' : 'Couper Stats Carré 6') + '</button>' +
          '<button id="roi-c20-reset-all" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #ef4444;background:#2a1018;color:#fca5a5;font-size:12px;font-weight:600;cursor:pointer;">Tout réinitialiser</button>' +
        '</div>' +
      '</div>';

    if (activeInput) {
      const inp = document.getElementById(activeInput);
      if (inp) inp.focus();
    }

    document.getElementById('roi-c20-save-notice').onclick = () => {
      const cur = loadControls();
      cur.customNotice = document.getElementById('roi-c20-notice-input').value || '';
      saveControls(cur);
      applyControlsToPublic(cur);
    };

    document.getElementById('roi-c20-del-notice').onclick = () => {
      const cur = loadControls();
      cur.customNotice = '';
      saveControls(cur);
      applyControlsToPublic(cur);
      renderCarre20Panel();
    };

    document.getElementById('roi-c20-save-banner').onclick = () => {
      const cur = loadControls();
      cur.bannerText = document.getElementById('roi-c20-banner-input').value || '';
      cur.bannerDeleted = false;
      saveControls(cur);
      applyControlsToPublic(cur);
    };

    document.getElementById('roi-c20-toggle-banner').onclick = () => {
      const cur = loadControls();
      cur.bannerDisabled = !cur.bannerDisabled;
      saveControls(cur);
      applyControlsToPublic(cur);
      renderCarre20Panel();
    };

    document.getElementById('roi-c20-del-banner').onclick = () => {
      const cur = loadControls();
      cur.bannerDeleted = true;
      saveControls(cur);
      applyControlsToPublic(cur);
    };

    document.getElementById('roi-c20-toggle-mini').onclick = () => {
      const cur = loadControls();
      cur.miniScreenDisabled = !cur.miniScreenDisabled;
      saveControls(cur);
      applyControlsToPublic(cur);
      renderCarre20Panel();
    };

    document.getElementById('roi-c20-toggle-stats').onclick = () => {
      const cur = loadControls();
      cur.statsDisabled = !cur.statsDisabled;
      saveControls(cur);
      applyControlsToPublic(cur);
      renderCarre20Panel();
    };

    document.getElementById('roi-c20-reset-all').onclick = () => {
      const fresh = defaultControls();
      saveControls(fresh);
      applyControlsToPublic(fresh);
      renderCarre20Panel();
    };
  }

  setInterval(renderCarre20Panel, 1200);
  window.addEventListener('load', renderCarre20Panel);
})();
