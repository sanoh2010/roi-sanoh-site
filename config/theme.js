function echapperHTML(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function page(titre, contenu, options = {}) {
  const accent = /^#[0-9a-fA-F]{6}$/.test(options.accent || '') ? options.accent : '#9333ea';
  const accent2 = /^#[0-9a-fA-F]{6}$/.test(options.accent2 || '') ? options.accent2 : '#06b6d4';

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${echapperHTML(titre)} • ROI_SANOH PANEL</title>
  <style>
    :root {
      --bg: #06070c;
      --panel: rgba(16, 19, 32, 0.88);
      --card: rgba(24, 28, 46, 0.85);
      --card-hover: rgba(34, 40, 66, 0.96);
      --border: rgba(148, 163, 184, 0.16);
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: ${accent};
      --accent-2: ${accent2};
      --danger: #e11d48;
      --success: #10b981;
      --warn: #f59e0b;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background:
        radial-gradient(circle at 12% 8%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 42%),
        radial-gradient(circle at 88% 15%, color-mix(in srgb, var(--accent-2) 18%, transparent), transparent 40%),
        radial-gradient(circle at 50% 100%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 50%),
        var(--bg);
      color: var(--text);
      padding: 20px 14px 54px;
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulseGlow {
      0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 35%, transparent); }
      50% { box-shadow: 0 0 22px 2px color-mix(in srgb, var(--accent) 22%, transparent); }
    }
    main {
      max-width: 980px;
      margin: 0 auto;
      background: var(--panel);
      backdrop-filter: blur(16px);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 24px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      animation: fadeUp 0.35s ease-out;
    }
    .nav-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 18px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border);
    }
    .nav-link {
      text-decoration: none;
      color: var(--muted);
      font-size: 13px;
      font-weight: 600;
      padding: 8px 12px;
      border-radius: 10px;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid transparent;
      transition: all 0.2s ease;
    }
    .nav-link:hover, .nav-link.active {
      color: var(--text);
      border-color: color-mix(in srgb, var(--accent) 60%, transparent);
      background: color-mix(in srgb, var(--accent) 16%, transparent);
    }
    .top-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.5px;
      color: #e9d5ff;
      background: color-mix(in srgb, var(--accent) 20%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 10px;
      animation: pulseGlow 3.2s infinite;
    }
    h1 {
      margin: 0 0 6px;
      font-size: clamp(22px, 4vw, 30px);
      letter-spacing: -0.4px;
    }
    h2 {
      margin: 24px 0 12px;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #cbd5e1;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    h2::after {
      content: "";
      flex: 1;
      height: 1px;
      background: var(--border);
    }
    h3 { margin: 0 0 6px; font-size: 17px; }
    p { margin: 0; color: var(--muted); line-height: 1.55; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 14px;
      margin-top: 12px;
    }
    .card {
      display: block;
      text-decoration: none;
      color: var(--text);
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      transition: transform 0.22s ease, border-color 0.22s ease, background 0.22s ease, box-shadow 0.22s ease;
    }
    .card:hover {
      transform: translateY(-3px);
      background: var(--card-hover);
      border-color: color-mix(in srgb, var(--accent) 65%, transparent);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
    }
    .card p { font-size: 13px; margin-top: 5px; }
    .stat-num {
      font-size: 26px;
      font-weight: 800;
      color: var(--text);
      margin: 6px 0 2px;
    }
    .pill {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      margin-top: 8px;
    }
    .pill-ok { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.35); }
    .pill-warn { background: rgba(245, 158, 11, 0.16); color: #fcd34d; border: 1px solid rgba(245, 158, 11, 0.35); }
    label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #cbd5e1;
      margin-top: 14px;
    }
    input, textarea, select {
      width: 100%;
      padding: 12px 14px;
      margin-top: 6px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: rgba(8, 11, 20, 0.9);
      color: var(--text);
      font-size: 15px;
      font-family: inherit;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    input[type="color"] {
      height: 46px;
      padding: 4px;
      cursor: pointer;
    }
    input:focus, textarea:focus, select:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
    }
    button, .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 12px 16px;
      margin-top: 14px;
      border: 0;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 65%, var(--accent-2)));
      color: #fff;
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      transition: transform 0.18s ease, filter 0.18s ease;
    }
    button:hover, .btn:hover { transform: translateY(-1px); filter: brightness(1.08); }
    button.btn-secondary, .btn.btn-secondary {
      background: rgba(30, 41, 59, 0.9);
      border: 1px solid var(--border);
      color: var(--text);
    }
    button.btn-success, .btn.btn-success {
      background: linear-gradient(135deg, #059669, #10b981);
    }
    button.btn-danger, .btn.btn-danger {
      background: linear-gradient(135deg, var(--danger), #9f1239);
    }
    .actions-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 10px;
      margin-top: 12px;
    }
    .alert {
      padding: 12px 16px;
      border-radius: 12px;
      margin-bottom: 16px;
      font-size: 14px;
      font-weight: 600;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.38);
      color: #a7f3d0;
    }
    .alert-warn {
      background: rgba(245, 158, 11, 0.14);
      border-color: rgba(245, 158, 11, 0.38);
      color: #fde68a;
    }
    @media (max-width: 600px) {
      body { padding: 10px 8px 36px; }
      main { padding: 16px; border-radius: 16px; }
    }
  </style>
</head>
<body>
  <main>${contenu}</main>
</body>
</html>`;
}

module.exports = { page, echapperHTML };
