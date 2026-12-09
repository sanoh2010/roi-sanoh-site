(function() {
  const BTN_ID = 'roi-public-help-btn';
  const MODAL_ID = 'roi-public-help-modal';

  function isAdminView() {
    const t = (document.body && document.body.innerText) || '';
    return /Espace Administrateur|Page Administrateur|Admin\s*[—-]\s*Carr[ée]\s*\d+/i.test(t);
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function closeModal() {
    const m = document.getElementById(MODAL_ID);
    if (m) m.remove();
  }

  function openModal() {
    let modal = document.getElementById(MODAL_ID);
    if (!modal) {
      modal = document.createElement('div');
      modal.id = MODAL_ID;
      document.body.appendChild(modal);
    }

    modal.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:99998',
      'background:rgba(3,7,18,0.82)',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:14px',
      'box-sizing:border-box',
      'font-family:system-ui,sans-serif'
    ].join(';');

    const infoBlocks = [
      {
        title: 'À propos de Roi Sanoh',
        text: 'Bienvenue sur l\'espace public de Roi Sanoh — créateur vidéo, univers anime & manga (Otaku) et publications médias.'
      },
      {
        title: 'Nouvelle Chaîne Officielle',
        text: '🌐 SITE OFFICIEL💻 ROI SANOH 🤖 • Chaîne WhatsApp : LA GUINÉE BLAGUE (Média+224) • TikTok : @roisanoh6 • Snapchat : lepatronat224.'
      },
      {
        title: 'Contact & Utilisation du site',
        text: 'WhatsApp direct : +224 627 301 956. Parcourez les vidéos, annonces et contenus publics, et cliquez sur (?) à tout moment pour retrouver ces infos.'
      }
    ];

    modal.innerHTML =
      '<div style="width:100%;max-width:520px;max-height:86vh;overflow-y:auto;background:#090e22;border:1px solid #38bdf8;border-radius:14px;padding:16px;color:#f8fafc;box-sizing:border-box;display:grid;gap:12px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #1e293b;padding-bottom:10px;">' +
          '<div>' +
            '<div style="font-size:16px;font-weight:800;color:#38bdf8;">Informations & Guide — Roi Sanoh</div>' +
            '<div style="font-size:12px;color:#94a3b8;">Chaîne officielle, contact WhatsApp et plateformes</div>' +
          '</div>' +
          '<button id="roi-help-close" type="button" aria-label="Fermer" style="padding:6px 12px;border-radius:8px;border:1px solid #ef4444;background:#2a1018;color:#fca5a5;font-size:12px;font-weight:700;cursor:pointer;">Fermer</button>' +
        '</div>' +
        infoBlocks.map((b) =>
          '<div style="padding:12px;border-radius:10px;background:#111833;border:1px solid #1e293b;display:grid;gap:4px;">' +
            '<div style="font-size:13px;font-weight:700;color:#4ade80;">' + escapeHtml(b.title) + '</div>' +
            '<div style="font-size:13px;color:#e2e8f0;line-height:1.45;">' + escapeHtml(b.text) + '</div>' +
          '</div>'
        ).join('') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:4px;">' +
          '<a href="https://whatsapp.com/channel/0029Vb8LGM8JuyA7O0zugL2S" target="_blank" rel="noopener noreferrer" style="padding:8px 12px;border-radius:8px;border:1px solid #4ade80;background:#064e3b;color:#d1fae5;font-size:12px;font-weight:700;text-decoration:none;">🌐 SITE OFFICIEL💻 ROI SANOH 🤖</a>' +
          '<a href="https://wa.me/224627301956" target="_blank" rel="noopener noreferrer" style="padding:8px 12px;border-radius:8px;border:1px solid #22c55e;background:#052e16;color:#86efac;font-size:12px;font-weight:700;text-decoration:none;">WhatsApp +224 627 301 956</a>' +
          '<a href="https://www.tiktok.com/@roisanoh6" target="_blank" rel="noopener noreferrer" style="padding:8px 12px;border-radius:8px;border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;font-size:12px;font-weight:700;text-decoration:none;">TikTok @roisanoh6</a>' +
          '<a href="https://www.snapchat.com/add/lepatronat224" target="_blank" rel="noopener noreferrer" style="padding:8px 12px;border-radius:8px;border:1px solid #f59e0b;background:#291d06;color:#fde68a;font-size:12px;font-weight:700;text-decoration:none;">Snapchat lepatronat224</a>' +
        '</div>' +
      '</div>';

    document.getElementById('roi-help-close').onclick = closeModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
  }

  function ensureHelpButton() {
    if (!document.body) return;
    let btn = document.getElementById(BTN_ID);
    if (isAdminView()) {
      if (btn) btn.style.display = 'none';
      closeModal();
      return;
    }

    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      btn.textContent = '?';
      btn.setAttribute('aria-label', 'Informations et aide');
      btn.style.cssText = [
        'position:fixed',
        'right:14px',
        'bottom:16px',
        'width:44px',
        'height:44px',
        'border-radius:999px',
        'border:1px solid #38bdf8',
        'background:#0c4a6e',
        'color:#f8fafc',
        'font-size:20px',
        'font-weight:800',
        'z-index:99990',
        'cursor:pointer',
        'box-shadow:0 6px 18px rgba(0,0,0,0.45)',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        'font-family:system-ui,sans-serif'
      ].join(';');
      btn.onclick = openModal;
      document.body.appendChild(btn);
    } else {
      btn.style.display = 'flex';
    }
  }

  setInterval(ensureHelpButton, 1000);
  window.addEventListener('load', ensureHelpButton);
})();
