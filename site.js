(() => {
  const content = window.ATLAS_CONTENT;
  const tabs = Array.from(document.querySelectorAll('[data-world]'));
  const panel = document.querySelector('#world-panel');
  const worldName = document.querySelector('[data-world-name]');
  const artifactTitle = document.querySelector('[data-artifact-title]');
  const artifactText = document.querySelector('[data-artifact-text]');
  const nextArtifact = document.querySelector('[data-artifact-next]');
  const atlasArt = document.querySelector('[data-atlas-art]');
  const shown = new Set();
  const entries = tabs.flatMap((tab) => content.artifacts[tab.dataset.world].map((artifact) => ({ tab, artifact })));

  function showArtifact(tab, artifact) {
    worldName.textContent = tab.textContent.trim();
    artifactTitle.textContent = artifact?.title ?? 'أثر من الأطلس';
    artifactText.textContent = artifact?.text ?? 'تُضاف الآثار في المرحلة التالية.';
    artifactText.classList.toggle('pending', !artifact);
    if (artifact) shown.add(artifact);
    nextArtifact.disabled = !entries.some((entry) => !shown.has(entry.artifact));
  }

  function showWorld(tab, artifact = content.artifacts[tab.dataset.world][0]) {
    for (const item of tabs) {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tab.id);
    const art = content.worldArt[tab.dataset.world];
    atlasArt.alt = art.alt;
    atlasArt.src = art.src;
    showArtifact(tab, artifact);
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => showWorld(tab));
    tab.addEventListener('keydown', (event) => {
      const index = tabs.indexOf(tab);
      const targets = {
        ArrowLeft: (index + 1) % tabs.length,
        ArrowRight: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!(event.key in targets)) return;
      event.preventDefault();
      const target = tabs[targets[event.key]];
      target.focus();
      showWorld(target);
    });
  }

  nextArtifact.addEventListener('click', () => {
    const available = entries.filter((entry) => !shown.has(entry.artifact));
    const selection = available[Math.floor(Math.random() * available.length)];
    if (selection) showWorld(selection.tab, selection.artifact);
  });

  if (content.amazonUrl) {
    for (const link of document.querySelectorAll('[data-amazon]')) {
      link.href = content.amazonUrl;
      link.removeAttribute('aria-disabled');
    }
    document.querySelector('[data-link-status]').hidden = true;
  }

  const cover = document.querySelector('[data-cover]');
  cover.decode().catch(() => { cover.hidden = true; });

  for (const [source, target, className] of [
    ['./worlds.png', document.querySelector('[data-hero]'), 'has-art'],
    ['./art-direction.png', document.body, 'art-ready'],
  ]) {
    const image = new Image();
    image.src = source;
    image.decode().then(() => target.classList.add(className)).catch(() => {});
  }

  showWorld(tabs[0]);
})();
