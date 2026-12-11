const emojiBtn = document.getElementById('roi-floating-emoji');
const infoSheet = document.getElementById('roi-info-sheet');
const closeBtn = document.getElementById('roi-close-sheet');

if (emojiBtn && infoSheet && closeBtn) {
  let isDragging = false;
  let hasMoved = false;
  let offsetX = 0;
  let offsetY = 0;

  emojiBtn.addEventListener('pointerdown', (e) => {
    isDragging = true;
    hasMoved = false;
    const rect = emojiBtn.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    emojiBtn.setPointerCapture(e.pointerId);
  });

  emojiBtn.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    hasMoved = true;

    const maxX = window.innerWidth - emojiBtn.offsetWidth;
    const maxY = window.innerHeight - emojiBtn.offsetHeight;

    let nextLeft = e.clientX - offsetX;
    let nextTop = e.clientY - offsetY;

    nextLeft = Math.max(8, Math.min(nextLeft, maxX - 8));
    nextTop = Math.max(8, Math.min(nextTop, maxY - 8));

    emojiBtn.style.left = `${nextLeft}px`;
    emojiBtn.style.top = `${nextTop}px`;
    emojiBtn.style.right = 'auto';
    emojiBtn.style.bottom = 'auto';
  });

  emojiBtn.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    emojiBtn.releasePointerCapture(e.pointerId);

    if (!hasMoved) {
      const willOpen = !infoSheet.classList.contains('open');
      infoSheet.classList.toggle('open', willOpen);
      infoSheet.setAttribute('aria-hidden', String(!willOpen));
    }
  });

  closeBtn.addEventListener('click', () => {
    infoSheet.classList.remove('open');
    infoSheet.setAttribute('aria-hidden', 'true');
  });
}
