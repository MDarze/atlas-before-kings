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

  const projectArt = new Image();
  projectArt.src = './art-direction.png';
  projectArt.decode().then(() => document.body.classList.add('art-ready')).catch(() => {});

  const mapYear = document.querySelector('#map-year');
  const mapYearLabel = document.querySelector('[data-map-year]');
  const yearStops = document.querySelectorAll('[data-map-year-stop]');
  const mapPreview = document.querySelector('#map-preview');
  const mapTitle = mapPreview.querySelector('[data-map-title]');
  const mapDate = mapPreview.querySelector('[data-map-date]');
  const mapPhoto = mapPreview.querySelector('[data-map-photo]');
  const numbers = new Intl.NumberFormat('ar-EG');

  function formatYear(year) {
    if (year === 0) return 'بداية التقويم الميلادي';
    const digits = numbers.format(Math.abs(year));
    return year < 0 ? digits + ' قبل الميلاد' : digits + ' م';
  }

  function updateMapYear() {
    const label = formatYear(mapYear.valueAsNumber);
    mapYearLabel.value = label;
    mapYear.setAttribute('aria-valuetext', label);
    for (const stop of yearStops) {
      stop.setAttribute('aria-pressed', String(stop.dataset.mapYearStop === mapYear.value));
    }
  }

  mapYear.addEventListener('input', updateMapYear);
  for (const stop of yearStops) {
    stop.addEventListener('click', () => {
      mapYear.value = stop.dataset.mapYearStop;
      updateMapYear();
    });
  }

  for (const card of document.querySelectorAll('[data-map-world]')) {
    card.addEventListener('click', () => {
      const world = content.mapWorlds[card.dataset.mapWorld];
      const year = mapYear.valueAsNumber;
      const snapshot = world.snapshots.reduce((nearest, item) =>
        Math.abs(item.year - year) < Math.abs(nearest.year - year) ? item : nearest
      );
      mapTitle.textContent = world.title;
      if (snapshot.year === null) {
        mapDate.textContent = 'زمن اللقطة غير محدد';
      } else {
        const date = snapshot.era ?? formatYear(snapshot.year);
        mapDate.textContent = snapshot.year === year ? date : 'أقرب لقطة متاحة · ' + date;
      }
      mapPhoto.alt = snapshot.alt;
      mapPhoto.src = snapshot.src;
      mapPreview.showModal();
    });
  }

  updateMapYear();
  showWorld(tabs[0]);
})();
