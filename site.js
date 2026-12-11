(() => {
  const content = window.ATLAS_CONTENT;
  for (const link of document.querySelectorAll('[data-amazon]')) link.href = content.amazonUrl;

  const countdowns = document.querySelectorAll('[data-countdown]');
  function tick() {
    for (const box of countdowns) {
      const remaining = Math.max(0, Date.parse(box.dataset.deadline) - Date.now());
      const s = Math.floor(remaining / 1000);
      if (!s) { box.textContent = 'انتهى العدّ التمهيدي؛ تحقق من إتاحة الرواية على أمازون.'; continue; }
      const parts = [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60];
      box.textContent = parts.map(x => String(x).padStart(2, '0')).join(' : ');
    }
  }
  if (countdowns.length) { tick(); setInterval(tick, 1000); }

  const dialog = document.querySelector('#world-dialog');
  const title = document.querySelector('[data-dialog-title]');
  const note = document.querySelector('[data-dialog-note]');
  const photo = document.querySelector('[data-dialog-photo]');
  let returnFocus;
  function openWorld(key, trigger) {
    const world = content.worlds[key];
    if (!world || !dialog) return;
    returnFocus = trigger;
    title.textContent = world.title;
    note.textContent = world.note;
    photo.src = world.src;
    photo.srcset = world.srcset;
    photo.sizes = '(max-width: 600px) 90vw, 620px';
    photo.alt = world.alt;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  document.querySelectorAll('[data-open-world]').forEach(button => button.addEventListener('click', () => openWorld(button.dataset.openWorld, button)));
  dialog?.addEventListener('close', () => returnFocus?.focus());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  const launch = document.querySelector('[data-launch]');
  launch?.addEventListener('click', () => {
    document.querySelector('#portal')?.classList.add('launched');
    document.querySelector('#destinations')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    document.querySelector('[data-open-world]')?.focus({preventScroll: true});
  });
})();
