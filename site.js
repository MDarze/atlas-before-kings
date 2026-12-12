(() => {
  const content = window.ATLAS_CONTENT;
  for (const link of document.querySelectorAll('[data-amazon]')) link.href = content.amazonUrl;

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
