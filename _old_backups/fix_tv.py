with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

old_func = """  function playTvMedia(url, title) {
    const video = document.getElementById('tv-video-player');
    const source = document.getElementById('tv-video-source');
    const status = document.getElementById('tv-status');
    source.src = url;
    video.load();
    video.play().catch(() => {});
    status.textContent = "En lecture : " + title;
  }"""

new_func = """  function playTvMedia(url, title) {
    const video = document.getElementById('tv-video-player');
    const source = document.getElementById('tv-video-source');
    const status = document.getElementById('tv-status');
    video.pause();
    source.setAttribute('src', url);
    video.setAttribute('src', url);
    video.load();
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        status.textContent = "Lecture en cours : " + title;
      }).catch(() => {
        status.textContent = "Prêt : " + title + " (appuyez sur ▶ pour lancer)";
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('tv-video-player');
    if (video) {
      video.addEventListener('error', () => {
        document.getElementById('tv-status').textContent =
          "Source vidéo bloquée ou hors ligne. Ajoutez votre propre lien .mp4 dans l'Admin.";
      });
    }
  });"""

if old_func in html:
    html = html.replace(old_func, new_func)
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(html)
    print("OK: fonction playTvMedia mise a jour.")
else:
    print("INFO: bloc non trouve, verifiez index.html.")
