const ROI_ICONS = {
  tout: "📺",
  matchs: "⚽",
  films: "🎬",
  series: "🎭",
  docs: "🌍",
  autresTv: "📡",
  pubAdmin: "🖼️",
  lock: "🔐",
  add: "➕",
  trash: "🗑️"
};

const PROGRAMME_DEMAIN = [
  {
    id: "m-1",
    category: "matchs",
    icon: ROI_ICONS.matchs,
    when: "Demain • 19h00",
    channel: "Canal+ Sport / En Direct",
    title: "Équipe A vs Équipe B",
    details: "Affiche du jour — Match à suivre en direct"
  },
  {
    id: "f-1",
    category: "films",
    icon: ROI_ICONS.films,
    when: "Demain • 20h45",
    channel: "Canal+ Action",
    title: "Film à l'affiche sur Canal+ Action",
    details: "Diffusion / sortie programmée sur Canal+ Action"
  },
  {
    id: "s-1",
    category: "series",
    icon: ROI_ICONS.series,
    when: "Demain • 20h00",
    channel: "Novelas TV",
    title: "Série du soir sur Novelas TV",
    details: "Épisode de demain sur Novelas TV (et chaînes séries)"
  },
  {
    id: "d-1",
    category: "docs",
    icon: ROI_ICONS.docs,
    when: "Demain • 17h30",
    channel: "Chaîne Documentaires",
    title: "Documentaire de demain",
    details: "Découverte, société & grands formats"
  },
  {
    id: "tv-1",
    category: "autresTv",
    icon: ROI_ICONS.autresTv,
    when: "Demain • Toute la journée",
    channel: "Autres chaînes TV",
    title: "Autres programmes & directs TV",
    details: "Sélection des autres chaînes en direct"
  }
];

const STORAGE_PUBS_KEY = "roi_admin_custom_pubs_v1";

function isAdminLoggedIn() {
  return Boolean(
    window.ROI_IS_ADMIN === true ||
    localStorage.getItem("roi_admin_logged_in") === "true"
  );
}

function getAdminPubs() {
  try {
    const raw = localStorage.getItem(STORAGE_PUBS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveAdminPubs(pubs) {
  localStorage.setItem(STORAGE_PUBS_KEY, JSON.stringify(pubs));
}

function addAdminPubImage({ imageUrl, caption = "", linkUrl = "" }) {
  if (!isAdminLoggedIn()) {
    alert(`${ROI_ICONS.lock} Seuls les administrateurs connectés peuvent ajouter une image.`);
    return false;
  }
  const cleanUrl = (imageUrl || "").trim();
  if (!cleanUrl) {
    alert("Veuillez saisir l'URL ou le chemin d'une image ajoutée par vous.");
    return false;
  }
  const pubs = getAdminPubs();
  pubs.unshift({
    id: "pub-" + Date.now(),
    imageUrl: cleanUrl,
    caption: caption.trim(),
    linkUrl: linkUrl.trim(),
    createdAt: new Date().toISOString()
  });
  saveAdminPubs(pubs);
  renderTopAdminPubs();
  return true;
}

function removeAdminPubImage(pubId) {
  if (!isAdminLoggedIn()) {
    alert(`${ROI_ICONS.lock} Action réservée aux administrateurs.`);
    return;
  }
  const pubs = getAdminPubs().filter((p) => p.id !== pubId);
  saveAdminPubs(pubs);
  renderTopAdminPubs();
}

function renderTopAdminPubs(containerId = "roi-top-admin-pubs") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const pubs = getAdminPubs();
  const adminActive = isAdminLoggedIn();

  const adminFormHtml = adminActive
    ? `
      <form id="roi-admin-pub-form" class="roi-admin-pub-form">
        <div class="roi-admin-pub-title">${ROI_ICONS.pubAdmin} Espace Admin — Ajouter une image de pub (manuel uniquement)</div>
        <input type="text" id="roi-pub-img-url" placeholder="Lien ou chemin de ton image (ex: /img/pub1.jpg ou https://...)" required />
        <input type="text" id="roi-pub-caption" placeholder="Légende / titre de la pub (optionnel)" />
        <input type="text" id="roi-pub-link" placeholder="Lien de redirection (optionnel)" />
        <button type="submit">${ROI_ICONS.add} Ajouter cette image</button>
      </form>
    `
    : "";

  const pubsListHtml =
    pubs.length > 0
      ? pubs
          .map(
            (pub) => `
          <div class="roi-pub-card">
            ${
              pub.linkUrl
                ? `<a href="${escapeAttr(pub.linkUrl)}" target="_blank" rel="noopener noreferrer"><img src="${escapeAttr(pub.imageUrl)}" alt="${escapeAttr(pub.caption || "Publicité")}" /></a>`
                : `<img src="${escapeAttr(pub.imageUrl)}" alt="${escapeAttr(pub.caption || "Publicité")}" />`
            }
            ${pub.caption ? `<div class="roi-pub-caption">${escapeHtml(pub.caption)}</div>` : ""}
            ${
              adminActive
                ? `<button type="button" class="roi-pub-delete" data-pub-id="${escapeAttr(pub.id)}">${ROI_ICONS.trash} Supprimer</button>`
                : ""
            }
          </div>
        `
          )
          .join("")
      : `<div class="roi-pub-empty">${ROI_ICONS.pubAdmin} Aucune image publicitaire ajoutée pour le moment.</div>`;

  container.innerHTML = `
    ${adminFormHtml}
    <div class="roi-pubs-grid">${pubsListHtml}</div>
  `;

  const form = document.getElementById("roi-admin-pub-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = addAdminPubImage({
        imageUrl: document.getElementById("roi-pub-img-url").value,
        caption: document.getElementById("roi-pub-caption").value,
        linkUrl: document.getElementById("roi-pub-link").value
      });
      if (ok) form.reset();
    });
  }

  container.querySelectorAll(".roi-pub-delete").forEach((btn) => {
    btn.addEventListener("click", () => removeAdminPubImage(btn.dataset.pubId));
  });
}

function renderStudioLive(activeCategory = "tout", containerId = "roi-studio-live-feed") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const filtered =
    activeCategory === "tout"
      ? PROGRAMME_DEMAIN
      : PROGRAMME_DEMAIN.filter((item) => item.category === activeCategory);

  if (!filtered.length) {
    container.innerHTML = `<div class="roi-live-empty">Aucun programme enregistré dans cette catégorie pour demain.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map(
      (item) => `
      <article class="roi-live-card">
        <div class="roi-live-card-top">
          <span class="roi-live-badge">${item.icon} ${escapeHtml(item.channel)}</span>
          <span class="roi-live-time">${escapeHtml(item.when)}</span>
        </div>
        <h4 class="roi-live-title">${escapeHtml(item.title)}</h4>
        <p class="roi-live-desc">${escapeHtml(item.details)}</p>
      </article>
    `
    )
    .join("");
}

function initStudioFilters() {
  const buttons = document.querySelectorAll("[data-roi-filter]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderStudioLive(btn.dataset.roiFilter);
    });
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  renderTopAdminPubs();
  renderStudioLive("tout");
  initStudioFilters();
});
