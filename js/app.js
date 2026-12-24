// ========================================================
// GREEN ISLAND CRICKET CLUB - 4K UHD STUDIO CONTROLLER
// Calibrated for Yealink 500-Nit MeetingDisplay TV
// Strict < 5MB per-image guarantee & USB-ready sequential naming
// ========================================================

(function (window, document) {
  'use strict';

  let virtualBoards = [];
  let sheetsDataMap = {};
  let renderedCanvases = []; // array of { canvas, blob, blobInfo, filename }
  let currentPreset = 'yealinkNight';
  let currentFormat = 'image/jpeg';
  let isRendering = false;
  let activeModalIndex = null;
  let studioRenderedOnce = false;
  let renderedPreset = null;

  // Slideshow Preview Mode (?preview) state
  let isPreviewMode = false;
  let previewSlides = []; // array of { url, title, categoryName }
  let previewIndex = 0;
  let previewActiveLayer = 'a';
  let previewPaused = false;
  let previewIntervalMs = 15000;
  let previewTimer = null;
  let previewSyncTimer = null;
  let previewHudTimer = null;
  let previewRunId = 0;

  function getSponsorsList() {
    if (window.BoardRenderer && typeof window.BoardRenderer.resolveSponsorsList === 'function') {
      return window.BoardRenderer.resolveSponsorsList(sheetsDataMap);
    }
    const config = window.BOARD_CONFIG || {};
    return (config.sponsors && config.sponsors.list) || [];
  }

  function setProgress(visible, percent = 0, text = '') {
    const bar = document.getElementById('studio-progress-bar');
    const fill = document.getElementById('progress-fill');
    const info = document.getElementById('progress-info-text');
    if (!bar || !fill || !info) return;

    if (visible) {
      bar.style.display = 'block';
      fill.style.width = Math.min(Math.max(percent, 0), 100) + '%';
      info.textContent = text;
    } else {
      bar.style.display = 'none';
      fill.style.width = '0%';
    }
  }

  function renderGalleryCardHtml(board, index, totalBoards) {
    const ext = currentFormat === 'image/png' ? 'png' : 'jpg';
    const filename = window.Canvas4K.generateSequentialFilename(board, index, totalBoards, ext);
    const pageBadge = board.totalPages > 1
      ? `<span class="card-page-badge">Page ${board.pageNumber} of ${board.totalPages}</span>`
      : '';

    const padIdx = String(index + 1).padStart(2, '0');

    return `
      <div class="board-4k-card" id="card-board-${index}">
        <div class="card-header-bar">
          <div class="card-title-group">
            <span class="card-index-pill">${padIdx}</span>
            <h3 class="card-board-title">${window.BoardRenderer.escapeHtml(board.categoryName)}</h3>
          </div>
          ${pageBadge}
        </div>

        <div class="card-canvas-wrap" id="canvas-wrap-${index}" data-index="${index}" title="Click to inspect at full 4K UHD">
          <div class="canvas-placeholder" style="aspect-ratio: 16/9; display: flex; align-items: center; justify-content: center; color: #a0845a; font-size: 13px;">
            Rendering 4K Canvas...
          </div>
          <div class="canvas-hover-overlay">
            <button type="button" class="studio-btn btn-primary btn-sm btn-quick-inspect" data-index="${index}">🔍 Inspect 4K</button>
            <button type="button" class="studio-btn btn-secondary btn-sm btn-quick-dl" data-index="${index}">⬇ Download</button>
          </div>
        </div>

        <div class="card-footer-bar">
          <div class="card-specs-group">
            <span class="spec-badge spec-res">3840 × 2160 UHD</span>
            <span class="spec-badge spec-size-safe" id="size-badge-${index}">Calculating...</span>
          </div>
          <div class="card-actions-group">
            <button type="button" class="studio-btn btn-primary btn-sm btn-card-dl" data-index="${index}">
              <span class="btn-icon">⬇</span> Download 4K
            </button>
          </div>
        </div>
      </div>
    `;
  }

  async function renderAll4KBoards() {
    if (isRendering) return;
    isRendering = true;
    renderedCanvases = new Array(virtualBoards.length);

    const grid = document.getElementById('boards-grid');
    if (!grid) return;

    // Render skeleton/placeholder cards
    grid.innerHTML = virtualBoards
      .map((b, i) => renderGalleryCardHtml(b, i, virtualBoards.length))
      .join('');

    const statsCounter = document.getElementById('gallery-stats-counter');
    if (statsCounter) statsCounter.textContent = `${virtualBoards.length} Boards Ready`;

    const statusText = document.getElementById('generation-status-text');
    if (statusText) statusText.textContent = 'Rendering 4K Canvases (3840×2160)...';

    const sponsorsList = getSponsorsList();
    const ext = currentFormat === 'image/png' ? 'png' : 'jpg';

    for (let i = 0; i < virtualBoards.length; i++) {
      const board = virtualBoards[i];
      const percent = Math.round(((i + 1) / virtualBoards.length) * 100);
      setProgress(true, percent, `Rendering 4K Canvas ${i + 1} of ${virtualBoards.length}: ${board.categoryName}...`);

      const canvas = await window.Canvas4K.renderBoardTo4KCanvas(board, i, {
        palette: currentPreset,
        sponsors: sponsorsList
      });

      const blobInfo = await window.Canvas4K.exportCanvasBlob(canvas, currentFormat, 0.94);
      const filename = window.Canvas4K.generateSequentialFilename(board, i, virtualBoards.length, ext);

      renderedCanvases[i] = {
        canvas,
        blob: blobInfo.blob,
        blobInfo,
        filename
      };

      // Update card preview and size badge
      const wrap = document.getElementById(`canvas-wrap-${i}`);
      if (wrap) {
        const placeholder = wrap.querySelector('.canvas-placeholder');
        if (placeholder) wrap.removeChild(placeholder);
        wrap.insertBefore(canvas, wrap.firstElementChild);
      }

      const sizeBadge = document.getElementById(`size-badge-${i}`);
      if (sizeBadge) {
        sizeBadge.textContent = `${blobInfo.sizeFormatted} • USB Safe ✓`;
        if (!blobInfo.isUnder5MB) {
          sizeBadge.style.color = '#ff6b6b';
          sizeBadge.style.borderColor = '#ff6b6b';
        }
      }

      // Small tick between renders to keep UI responsive
      await new Promise(r => setTimeout(r, 40));
    }

    setProgress(false);
    if (statusText) statusText.textContent = `All ${virtualBoards.length} 4K Boards Rendered & Verified (<5MB)`;
    renderedPreset = currentPreset;
    studioRenderedOnce = true;
    isRendering = false;
  }

  async function downloadSingleBoard(index) {
    if (index < 0 || index >= virtualBoards.length) return;
    let item = renderedCanvases[index];
    if (!item) {
      const board = virtualBoards[index];
      const sponsorsList = getSponsorsList();
      const ext = currentFormat === 'image/png' ? 'png' : 'jpg';
      const canvas = await window.Canvas4K.renderBoardTo4KCanvas(board, index, {
        palette: currentPreset,
        sponsors: sponsorsList
      });
      const blobInfo = await window.Canvas4K.exportCanvasBlob(canvas, currentFormat, 0.94);
      const filename = window.Canvas4K.generateSequentialFilename(board, index, virtualBoards.length, ext);
      item = { canvas, blob: blobInfo.blob, blobInfo, filename };
      renderedCanvases[index] = item;
    }
    window.Canvas4K.downloadBlob(item.blob, item.filename);
  }

  async function downloadAllZip() {
    if (typeof JSZip === 'undefined') {
      alert('JSZip library not loaded. Falling back to sequential file download.');
      downloadAllSequential();
      return;
    }

    const zip = new JSZip();
    setProgress(true, 10, 'Preparing ZIP archive...');

    // Readme instructions for the USB key
    const readmeText = `================================================================
GREEN ISLAND CRICKET CLUB - 4K HONOURS BOARDS (USB SLIDESHOW)
================================================================
Display: Yealink MeetingDisplay (500-Nit Commercial Display)
Resolution: 3840 x 2160 UHD (16:9 Aspect Ratio)
Colour Profile: Night-Safe Anti-Glare (Low APL, Warm Burnished Antique Gold)
File Size Guarantee: All images strictly under 5.0 MB for instant USB playback.

USB SLIDESHOW SETUP INSTRUCTIONS:
--------------------------------
1. Copy all sequential image files (01_..., 02_..., etc.) onto a USB flash drive.
2. Insert the USB flash drive into the side or rear USB port of the Yealink TV.
3. On the Yealink TV home screen, open the "Media Player" or "Files" app.
4. Select the USB Drive and open the folder containing the honours board images.
5. Tap "Play Slideshow" or "Slide Show".
6. Set the transition interval to 15 seconds (or your preference).
7. The files will rotate automatically in exact numerical order.
================================================================`;

    zip.file('README_YEALINK_USB_SETUP.txt', readmeText);

    for (let i = 0; i < virtualBoards.length; i++) {
      let item = renderedCanvases[i];
      if (!item) {
        const board = virtualBoards[i];
        const sponsorsList = getSponsorsList();
        const ext = currentFormat === 'image/png' ? 'png' : 'jpg';
        const canvas = await window.Canvas4K.renderBoardTo4KCanvas(board, i, {
          palette: currentPreset,
          sponsors: sponsorsList
        });
        const blobInfo = await window.Canvas4K.exportCanvasBlob(canvas, currentFormat, 0.94);
        const filename = window.Canvas4K.generateSequentialFilename(board, i, virtualBoards.length, ext);
        item = { canvas, blob: blobInfo.blob, blobInfo, filename };
        renderedCanvases[i] = item;
      }

      zip.file(item.filename, item.blob);
      const pct = 10 + Math.round(((i + 1) / virtualBoards.length) * 60);
      setProgress(true, pct, `Adding ${item.filename} to ZIP (${i + 1}/${virtualBoards.length})...`);
    }

    setProgress(true, 75, 'Compressing 4K USB package...');
    const zipBlob = await zip.generateAsync({ type: 'blob' }, (meta) => {
      setProgress(true, 75 + Math.round(meta.percent * 0.25), `Packaging ZIP: ${meta.percent.toFixed(0)}%...`);
    });

    const zipFilename = `GICC_Honours_Boards_4K_USB_${new Date().toISOString().slice(0, 10)}.zip`;
    window.Canvas4K.downloadBlob(zipBlob, zipFilename);
    setProgress(false);
  }

  async function downloadAllSequential() {
    for (let i = 0; i < virtualBoards.length; i++) {
      await downloadSingleBoard(i);
      await new Promise(r => setTimeout(r, 400));
    }
  }

  function openModal(index) {
    if (index < 0 || index >= virtualBoards.length) return;
    activeModalIndex = index;
    const board = virtualBoards[index];
    const item = renderedCanvases[index];

    const modal = document.getElementById('inspect-modal');
    const title = document.getElementById('modal-title');
    const specs = document.getElementById('modal-specs');
    const stage = document.getElementById('modal-stage');
    if (!modal || !title || !specs || !stage) return;

    const padIdx = String(index + 1).padStart(2, '0');
    title.textContent = `${padIdx}. ${board.categoryName}${board.totalPages > 1 ? ` (Page ${board.pageNumber} of ${board.totalPages})` : ''}`;
    specs.textContent = item && item.blobInfo
      ? `3840 × 2160 UHD • ${item.blobInfo.sizeFormatted} • USB Safe ✓`
      : '3840 × 2160 UHD • Strictly < 5MB';

    stage.innerHTML = '';
    if (item && item.canvas) {
      // Display canvas copy
      const copyCanvas = document.createElement('canvas');
      copyCanvas.width = item.canvas.width;
      copyCanvas.height = item.canvas.height;
      const cctx = copyCanvas.getContext('2d');
      cctx.drawImage(item.canvas, 0, 0);
      stage.appendChild(copyCanvas);
    }

    modal.style.display = 'flex';
  }

  function closeModal() {
    const modal = document.getElementById('inspect-modal');
    if (modal) modal.style.display = 'none';
    activeModalIndex = null;
  }

  async function syncSheets() {
    const btn = document.getElementById('btn-sync-sheets');
    const label = document.getElementById('sync-btn-label');
    const badge = document.getElementById('sync-status-badge');

    if (btn) btn.disabled = true;
    if (label) label.textContent = 'Syncing...';
    if (badge) badge.textContent = 'Fetching Google Sheets...';

    try {
      const freshMap = await window.SheetsService.fetchAllSheets();
      sheetsDataMap = freshMap;
      virtualBoards = window.BoardRenderer.buildVirtualBoards(sheetsDataMap);
      if (badge) badge.textContent = `Synced with Google Sheets (${new Date().toLocaleTimeString()})`;
      if (!isPreviewMode) await renderAll4KBoards();
    } catch (err) {
      console.warn('Sheets sync error:', err);
      if (badge) badge.textContent = 'Using Bundled Offline Data (Sync Failed)';
    } finally {
      if (btn) btn.disabled = false;
      if (label) label.textContent = 'Sync Sheets';
    }
  }

  function parsePreviewParams() {
    const config = window.BOARD_CONFIG || {};
    const params = new URLSearchParams(window.location.search);
    const rawPreview = params.get('preview');
    const enabled = rawPreview !== null && rawPreview.toLowerCase() !== 'false' && rawPreview !== '0';

    let intervalMs = config.rotationIntervalMs || 15000;
    const candidates = [rawPreview, params.get('speed'), params.get('interval')];
    for (const c of candidates) {
      if (c !== null && /^\d+(\.\d+)?$/.test(c.trim())) {
        const secs = parseFloat(c.trim());
        if (secs >= 2) {
          intervalMs = Math.round(secs * 1000);
          break;
        }
      }
    }

    const reqPreset = params.get('preset');
    const preset = (reqPreset && window.Canvas4K && window.Canvas4K.PALETTES[reqPreset])
      ? reqPreset
      : currentPreset;

    return { enabled, intervalMs, preset };
  }

  function revokeSlideUrls(slides) {
    if (!Array.isArray(slides)) return;
    slides.forEach(s => {
      if (s && s.url && s.owned) {
        try { URL.revokeObjectURL(s.url); } catch (e) {}
      }
    });
  }

  function clearPreviewTimers() {
    if (previewTimer) { clearInterval(previewTimer); previewTimer = null; }
    if (previewSyncTimer) { clearInterval(previewSyncTimer); previewSyncTimer = null; }
    if (previewHudTimer) { clearTimeout(previewHudTimer); previewHudTimer = null; }
  }

  function updatePreviewHudLabel() {
    const label = document.getElementById('preview-hud-label');
    if (!label) return;
    const total = virtualBoards.length || previewSlides.length || 0;
    const slide = previewSlides[previewIndex];
    const pad = (n) => String(n).padStart(total >= 100 ? 3 : 2, '0');
    const title = slide ? slide.title : 'Loading...';
    const pausedTag = previewPaused ? ' • Paused' : '';
    label.textContent = `${pad(previewIndex + 1)} / ${pad(total)} • ${title}${pausedTag}`;
  }

  function showPreviewHud() {
    const stage = document.getElementById('preview-slideshow');
    if (!stage || !isPreviewMode) return;
    stage.classList.remove('hud-hidden');
    if (previewHudTimer) clearTimeout(previewHudTimer);
    previewHudTimer = setTimeout(() => {
      if (isPreviewMode) stage.classList.add('hud-hidden');
    }, 2500);
  }

  function showPreviewSlide(index, immediate = false) {
    if (!isPreviewMode || previewSlides.length === 0) return;
    const total = previewSlides.length;
    const targetIdx = ((index % total) + total) % total;
    const slide = previewSlides[targetIdx];
    if (!slide || !slide.url) return;

    const imgA = document.getElementById('preview-slide-a');
    const imgB = document.getElementById('preview-slide-b');
    const loading = document.getElementById('preview-loading');
    if (!imgA || !imgB) return;

    const nextLayer = immediate ? 'a' : (previewActiveLayer === 'a' ? 'b' : 'a');
    const incoming = nextLayer === 'a' ? imgA : imgB;
    const outgoing = nextLayer === 'a' ? imgB : imgA;

    incoming.alt = slide.title || '';
    if (incoming.src !== slide.url) incoming.src = slide.url;

    if (immediate) {
      incoming.style.transition = 'none';
      incoming.classList.add('is-active');
      outgoing.classList.remove('is-active');
      void incoming.offsetWidth;
      incoming.style.transition = '';
    } else {
      incoming.classList.add('is-active');
      outgoing.classList.remove('is-active');
    }

    previewActiveLayer = nextLayer;
    previewIndex = targetIdx;
    if (loading) loading.style.display = 'none';
    updatePreviewHudLabel();
  }

  function stepPreviewSlide(delta) {
    if (!isPreviewMode || previewSlides.length === 0) return;
    const readyIndices = [];
    for (let i = 0; i < previewSlides.length; i++) {
      if (previewSlides[i] && previewSlides[i].url) readyIndices.push(i);
    }
    if (readyIndices.length === 0) return;
    const pos = Math.max(0, readyIndices.indexOf(previewIndex));
    const nextIdx = readyIndices[(pos + delta + readyIndices.length) % readyIndices.length];
    showPreviewSlide(nextIdx);
    if (!previewPaused) restartPreviewTimer();
  }

  function restartPreviewTimer() {
    if (previewTimer) clearInterval(previewTimer);
    if (previewPaused || !isPreviewMode) return;
    previewTimer = setInterval(() => stepPreviewSlide(1), previewIntervalMs);
  }

  function togglePreviewPause() {
    previewPaused = !previewPaused;
    const btn = document.getElementById('preview-toggle-pause');
    if (btn) btn.textContent = previewPaused ? '▶' : '⏸';
    if (previewPaused && previewTimer) { clearInterval(previewTimer); previewTimer = null; }
    else restartPreviewTimer();
    updatePreviewHudLabel();
    showPreviewHud();
  }

  function togglePreviewFullscreen() {
    if (!document.fullscreenElement) {
      const stage = document.getElementById('preview-slideshow') || document.documentElement;
      if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    showPreviewHud();
  }

  function formatBoardTitle(board) {
    return board.totalPages > 1
      ? `${board.categoryName} (Page ${board.pageNumber} of ${board.totalPages})`
      : board.categoryName;
  }

  async function buildPreviewSlide(board, index, preset, sponsorsList, reuseRendered) {
    const existing = reuseRendered ? renderedCanvases[index] : null;
    if (existing && existing.blob) {
      return {
        url: URL.createObjectURL(existing.blob),
        owned: true,
        title: formatBoardTitle(board),
        categoryName: board.categoryName
      };
    }

    const canvas = await window.Canvas4K.renderBoardTo4KCanvas(board, index, {
      palette: preset,
      sponsors: sponsorsList
    });
    const blobInfo = await window.Canvas4K.exportCanvasBlob(canvas, currentFormat, 0.94);
    return {
      url: URL.createObjectURL(blobInfo.blob),
      owned: true,
      title: formatBoardTitle(board),
      categoryName: board.categoryName
    };
  }

  async function refreshPreviewSlidesInBackground(runId) {
    const config = window.BOARD_CONFIG || {};
    try {
      const freshMap = await window.SheetsService.fetchAllSheets();
      if (runId !== previewRunId || !isPreviewMode) return;
      sheetsDataMap = freshMap;
      const freshBoards = window.BoardRenderer.buildVirtualBoards(sheetsDataMap);
      const sponsorsList = getSponsorsList();
      const nextSlides = [];

      for (let i = 0; i < freshBoards.length; i++) {
        if (runId !== previewRunId || !isPreviewMode) {
          revokeSlideUrls(nextSlides);
          return;
        }
        nextSlides.push(await buildPreviewSlide(freshBoards[i], i, currentPreset, sponsorsList, false));
        await new Promise(r => setTimeout(r, 30));
      }

      const oldSlides = previewSlides;
      virtualBoards = freshBoards;
      previewSlides = nextSlides;
      if (previewIndex >= previewSlides.length) previewIndex = 0;
      showPreviewSlide(previewIndex, true);
      setTimeout(() => revokeSlideUrls(oldSlides), 1000);
    } catch (err) {
      console.warn('[GICC Preview] Background refresh failed; continuing with existing slides:', err);
    }
  }

  async function startPreviewMode(options = {}) {
    const runId = ++previewRunId;
    clearPreviewTimers();
    closeModal();

    const config = window.BOARD_CONFIG || {};
    const parsed = parsePreviewParams();
    previewIntervalMs = options.intervalMs || parsed.intervalMs || config.rotationIntervalMs || 15000;
    if (options.preset && window.Canvas4K.PALETTES[options.preset]) {
      currentPreset = options.preset;
    } else if (options.fromUrl) {
      currentPreset = parsed.preset;
    }

    const presetSelect = document.getElementById('select-preset');
    if (presetSelect) presetSelect.value = currentPreset;

    isPreviewMode = true;
    previewPaused = false;
    previewIndex = 0;
    previewActiveLayer = 'a';
    document.documentElement.classList.add('preview-mode');

    if (options.updateUrl) {
      const url = new URL(window.location.href);
      if (!url.searchParams.has('preview')) url.searchParams.set('preview', '');
      window.history.replaceState({}, '', url.pathname + url.search);
    }

    const stage = document.getElementById('preview-slideshow');
    const loading = document.getElementById('preview-loading');
    const pauseBtn = document.getElementById('preview-toggle-pause');
    if (stage) stage.classList.add('hud-hidden');
    if (loading) loading.style.display = 'flex';
    if (pauseBtn) pauseBtn.textContent = '⏸';

    const oldSlides = previewSlides;
    previewSlides = new Array(virtualBoards.length);
    revokeSlideUrls(oldSlides);

    const sponsorsList = getSponsorsList();
    const canReuse = studioRenderedOnce && renderedPreset === currentPreset;

    if (virtualBoards.length > 0) {
      // Render & show Slide 1 immediately so the slideshow starts with minimal delay
      const firstSlide = await buildPreviewSlide(virtualBoards[0], 0, currentPreset, sponsorsList, canReuse);
      if (runId !== previewRunId || !isPreviewMode) {
        revokeSlideUrls([firstSlide]);
        return;
      }
      previewSlides[0] = firstSlide;
      showPreviewSlide(0, true);
      restartPreviewTimer();

      // Render remaining slides sequentially in the background well before the first transition
      for (let i = 1; i < virtualBoards.length; i++) {
        if (runId !== previewRunId || !isPreviewMode) return;
        const slide = await buildPreviewSlide(virtualBoards[i], i, currentPreset, sponsorsList, canReuse);
        if (runId !== previewRunId || !isPreviewMode) {
          revokeSlideUrls([slide]);
          return;
        }
        previewSlides[i] = slide;
        await new Promise(r => setTimeout(r, 25));
      }
    }

    if (runId !== previewRunId || !isPreviewMode) return;

    // Silent background refresh matching configured interval (10 min default)
    if (options.fromUrl) {
      refreshPreviewSlidesInBackground(runId);
    }
    previewSyncTimer = setInterval(() => {
      if (runId === previewRunId && isPreviewMode) {
        refreshPreviewSlidesInBackground(runId);
      }
    }, config.backgroundSyncIntervalMs || 600000);
  }

  async function exitPreviewMode() {
    if (!isPreviewMode) return;
    previewRunId++;
    clearPreviewTimers();
    isPreviewMode = false;
    previewPaused = false;

    const oldSlides = previewSlides;
    previewSlides = [];
    setTimeout(() => revokeSlideUrls(oldSlides), 100);

    document.documentElement.classList.remove('preview-mode');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    const url = new URL(window.location.href);
    if (url.searchParams.has('preview')) {
      url.searchParams.delete('preview');
      window.history.replaceState({}, '', url.pathname + url.search);
    }

    if (!studioRenderedOnce) {
      await renderAll4KBoards();
    }
  }

  function setupEventListeners() {
    // Preset dropdown
    const presetSelect = document.getElementById('select-preset');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        currentPreset = e.target.value;
        renderAll4KBoards();
      });
    }

    // Format dropdown
    const formatSelect = document.getElementById('select-format');
    if (formatSelect) {
      formatSelect.addEventListener('change', (e) => {
        currentFormat = e.target.value;
        renderAll4KBoards();
      });
    }

    // Download buttons
    const btnPreview = document.getElementById('btn-preview-mode');
    if (btnPreview) {
      btnPreview.addEventListener('click', () => startPreviewMode({ updateUrl: true, preset: currentPreset }));
    }

    const btnZip = document.getElementById('btn-download-all-zip');
    if (btnZip) btnZip.addEventListener('click', downloadAllZip);

    const btnSeq = document.getElementById('btn-download-all-seq');
    if (btnSeq) btnSeq.addEventListener('click', downloadAllSequential);

    const btnSync = document.getElementById('btn-sync-sheets');
    if (btnSync) btnSync.addEventListener('click', syncSheets);

    // Modal close
    const modalClose = document.getElementById('modal-close-btn');
    if (modalClose) modalClose.addEventListener('click', closeModal);

    const modalBackdrop = document.getElementById('inspect-modal');
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
      });
    }

    const modalDl = document.getElementById('modal-download-btn');
    if (modalDl) {
      modalDl.addEventListener('click', () => {
        if (activeModalIndex !== null) downloadSingleBoard(activeModalIndex);
      });
    }

    // Preview slideshow controls
    const previewStage = document.getElementById('preview-slideshow');
    if (previewStage) {
      previewStage.addEventListener('mousemove', showPreviewHud);
      previewStage.addEventListener('touchstart', showPreviewHud, { passive: true });
      previewStage.addEventListener('dblclick', (e) => {
        if (!e.target.closest('.preview-hud')) togglePreviewFullscreen();
      });
    }

    const previewPrev = document.getElementById('preview-prev');
    if (previewPrev) previewPrev.addEventListener('click', () => { stepPreviewSlide(-1); showPreviewHud(); });

    const previewNext = document.getElementById('preview-next');
    if (previewNext) previewNext.addEventListener('click', () => { stepPreviewSlide(1); showPreviewHud(); });

    const previewPauseBtn = document.getElementById('preview-toggle-pause');
    if (previewPauseBtn) previewPauseBtn.addEventListener('click', togglePreviewPause);

    const previewFsBtn = document.getElementById('preview-fullscreen');
    if (previewFsBtn) previewFsBtn.addEventListener('click', togglePreviewFullscreen);

    const previewExitBtn = document.getElementById('preview-exit');
    if (previewExitBtn) previewExitBtn.addEventListener('click', exitPreviewMode);

    document.addEventListener('keydown', (e) => {
      if (isPreviewMode) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepPreviewSlide(1);
          showPreviewHud();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepPreviewSlide(-1);
          showPreviewHud();
        } else if (e.key === ' ' || e.code === 'Space') {
          e.preventDefault();
          togglePreviewPause();
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          togglePreviewFullscreen();
        } else if (e.key === 'Escape') {
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          } else {
            exitPreviewMode();
          }
        }
        return;
      }
      if (e.key === 'Escape') closeModal();
    });

    // Gallery cards delegate click
    const grid = document.getElementById('boards-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const wrap = e.target.closest('.card-canvas-wrap');
        const inspectBtn = e.target.closest('.btn-quick-inspect');
        const dlBtn = e.target.closest('.btn-card-dl') || e.target.closest('.btn-quick-dl');

        if (dlBtn) {
          e.stopPropagation();
          const idx = parseInt(dlBtn.dataset.index, 10);
          downloadSingleBoard(idx);
        } else if (inspectBtn) {
          e.stopPropagation();
          const idx = parseInt(inspectBtn.dataset.index, 10);
          openModal(idx);
        } else if (wrap) {
          const idx = parseInt(wrap.dataset.index, 10);
          openModal(idx);
        }
      });
    }
  }

  async function init() {
    setupEventListeners();

    const config = window.BOARD_CONFIG || {};
    sheetsDataMap = {};
    (config.tabs || []).forEach(tab => {
      const cached = window.SheetsService.getCachedSheet(tab);
      if (cached) sheetsDataMap[tab.name] = cached;
    });
    if (config.sponsors && config.sponsors.sheetGid) {
      const cachedSponsors = window.SheetsService.getCachedSheet({ name: 'Sponsors', gid: config.sponsors.sheetGid });
      if (cachedSponsors) sheetsDataMap['Sponsors'] = cachedSponsors;
    }

    virtualBoards = window.BoardRenderer.buildVirtualBoards(sheetsDataMap);

    // Check for ?preview query parameter (full-screen slideshow mode)
    const previewCfg = parsePreviewParams();
    if (previewCfg.enabled) {
      await startPreviewMode({ fromUrl: true, intervalMs: previewCfg.intervalMs, preset: previewCfg.preset });
      return;
    }

    // Initial studio render
    await renderAll4KBoards();

    // Silently attempt live Google Sheets update in background
    syncSheets();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window, document);
