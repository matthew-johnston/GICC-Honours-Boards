// GREEN ISLAND CRICKET CLUB - APPLICATION CONTROLLER
(function (window, document) {
  'use strict';

  let virtualBoards = [];
  let currentIndex = 0;
  let isPaused = false;
  let rotationTimer = null;
  let sheetsDataMap = {};
  let wakeLock = null;
  let sponsorPairIndex = 0;
  let previousBoardIndex = 0;
  let boardChangeCounter = 0;

  function getSponsorsList() {
    const config = window.BOARD_CONFIG || {};
    if (sheetsDataMap && sheetsDataMap['Sponsors'] && Array.isArray(sheetsDataMap['Sponsors'].items) && sheetsDataMap['Sponsors'].items.length > 0) {
      return sheetsDataMap['Sponsors'].items.map(row => ({
        name: row[0] || '',
        logo: row[1] || ''
      }));
    }
    return (config.sponsors && config.sponsors.list) || [];
  }

  function renderHeaderSponsorCard(sponsor) {
    if (!sponsor) return '';
    const name = window.BoardRenderer.escapeHtml(sponsor.name || '');
    const logoUrl = sponsor.logo ? window.BoardRenderer.escapeHtml(sponsor.logo) : '';

    const brandHtml = logoUrl
      ? `<img src="${logoUrl}" alt="${name}" class="header-sponsor-logo">`
      : `<span class="header-sponsor-name">${name}</span>`;

    return `
      <div class="header-sponsor-card sponsor-fade-in">
        <div class="sponsor-brand-wrapper">
          ${brandHtml}
        </div>
      </div>
    `;
  }

  function updateHeaderSlot(slotEl, sponsorHtml, isInitial) {
    if (!slotEl) return;
    if (isInitial) {
      slotEl.innerHTML = sponsorHtml;
      return;
    }

    const oldCard = slotEl.querySelector('.header-sponsor-card');
    if (!oldCard) {
      slotEl.innerHTML = sponsorHtml;
      return;
    }

    const tempWrap = document.createElement('div');
    tempWrap.innerHTML = sponsorHtml;
    const newCard = tempWrap.firstElementChild;
    if (!newCard) return;

    oldCard.classList.remove('sponsor-fade-in');
    oldCard.classList.add('sponsor-fade-out');
    slotEl.appendChild(newCard);

    setTimeout(() => {
      if (oldCard.parentNode === slotEl) slotEl.removeChild(oldCard);
    }, 600);
  }

  function updateHeaderSponsors(isInitial) {
    const config = window.BOARD_CONFIG || {};
    if (!config.sponsors || config.sponsors.enabled === false) return;

    const leftEl = document.getElementById('header-sponsor-left');
    const rightEl = document.getElementById('header-sponsor-right');
    if (!leftEl || !rightEl) return;

    const sponsors = getSponsorsList();
    if (!sponsors || sponsors.length === 0) {
      leftEl.innerHTML = '';
      rightEl.innerHTML = '';
      return;
    }

    const leftSponsor = sponsors[sponsorPairIndex % sponsors.length];
    const rightSponsor = sponsors.length > 1
      ? sponsors[(sponsorPairIndex + 1) % sponsors.length]
      : sponsors[0];

    updateHeaderSlot(leftEl, renderHeaderSponsorCard(leftSponsor), isInitial);
    updateHeaderSlot(rightEl, renderHeaderSponsorCard(rightSponsor), isInitial);
  }

  function checkSponsorRotation(newIndex) {
    const config = window.BOARD_CONFIG || {};
    if (!config.sponsors || config.sponsors.enabled === false) return;

    const sponsors = getSponsorsList();
    if (!sponsors || sponsors.length <= 2) return;

    const params = new URLSearchParams(window.location.search);
    const paramRate = params.get('sponsorrate');
    const freq = paramRate || (config.sponsors.headerRotationFrequency || 'fullCycle');

    let shouldRotate = false;
    if (freq === 'perBoard' || freq === '1') {
      shouldRotate = true;
    } else if (freq === 'fullCycle' || freq === 'cycle') {
      // Rotate when a full loop of all boards is completed (i.e. wrapping to index 0 from the end)
      if (newIndex === 0 && previousBoardIndex === virtualBoards.length - 1) {
        shouldRotate = true;
      }
    } else {
      const num = parseInt(freq, 10);
      if (!isNaN(num) && num > 0) {
        boardChangeCounter++;
        if (boardChangeCounter >= num) {
          boardChangeCounter = 0;
          shouldRotate = true;
        }
      }
    }

    if (shouldRotate) {
      sponsorPairIndex = (sponsorPairIndex + 2) % sponsors.length;
      updateHeaderSponsors(false);
    }
  }


  const stageEl = document.getElementById('board-stage');
  const sublineTitleEl = document.getElementById('board-category-title');
  const pagePillEl = document.getElementById('board-page-pill');

  async function requestWakeLock() {
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } catch (e) {
        console.warn('Wake Lock error:', e);
      }
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !wakeLock) requestWakeLock();
  });

  function showBoard(index) {
    if (!virtualBoards.length) return;
    const nextIdx = (index + virtualBoards.length) % virtualBoards.length;
    checkSponsorRotation(nextIdx);
    previousBoardIndex = currentIndex;
    currentIndex = nextIdx;
    const board = virtualBoards[currentIndex];

    // Update centered straight subline header and page indicator pill
    if (sublineTitleEl) sublineTitleEl.textContent = board.categoryName.toUpperCase();
    if (pagePillEl) {
      if (board.totalPages > 1) {
        pagePillEl.textContent = `PAGE ${board.pageNumber} OF ${board.totalPages}`;
        pagePillEl.style.display = 'inline-block';
      } else {
        pagePillEl.style.display = 'none';
      }
    }

    const newBoardEl = document.createElement('div');
    newBoardEl.className = 'board-content-wrapper board-fade-in';
    newBoardEl.innerHTML = window.BoardRenderer.renderBoardHtml(board);

    // Clean up any existing boards to ensure no leftover text when rapidly switching
    const existingBoards = Array.from(stageEl.querySelectorAll('.board-content-wrapper'));
    if (existingBoards.length > 0) {
      existingBoards.forEach((el, idx) => {
        // If an older board is already fading out or not the latest one, purge immediately
        if (idx < existingBoards.length - 1 || el.classList.contains('board-fade-out')) {
          if (el.parentNode === stageEl) stageEl.removeChild(el);
        } else {
          el.classList.remove('board-fade-in');
          el.classList.add('board-fade-out');
          setTimeout(() => {
            if (el.parentNode === stageEl) stageEl.removeChild(el);
          }, 700);
        }
      });
      stageEl.appendChild(newBoardEl);
    } else {
      stageEl.appendChild(newBoardEl);
    }

    resetRotationTimer();
  }

  function nextBoard() { showBoard(currentIndex + 1); }
  function prevBoard() { showBoard(currentIndex - 1); }

  function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
      clearTimeout(rotationTimer);
    } else {
      resetRotationTimer();
    }
  }

  function resetRotationTimer() {
    clearTimeout(rotationTimer);
    if (isPaused || virtualBoards.length <= 1) return;

    const interval = (window.BOARD_CONFIG && window.BOARD_CONFIG.rotationIntervalMs) || 15000;
    rotationTimer = setTimeout(nextBoard, interval);
  }

  async function performBackgroundSync() {
    try {
      const freshMap = await window.SheetsService.fetchAllSheets();
      sheetsDataMap = freshMap;
      const updatedBoards = window.BoardRenderer.buildVirtualBoards(sheetsDataMap);
      if (updatedBoards.length > 0) {
        virtualBoards = updatedBoards;
        if (currentIndex >= virtualBoards.length) currentIndex = 0;
      }
      updateHeaderSponsors(false);
    } catch (err) {
      console.warn('Sync warning:', err);
    }
  }

  // Solar calculation for sunrise and sunset (100% offline, astronomical formula)
  function calculateSolarTimes(targetDate, lat, lng) {
    const d2r = Math.PI / 180;
    const r2d = 180 / Math.PI;

    function calcSolarTime(dateObj, isSunrise) {
      const startOfYear = new Date(Date.UTC(dateObj.getUTCFullYear(), 0, 1));
      const dayOfYear = Math.floor((dateObj.getTime() - startOfYear.getTime()) / 86400000) + 1;
      const lngHour = lng / 15;
      const t = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24;
      const M = (0.9856 * t) - 3.289;
      let L = M + (1.916 * Math.sin(M * d2r)) + (0.020 * Math.sin(2 * M * d2r)) + 282.634;
      L = ((L % 360) + 360) % 360;
      let RA = r2d * Math.atan(0.91764 * Math.tan(L * d2r));
      RA = ((RA % 360) + 360) % 360;
      const Lquadrant = Math.floor(L / 90) * 90;
      const RAquadrant = Math.floor(RA / 90) * 90;
      RA = RA + (Lquadrant - RAquadrant);
      const RAhours = RA / 15;
      const sinDec = 0.39782 * Math.sin(L * d2r);
      const cosDec = Math.cos(Math.asin(sinDec));
      const zenith = 90.8333; // official sunrise/sunset
      const cosH = (Math.cos(zenith * d2r) - (sinDec * Math.sin(lat * d2r))) / (cosDec * Math.cos(lat * d2r));
      if (cosH > 1 || cosH < -1) return null;
      const H = isSunrise ? (360 - r2d * Math.acos(cosH)) : (r2d * Math.acos(cosH));
      const Hhours = H / 15;
      let T = Hhours + RAhours - (0.06571 * t) - 6.622;
      let UT = T - lngHour;
      UT = ((UT % 24) + 24) % 24;
      return UT;
    }

    const y = targetDate.getFullYear(), m = targetDate.getMonth(), d = targetDate.getDate();
    const baseUtcMidnight = new Date(Date.UTC(y, m, d, 0, 0, 0));
    const riseUT = calcSolarTime(baseUtcMidnight, true);
    const setUT = calcSolarTime(baseUtcMidnight, false);
    if (riseUT === null || setUT === null) return null;

    const tzOffsetMinutes = targetDate.getTimezoneOffset();
    let localRiseMinutes = (riseUT * 60) - tzOffsetMinutes;
    while (localRiseMinutes < 0) localRiseMinutes += 1440;
    while (localRiseMinutes >= 1440) localRiseMinutes -= 1440;

    let localSetMinutes = (setUT * 60) - tzOffsetMinutes;
    while (localSetMinutes < 0) localSetMinutes += 1440;
    while (localSetMinutes >= 1440) localSetMinutes -= 1440;

    return {
      sunrise: new Date(y, m, d, Math.floor(localRiseMinutes / 60), Math.round(localRiseMinutes % 60)),
      sunset: new Date(y, m, d, Math.floor(localSetMinutes / 60), Math.round(localSetMinutes % 60))
    };
  }


  function setupControls() {
    const controlsNav = document.getElementById('tv-controls');
    const params = new URLSearchParams(window.location.search);
    // On-screen navigation controls only display when ?controls=true, ?controls=1, or ?controls is added
    const showControls = params.get('controls') === 'true' ||
                         params.get('controls') === '1' ||
                         (params.has('controls') && params.get('controls') === '');

    if (showControls && controlsNav) {
      controlsNav.classList.add('controls-visible');
    }

    window.addEventListener('keydown', (e) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); nextBoard(); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prevBoard(); }
      else if ([' ', 'Enter', 'p', 'P', 'MediaPlayPause'].includes(e.key)) { e.preventDefault(); togglePause(); }
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('#pause-btn') || e.target.closest('.nav-arrow')) return;
      if (!showControls) return;
      const x = e.clientX, w = window.innerWidth;
      if (x > w * 0.75) nextBoard();
      else if (x < w * 0.25) prevBoard();
      else togglePause();
    });

    const pauseBtn = document.getElementById('pause-btn');
    if (pauseBtn) pauseBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePause(); });
    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextBoard(); });
    const prevBtn = document.getElementById('prev-btn');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevBoard(); });
  }
  // Hardware-composited twilight & night dimming manager
  function setupNightDimming(config) {
    const dimmerEl = document.getElementById('night-dimmer');
    if (!dimmerEl) return;

    const nightConfig = (config && config.nightDimming) || {};
    if (nightConfig.enabled === false) return;

    const lat = typeof nightConfig.latitude === 'number' ? nightConfig.latitude : -45.904;
    const lng = typeof nightConfig.longitude === 'number' ? nightConfig.longitude : 170.434;
    const maxDimOpacity = typeof nightConfig.maxDimOpacity === 'number' ? nightConfig.maxDimOpacity : 0.45;
    const twilightMinutes = typeof nightConfig.twilightDurationMinutes === 'number' ? nightConfig.twilightDurationMinutes : 30;

    // Support URL parameters: ?nightdim=off, ?dim=45, ?nighttest=night, ?nighttest=day
    const params = new URLSearchParams(window.location.search);
    const paramDim = params.get('dim');
    const paramNightDim = params.get('nightdim');
    const paramTest = params.get('nighttest');

    if (paramNightDim === 'off' || paramDim === 'off') {
      dimmerEl.style.opacity = '0';
      console.log('[GICC Dimmer] Disabled via URL parameter.');
      return;
    }

    if (paramDim !== null && !isNaN(parseFloat(paramDim))) {
      const val = parseFloat(paramDim);
      const fixedDim = val > 1 ? val / 100 : val;
      const clamped = Math.min(Math.max(fixedDim, 0), 0.95);
      dimmerEl.style.opacity = String(clamped);
      console.log(`[GICC Dimmer] Fixed dimming override from URL: ${(clamped * 100).toFixed(0)}%`);
      return;
    }

    if (paramTest === 'night') {
      dimmerEl.style.opacity = String(maxDimOpacity);
      console.log(`[GICC Dimmer] Test night mode active (${(maxDimOpacity * 100).toFixed(0)}% dim).`);
      return;
    }

    if (paramTest === 'day') {
      dimmerEl.style.opacity = '0';
      console.log('[GICC Dimmer] Test day mode active (0% dim).');
      return;
    }

    function updateDimmer() {
      const now = new Date();
      const times = calculateSolarTimes(now, lat, lng);
      if (!times) return;

      const nowMs = now.getTime();
      const riseMs = times.sunrise.getTime();
      const setMs = times.sunset.getTime();
      const twilightMs = twilightMinutes * 60 * 1000;
      let opacity = 0;

      // Morning twilight: [sunrise - twilightMs, sunrise + twilightMs] -> fade from maxDim down to 0
      if (nowMs >= riseMs - twilightMs && nowMs <= riseMs + twilightMs) {
        const progress = (nowMs - (riseMs - twilightMs)) / (2 * twilightMs);
        opacity = maxDimOpacity * (1 - progress);
      }
      // Daylight: [sunrise + twilightMs, sunset - twilightMs] -> 0 (100% full screen brightness)
      else if (nowMs > riseMs + twilightMs && nowMs < setMs - twilightMs) {
        opacity = 0;
      }
      // Evening twilight: [sunset - twilightMs, sunset + twilightMs] -> fade from 0 up to maxDim
      else if (nowMs >= setMs - twilightMs && nowMs <= setMs + twilightMs) {
        const progress = (nowMs - (setMs - twilightMs)) / (2 * twilightMs);
        opacity = maxDimOpacity * progress;
      }
      // Nighttime: before morning twilight or after evening twilight -> maxDim
      else {
        opacity = maxDimOpacity;
      }

      opacity = Math.min(Math.max(opacity, 0), maxDimOpacity);
      dimmerEl.style.opacity = opacity.toFixed(4);
    }

    updateDimmer();
    // Advance dimming every 60 seconds with no frame drops
    setInterval(updateDimmer, 60000);
  }



  async function init() {
    setupControls();
    requestWakeLock();
    const config = window.BOARD_CONFIG || {};
    setupNightDimming(config);
    sheetsDataMap = {};
    (config.tabs || []).forEach(tab => {
      const cached = window.SheetsService.getCachedSheet(tab);
      if (cached) sheetsDataMap[tab.name] = cached;
    });

    virtualBoards = window.BoardRenderer.buildVirtualBoards(sheetsDataMap);
    updateHeaderSponsors(true);

    // Support URL parameters: ?board=1, ?category=Presidents, ?speed=15, ?pause=true
    const params = new URLSearchParams(window.location.search);
    const reqSpeed = parseInt(params.get('speed'), 10);
    const reqCategory = params.get('category');
    const reqBoard = parseInt(params.get('board'), 10);
    const reqPause = params.get('pause');

    if (reqSpeed && reqSpeed > 0) config.rotationIntervalMs = reqSpeed * 1000;
    if (reqPause === 'true' || reqPause === '1') isPaused = true;

    let startIdx = 0;
    if (reqCategory) {
      const found = virtualBoards.findIndex(b => b.categoryName.toLowerCase() === reqCategory.toLowerCase());
      if (found !== -1) startIdx = found;
    } else if (!isNaN(reqBoard) && reqBoard >= 1 && reqBoard <= virtualBoards.length) {
      startIdx = reqBoard - 1;
    }

    showBoard(startIdx);

    performBackgroundSync();
    setInterval(performBackgroundSync, config.backgroundSyncIntervalMs || 600000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window, document);
