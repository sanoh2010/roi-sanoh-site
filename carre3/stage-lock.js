(function(){
  const PANELS = ["panel-stats","panel-events","panel-carres","stage-panel"];
  let lastKey = "";

  function isAdmin(){
    return /admin/i.test(location.pathname) || /admin/i.test(location.href) || Boolean(document.querySelector("[data-admin], .admin-panel, #adminPanel"));
  }

  function findTopStage(){
    return document.getElementById("top-stage") || document.querySelector("[data-top-stage], .top-stage");
  }

  function lockStage(){
    if(isAdmin()){
      if(lastKey !== "admin") lastKey = "admin";
      return;
    }
    const stage = findTopStage();
    if(!stage) return;

    const visiblePanels = PANELS
      .map(id => document.getElementById(id))
      .filter(el => el && el.offsetParent !== null && getComputedStyle(el).display !== "none");

    if(!visiblePanels.length){
      if(lastKey !== "empty"){
        for(const ch of Array.from(stage.children || [])){
          if(ch.style.display === "none") ch.style.display = "";
        }
        lastKey = "empty";
      }
      return;
    }

    const key = stage.id + "|" + visiblePanels.map(p => p.id).join(",");
    if(key === lastKey) return;
    lastKey = key;

    for(const ch of Array.from(stage.children || [])){
      const shouldShow = visiblePanels.includes(ch);
      const targetDisplay = shouldShow ? "" : "none";
      if(ch.style.display !== targetDisplay) ch.style.display = targetDisplay;
    }

    stage.style.setProperty("overflow-anchor", "none", "important");
    for(const p of visiblePanels){
      p.style.setProperty("overflow-anchor", "none", "important");
    }
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", lockStage, { once: true });
  } else {
    lockStage();
  }
  setInterval(lockStage, 5000);
})();
