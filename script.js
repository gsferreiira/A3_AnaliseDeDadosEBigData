(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const counter = document.getElementById('counter');
  const progressBar = document.getElementById('progressBar');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const helpBtn = document.getElementById('helpBtn');
  const helpDialog = document.getElementById('helpDialog');
  const closeDialog = helpDialog.querySelector('.dialog-close');
  let current = Math.max(0, Math.min(slides.length - 1, Number(location.hash.slice(1)) - 1 || 0));
  let wheelLocked = false;
  let touchStartX = 0;
  let touchStartY = 0;

  const pad = value => String(value).padStart(2, '0');

  function render(next, direction = 1) {
    next = Math.max(0, Math.min(slides.length - 1, next));
    if (next === current && slides[current].classList.contains('is-active')) return;
    slides.forEach((slide, index) => {
      const wasCurrent = slide.classList.contains('is-active');
      slide.classList.toggle('was-active', wasCurrent && index !== next);
      slide.classList.toggle('is-active', index === next);
      slide.setAttribute('aria-hidden', index === next ? 'false' : 'true');
      slide.style.setProperty('--direction', direction);
      if (!wasCurrent) slide.classList.remove('was-active');
    });
    current = next;
    counter.textContent = `${pad(current + 1)} / ${pad(slides.length)}`;
    progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;
    location.hash = String(current + 1);
    document.title = `${slides[current].dataset.title} — A3 Pokémon`;
    window.setTimeout(() => slides.forEach((s, i) => { if (i !== current) s.classList.remove('was-active'); }), 720);
  }

  const go = delta => render(current + delta, delta);
  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  fullscreenBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    fullscreenBtn.querySelector('span:last-child').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
  });

  function openHelp() { if (!helpDialog.open) helpDialog.showModal(); }
  helpBtn.addEventListener('click', openHelp);
  closeDialog.addEventListener('click', () => helpDialog.close());
  helpDialog.addEventListener('click', event => { if (event.target === helpDialog) helpDialog.close(); });

  document.addEventListener('keydown', event => {
    if (helpDialog.open && event.key !== '?') return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); go(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) { event.preventDefault(); go(-1); }
    else if (event.key === 'Home') { event.preventDefault(); render(0, -1); }
    else if (event.key === 'End') { event.preventDefault(); render(slides.length - 1, 1); }
    else if (event.key.toLowerCase() === 'f') toggleFullscreen();
    else if (event.key === '?') openHelp();
  });

  document.addEventListener('wheel', event => {
    if (wheelLocked || Math.abs(event.deltaY) < 20) return;
    wheelLocked = true;
    go(event.deltaY > 0 ? 1 : -1);
    window.setTimeout(() => { wheelLocked = false; }, 750);
  }, { passive: true });

  document.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].screenX;
    touchStartY = event.changedTouches[0].screenY;
  }, { passive: true });

  document.addEventListener('touchend', event => {
    const dx = event.changedTouches[0].screenX - touchStartX;
    const dy = event.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('hashchange', () => {
    const target = Number(location.hash.slice(1)) - 1;
    if (Number.isInteger(target) && target !== current) render(target, target > current ? 1 : -1);
  });

  slides.forEach(slide => slide.classList.remove('is-active'));
  current = -1;
  render(Math.max(0, Number(location.hash.slice(1)) - 1 || 0));
})();
