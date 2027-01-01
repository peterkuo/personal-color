'use strict';

(function initPersonalColor() {
  const el = id => document.getElementById(id);
  const STORAGE_KEY = 'personal-color.state.v1';
  const LANG_KEY = 'personal-color.language';
  const SCHEMA_VERSION = 1;

  // Global defensive recovery banner
  const errorBanner = el('errorBanner');
  function showRecoveryBanner() {
    if (errorBanner) errorBanner.hidden = false;
  }
  window.addEventListener('error', showRecoveryBanner);
  window.addEventListener('unhandledrejection', showRecoveryBanner);
  if (el('errReload')) el('errReload').onclick = () => history.go(0);
  if (el('errReset')) {
    el('errReset').onclick = () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(LANG_KEY);
      } catch {}
      history.go(0);
    };
  }

  // Safe browser storage helpers
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== SCHEMA_VERSION) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function saveState() {
    try {
      const payload = {
        schemaVersion: SCHEMA_VERSION,
        season: state.season,
        swatchIndex: state.swatchIndex,
        compareMode: state.compareMode,
        splitLeft: state.splitLeft,
        splitRight: state.splitRight,
        jewelry: state.jewelry,
        showGuide: state.showGuide,
        favorites: state.favorites.slice(0, 16),
        quizAnswers: state.quizAnswers,
        cardSeason: state.cardSeason,
        cardSeasonManual: state.cardSeasonManual,
        cardRatio: state.cardRatio,
        cardUseFavorites: state.cardUseFavorites,
        cardLabel: state.cardLabel.slice(0, 28)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }

  // Language state
  const languageSelect = el('language');
  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { langChoice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  languageSelect.add(new Option('', 'auto'));
  for (const [code, pack] of Object.entries(messages)) {
    languageSelect.add(new Option(pack.name, code));
  }

  const saved = loadState() || {};
  const validSeason = id => (SEASONS[id] ? id : 'spring');
  const validMode = m => (m === 'split' ? 'split' : 'single');
  const validJewel = j => (['none', 'gold', 'silver', 'both'].includes(j) ? j : 'none');

  const state = {
    tab: 'drape',
    source: 'sample', // 'sample' | 'camera' | 'frozen' | 'photo'
    season: validSeason(saved.season || 'spring'),
    swatchIndex: Number.isInteger(saved.swatchIndex) ? Math.max(0, Math.min(7, saved.swatchIndex)) : 1,
    compareMode: validMode(saved.compareMode),
    splitLeft: validSeason(saved.splitLeft || 'spring'),
    splitRight: validSeason(saved.splitRight || 'winter'),
    jewelry: validJewel(saved.jewelry),
    showGuide: typeof saved.showGuide === 'boolean' ? saved.showGuide : true,
    zoom: 1,
    brightness: 1,
    offsetX: 0,
    offsetY: 0,
    favorites: Array.isArray(saved.favorites) ? saved.favorites.filter(f => f && typeof f.hex === 'string') : [],
    undoFavBackup: null,
    quizAnswers: saved.quizAnswers && typeof saved.quizAnswers === 'object' ? { ...saved.quizAnswers } : {},
    cardSeason: validSeason(saved.cardSeason || 'spring'),
    cardSeasonManual: Boolean(saved.cardSeasonManual),
    cardRatio: saved.cardRatio === 'story' ? 'story' : 'post',
    cardIncludePhoto: false, // Always off by default for privacy
    cardUseFavorites: Boolean(saved.cardUseFavorites),
    cardLabel: typeof saved.cardLabel === 'string' ? saved.cardLabel.slice(0, 28) : ''
  };

  // Expose helper for site.js update guard
  window.isUpdateBlocked = () => state.source !== 'sample';

  // Media state (memory only, never persisted)
  const stageCanvas = el('stageCanvas');
  const stageCtx = stageCanvas.getContext('2d');
  const cardCanvas = el('cardCanvas');
  const cardCtx = cardCanvas.getContext('2d');
  const video = el('cameraVideo');
  let mediaStream = null;
  let rafId = 0;
  let uploadedImage = null;
  let frozenCanvas = null;
  let toastTimer = 0;

  function currentLang() {
    return langChoice || detectLanguage(navigator.languages, navigator.language);
  }
  function t() {
    return messages[currentLang()] || messages.en;
  }

  function showToast(text) {
    const node = el('toast');
    if (!node) return;
    node.textContent = text;
    node.hidden = false;
    if (typeof node.showPopover === 'function') {
      try { node.showPopover(); } catch {}
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (typeof node.hidePopover === 'function') {
        try { node.hidePopover(); } catch {}
      }
      node.hidden = true;
    }, 2000);
  }

  // Safely render simple **bold** rich text without innerHTML injection
  function renderBoldText(target, raw) {
    target.textContent = '';
    const parts = String(raw || '').split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const strong = document.createElement('strong');
        strong.textContent = part.slice(2, -2);
        target.appendChild(strong);
      } else {
        target.appendChild(document.createTextNode(part));
      }
    }
  }

  function renderVersion() {
    if (el('version')) el('version').textContent = RELEASE;
    if (el('activeVersion')) el('activeVersion').textContent = RELEASE + ' · Beta';
  }

  function translate() {
    const code = currentLang();
    const pack = t();
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    document.title = pack.appTitle;
    languageSelect.options[0].textContent = pack.auto;
    languageSelect.value = langChoice || 'auto';

    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (pack[key] !== undefined) node.textContent = pack[key];
    }
    for (const node of document.querySelectorAll('[data-rich]')) {
      const key = node.dataset.rich;
      if (pack[key] !== undefined) renderBoldText(node, pack[key]);
    }
    for (const node of document.querySelectorAll('[data-placeholder]')) {
      const key = node.dataset.placeholder;
      if (pack[key] !== undefined) node.placeholder = pack[key];
    }

    el('language').setAttribute('aria-label', pack.language);
    el('help').setAttribute('aria-label', pack.help);
    el('close').setAttribute('aria-label', pack.close);
    el('shareTop').setAttribute('aria-label', pack.shareBtn);
    el('btnPrevSwatch').setAttribute('aria-label', pack.prevSwatch);
    el('btnNextSwatch').setAttribute('aria-label', pack.nextSwatch);
    const moreApps = document.querySelector('.more-apps-link');
    if (moreApps) moreApps.setAttribute('aria-label', pack.moreAppsAria);

    // Populate dynamic controls
    populateSeasonSelectors();
    renderSeasonGrid();
    renderSwatchGrid();
    renderFavorites();
    renderQuiz();
    updateSourceButtons();
    renderCard();
    drawStageFrame();
  }

  languageSelect.onchange = () => {
    langChoice = matchLanguage(languageSelect.value);
    try {
      if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => {
    if (!langChoice) translate();
  });

  // Help dialog & keyboard shortcuts
  const dialog = document.querySelector('dialog');
  el('help').onclick = () => dialog.showModal();
  document.addEventListener('keydown', event => {
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (event.key === '?' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (!dialog.open) dialog.showModal();
    } else if (event.key === 'Escape' && dialog.open) {
      dialog.close();
    } else if (!typing && !dialog.open && state.tab === 'drape') {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepSwatch(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepSwatch(-1);
      }
    }
  });

  // Share button (R053: quiz/result app places Share in main header)
  async function shareUrl(messageText) {
    const url = location.protocol === 'file:' ? 'https://peterkuo.github.io/personal-color/' : location.href.split('#')[0];
    const pack = t();
    if (navigator.share) {
      try {
        await navigator.share({ title: pack.appTitle, text: messageText || pack.appSubtitle, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast(pack.shareCopied);
    } catch {
      showToast(pack.shareFailed);
    }
  }
  el('shareTop').onclick = () => shareUrl(t().appTitle + ' — ' + t().appSubtitle);

  // Tab switching
  const tabMap = {
    drape: { btn: el('tabDrape'), panel: el('panelDrape') },
    quiz: { btn: el('tabQuiz'), panel: el('panelQuiz') },
    card: { btn: el('tabCard'), panel: el('panelCard') }
  };
  function setTab(name) {
    if (!tabMap[name]) return;
    state.tab = name;
    for (const [k, obj] of Object.entries(tabMap)) {
      const active = k === name;
      obj.btn.classList.toggle('is-active', active);
      obj.btn.setAttribute('aria-selected', String(active));
      obj.panel.hidden = !active;
    }
    if (name === 'card') renderCard();
  }
  el('tabDrape').onclick = () => setTab('drape');
  el('tabQuiz').onclick = () => setTab('quiz');
  el('tabCard').onclick = () => setTab('card');

  // Populate season dropdowns (split compare + card season)
  function populateSeasonSelectors() {
    const lang = currentLang();
    const targets = [
      { node: el('selectSplitLeft'), value: state.splitLeft },
      { node: el('selectSplitRight'), value: state.splitRight },
      { node: el('cardSeasonSelect'), value: state.cardSeason }
    ];
    for (const { node, value } of targets) {
      node.textContent = '';
      for (const sId of SEASON_ORDER) {
        const s = SEASONS[sId];
        node.add(new Option(s[lang].name, sId));
      }
      node.value = value;
    }
  }

  el('selectSplitLeft').onchange = e => {
    state.splitLeft = validSeason(e.target.value);
    saveState();
    renderSwatchGrid();
    drawStageFrame();
  };
  el('selectSplitRight').onchange = e => {
    state.splitRight = validSeason(e.target.value);
    saveState();
    renderSwatchGrid();
    drawStageFrame();
  };
  el('btnSwapSplit').onclick = () => {
    const tmp = state.splitLeft;
    state.splitLeft = state.splitRight;
    state.splitRight = tmp;
    el('selectSplitLeft').value = state.splitLeft;
    el('selectSplitRight').value = state.splitRight;
    saveState();
    renderSwatchGrid();
    drawStageFrame();
  };

  // Single season grid
  function renderSeasonGrid() {
    const lang = currentLang();
    const container = el('singleSeasonRow');
    container.textContent = '';
    for (const sId of SEASON_ORDER) {
      const s = SEASONS[sId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'season-btn' + (state.season === sId ? ' is-active' : '');
      btn.style.setProperty('--season-accent', s.accent);
      btn.style.setProperty('--season-soft', s.accentSoft);
      btn.setAttribute('aria-pressed', String(state.season === sId));

      const title = document.createElement('strong');
      title.textContent = s[lang].name;
      const sub = document.createElement('small');
      sub.textContent = s[lang].short;
      const dots = document.createElement('span');
      dots.className = 'season-dots';
      for (const sw of s.swatches.slice(1, 5)) {
        const dot = document.createElement('i');
        dot.style.background = sw.hex;
        dots.appendChild(dot);
      }
      btn.append(title, sub, dots);
      btn.onclick = () => {
        state.season = sId;
        state.swatchIndex = Math.min(state.swatchIndex, s.swatches.length - 1);
        if (!state.cardSeasonManual) state.cardSeason = sId;
        saveState();
        renderSeasonGrid();
        renderSwatchGrid();
        el('cardSeasonSelect').value = state.cardSeason;
        drawStageFrame();
      };
      container.appendChild(btn);
    }
  }

  function currentSwatch() {
    const s = SEASONS[state.season];
    return s.swatches[state.swatchIndex] || s.swatches[0];
  }

  function currentSplitSwatches(index = state.swatchIndex) {
    const leftSeason = SEASONS[state.splitLeft];
    const rightSeason = SEASONS[state.splitRight];
    return {
      left: leftSeason.swatches[index] || leftSeason.swatches[0],
      right: rightSeason.swatches[index] || rightSeason.swatches[0]
    };
  }

  function isSwatchFavorited(swatch) {
    return state.favorites.some(f => f.id === swatch.id);
  }

  function renderSwatchGrid() {
    const lang = currentLang();
    const pack = t();
    const isSplit = state.compareMode === 'split';
    const season = SEASONS[state.season];
    const leftSeason = SEASONS[state.splitLeft];
    const rightSeason = SEASONS[state.splitRight];
    if (el('swatchHeading')) {
      el('swatchHeading').textContent = isSplit ? pack.swatchSplitHeading : pack.swatchHeading;
    }

    const grid = el('swatchGrid');
    grid.textContent = '';
    const count = season.swatches.length;
    for (let idx = 0; idx < count; idx++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-tile' + (idx === state.swatchIndex ? ' is-active' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === state.swatchIndex));
      const chip = document.createElement('span');
      chip.className = 'swatch-chip';
      const label = document.createElement('span');
      label.className = 'swatch-name';

      if (isSplit) {
        const lSw = leftSeason.swatches[idx] || leftSeason.swatches[0];
        const rSw = rightSeason.swatches[idx] || rightSeason.swatches[0];
        chip.style.background = `linear-gradient(90deg, ${lSw.hex} 50%, ${rSw.hex} 50%)`;
        label.textContent = `${lSw[lang]} / ${rSw[lang]}`;
      } else {
        const sw = season.swatches[idx];
        chip.style.background = sw.hex;
        label.textContent = sw[lang];
      }

      btn.append(chip, label);
      btn.onclick = () => {
        state.swatchIndex = idx;
        saveState();
        renderSwatchGrid();
        drawStageFrame();
      };
      grid.appendChild(btn);
    }

    el('btnFavorite').hidden = isSplit;
    if (isSplit) {
      const pair = currentSplitSwatches();
      el('seasonMetaBrief').textContent = `${leftSeason[lang].name}: ${pair.left[lang]} · ${rightSeason[lang].name}: ${pair.right[lang]}`;
    } else {
      const active = currentSwatch();
      const fav = isSwatchFavorited(active);
      el('favHeart').textContent = fav ? '♥' : '♡';
      el('favBtnText').textContent = fav ? pack.favoritedBtn : pack.favoriteBtn;
      el('btnFavorite').setAttribute('aria-pressed', String(fav));
      el('seasonMetaBrief').textContent = season[lang].bestBase;
    }
    updateReadout();
  }

  function updateReadout() {
    const lang = currentLang();
    if (state.compareMode === 'split') {
      const leftS = SEASONS[state.splitLeft];
      const rightS = SEASONS[state.splitRight];
      const { left, right } = currentSplitSwatches();
      el('readoutDot').style.background = `linear-gradient(90deg, ${left.hex} 50%, ${right.hex} 50%)`;
      el('readoutLabel').textContent = `${leftS[lang].name} vs ${rightS[lang].name}`;
      el('readoutHex').textContent = `${left.hex} / ${right.hex}`;
    } else {
      const season = SEASONS[state.season];
      const sw = currentSwatch();
      el('readoutDot').style.background = sw.hex;
      el('readoutLabel').textContent = `${season[lang].name} · ${sw[lang]}`;
      el('readoutHex').textContent = sw.hex;
    }
  }

  el('swatchReadout').onclick = async () => {
    const lang = currentLang();
    if (state.compareMode === 'split') {
      const leftS = SEASONS[state.splitLeft];
      const rightS = SEASONS[state.splitRight];
      const { left, right } = currentSplitSwatches();
      const text = `${leftS[lang].name} ${left.hex} (${left[lang]}) vs ${rightS[lang].name} ${right.hex} (${right[lang]})`;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`${t().copyHex}: ${left.hex} / ${right.hex}`);
      } catch {
        showToast(`${left.hex} / ${right.hex}`);
      }
      return;
    }
    const sw = currentSwatch();
    const text = `${sw.hex} (${sw[lang]})`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${t().copyHex}: ${sw.hex}`);
    } catch {
      showToast(text);
    }
  };

  function stepSwatch(delta) {
    const list = SEASONS[state.season].swatches;
    state.swatchIndex = (state.swatchIndex + delta + list.length) % list.length;
    saveState();
    renderSwatchGrid();
    drawStageFrame();
  }
  el('btnPrevSwatch').onclick = () => stepSwatch(-1);
  el('btnNextSwatch').onclick = () => stepSwatch(1);

  // Favorites management with Undo
  el('btnFavorite').onclick = () => {
    const sw = currentSwatch();
    const idx = state.favorites.findIndex(f => f.id === sw.id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
    } else {
      state.favorites.push({ id: sw.id, season: state.season, hex: sw.hex, en: sw.en, 'zh-TW': sw['zh-TW'] });
    }
    state.undoFavBackup = null;
    el('btnUndoFav').hidden = true;
    saveState();
    renderSwatchGrid();
    renderFavorites();
  };

  function syncCardFavoritesToggle() {
    const wrap = el('cardFavToggleWrap');
    const chk = el('chkCardFavorites');
    if (!wrap || !chk) return;
    const count = state.favorites.length;
    wrap.hidden = count === 0;
    chk.checked = count > 0 && state.cardUseFavorites;
    if (el('cardFavLabel')) {
      el('cardFavLabel').textContent = count > 0
        ? `${t().cardUseFavorites} (${count})`
        : t().cardUseFavorites;
    }
  }

  function renderFavorites() {
    const lang = currentLang();
    const strip = el('favoritesStrip');
    strip.textContent = '';
    el('btnClearFavs').hidden = state.favorites.length === 0;
    syncCardFavoritesToggle();
    if (!state.favorites.length) {
      const p = document.createElement('p');
      p.className = 'fav-empty';
      p.textContent = t().favoritesEmpty;
      strip.appendChild(p);
      if (state.tab === 'card') renderCard();
      return;
    }
    for (const item of state.favorites) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'fav-pill';
      const dot = document.createElement('i');
      dot.style.background = item.hex;
      const txt = document.createElement('span');
      txt.textContent = item[lang] || item.en;
      pill.append(dot, txt);
      pill.onclick = () => {
        const sId = validSeason(item.season);
        state.season = sId;
        const foundIdx = SEASONS[sId].swatches.findIndex(sw => sw.id === item.id);
        if (foundIdx >= 0) state.swatchIndex = foundIdx;
        if (state.compareMode === 'split') setCompareMode('single');
        saveState();
        renderSeasonGrid();
        renderSwatchGrid();
        drawStageFrame();
      };
      strip.appendChild(pill);
    }
    if (state.tab === 'card') renderCard();
  }

  el('btnClearFavs').onclick = () => {
    state.undoFavBackup = [...state.favorites];
    state.favorites = [];
    el('btnUndoFav').hidden = false;
    saveState();
    renderSwatchGrid();
    renderFavorites();
    showToast(t().favoritesCleared);
  };
  el('btnUndoFav').onclick = () => {
    if (!state.undoFavBackup) return;
    state.favorites = [...state.undoFavBackup];
    state.undoFavBackup = null;
    el('btnUndoFav').hidden = true;
    saveState();
    renderSwatchGrid();
    renderFavorites();
    showToast(t().favoritesRestored);
  };

  // Compare mode toggle
  function setCompareMode(mode) {
    state.compareMode = validMode(mode);
    const split = state.compareMode === 'split';
    el('modeSingle').classList.toggle('is-active', !split);
    el('modeSplit').classList.toggle('is-active', split);
    el('singleSeasonRow').hidden = split;
    el('splitSeasonRow').hidden = !split;
    el('btnSwapSplit').hidden = !split;
    renderSwatchGrid();
    saveState();
    drawStageFrame();
  }
  el('modeSingle').onclick = () => setCompareMode('single');
  el('modeSplit').onclick = () => setCompareMode('split');

  // Jewelry check toggle
  function syncJewelryButtons() {
    for (const btn of document.querySelectorAll('.jewel-btn')) {
      const active = btn.dataset.jewel === state.jewelry;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }
  for (const btn of document.querySelectorAll('.jewel-btn')) {
    btn.onclick = () => {
      state.jewelry = validJewel(btn.dataset.jewel);
      syncJewelryButtons();
      saveState();
      drawStageFrame();
    };
  }

  // Adjustment drawer
  el('btnAdjustToggle').onclick = () => {
    const drawer = el('adjustDrawer');
    const opening = drawer.hidden;
    drawer.hidden = !opening;
    el('btnAdjustToggle').setAttribute('aria-expanded', String(opening));
  };
  el('sliderZoom').oninput = e => { state.zoom = Number(e.target.value); drawStageFrame(); if (state.tab === 'card' && state.cardIncludePhoto) renderCard(); };
  el('sliderLight').oninput = e => { state.brightness = Number(e.target.value); drawStageFrame(); if (state.tab === 'card' && state.cardIncludePhoto) renderCard(); };
  el('chkGuide').onchange = e => { state.showGuide = e.target.checked; saveState(); drawStageFrame(); };
  el('btnResetFit').onclick = () => {
    state.zoom = 1;
    state.brightness = 1;
    state.offsetX = 0;
    state.offsetY = 0;
    el('sliderZoom').value = '1';
    el('sliderLight').value = '1';
    drawStageFrame();
    if (state.tab === 'card' && state.cardIncludePhoto) renderCard();
  };

  // Camera & local photo controls
  function stopCamera() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (mediaStream) {
      for (const track of mediaStream.getTracks()) track.stop();
      mediaStream = null;
    }
    video.srcObject = null;
  }

  function showCamNotice(msg) {
    const node = el('camNotice');
    if (!msg) {
      node.hidden = true;
      node.textContent = '';
    } else {
      node.textContent = msg;
      node.hidden = false;
    }
  }

  function updateSourceButtons() {
    const pack = t();
    el('btnSample').classList.toggle('is-active', state.source === 'sample');
    el('btnCamera').classList.toggle('is-active', state.source === 'camera' || state.source === 'frozen');
    el('btnCamera').textContent = (state.source === 'camera' || state.source === 'frozen') ? pack.srcStopCam : pack.srcCamera;
    el('btnFreeze').hidden = state.source !== 'camera' && state.source !== 'frozen';
    el('btnFreeze').textContent = state.source === 'frozen' ? pack.srcUnfreeze : pack.srcFreeze;
    el('btnPhoto').classList.toggle('is-active', state.source === 'photo');

    const badgeMap = {
      sample: pack.sampleBadge,
      camera: pack.liveBadge,
      frozen: pack.frozenBadge,
      photo: pack.photoBadge
    };
    el('sourceBadge').textContent = badgeMap[state.source] || pack.sampleBadge;
  }

  function startCameraLoop() {
    function tick() {
      if (state.source === 'camera' && mediaStream) {
        drawStageFrame();
        rafId = requestAnimationFrame(tick);
      }
    }
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  async function startCamera() {
    const pack = t();
    showCamNotice('');
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      showCamNotice(pack.camErrorHttps);
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1080 }, height: { ideal: 1080 } },
        audio: false
      });
      mediaStream = stream;
      video.srcObject = stream;
      await video.play();
      state.source = 'camera';
      frozenCanvas = null;
      updateSourceButtons();
      startCameraLoop();
    } catch (err) {
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        showCamNotice(pack.camErrorDenied);
      } else {
        showCamNotice(pack.camErrorNone);
      }
    }
  }

  el('btnSample').onclick = () => {
    stopCamera();
    showCamNotice('');
    state.source = 'sample';
    uploadedImage = null;
    frozenCanvas = null;
    updateSourceButtons();
    drawStageFrame();
    if (state.tab === 'card' && state.cardIncludePhoto) renderCard();
  };

  el('btnCamera').onclick = () => {
    if (state.source === 'camera' || state.source === 'frozen') {
      stopCamera();
      showCamNotice('');
      state.source = uploadedImage ? 'photo' : 'sample';
      frozenCanvas = null;
      updateSourceButtons();
      drawStageFrame();
    } else {
      startCamera();
    }
  };

  el('btnFreeze').onclick = () => {
    if (state.source === 'camera' && video.videoWidth > 0) {
      const c = document.createElement('canvas');
      c.width = video.videoWidth;
      c.height = video.videoHeight;
      const cx = c.getContext('2d');
      cx.translate(c.width, 0);
      cx.scale(-1, 1);
      cx.drawImage(video, 0, 0, c.width, c.height);
      frozenCanvas = c;
      state.source = 'frozen';
      cancelAnimationFrame(rafId);
      rafId = 0;
      updateSourceButtons();
      drawStageFrame();
      if (state.tab === 'card' && state.cardIncludePhoto) renderCard();
    } else if (state.source === 'frozen') {
      state.source = 'camera';
      frozenCanvas = null;
      updateSourceButtons();
      startCameraLoop();
    }
  };

  function handlePhotoFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    stopCamera();
    showCamNotice('');
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        uploadedImage = img;
        frozenCanvas = null;
        state.source = 'photo';
        state.zoom = 1;
        state.offsetX = 0;
        state.offsetY = 0;
        el('sliderZoom').value = '1';
        updateSourceButtons();
        drawStageFrame();
        if (state.tab === 'card' && state.cardIncludePhoto) renderCard();
      };
      img.setAttribute('src', String(ev.target.result));
    };
    reader.readAsDataURL(file);
  }

  el('btnPhoto').onclick = () => el('photoInput').click();
  el('photoInput').onchange = e => {
    handlePhotoFile(e.target.files?.[0]);
    e.target.value = '';
  };

  // Drag & drop photo onto stage frame
  const stageFrame = el('stageFrame');
  ['dragenter', 'dragover'].forEach(evt => {
    stageFrame.addEventListener(evt, e => {
      e.preventDefault();
      stageFrame.classList.add('is-dragover');
      el('dropOverlay').hidden = false;
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    stageFrame.addEventListener(evt, e => {
      e.preventDefault();
      if (evt === 'drop' || !stageFrame.contains(e.relatedTarget)) {
        stageFrame.classList.remove('is-dragover');
        el('dropOverlay').hidden = true;
      }
    });
  });
  stageFrame.addEventListener('drop', e => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handlePhotoFile(file);
  });

  // Pointer drag to center face
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startOffX = 0;
  let startOffY = 0;
  stageFrame.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startOffX = state.offsetX;
    startOffY = state.offsetY;
    stageFrame.setPointerCapture(e.pointerId);
  });
  stageFrame.addEventListener('pointermove', e => {
    if (!dragging) return;
    const rect = stageFrame.getBoundingClientRect();
    state.offsetX = Math.max(-0.4, Math.min(0.4, startOffX + (e.clientX - dragStartX) / Math.max(1, rect.width)));
    state.offsetY = Math.max(-0.35, Math.min(0.35, startOffY + (e.clientY - dragStartY) / Math.max(1, rect.height)));
    drawStageFrame();
  });
  stageFrame.addEventListener('pointerup', () => { dragging = false; });
  stageFrame.addEventListener('pointercancel', () => { dragging = false; });

  // Built-in artistic neutral portrait sample (rendered on canvas)
  function drawSamplePortrait(ctx, w, h) {
    // Soft studio neutral warm-beige backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#F1ECE4');
    bg.addColorStop(0.55, '#E7E0D5');
    bg.addColorStop(1, '#DBD2C5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft window light halo behind head
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.36, w * 0.05, w * 0.5, h * 0.36, w * 0.45);
    halo.addColorStop(0, 'rgba(255, 252, 245, 0.72)');
    halo.addColorStop(1, 'rgba(255, 252, 245, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.42;
    const s = Math.min(w, h) / 900;

    // Hair back silhouette (neutral soft espresso)
    ctx.fillStyle = '#3B302C';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 18 * s, 210 * s, 255 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 208 * s, cy - 5 * s);
    ctx.quadraticCurveTo(cx - 235 * s, cy + 210 * s, cx - 195 * s, cy + 315 * s);
    ctx.lineTo(cx + 195 * s, cy + 315 * s);
    ctx.quadraticCurveTo(cx + 235 * s, cy + 210 * s, cx + 208 * s, cy - 5 * s);
    ctx.closePath();
    ctx.fill();

    // Shoulders & neck base (neutral balanced skin tone so warm/cool drapes clearly shift perception)
    const neckGrad = ctx.createLinearGradient(cx, cy + 160 * s, cx, cy + 430 * s);
    neckGrad.addColorStop(0, '#D4AE97');
    neckGrad.addColorStop(0.28, '#E3C3AE');
    neckGrad.addColorStop(1, '#D7B39C');
    ctx.fillStyle = neckGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 62 * s, cy + 165 * s);
    ctx.lineTo(cx - 66 * s, cy + 255 * s);
    ctx.quadraticCurveTo(cx - 185 * s, cy + 295 * s, cx - 260 * s, cy + 420 * s);
    ctx.lineTo(cx + 260 * s, cy + 420 * s);
    ctx.quadraticCurveTo(cx + 185 * s, cy + 295 * s, cx + 66 * s, cy + 255 * s);
    ctx.lineTo(cx + 62 * s, cy + 165 * s);
    ctx.closePath();
    ctx.fill();

    // Subtle clavicle shadows
    ctx.strokeStyle = 'rgba(155, 112, 92, 0.24)';
    ctx.lineWidth = 4 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 28 * s, cy + 305 * s);
    ctx.quadraticCurveTo(cx - 95 * s, cy + 312 * s, cx - 155 * s, cy + 292 * s);
    ctx.moveTo(cx + 28 * s, cy + 305 * s);
    ctx.quadraticCurveTo(cx + 95 * s, cy + 312 * s, cx + 155 * s, cy + 292 * s);
    ctx.stroke();

    // Ears
    ctx.fillStyle = '#E0BDA7';
    ctx.beginPath();
    ctx.ellipse(cx - 148 * s, cy + 8 * s, 22 * s, 40 * s, -0.1, 0, Math.PI * 2);
    ctx.ellipse(cx + 148 * s, cy + 8 * s, 22 * s, 40 * s, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Chin shadow on neck
    ctx.fillStyle = 'rgba(148, 102, 82, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 195 * s, 68 * s, 32 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Face oval with gentle 3D daylight modeling
    const faceGrad = ctx.createRadialGradient(cx - 16 * s, cy - 26 * s, 18 * s, cx, cy + 6 * s, 195 * s);
    faceGrad.addColorStop(0, '#F0D7C5');
    faceGrad.addColorStop(0.58, '#E6C6B0');
    faceGrad.addColorStop(1, '#D6AE96');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 178 * s);
    ctx.bezierCurveTo(cx + 128 * s, cy - 178 * s, cx + 152 * s, cy - 68 * s, cx + 144 * s, cy + 28 * s);
    ctx.bezierCurveTo(cx + 132 * s, cy + 122 * s, cx + 68 * s, cy + 188 * s, cx, cy + 192 * s);
    ctx.bezierCurveTo(cx - 68 * s, cy + 188 * s, cx - 132 * s, cy + 122 * s, cx - 144 * s, cy + 28 * s);
    ctx.bezierCurveTo(cx - 152 * s, cy - 68 * s, cx - 128 * s, cy - 178 * s, cx, cy - 178 * s);
    ctx.closePath();
    ctx.fill();

    // Very soft neutral cheek blush so undertone shift stays natural
    for (const side of [-1, 1]) {
      const blush = ctx.createRadialGradient(cx + side * 78 * s, cy + 38 * s, 4 * s, cx + side * 78 * s, cy + 38 * s, 46 * s);
      blush.addColorStop(0, 'rgba(205, 134, 122, 0.22)');
      blush.addColorStop(1, 'rgba(205, 134, 122, 0)');
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.arc(cx + side * 78 * s, cy + 38 * s, 46 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft side-swept hair bangs
    ctx.fillStyle = '#3B302C';
    ctx.beginPath();
    ctx.moveTo(cx - 158 * s, cy - 12 * s);
    ctx.quadraticCurveTo(cx - 142 * s, cy - 165 * s, cx - 12 * s, cy - 186 * s);
    ctx.quadraticCurveTo(cx - 38 * s, cy - 95 * s, cx - 128 * s, cy - 18 * s);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 158 * s, cy - 12 * s);
    ctx.quadraticCurveTo(cx + 145 * s, cy - 165 * s, cx + 10 * s, cy - 188 * s);
    ctx.quadraticCurveTo(cx + 42 * s, cy - 102 * s, cx + 128 * s, cy - 16 * s);
    ctx.closePath();
    ctx.fill();

    // Hair sheen highlight
    ctx.strokeStyle = 'rgba(255, 240, 224, 0.14)';
    ctx.lineWidth = 10 * s;
    ctx.beginPath();
    ctx.arc(cx, cy - 35 * s, 165 * s, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.stroke();

    // Eyebrows
    ctx.strokeStyle = '#4A3A33';
    ctx.lineWidth = 8.5 * s;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 28 * s, cy - 42 * s);
      ctx.quadraticCurveTo(cx + side * 66 * s, cy - 56 * s, cx + side * 102 * s, cy - 39 * s);
      ctx.stroke();
    }

    // Eyes (calm natural gaze)
    for (const side of [-1, 1]) {
      const ex = cx + side * 60 * s;
      const ey = cy - 4 * s;
      // Upper crease
      ctx.strokeStyle = 'rgba(130, 88, 70, 0.28)';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.moveTo(ex - 26 * s, ey - 14 * s);
      ctx.quadraticCurveTo(ex, ey - 24 * s, ex + 26 * s, ey - 12 * s);
      ctx.stroke();

      // Sclera
      ctx.fillStyle = '#F7F3EF';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 24 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Neutral espresso iris
      const iris = ctx.createRadialGradient(ex, ey, 2 * s, ex, ey, 12 * s);
      iris.addColorStop(0, '#1D1817');
      iris.addColorStop(0.55, '#4A3730');
      iris.addColorStop(1, '#31231E');
      ctx.fillStyle = iris;
      ctx.beginPath();
      ctx.arc(ex, ey, 11.5 * s, 0, Math.PI * 2);
      ctx.fill();

      // Catchlight dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(ex - 4 * s, ey - 4 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();

      // Upper lash line
      ctx.strokeStyle = '#2B211E';
      ctx.lineWidth = 4.6 * s;
      ctx.beginPath();
      ctx.moveTo(ex - 27 * s, ey + 1 * s);
      ctx.quadraticCurveTo(ex, ey - 17 * s, ex + 27 * s, ey + 2 * s);
      ctx.stroke();
    }

    // Nose bridge & soft tip
    ctx.fillStyle = 'rgba(255, 246, 236, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx - 2 * s, cy + 28 * s, 7 * s, 44 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 102, 82, 0.34)';
    ctx.lineWidth = 3.2 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 18 * s, cy + 68 * s);
    ctx.quadraticCurveTo(cx, cy + 80 * s, cx + 18 * s, cy + 68 * s);
    ctx.stroke();

    // Bare natural lips
    const lipGrad = ctx.createLinearGradient(cx, cy + 102 * s, cx, cy + 138 * s);
    lipGrad.addColorStop(0, '#C88B83');
    lipGrad.addColorStop(0.55, '#BD7D75');
    lipGrad.addColorStop(1, '#CE958E');
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 42 * s, cy + 114 * s);
    ctx.quadraticCurveTo(cx - 18 * s, cy + 99 * s, cx, cy + 107 * s);
    ctx.quadraticCurveTo(cx + 18 * s, cy + 99 * s, cx + 42 * s, cy + 114 * s);
    ctx.quadraticCurveTo(cx + 18 * s, cy + 139 * s, cx, cy + 139 * s);
    ctx.quadraticCurveTo(cx - 18 * s, cy + 139 * s, cx - 42 * s, cy + 114 * s);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 68, 62, 0.42)';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 40 * s, cy + 114 * s);
    ctx.quadraticCurveTo(cx, cy + 119 * s, cx + 40 * s, cy + 114 * s);
    ctx.stroke();

    ctx.restore();
  }

  function drawUserMedia(ctx, w, h) {
    let drawable = null;
    let dw = 0;
    let dh = 0;
    let mirror = false;

    if (state.source === 'camera' && video.videoWidth > 0) {
      drawable = video;
      dw = video.videoWidth;
      dh = video.videoHeight;
      mirror = true;
    } else if (state.source === 'frozen' && frozenCanvas) {
      drawable = frozenCanvas;
      dw = frozenCanvas.width;
      dh = frozenCanvas.height;
    } else if (state.source === 'photo' && uploadedImage) {
      drawable = uploadedImage;
      dw = uploadedImage.naturalWidth;
      dh = uploadedImage.naturalHeight;
    }

    if (!drawable || !dw || !dh) {
      drawSamplePortrait(ctx, w, h);
      return;
    }

    ctx.save();
    ctx.fillStyle = '#e8e1d6';
    ctx.fillRect(0, 0, w, h);
    ctx.filter = `brightness(${state.brightness.toFixed(2)})`;
    const coverScale = Math.max(w / dw, h / dh) * state.zoom;
    const drawW = dw * coverScale;
    const drawH = dh * coverScale;
    const dx = (w - drawW) / 2 + state.offsetX * w;
    const dy = (h - drawH) / 2 + state.offsetY * h;
    if (mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(drawable, w - dx - drawW, dy, drawW, drawH);
    } else {
      ctx.drawImage(drawable, dx, dy, drawW, drawH);
    }
    ctx.restore();
  }

  // Draw draped fabric collar over lower frame & shoulders
  function drawDrapeShape(ctx, w, h, colorHex, sideClip) {
    ctx.save();
    if (sideClip === 'left') {
      ctx.beginPath();
      ctx.rect(0, 0, w / 2, h);
      ctx.clip();
    } else if (sideClip === 'right') {
      ctx.beginPath();
      ctx.rect(w / 2, 0, w / 2, h);
      ctx.clip();
    }

    const cx = w * 0.5;
    const neckY = h * 0.665;

    // Soft subtle fabric bounce light reflected toward chin & neck
    ctx.save();
    const bounce = ctx.createRadialGradient(cx, h * 0.67, w * 0.04, cx, h * 0.57, w * 0.34);
    bounce.addColorStop(0, colorHex);
    bounce.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.065;
    ctx.fillStyle = bounce;
    ctx.fillRect(0, h * 0.34, w, h * 0.36);
    ctx.restore();

    // Soft draped shoulder fabric collar framing the face & neck
    ctx.beginPath();
    ctx.moveTo(0, h * 0.665);
    ctx.quadraticCurveTo(w * 0.18, h * 0.655, cx - w * 0.175, neckY);
    ctx.quadraticCurveTo(cx, h * 0.775, cx + w * 0.175, neckY);
    ctx.quadraticCurveTo(w * 0.82, h * 0.655, w, h * 0.665);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();

    ctx.fillStyle = colorHex;
    ctx.fill();

    // Silk diagonal drape folds & subtle sheen
    ctx.save();
    ctx.clip();
    const sheen = ctx.createLinearGradient(0, h * 0.62, w, h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(0.28, 'rgba(0,0,0,0.06)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.11)');
    sheen.addColorStop(0.76, 'rgba(0,0,0,0.08)');
    sheen.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, h * 0.62, w, h * 0.39);

    // Subtle fabric fold strokes
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = Math.max(2, w * 0.007);
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.68);
    ctx.quadraticCurveTo(w * 0.22, h * 0.84, w * 0.09, h * 1.02);
    ctx.moveTo(w * 0.86, h * 0.68);
    ctx.quadraticCurveTo(w * 0.78, h * 0.84, w * 0.91, h * 1.02);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = Math.max(1.5, w * 0.004);
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.72);
    ctx.quadraticCurveTo(w * 0.33, h * 0.87, w * 0.22, h * 1.02);
    ctx.moveTo(w * 0.75, h * 0.72);
    ctx.quadraticCurveTo(w * 0.67, h * 0.87, w * 0.78, h * 1.02);
    ctx.stroke();
    ctx.restore();

    // Subtle side vertical fabric strips (like salon shoulder drapes)
    ctx.save();
    ctx.fillStyle = colorHex;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(0, 0, w * 0.048, h * 0.68);
    ctx.fillRect(w * 0.952, 0, w * 0.048, h * 0.68);
    ctx.restore();

    // Crisp inner collar shadow
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.665);
    ctx.quadraticCurveTo(w * 0.18, h * 0.655, cx - w * 0.175, neckY);
    ctx.quadraticCurveTo(cx, h * 0.775, cx + w * 0.175, neckY);
    ctx.quadraticCurveTo(w * 0.82, h * 0.655, w, h * 0.665);
    ctx.stroke();

    ctx.restore();
  }

  function makeMetalGradient(ctx, x0, y0, x1, y1, type) {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    if (type === 'gold') {
      grad.addColorStop(0, '#FFF1B8');
      grad.addColorStop(0.28, '#E0B85A');
      grad.addColorStop(0.55, '#B4832D');
      grad.addColorStop(0.8, '#F0CE73');
      grad.addColorStop(1, '#9E7022');
    } else {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, '#D2D9E2');
      grad.addColorStop(0.55, '#8F9AA8');
      grad.addColorStop(0.8, '#EDF1F5');
      grad.addColorStop(1, '#788290');
    }
    return grad;
  }

  function drawJewelryOverlay(ctx, w, h, mode) {
    if (mode === 'none') return;
    const cx = w * 0.5;
    const earY = h * 0.466;
    const earSpan = w * 0.174;
    const r = w * 0.025;

    const drawEarring = (side, metal) => {
      const ex = cx + side * earSpan;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = w * 0.01;
      ctx.shadowOffsetY = w * 0.004;
      // Refined hoop ring at earlobe
      ctx.strokeStyle = makeMetalGradient(ctx, ex - r, earY - r, ex + r, earY + r, metal);
      ctx.lineWidth = w * 0.0085;
      ctx.beginPath();
      ctx.arc(ex, earY + r * 0.35, r, 0, Math.PI * 2);
      ctx.stroke();
      // Delicate drop bead accent
      ctx.fillStyle = makeMetalGradient(ctx, ex - r * 0.42, earY + r * 1.4, ex + r * 0.42, earY + r * 2.1, metal);
      ctx.beginPath();
      ctx.arc(ex, earY + r * 1.72, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawNecklaceArc = (metal, sideClip) => {
      ctx.save();
      if (sideClip === 'left') {
        ctx.beginPath();
        ctx.rect(0, 0, cx, h);
        ctx.clip();
      } else if (sideClip === 'right') {
        ctx.beginPath();
        ctx.rect(cx, 0, cx, h);
        ctx.clip();
      }
      ctx.shadowColor = 'rgba(0,0,0,0.18)';
      ctx.shadowBlur = w * 0.009;
      ctx.shadowOffsetY = w * 0.003;
      ctx.strokeStyle = makeMetalGradient(ctx, cx - w * 0.17, h * 0.65, cx + w * 0.17, h * 0.75, metal);
      ctx.lineWidth = w * 0.0095;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.165, h * 0.672);
      ctx.quadraticCurveTo(cx, h * 0.742, cx + w * 0.165, h * 0.672);
      ctx.stroke();
      // Center medallion charm
      ctx.fillStyle = makeMetalGradient(ctx, cx - w * 0.022, h * 0.695, cx + w * 0.022, h * 0.74, metal);
      ctx.beginPath();
      ctx.arc(cx, h * 0.718, w * 0.017, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    if (mode === 'gold') {
      drawEarring(-1, 'gold');
      drawEarring(1, 'gold');
      drawNecklaceArc('gold', null);
    } else if (mode === 'silver') {
      drawEarring(-1, 'silver');
      drawEarring(1, 'silver');
      drawNecklaceArc('silver', null);
    } else if (mode === 'both') {
      drawEarring(-1, 'gold');
      drawEarring(1, 'silver');
      drawNecklaceArc('gold', 'left');
      drawNecklaceArc('silver', 'right');
      ctx.save();
      ctx.font = `700 ${Math.round(w * 0.026)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      const pillY = h * 0.565;
      drawPillTag(ctx, w * 0.19, pillY, currentLang() === 'zh-TW' ? '暖金' : 'GOLD', '#F9EFC7', '#6E5015', w);
      drawPillTag(ctx, w * 0.81, pillY, currentLang() === 'zh-TW' ? '冷銀' : 'SILVER', '#EDF1F5', '#3E4754', w);
      ctx.restore();
    }
  }

  function drawPillTag(ctx, cx, cy, label, bg, ink, w) {
    const padX = w * 0.026;
    const h = w * 0.052;
    const tw = ctx.measureText(label).width;
    const bw = tw + padX * 2;
    roundRect(ctx, cx - bw / 2, cy - h / 2, bw, h, h / 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = Math.max(1, w * 0.002);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + 1);
  }

  function drawStageFrame() {
    const w = stageCanvas.width;
    const h = stageCanvas.height;
    stageCtx.clearRect(0, 0, w, h);

    if (state.source === 'sample') {
      stageCtx.save();
      stageCtx.filter = `brightness(${state.brightness.toFixed(2)})`;
      stageCtx.translate(w / 2 + state.offsetX * w, h / 2 + state.offsetY * h);
      stageCtx.scale(state.zoom, state.zoom);
      stageCtx.translate(-w / 2, -h / 2);
      drawSamplePortrait(stageCtx, w, h);
      stageCtx.restore();
    } else {
      drawUserMedia(stageCtx, w, h);
    }

    // Draw color drape frame(s)
    if (state.compareMode === 'split') {
      const { left, right } = currentSplitSwatches();
      drawDrapeShape(stageCtx, w, h, left.hex, 'left');
      drawDrapeShape(stageCtx, w, h, right.hex, 'right');

      // Crisp split divider line
      stageCtx.save();
      stageCtx.strokeStyle = 'rgba(255,255,255,0.92)';
      stageCtx.lineWidth = 4;
      stageCtx.beginPath();
      stageCtx.moveTo(w / 2, 0);
      stageCtx.lineTo(w / 2, h);
      stageCtx.stroke();

      // Season corner badges (positioned cleanly above bottom readout pill)
      stageCtx.font = `700 ${Math.round(w * 0.028)}px system-ui, sans-serif`;
      stageCtx.textAlign = 'center';
      const lang = currentLang();
      drawPillTag(stageCtx, w * 0.25, h * 0.81, SEASONS[state.splitLeft][lang].name, 'rgba(255,255,255,0.9)', '#2b2623', w);
      drawPillTag(stageCtx, w * 0.75, h * 0.81, SEASONS[state.splitRight][lang].name, 'rgba(255,255,255,0.9)', '#2b2623', w);
      stageCtx.restore();
    } else {
      drawDrapeShape(stageCtx, w, h, currentSwatch().hex, null);
    }

    // Jewelry contrast check
    drawJewelryOverlay(stageCtx, w, h, state.jewelry);

    // Optional soft face oval guide
    if (state.showGuide) {
      stageCtx.save();
      stageCtx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
      stageCtx.lineWidth = 2.5;
      stageCtx.setLineDash([10, 10]);
      stageCtx.beginPath();
      stageCtx.ellipse(w * 0.5, h * 0.415, w * 0.22, h * 0.225, 0, 0, Math.PI * 2);
      stageCtx.stroke();
      stageCtx.restore();
    }
  }

  // 5-Question Quiz Rendering & Scoring
  function renderQuiz() {
    const lang = currentLang();
    const pack = t();
    const list = el('quizList');
    list.textContent = '';

    QUIZ_QUESTIONS.forEach((q, idx) => {
      const card = document.createElement('article');
      card.className = 'quiz-card';
      const title = document.createElement('h3');
      title.className = 'quiz-q-title';
      title.textContent = `${idx + 1}. ${q[lang].prompt}`;
      const hint = document.createElement('p');
      hint.className = 'quiz-q-hint';
      hint.textContent = q[lang].hint;

      // Inline quick stage controls for Q2 (jewelry) and Q4 (white fabric)
      let quickBar = null;
      if (q.id === 'jewelry') {
        quickBar = document.createElement('div');
        quickBar.className = 'quiz-quick-bar';
        const lbl = document.createElement('span');
        lbl.className = 'quiz-quick-label';
        lbl.textContent = pack.quizQuickPreview;
        quickBar.appendChild(lbl);
        const items = [
          { id: 'gold', text: pack.jewelGold, dot: 'linear-gradient(135deg,#f6e095,#c49638)' },
          { id: 'silver', text: pack.jewelSilver, dot: 'linear-gradient(135deg,#f2f5f8,#9ca6b2)' },
          { id: 'both', text: pack.jewelBoth, dot: 'linear-gradient(90deg,#e5bf63 50%,#c6ced7 50%)' },
          { id: 'none', text: pack.jewelOff, dot: '' }
        ];
        for (const item of items) {
          const qb = document.createElement('button');
          qb.type = 'button';
          qb.className = 'quiz-quick-btn' + (state.jewelry === item.id ? ' is-active' : '');
          if (item.dot) {
            const d = document.createElement('span');
            d.className = 'quiz-quick-dot';
            d.style.background = item.dot;
            qb.appendChild(d);
          }
          const span = document.createElement('span');
          span.textContent = item.text;
          qb.appendChild(span);
          qb.onclick = () => {
            state.jewelry = item.id;
            syncJewelryButtons();
            saveState();
            drawStageFrame();
            renderQuiz();
          };
          quickBar.appendChild(qb);
        }
      } else if (q.id === 'white') {
        quickBar = document.createElement('div');
        quickBar.className = 'quiz-quick-bar';
        const lbl = document.createElement('span');
        lbl.className = 'quiz-quick-label';
        lbl.textContent = pack.quizQuickPreview;
        quickBar.appendChild(lbl);
        for (const sId of SEASON_ORDER) {
          const whiteSw = SEASONS[sId].swatches[0];
          const active = state.compareMode === 'single' && state.season === sId && state.swatchIndex === 0;
          const qb = document.createElement('button');
          qb.type = 'button';
          qb.className = 'quiz-quick-btn' + (active ? ' is-active' : '');
          const d = document.createElement('span');
          d.className = 'quiz-quick-dot';
          d.style.background = whiteSw.hex;
          const span = document.createElement('span');
          span.textContent = whiteSw[lang];
          qb.append(d, span);
          qb.onclick = () => {
            state.season = sId;
            state.swatchIndex = 0;
            setCompareMode('single');
            renderSeasonGrid();
            renderQuiz();
          };
          quickBar.appendChild(qb);
        }
      }

      const optsWrap = document.createElement('div');
      optsWrap.className = 'quiz-options';

      for (const opt of q.options) {
        const selected = state.quizAnswers[q.id] === opt.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt' + (selected ? ' is-selected' : '');
        btn.setAttribute('aria-pressed', String(selected));
        const dot = document.createElement('span');
        dot.className = 'opt-dot';
        dot.style.background = opt.dot;
        const txt = document.createElement('span');
        txt.textContent = opt[lang];
        btn.append(dot, txt);
        btn.onclick = () => {
          state.quizAnswers[q.id] = opt.id;
          const res = computeQuizResult(state.quizAnswers);
          if (res.complete) {
            state.season = res.primary;
            state.swatchIndex = 1;
            state.cardSeason = res.primary;
            state.cardSeasonManual = false;
            renderSeasonGrid();
            renderSwatchGrid();
            el('cardSeasonSelect').value = state.cardSeason;
            drawStageFrame();
          }
          saveState();
          renderQuiz();
        };
        optsWrap.appendChild(btn);
      }
      if (quickBar) card.append(title, hint, quickBar, optsWrap);
      else card.append(title, hint, optsWrap);
      list.appendChild(card);
    });

    const result = computeQuizResult(state.quizAnswers);
    const pct = Math.round((result.answered / QUIZ_QUESTIONS.length) * 100);
    el('quizProgressFill').style.width = `${pct}%`;
    el('quizProgressText').textContent = `${result.answered} / ${QUIZ_QUESTIONS.length}`;

    const box = el('quizResultBox');
    if (result.answered === 0) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const pSeason = SEASONS[result.primary];
    const sSeason = SEASONS[result.secondary];
    el('resultSeasonName').textContent = pSeason[lang].full;
    el('resultTagline').textContent = pSeason[lang].tagline;
    el('resultPartialNote').hidden = result.complete;
    el('resultTieNote').hidden = !(result.complete && result.isTied);
    el('btnCompareTied').hidden = !(result.complete && result.isTied);

    let toneLabel = pack.quizUndertoneNeutral;
    if (result.undertoneWarmPct >= 58) toneLabel = `${pack.quizUndertoneWarm} ${result.undertoneWarmPct}%`;
    else if (result.undertoneWarmPct <= 42) toneLabel = `${pack.quizUndertoneCool} ${100 - result.undertoneWarmPct}%`;
    el('resultToneBadge').textContent = toneLabel;

    const bars = el('resultBars');
    bars.textContent = '';
    for (const sId of SEASON_ORDER) {
      const row = document.createElement('div');
      row.className = 'res-bar-row';
      const lbl = document.createElement('span');
      lbl.textContent = SEASONS[sId][lang].name;
      const track = document.createElement('div');
      track.className = 'res-track';
      const fill = document.createElement('div');
      fill.className = 'res-fill';
      fill.style.width = `${result.percentages[sId]}%`;
      fill.style.background = SEASONS[sId].accent;
      track.appendChild(fill);
      const num = document.createElement('span');
      num.className = 'res-pct';
      num.textContent = `${result.percentages[sId]}%`;
      row.append(lbl, track, num);
      bars.appendChild(row);
    }
    el('resultSecondary').textContent = `${pack.quizSecondaryLabel}: ${sSeason[lang].name} (${result.percentages[result.secondary]}%)`;
  }

  el('btnResetQuiz').onclick = () => {
    state.quizAnswers = {};
    saveState();
    renderQuiz();
  };
  el('btnCompareTied').onclick = () => {
    const res = computeQuizResult(state.quizAnswers);
    state.splitLeft = res.primary;
    state.splitRight = res.secondary;
    state.swatchIndex = 0;
    el('selectSplitLeft').value = state.splitLeft;
    el('selectSplitRight').value = state.splitRight;
    setCompareMode('split');
    setTab('drape');
  };
  el('btnApplyResult').onclick = () => {
    const res = computeQuizResult(state.quizAnswers);
    state.season = res.primary;
    state.swatchIndex = 1;
    setCompareMode('single');
    renderSeasonGrid();
    renderSwatchGrid();
    drawStageFrame();
    setTab('drape');
  };
  el('btnResultToCard').onclick = () => {
    const res = computeQuizResult(state.quizAnswers);
    state.cardSeason = res.primary;
    state.cardSeasonManual = false;
    el('cardSeasonSelect').value = state.cardSeason;
    saveState();
    setTab('card');
  };

  // Shareable PNG Color Card generator
  el('cardSeasonSelect').onchange = e => {
    state.cardSeason = validSeason(e.target.value);
    state.cardSeasonManual = true;
    saveState();
    renderCard();
  };
  el('cardLabelInput').value = state.cardLabel;
  el('cardLabelInput').oninput = e => {
    state.cardLabel = e.target.value.slice(0, 28);
    saveState();
    renderCard();
  };
  el('ratioPost').onclick = () => {
    state.cardRatio = 'post';
    el('ratioPost').classList.add('is-active');
    el('ratioStory').classList.remove('is-active');
    saveState();
    renderCard();
  };
  el('ratioStory').onclick = () => {
    state.cardRatio = 'story';
    el('ratioStory').classList.add('is-active');
    el('ratioPost').classList.remove('is-active');
    saveState();
    renderCard();
  };
  el('chkCardPhoto').onchange = e => {
    state.cardIncludePhoto = e.target.checked;
    renderCard();
  };
  el('chkCardFavorites').onchange = e => {
    state.cardUseFavorites = e.target.checked;
    saveState();
    renderCard();
  };

  function getCardSwatches(season) {
    if (!state.cardUseFavorites || state.favorites.length === 0) {
      return {
        usingFavorites: false,
        swatches: season.swatches.map(sw => ({ ...sw, isFav: false }))
      };
    }
    const picked = [];
    const seen = new Set();
    for (const fav of state.favorites) {
      if (picked.length >= 8) break;
      const key = fav.id || fav.hex;
      if (seen.has(key)) continue;
      seen.add(key);
      picked.push({ id: fav.id, hex: fav.hex, en: fav.en, 'zh-TW': fav['zh-TW'] || fav.en, isFav: true });
    }
    for (const sw of season.swatches) {
      if (picked.length >= 8) break;
      if (seen.has(sw.id)) continue;
      seen.add(sw.id);
      picked.push({ ...sw, isFav: false });
    }
    return { usingFavorites: true, swatches: picked };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = text.split('');
    const lines = [];
    let cur = '';
    for (const ch of words) {
      const test = cur + ch;
      if (ctx.measureText(test).width > maxWidth && cur) {
        if (ch === ' ') {
          lines.push(cur.trim());
          cur = '';
          continue;
        }
        const lastSpace = cur.lastIndexOf(' ');
        if (lastSpace > 4 && /[A-Za-z]/.test(ch)) {
          lines.push(cur.slice(0, lastSpace));
          cur = cur.slice(lastSpace + 1) + ch;
        } else {
          lines.push(cur);
          cur = ch;
        }
      } else {
        cur = test;
      }
    }
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }

  function renderCard() {
    const lang = currentLang();
    const pack = t();
    const season = SEASONS[state.cardSeason];
    const info = season[lang];
    const isStory = state.cardRatio === 'story';
    const W = 1080;
    const H = isStory ? 1920 : 1350;
    cardCanvas.width = W;
    cardCanvas.height = H;
    const ctx = cardCtx;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, season.posterBgTop);
    bg.addColorStop(1, season.posterBgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle soft accent glow circles
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = season.accent;
    ctx.beginPath();
    ctx.arc(W * 0.92, H * 0.08, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W * 0.05, H * 0.93, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Inner editorial paper frame
    const pad = 54;
    const cardW = W - pad * 2;
    const cardH = H - pad * 2;
    ctx.save();
    ctx.shadowColor = 'rgba(43, 38, 35, 0.08)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    roundRect(ctx, pad, pad, cardW, cardH, 36);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();
    ctx.restore();
    roundRect(ctx, pad, pad, cardW, cardH, 36);
    ctx.strokeStyle = 'rgba(43, 38, 35, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const innerX = pad + 56;
    const innerW = cardW - 112;
    let y = pad + (isStory ? 84 : 62);

    // Kicker header
    ctx.fillStyle = season.accent;
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('PERSONAL COLOR · FOUR SEASONS', innerX, y);
    if (state.cardLabel.trim()) {
      ctx.textAlign = 'right';
      ctx.fillStyle = season.muted;
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(state.cardLabel.trim(), innerX + innerW, y);
    }
    y += isStory ? 62 : 48;

    // Optional embedded portrait (arch frame — rendered cleanly without guide or split overlays)
    if (state.cardIncludePhoto) {
      const pSize = isStory ? 260 : 184;
      const px = W / 2 - pSize / 2;
      ctx.save();
      roundRect(ctx, px, y, pSize, pSize * 1.08, pSize / 2);
      ctx.clip();
      const temp = document.createElement('canvas');
      temp.width = stageCanvas.width;
      temp.height = stageCanvas.height;
      const tx = temp.getContext('2d');
      if (state.source === 'sample') {
        tx.save();
        tx.filter = `brightness(${state.brightness.toFixed(2)})`;
        tx.translate(temp.width / 2 + state.offsetX * temp.width, temp.height / 2 + state.offsetY * temp.height);
        tx.scale(state.zoom, state.zoom);
        tx.translate(-temp.width / 2, -temp.height / 2);
        drawSamplePortrait(tx, temp.width, temp.height);
        tx.restore();
      } else {
        drawUserMedia(tx, temp.width, temp.height);
      }
      ctx.drawImage(temp, 0, 0, temp.width, temp.height * 0.85, px, y, pSize, pSize * 1.08);
      ctx.restore();
      roundRect(ctx, px, y, pSize, pSize * 1.08, pSize / 2);
      ctx.strokeStyle = season.accent;
      ctx.lineWidth = 5;
      ctx.stroke();
      y += pSize * 1.08 + (isStory ? 44 : 26);
    }

    // Season Hero Title
    ctx.textAlign = state.cardIncludePhoto ? 'center' : 'left';
    const titleX = state.cardIncludePhoto ? W / 2 : innerX;
    ctx.fillStyle = season.ink;
    ctx.font = `800 ${state.cardIncludePhoto ? (isStory ? 64 : 52) : (isStory ? 72 : 58)}px system-ui, -apple-system, "PingFang TC", "Noto Sans TC", sans-serif`;
    ctx.fillText(info.full, titleX, y);
    y += (state.cardIncludePhoto ? (isStory ? 78 : 64) : (isStory ? 88 : 72));

    ctx.fillStyle = season.accent;
    ctx.font = `700 ${isStory ? 29 : 25}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(info.short, titleX, y);
    y += isStory ? 52 : 40;

    ctx.fillStyle = season.muted;
    ctx.font = `500 ${isStory ? 26 : 23}px system-ui, -apple-system, "PingFang TC", "Noto Sans TC", sans-serif`;
    const tagLines = wrapLines(ctx, info.tagline, innerW).slice(0, 2);
    for (const line of tagLines) {
      ctx.fillText(line, titleX, y);
      y += isStory ? 38 : 32;
    }
    y += isStory ? 44 : 28;

    // 3 Metric Sliders (Undertone / Depth / Clarity)
    const meterRows = [
      { label: pack.cardMetricTone, left: pack.cardCool, right: pack.cardWarm, val: season.metrics.undertone },
      { label: pack.cardMetricValue, left: pack.cardDeep, right: pack.cardLight, val: season.metrics.value },
      { label: pack.cardMetricChroma, left: pack.cardSoft, right: pack.cardClear, val: season.metrics.chroma }
    ];
    ctx.textAlign = 'left';
    for (const m of meterRows) {
      ctx.fillStyle = season.ink;
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillText(m.label, innerX, y);
      const trackX = innerX + 168;
      const trackW = innerW - 310;
      const trackY = y + 10;
      ctx.fillStyle = season.muted;
      ctx.font = '600 19px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(m.left, trackX - 16, y + 2);
      ctx.textAlign = 'left';
      ctx.fillText(m.right, trackX + trackW + 16, y + 2);

      roundRect(ctx, trackX, trackY, trackW, 12, 6);
      ctx.fillStyle = 'rgba(43, 38, 35, 0.1)';
      ctx.fill();

      const knobX = trackX + (trackW * m.val) / 100;
      ctx.fillStyle = season.accent;
      ctx.beginPath();
      ctx.arc(knobX, trackY + 6, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();

      y += isStory ? 54 : 44;
    }

    y += isStory ? 44 : 26;

    // Best 8 Swatches Grid (4 × 2) — supports featuring user's ♥ saved swatches
    const { usingFavorites, swatches: cardSwatches } = getCardSwatches(season);
    ctx.fillStyle = season.ink;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(usingFavorites ? pack.cardSavedHeading : pack.cardBestHeading, innerX, y);
    y += 44;

    const gap = 18;
    const swW = (innerW - gap * 3) / 4;
    const swH = isStory ? 128 : (state.cardIncludePhoto ? 86 : 108);
    cardSwatches.forEach((sw, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const sx = innerX + col * (swW + gap);
      const sy = y + row * (swH + 62);
      roundRect(ctx, sx, sy, swW, swH, 18);
      ctx.fillStyle = sw.hex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.09)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (sw.isFav) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(sx + swW - 22, sy + 22, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = season.accent;
        ctx.font = '700 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', sx + swW - 22, sy + 23);
        ctx.restore();
        ctx.textBaseline = 'top';
      }

      ctx.fillStyle = season.ink;
      ctx.font = '700 20px system-ui, "PingFang TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sw[lang] || sw.en, sx + swW / 2, sy + swH + 10);
      ctx.fillStyle = season.muted;
      ctx.font = '500 17px ui-monospace, Menlo, Consolas, monospace';
      ctx.fillText(sw.hex, sx + swW / 2, sy + swH + 34);
    });
    y += 2 * (swH + 62) + (isStory ? 42 : 20);

    // Avoid 4 Swatches Row
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8B3A3A';
    ctx.font = '800 25px system-ui, sans-serif';
    ctx.fillText(pack.cardAvoidHeading, innerX, y);
    y += 42;

    const avH = isStory ? 96 : (state.cardIncludePhoto ? 64 : 76);
    season.avoid.forEach((sw, idx) => {
      const sx = innerX + idx * (swW + gap);
      roundRect(ctx, sx, y, swW, avH, 16);
      ctx.fillStyle = sw.hex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subtle diagonal avoid slash
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx + 16, y + avH - 14);
      ctx.lineTo(sx + swW - 16, y + 14);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(139,58,58,0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx + 16, y + avH - 14);
      ctx.lineTo(sx + swW - 16, y + 14);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = season.ink;
      ctx.font = '600 18px system-ui, "PingFang TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sw[lang], sx + swW / 2, y + avH + 10);
    });
    y += avH + (isStory ? 68 : 48);

    // Quick styling notes box
    const noteH = isStory ? 186 : (state.cardIncludePhoto ? 132 : 148);
    roundRect(ctx, innerX, y, innerW, noteH, 20);
    ctx.fillStyle = season.accentSoft;
    ctx.fill();
    ctx.textAlign = 'left';
    const ny = y + (isStory ? 28 : 22);
    const stepY = isStory ? 46 : (state.cardIncludePhoto ? 34 : 38);
    const rows = [
      [pack.cardJewelryLabel, info.jewelry],
      [pack.cardHairLabel, info.hair],
      [pack.cardLipLabel, info.lip]
    ];
    rows.forEach(([k, v], i) => {
      ctx.fillStyle = season.accent;
      ctx.font = '800 20px system-ui, sans-serif';
      ctx.fillText(k, innerX + 26, ny + i * stepY);
      ctx.fillStyle = season.ink;
      ctx.font = '600 20px system-ui, "PingFang TC", sans-serif';
      ctx.fillText(v, innerX + 148, ny + i * stepY, innerW - 170);
    });

    // Footer signature
    const footY = pad + cardH - 52;
    ctx.fillStyle = season.muted;
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(pack.cardLocalStamp, innerX, footY);
    ctx.textAlign = 'right';
    ctx.fillText('Personal Color · by TaiOne', innerX + innerW, footY);
  }

  function downloadCardPng() {
    renderCard();
    const url = cardCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.download = `personal-color-${state.cardSeason}-${state.cardRatio}.png`;
    a.click();
    showToast(t().shareCardDone);
  }
  el('btnDownloadCard').onclick = downloadCardPng;

  el('btnShareCard').onclick = async () => {
    renderCard();
    const pack = t();
    try {
      const blob = await new Promise(resolve => cardCanvas.toBlob(resolve, 'image/png'));
      const file = blob ? new File([blob], `personal-color-${state.cardSeason}.png`, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: pack.appTitle,
          text: `${SEASONS[state.cardSeason][currentLang()].full} — ${pack.appTitle}`
        });
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
    downloadCardPng();
  };

  el('btnCopyPalette').onclick = async () => {
    const lang = currentLang();
    const season = SEASONS[state.cardSeason];
    const { swatches: cardSwatches } = getCardSwatches(season);
    const lines = [
      season[lang].full,
      ...cardSwatches.map(sw => `${sw.isFav ? '♥ ' : ''}${sw[lang] || sw.en} ${sw.hex}`),
      `(${t().cardJewelryLabel}: ${season[lang].jewelry})`
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      showToast(t().cardPaletteCopied);
    } catch {
      showToast(cardSwatches.map(s => s.hex).join(', '));
    }
  };

  // Boot sequence
  renderVersion();
  syncJewelryButtons();
  setCompareMode(state.compareMode);
  if (state.cardRatio === 'story') {
    el('ratioStory').classList.add('is-active');
    el('ratioPost').classList.remove('is-active');
  }
  el('chkGuide').checked = state.showGuide;
  translate();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  const L = {en:'Share this app','zh-TW':'分享這個 App','zh-CN':'分享这个 App',ja:'このアプリを共有',ko:'이 앱 공유하기',es:'Compartir esta app',pt:'Compartilhar este app',fr:'Partager cette app',de:'Diese App teilen',it:'Condividi questa app',ru:'Поделиться приложением',tr:'Bu uygulamayı paylaş',ar:'شارك هذا التطبيق',hi:'यह ऐप शेयर करें',bn:'এই অ্যাপটি শেয়ার করুন',id:'Bagikan aplikasi ini',vi:'Chia sẻ ứng dụng này',th:'แชร์แอปนี้',da:'Del denne app',fi:'Jaa tämä sovellus',nl:'Deel deze app',no:'Del denne appen',nb:'Del denne appen',pl:'Udostępnij tę aplikację',sv:'Dela den här appen',ms:'Kongsi aplikasi ini',tl:'Ibahagi ang app na ito',fil:'Ibahagi ang app na ito'};
  const syncLabel = () => {
    const lang = (document.documentElement.lang || 'en').trim();
    b.textContent = L[lang] || L[lang.split('-')[0]] || L.en;
  };
  syncLabel();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
