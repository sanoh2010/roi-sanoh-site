(function() {
  const PANEL_ID = 'roi-c19-registry-panel';
  const STATE_KEY = 'roi_c19_public_registry_v1';

  const defaultState = () => ({
    assistant: {
      name: 'Assistant Roi Sanoh',
      greeting: 'Bonjour ! Comment puis-je t\'aider sur l\'espace de Roi Sanoh ?',
      enabled: true,
      usersCount: 0,
      interactionsCount: 0
    },
    items: {}
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        assistant: Object.assign(defaultState().assistant, parsed.assistant || {}),
        items: parsed.items && typeof parsed.items === 'object' ? parsed.items : {}
      };
    } catch (_) {
      return defaultState();
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function isAdminView() {
    const t = (document.body && document.body.innerText) || '';
    return /Espace Administrateur|Page Administrateur|Admin\s*[—-]\s*Carr[ée]\s*\d+/i.test(t);
  }

  function isCarre19Selected() {
    const bodyText = (document.body && document.body.innerText) || '';
    if (/Admin\s*[—-]\s*Carr[ée]\s*19\b/i.test(bodyText)) return true;
    const all = Array.from(document.querySelectorAll('button, a, div, span'));
    for (const el of all) {
      const txt = (el.textContent || '').trim();
      if (txt === 'Carré 19' || txt === 'Carre 19') {
        const st = window.getComputedStyle(el);
        const active =
          el.classList.contains('active') ||
          el.classList.contains('selected') ||
          el.getAttribute('aria-selected') === 'true' ||
          el.getAttribute('aria-pressed') === 'true' ||
          /139,\s*92,\s*246|124,\s*58,\s*237|236,\s*72,\s*153|244,\s*63,\s*94|239,\s*68,\s*68|34,\s*197,\s*94|22,\s*163,\s*74|74,\s*222,\s*128/i.test(st.backgroundColor || '');
        if (active) return true;
      }
    }
    return false;
  }

  function discoverPublicElements() {
    const knownSelectors = [
      { id: 'help_button', defaultLabel: 'Bouton Aide (?)', sel: '#roi-public-help-btn, #roi-public-help-modal' },
      { id: 'top_banner', defaultLabel: 'Bannière Supérieure', sel: '#roi-top-banner, .roi-top-banner, [data-roi-banner]' },
      { id: 'public_notice', defaultLabel: 'Message Public', sel: '#roi-c20-public-notice' },
      { id: 'mini_screen', defaultLabel: 'Petit Écran Vidéo', sel: '#roi-mini-video-frame' },
      { id: 'stats_c6', defaultLabel: 'Statistiques Carré 6', sel: '#roi-c6-stats-panel' },
      { id: 'public_assistant', defaultLabel: 'Assistant Public', sel: '[data-roi-assistant], #roi-assistant-widget, #roi-ai-assistant, .roi-assistant' }
    ];

    const detected = [];
    knownSelectors.forEach((k) => {
      const found = Array.from(document.querySelectorAll(k.sel)).filter((el) => {
        if (el.id === PANEL_ID || el.closest('#' + PANEL_ID)) return false;
        const t = (el.innerText || '').trim();
        return !/Espace Administrateur|Page Administrateur/i.test(t);
      });
      if (found.length > 0 || k.id === 'public_assistant') {
        detected.push({
          key: k.id,
          defaultLabel: k.defaultLabel,
          presentOnDom: found.length > 0,
          element: found[0] || null
        });
      }
    });

    if (!isAdminView() && document.body) {
      const extraWidgets = Array.from(document.querySelectorAll('[data-public-module], [data-widget], [id*="assistant" i], [class*="assistant" i]')).filter((el) => {
        if (el.id === PANEL_ID || el.closest('#' + PANEL_ID)) return false;
        const r = el.getBoundingClientRect();
        return r.width > 20 && r.height > 20;
      });
      extraWidgets.forEach((el, idx) => {
        const key = 'auto_' + (el.id || el.dataset.publicModule || el.dataset.widget || ('widget_' + idx));
        if (!detected.some((d) => d.key === key)) {
          detected.push({
            key,
            defaultLabel: el.getAttribute('aria-label') || el.id || ('Élément public #' + (idx + 1)),
            presentOnDom: true,
            element: el
          });
        }
      });
    }

    return detected;
  }

  function applyPublicModifications(st) {
    const detected = discoverPublicElements();
    detected.forEach((d) => {
      const cfg = st.items[d.key] || {};
      const active = cfg.enabled !== undefined ? cfg.enabled : true;
      if (d.element) {
        d.element.style.setProperty('display', active ? '' : 'none', 'important');
        if (typeof cfg.customText === 'string' && cfg.customText.trim() !== '') {
          const target = d.element.querySelector('span, p, strong, h1, h2, h3') || d.element;
          if (d.key !== 'help_button') {
            target.textContent = cfg.customText;
          }
        }
      }
    });

    window.ROI_PUBLIC_ASSISTANT_CONFIG = {
      name: st.assistant.name,
      greeting: st.assistant.greeting,
      enabled: st.assistant.enabled,
      usersCount: st.assistant.usersCount,
      interactionsCount: st.assistant.interactionsCount
    };

    try {
      window.dispatchEvent(new CustomEvent('roi-assistant-config-updated', {
        detail: window.ROI_PUBLIC_ASSISTANT_CONFIG
      }));
    } catch (_) {}
  }

  function recordAssistantInteraction(detail) {
    const st = loadState();
    const d = detail && typeof detail === 'object' ? detail : {};
    const sessionId = d.sessionId || d.userId || null;
    st.assistant.interactionsCount = (Number(st.assistant.interactionsCount) || 0) + 1;
    if (sessionId) {
      st._seenSessions = Array.isArray(st._seenSessions) ? st._seenSessions : [];
      if (!st._seenSessions.includes(String(sessionId))) {
        st._seenSessions.push(String(sessionId));
        st.assistant.usersCount = st._seenSessions.length;
      }
    } else {
      st.assistant.usersCount = (Number(st.assistant.usersCount) || 0) + 1;
    }
    saveState(st);
  }

  window.addEventListener('roi-assistant-chat', (e) => recordAssistantInteraction(e.detail));
  window.addEventListener('roi-assistant-message', (e) => recordAssistantInteraction(e.detail));
  window.addEventListener('message', (e) => {
    const data = e && e.data;
    if (data && (data.type === 'roi-assistant-chat' || data.type === 'roi-assistant-message')) {
      recordAssistantInteraction(data);
    }
  });

  function findLargeSquareContainer() {
    const candidates = Array.from(document.querySelectorAll('div, section, main, article')).filter((el) => {
      if (el.id === PANEL_ID || el.closest('#roi-c6-stats-panel') || el.closest('#roi-c20-control-panel')) return false;
      const r = el.getBoundingClientRect();
      const t = el.innerText || '';
      return r.height > 200 && r.width > 220 && (t.includes('Carré 19') || t.includes('Espace Administrateur') || t.includes('Page Administrateur'));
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

  function renderCarre19Panel() {
    const st = loadState();
    const detected = discoverPublicElements();

    detected.forEach((d) => {
      if (!st.items[d.key]) {
        st.items[d.key] = {
          label: d.defaultLabel,
          customText: '',
          enabled: true
        };
      }
    });
    saveState(st);
    applyPublicModifications(st);

    const existing = document.getElementById(PANEL_ID);
    if (!isCarre19Selected()) {
      if (existing) existing.style.display = 'none';
      return;
    }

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
      'border:1px solid #a855f7',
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

    const activeEl = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.id : null;
    const prevAsstName = document.getElementById('roi-c19-asst-name') ? document.getElementById('roi-c19-asst-name').value : st.assistant.name;
    const prevAsstGreeting = document.getElementById('roi-c19-asst-greeting') ? document.getElementById('roi-c19-asst-greeting').value : st.assistant.greeting;
    const prevAsstUsers = document.getElementById('roi-c19-asst-users') ? document.getElementById('roi-c19-asst-users').value : String(st.assistant.usersCount);

    const itemRowsHtml = detected.map((d) => {
      const cfg = st.items[d.key] || { label: d.defaultLabel, customText: '', enabled: true };
      const labelId = 'roi-c19-label-' + d.key;
      const textId = 'roi-c19-text-' + d.key;
      const prevLabel = document.getElementById(labelId) ? document.getElementById(labelId).value : cfg.label;
      const prevText = document.getElementById(textId) ? document.getElementById(textId).value : cfg.customText;

      return (
        '<div style="padding:10px;border-radius:10px;background:#111833;border:1px solid #1e293b;display:grid;gap:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<div style="font-size:13px;font-weight:700;color:#e9d5ff;">' + esc(prevLabel) + '</div>' +
            '<span style="font-size:11px;padding:3px 8px;border-radius:999px;background:' + (cfg.enabled ? '#064e3b' : '#291d06') + ';color:' + (cfg.enabled ? '#6ee7b7' : '#fcd34d') + ';font-weight:700;">' +
              (cfg.enabled ? 'Actif' : 'En pause') + (d.presentOnDom ? ' • Détecté' : ' • Auto-suivi') +
            '</span>' +
          '</div>' +
          '<input id="' + esc(labelId) + '" type="text" placeholder="Modifier le nom de cet élément..." value="' + esc(prevLabel) + '" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:8px;border:1px solid #334155;background:#090e22;color:#f8fafc;font-size:12px;" />' +
          '<input id="' + esc(textId) + '" type="text" placeholder="Modifier le texte / réglage de cet élément..." value="' + esc(prevText) + '" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:8px;border:1px solid #334155;background:#090e22;color:#f8fafc;font-size:12px;" />' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button data-c19-save="' + esc(d.key) + '" type="button" style="padding:6px 11px;border-radius:8px;border:1px solid #a855f7;background:#3b0764;color:#f3e8ff;font-size:12px;font-weight:600;cursor:pointer;">Enregistrer modifications</button>' +
            '<button data-c19-toggle="' + esc(d.key) + '" type="button" style="padding:6px 11px;border-radius:8px;border:1px solid #f59e0b;background:#291d06;color:#fde68a;font-size:12px;font-weight:600;cursor:pointer;">' + (cfg.enabled ? 'Mettre en pause' : 'Activer') + '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    panel.innerHTML =
      '<div>' +
        '<div style="font-size:15px;font-weight:800;color:#d8b4fe;">Registre & Contrôle Auto — Carré 19</div>' +
        '<div style="font-size:12px;color:#94a3b8;">Tout élément public apparaît ici automatiquement — modification et gestion sans suppression</div>' +
      '</div>' +

      '<div style="padding:12px;border-radius:10px;background:#13102b;border:1px solid #7e22ce;display:grid;gap:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<div style="font-size:13px;font-weight:700;color:#f3e8ff;">Assistant Public — Suivi & Contrôle</div>' +
          '<span style="font-size:11px;padding:3px 8px;border-radius:999px;background:' + (st.assistant.enabled ? '#064e3b' : '#291d06') + ';color:' + (st.assistant.enabled ? '#6ee7b7' : '#fcd34d') + ';font-weight:700;">' +
            (st.assistant.enabled ? 'Assistant Actif' : 'Assistant en pause') +
          '</span>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">' +
          '<div style="padding:8px 10px;border-radius:8px;background:#090e22;border:1px solid #1e293b;">' +
            '<div style="font-size:11px;color:#94a3b8;">Personnes ayant parlé</div>' +
            '<div style="font-size:16px;font-weight:800;color:#4ade80;">' + esc(st.assistant.usersCount) + '</div>' +
          '</div>' +
          '<div style="padding:8px 10px;border-radius:8px;background:#090e22;border:1px solid #1e293b;">' +
            '<div style="font-size:11px;color:#94a3b8;">Échanges enregistrés</div>' +
            '<div style="font-size:16px;font-weight:800;color:#38bdf8;">' + esc(st.assistant.interactionsCount) + '</div>' +
          '</div>' +
        '</div>' +
        '<input id="roi-c19-asst-name" type="text" placeholder="Nom de l\'assistant..." value="' + esc(prevAsstName) + '" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#090e22;color:#f8fafc;font-size:13px;" />' +
        '<input id="roi-c19-asst-greeting" type="text" placeholder="Message d\'accueil de l\'assistant..." value="' + esc(prevAsstGreeting) + '" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#090e22;color:#f8fafc;font-size:13px;" />' +
        '<input id="roi-c19-asst-users" type="number" min="0" placeholder="Nombre de personnes..." value="' + esc(prevAsstUsers) + '" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#090e22;color:#f8fafc;font-size:13px;" />' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button id="roi-c19-save-asst" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #a855f7;background:#3b0764;color:#f3e8ff;font-size:12px;font-weight:700;cursor:pointer;">Enregistrer / Modifier Assistant</button>' +
          '<button id="roi-c19-toggle-asst" type="button" style="padding:7px 12px;border-radius:8px;border:1px solid #f59e0b;background:#291d06;color:#fde68a;font-size:12px;font-weight:700;cursor:pointer;">' + (st.assistant.enabled ? 'Mettre assistant en pause' : 'Activer assistant') + '</button>' +
        '</div>' +
      '</div>' +

      '<div style="display:grid;gap:8px;">' +
        '<div style="font-size:13px;font-weight:700;color:#e2e8f0;">Éléments détectés automatiquement sur la plateforme publique (' + detected.length + ')</div>' +
        itemRowsHtml +
      '</div>';

    if (activeEl) {
      const el = document.getElementById(activeEl);
      if (el) el.focus();
    }

    document.getElementById('roi-c19-save-asst').onclick = () => {
      const cur = loadState();
      cur.assistant.name = (document.getElementById('roi-c19-asst-name').value || '').trim() || 'Assistant Roi Sanoh';
      cur.assistant.greeting = document.getElementById('roi-c19-asst-greeting').value || '';
      const parsedUsers = parseInt(document.getElementById('roi-c19-asst-users').value, 10);
      if (!Number.isNaN(parsedUsers) && parsedUsers >= 0) {
        cur.assistant.usersCount = parsedUsers;
      }
      saveState(cur);
      applyPublicModifications(cur);
      renderCarre19Panel();
    };

    document.getElementById('roi-c19-toggle-asst').onclick = () => {
      const cur = loadState();
      cur.assistant.enabled = !cur.assistant.enabled;
      saveState(cur);
      applyPublicModifications(cur);
      renderCarre19Panel();
    };

    panel.querySelectorAll('[data-c19-save]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-c19-save');
        const cur = loadState();
        const lblInput = document.getElementById('roi-c19-label-' + key);
        const txtInput = document.getElementById('roi-c19-text-' + key);
        cur.items[key] = Object.assign({}, cur.items[key] || { enabled: true }, {
          label: (lblInput && lblInput.value) || key,
          customText: (txtInput && txtInput.value) || ''
        });
        saveState(cur);
        applyPublicModifications(cur);
        renderCarre19Panel();
      };
    });

    panel.querySelectorAll('[data-c19-toggle]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-c19-toggle');
        const cur = loadState();
        const prev = cur.items[key] || { label: key, customText: '', enabled: true };
        cur.items[key] = Object.assign({}, prev, { enabled: !prev.enabled });
        saveState(cur);
        applyPublicModifications(cur);
        renderCarre19Panel();
      };
    });
  }

  setInterval(renderCarre19Panel, 1300);
  window.addEventListener('load', renderCarre19Panel);
})();
