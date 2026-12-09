(() => {
  const STORAGE_KEY = 'roi_carre2_live_publish_v2';
  const defaultState = {
    published: true,
    lastPublishedAt: Date.now(),
    streamAnchorTimestamp: Date.now(),
    videos: [
      {
        id: 'vid-default-1',
        title: 'Prisonnier (En diffusion)',
        url: 'https://youtu.be/3A6OspZ12hA?si=A3BkFoUzsnoMyjCe',
        durationSec: 180
      }
    ],
    ads: {
      active: true,
      headline: 'Espace Publicité',
      text: 'Ajoute tes textes, images ou liens publicitaires ici.',
      imageUrl: '',
      linkUrl: ''
    }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      const parsed = JSON.parse(raw);
      const base = JSON.parse(JSON.stringify(defaultState));
      return {
        ...base,
        ...parsed,
        videos: Array.isArray(parsed.videos) ? parsed.videos : base.videos,
        ads: { ...base.ads, ...(parsed.ads || {}) }
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function computeLivePosition(state, nowMs = Date.now()) {
    if (!state.videos || !state.videos.length) return { video: null, index: 0, offsetSec: 0 };
    const anchor = Number(state.streamAnchorTimestamp || nowMs);
    const elapsedSec = Math.max(0, Math.floor((nowMs - anchor) / 1000));
    const totalCycleSec = state.videos.reduce((s, v) => s + Math.max(10, Number(v.durationSec || 180)), 0);
    let rem = elapsedSec % totalCycleSec;
    for (let i = 0; i < state.videos.length; i++) {
      const dur = Math.max(10, Number(state.videos[i].durationSec || 180));
      if (rem < dur) return { video: state.videos[i], index: i, offsetSec: rem };
      rem -= dur;
    }
    return { video: state.videos[0], index: 0, offsetSec: 0 };
  }

  function publishNow(state) {
    const nextState = { ...state, published: true, lastPublishedAt: Date.now() };
    saveState(nextState);
    window.dispatchEvent(new CustomEvent('carre2:published', { detail: nextState }));
    return nextState;
  }

  window.RoiCarre2 = { STORAGE_KEY, loadState, saveState, computeLivePosition, publishNow };
})();
