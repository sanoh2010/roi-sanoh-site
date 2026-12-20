(() => {
  function applyPublicBg(val) {
    if (!val) return;
    let tag = document.getElementById("roi-public-bg-style");
    if (!tag) {
      tag = document.createElement("style");
      tag.id = "roi-public-bg-style";
      document.head.appendChild(tag);
    }
    tag.textContent = `
      html, body, #app, .main-content, .page-wrapper {
        background: ${val} !important;
        background-image: ${val.includes("gradient") ? val : "none"} !important;
      }
    `;
  }

  const localBg = localStorage.getItem("roi_admin_bg");
  if (localBg) applyPublicBg(localBg);

  fetch("./roi-bg-config.json?t=" + Date.now(), { cache: "no-store" })
    .then(r => r.ok ? r.json() : null)
    .then(cfg => {
      if (cfg && cfg.background && !localStorage.getItem("roi_admin_bg")) {
        applyPublicBg(cfg.background);
      }
    })
    .catch(() => {});

  if ("BroadcastChannel" in window) {
    const ch = new BroadcastChannel("roi_bg_sync");
    ch.onmessage = (ev) => {
      if (ev && ev.data && ev.data.background) {
        localStorage.setItem("roi_admin_bg", ev.data.background);
        applyPublicBg(ev.data.background);
      }
    };
  }
})();
