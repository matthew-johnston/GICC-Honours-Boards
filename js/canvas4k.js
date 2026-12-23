// ========================================================
// GREEN ISLAND CRICKET CLUB - 4K UHD (3840x2160) CANVAS ENGINE
// Engineered for 500-Nit Yealink MeetingDisplay TV
// Strict < 5MB per-image guarantee & USB-ready sequential naming
// ========================================================

(function (window) {
  'use strict';

  const CANVAS_WIDTH = 3840;
  const CANVAS_HEIGHT = 2160;
  const MAX_FILE_SIZE_BYTES = 4.8 * 1024 * 1024; // 4.8 MB limit (< 5MB guaranteed)

  // Calibrated Color Palettes
  // Specially balanced for 500-nit commercial panels (Low APL, Zero Flashbang)
  const PALETTES = {
    // Yealink 500-Nit Evening Clubroom (Recommended default)
    yealinkNight: {
      id: 'yealinkNight',
      name: 'Yealink 500-Nit Clubroom (Night-Safe)',
      description: 'Calibrated for 500-nit TV. Deep espresso mahogany & warm burnished gold to eliminate glare.',
      timberStops: [
        { offset: 0.00, color: '#0d0401' },
        { offset: 0.20, color: '#1a0903' },
        { offset: 0.45, color: '#260e05' },
        { offset: 0.70, color: '#170802' },
        { offset: 1.00, color: '#080200' }
      ],
      plankTones: ['#090301', '#1f0c04', '#0d0401', '#1a0a03', '#080200', '#1c0b03'],
      plankSeamDark: '#050100',
      plankSeamLight: 'rgba(92, 40, 12, 0.35)',
      varnishCenter: 'rgba(102, 50, 12, 0.09)',
      varnishMid: 'rgba(40, 16, 4, 0.05)',
      vignetteOuter: 'rgba(3, 1, 0, 0.65)',
      outerFrameBase: '#0a0301',
      outerFrameMid: '#240d04',
      outerFrameInner: '#0e0401',
      pinstripeGold: '#a87c28',
      goldGradient: [
        { offset: 0.00, color: '#dfbe73' },
        { offset: 0.35, color: '#c59635' },
        { offset: 0.75, color: '#966816' },
        { offset: 1.00, color: '#5e3d08' }
      ],
      goldSolid: '#dfbe73',
      goldMuted: '#c49942',
      goldHighlight: '#ebd493',
      textShadow: 'rgba(5, 2, 0, 0.95)',
      cardBgStops: ['#1c0802', '#0d0300'],
      cardBorder: 'rgba(180, 130, 40, 0.65)',
      // Warm antique-ivory multiply tint softens white plaques on 500-nit night TV with zero edge seam
      logoPlateMultiply: '#e4dacb'
    },

    // 500-Nit Deep Night (Extra Muted)
    yealinkExtraDim: {
      id: 'yealinkExtraDim',
      name: '500-Nit Deep Night (Extra Subdued)',
      description: 'Extra muted luminance stops for late night or dark lounge settings.',
      timberStops: [
        { offset: 0.00, color: '#070200' },
        { offset: 0.22, color: '#130602' },
        { offset: 0.50, color: '#1b0903' },
        { offset: 0.78, color: '#100501' },
        { offset: 1.00, color: '#040100' }
      ],
      plankTones: ['#050100', '#140602', '#080200', '#110501', '#050100', '#130602'],
      plankSeamDark: '#020000',
      plankSeamLight: 'rgba(65, 25, 7, 0.25)',
      varnishCenter: 'rgba(70, 30, 8, 0.06)',
      varnishMid: 'rgba(25, 10, 2, 0.03)',
      vignetteOuter: 'rgba(1, 0, 0, 0.75)',
      outerFrameBase: '#050100',
      outerFrameMid: '#160602',
      outerFrameInner: '#070200',
      pinstripeGold: '#8a641d',
      goldGradient: [
        { offset: 0.00, color: '#bf9948' },
        { offset: 0.38, color: '#a27622' },
        { offset: 0.78, color: '#764e10' },
        { offset: 1.00, color: '#442704' }
      ],
      goldSolid: '#bfa058',
      goldMuted: '#9e7b2e',
      goldHighlight: '#d0b372',
      textShadow: 'rgba(2, 1, 0, 0.98)',
      cardBgStops: ['#120501', '#070200'],
      cardBorder: 'rgba(145, 102, 30, 0.55)',
      // Extra subdued parchment multiply tint for dark late-night clubroom viewing
      logoPlateMultiply: '#c4b8a6'
    },

    // Club Daylight (High Ambient)
    daylight: {
      id: 'daylight',
      name: 'Club Daylight (High Ambient)',
      description: 'Richer mahogany warmth and radiant gold for bright sunlit clubroom daytime viewing.',
      timberStops: [
        { offset: 0.00, color: '#240d04' },
        { offset: 0.22, color: '#441a08' },
        { offset: 0.48, color: '#56230b' },
        { offset: 0.75, color: '#3c1606' },
        { offset: 1.00, color: '#1c0902' }
      ],
      plankTones: ['#1a0802', '#3f1908', '#220b03', '#391507', '#1c0902', '#3a1607'],
      plankSeamDark: '#0d0401',
      plankSeamLight: 'rgba(160, 80, 25, 0.35)',
      varnishCenter: 'rgba(235, 160, 60, 0.14)',
      varnishMid: 'rgba(140, 60, 15, 0.08)',
      vignetteOuter: 'rgba(8, 2, 0, 0.55)',
      outerFrameBase: '#120501',
      outerFrameMid: '#441907',
      outerFrameInner: '#1e0902',
      pinstripeGold: '#d4981d',
      goldGradient: [
        { offset: 0.00, color: '#fbe29a' },
        { offset: 0.35, color: '#f5c847' },
        { offset: 0.75, color: '#cf8d13' },
        { offset: 1.00, color: '#7a4604' }
      ],
      goldSolid: '#f5c847',
      goldMuted: '#e0ae35',
      goldHighlight: '#fff2bf',
      textShadow: 'rgba(10, 3, 0, 0.95)',
      cardBgStops: ['#280f05', '#160601'],
      cardBorder: 'rgba(212, 152, 29, 0.75)',
      // Full natural brightness for sunlit daytime clubroom viewing
      logoPlateMultiply: '#ffffff'
    }
  };

  function createGoldGradient(ctx, x1, y1, x2, y2, stops) {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(s => grad.addColorStop(s.offset, s.color));
    return grad;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawRivet(ctx, cx, cy, radius = 9) {
    ctx.save();
    const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, 1, cx, cy, radius);
    grad.addColorStop(0, '#ebd493');
    grad.addColorStop(0.5, '#b07e22');
    grad.addColorStop(1, '#3a1f04');
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawProceduralTimberBackdrop(ctx, palette) {
    ctx.save();

    // 1. Base Mahogany Timber Gradient
    const baseGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    palette.timberStops.forEach(s => baseGrad.addColorStop(s.offset, s.color));
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 2. 6 Vertical Timber Planks (640px wide each)
    const plankWidth = CANVAS_WIDTH / 6;
    for (let i = 0; i < 6; i++) {
      const px = i * plankWidth;
      ctx.fillStyle = palette.plankTones[i % palette.plankTones.length];
      ctx.globalAlpha = 0.28;
      ctx.fillRect(px, 0, plankWidth, CANVAS_HEIGHT);

      if (i > 0) {
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = palette.plankSeamDark;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, CANVAS_HEIGHT);
        ctx.stroke();

        ctx.strokeStyle = palette.plankSeamLight;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + 2, 0);
        ctx.lineTo(px + 2, CANVAS_HEIGHT);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1.0;

    // 3. Cathedral Grain Waves
    ctx.save();
    ctx.lineWidth = 26;
    ctx.strokeStyle = palette.plankSeamDark;
    ctx.globalAlpha = 0.14;
    for (let waveY = 80; waveY < CANVAS_HEIGHT + 300; waveY += 480) {
      ctx.beginPath();
      ctx.moveTo(0, waveY);
      for (let x = 0; x < CANVAS_WIDTH; x += 960) {
        ctx.quadraticCurveTo(x + 480, waveY + 160, x + 960, waveY);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 4. Subtle Vertical Grain Streaks
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = palette.plankSeamDark;
    ctx.lineWidth = 2;
    for (let gx = 18; gx < CANVAS_WIDTH; gx += 72) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, CANVAS_HEIGHT);
      ctx.stroke();
    }
    ctx.restore();

    // 5. Anti-Flashbang Varnish Amber Glow & Vignette
    const varnishGrad = ctx.createRadialGradient(
      CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.28, 200,
      CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.45, CANVAS_WIDTH * 0.65
    );
    varnishGrad.addColorStop(0.00, palette.varnishCenter);
    varnishGrad.addColorStop(0.50, palette.varnishMid);
    varnishGrad.addColorStop(1.00, palette.vignetteOuter);
    ctx.fillStyle = varnishGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 6. 3D Beveled Outer Timber Frame
    ctx.lineWidth = 56;
    ctx.strokeStyle = palette.outerFrameBase;
    ctx.strokeRect(28, 28, CANVAS_WIDTH - 56, CANVAS_HEIGHT - 56);

    ctx.lineWidth = 22;
    ctx.strokeStyle = palette.outerFrameMid;
    ctx.strokeRect(58, 58, CANVAS_WIDTH - 116, CANVAS_HEIGHT - 116);

    ctx.lineWidth = 6;
    ctx.strokeStyle = palette.outerFrameInner;
    ctx.strokeRect(70, 70, CANVAS_WIDTH - 140, CANVAS_HEIGHT - 140);

    // 7. Inset Antique Gold Pin-Stripe Framing Border
    ctx.save();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = palette.pinstripeGold;
    ctx.globalAlpha = 0.65;
    ctx.shadowColor = palette.textShadow;
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    ctx.strokeRect(96, 78, CANVAS_WIDTH - 192, CANVAS_HEIGHT - 156);
    ctx.restore();

    ctx.restore();
  }


  // ========================================================
  // SPONSOR LOGO PRELOADER, AUTO-TRIM & PLAQUE RENDERER
  // ========================================================
  const sponsorLogoCache = new Map();

  function resolveLogoUrl(rawLogo) {
    if (window.BoardRenderer && typeof window.BoardRenderer.resolveSponsorLogoPath === 'function') {
      return window.BoardRenderer.resolveSponsorLogoPath(rawLogo);
    }
    return rawLogo ? String(rawLogo).trim() : '';
  }

  function isSvgLogo(url) {
    return /\.svg(\?|#|$)/i.test(url) || /^data:image\/svg\+xml/i.test(url);
  }

  function loadImageElement(src) {
    return new Promise((resolve) => {
      const img = new Image();
      if (/^https?:\/\//i.test(src)) {
        try {
          if (new URL(src, window.location.href).origin !== window.location.origin) {
            img.crossOrigin = 'anonymous';
          }
        } catch (e) {
          img.crossOrigin = 'anonymous';
        }
      }
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        console.warn(`[GICC 4K] Failed to load sponsor logo "${src}":`, err);
        resolve(null);
      };
      img.src = src;
    });
  }

  function medianValue(arr) {
    const sorted = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid];
  }

  function analyzeAndPrepareLogo(src, img) {
    const svg = isSvgLogo(src);
    const natW = img.naturalWidth || img.width || 0;
    const natH = img.naturalHeight || img.height || 0;
    if (natW <= 0 || natH <= 0) return null;

    let drawW = natW, drawH = natH;
    if (svg) {
      drawW = 1600;
      drawH = Math.round(natH * (1600 / natW));
    } else if (Math.max(natW, natH) > 2000) {
      const scale = 2000 / Math.max(natW, natH);
      drawW = Math.round(natW * scale);
      drawH = Math.round(natH * scale);
    }

    const offscreen = document.createElement('canvas');
    offscreen.width = drawW;
    offscreen.height = drawH;
    const octx = offscreen.getContext('2d', { willReadFrequently: true });
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(img, 0, 0, drawW, drawH);

    const base = {
      src, canvas: offscreen, sx: 0, sy: 0, sw: drawW, sh: drawH,
      nativeW: natW, nativeH: natH, isSvg: svg, bgColor: '#ffffff'
    };

    let data;
    try {
      data = octx.getImageData(0, 0, drawW, drawH).data;
    } catch (e) {
      console.warn(`[GICC 4K] Could not inspect pixels for "${src}":`, e);
      return base;
    }

    const inset = Math.min(Math.max(4, Math.floor(Math.min(drawW, drawH) * 0.02)), Math.floor(Math.min(drawW, drawH) / 4));
    const corners = [
      [inset, inset], [drawW - 1 - inset, inset],
      [inset, drawH - 1 - inset], [drawW - 1 - inset, drawH - 1 - inset]
    ].map(([cx, cy]) => {
      const i = (cy * drawW + cx) * 4;
      return { r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3] };
    });

    const hasTransparentBg = corners.filter(p => p.a < 128).length >= 3;
    let bgR = 255, bgG = 255, bgB = 255, bgColor = '#ffffff';
    if (!hasTransparentBg) {
      const opaque = corners.filter(p => p.a >= 128);
      bgR = medianValue(opaque.map(p => p.r));
      bgG = medianValue(opaque.map(p => p.g));
      bgB = medianValue(opaque.map(p => p.b));
      bgColor = `rgb(${bgR}, ${bgG}, ${bgB})`;
    }

    const skip = svg ? 0 : Math.min(4, Math.floor(Math.min(drawW, drawH) * 0.015));
    let minX = drawW, minY = drawH, maxX = -1, maxY = -1, lumSum = 0, fgCount = 0;

    for (let y = skip; y < drawH - skip; y++) {
      const row = y * drawW * 4;
      for (let x = skip; x < drawW - skip; x++) {
        const i = row + x * 4;
        if (data[i + 3] <= 24) continue;
        const isFg = hasTransparentBg
          ? true
          : (Math.abs(data[i] - bgR) > 28 || Math.abs(data[i + 1] - bgG) > 28 || Math.abs(data[i + 2] - bgB) > 28);
        if (isFg) {
          if (hasTransparentBg) {
            lumSum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            fgCount++;
          }
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (hasTransparentBg && fgCount > 0) {
      bgColor = (lumSum / fgCount) > 220 ? null : '#ffffff';
    }

    if (!svg && maxX > minX && maxY > minY) {
      const sx = Math.max(0, minX - 2);
      const sy = Math.max(0, minY - 2);
      const sw = Math.min(drawW, maxX + 3) - sx;
      const sh = Math.min(drawH, maxY + 3) - sy;
      if (sw * sh > drawW * drawH * 0.05) {
        return {
          src, canvas: offscreen, sx, sy, sw, sh,
          nativeW: natW * (sw / drawW), nativeH: natH * (sh / drawH),
          isSvg: false, bgColor
        };
      }
    }

    return { ...base, bgColor };
  }

  function prepareSponsorLogo(rawLogo) {
    const src = resolveLogoUrl(rawLogo);
    if (!src) return Promise.resolve(null);
    if (sponsorLogoCache.has(src)) return sponsorLogoCache.get(src);
    const promise = loadImageElement(src).then(img => img ? analyzeAndPrepareLogo(src, img) : null);
    sponsorLogoCache.set(src, promise);
    return promise;
  }

  async function preloadSponsorLogos(sponsors) {
    const map = new Map();
    if (!Array.isArray(sponsors) || sponsors.length === 0) return map;
    const uniqueSrcs = Array.from(new Set(sponsors.map(sp => sp && resolveLogoUrl(sp.logo)).filter(Boolean)));
    const results = await Promise.all(uniqueSrcs.map(async src => [src, await prepareSponsorLogo(src)]));
    results.forEach(([src, prepared]) => {
      if (prepared) map.set(src, prepared);
    });
    return map;
  }

  function drawSponsorPlaque(ctx, sponsor, logoData, x, y, width, height, palette, variant = 'header') {
    if (!sponsor || (!sponsor.name && !logoData)) return;
    ctx.save();

    const isDedicated = variant === 'dedicated';
    const outerRadius = isDedicated ? 20 : 14;
    const inset = isDedicated ? 42 : 22;
    const innerRadius = isDedicated ? 10 : 8;
    const rivetOffset = isDedicated ? 22 : 12;
    const rivetRadius = isDedicated ? 9.5 : 5;

    // 1. Outer Mahogany & Gold-Bordered Plaque
    drawRoundedRect(ctx, x, y, width, height, outerRadius);
    const cardGrad = ctx.createLinearGradient(x, y, x, y + height);
    cardGrad.addColorStop(0, palette.cardBgStops[0]);
    cardGrad.addColorStop(1, palette.cardBgStops[1]);
    ctx.fillStyle = cardGrad;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = isDedicated ? 22 : 14;
    ctx.shadowOffsetX = isDedicated ? 3 : 2;
    ctx.shadowOffsetY = isDedicated ? 8 : 6;
    ctx.fill();

    ctx.lineWidth = isDedicated ? 3.5 : 2.5;
    ctx.strokeStyle = palette.cardBorder;
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // 2. Image-Only Mode (when logo loaded)
    if (logoData && logoData.canvas) {
      const plateX = x + inset, plateY = y + inset;
      const plateW = width - inset * 2, plateH = height - inset * 2;

      ctx.save();
      drawRoundedRect(ctx, plateX, plateY, plateW, plateH, innerRadius);
      ctx.clip();

      if (logoData.bgColor) {
        ctx.fillStyle = logoData.bgColor;
        ctx.fillRect(plateX, plateY, plateW, plateH);
      }

      const padX = plateW * (logoData.isSvg ? 0.01 : (isDedicated ? 0.055 : 0.045));
      const padY = plateH * (logoData.isSvg ? 0.01 : (isDedicated ? 0.08 : 0.07));
      const availW = Math.max(10, plateW - padX * 2);
      const availH = Math.max(10, plateH - padY * 2);

      const srcAspect = logoData.sw / logoData.sh;
      let targetW = availW, targetH = targetW / srcAspect;
      if (targetH > availH) {
        targetH = availH;
        targetW = targetH * srcAspect;
      }

      if (!logoData.isSvg && logoData.nativeW > 0) {
        const maxUpscale = isDedicated ? 2.2 : 2.0;
        const maxW = logoData.nativeW * maxUpscale, maxH = logoData.nativeH * maxUpscale;
        if (targetW > maxW || targetH > maxH) {
          const clamp = Math.min(maxW / targetW, maxH / targetH);
          targetW *= clamp;
          targetH *= clamp;
        }
      }

      const drawX = plateX + (plateW - targetW) / 2;
      const drawY = plateY + (plateH - targetH) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(logoData.canvas, logoData.sx, logoData.sy, logoData.sw, logoData.sh, drawX, drawY, targetW, targetH);

      // Seamless 500-nit anti-glare calibration across both enamel plate and logo
      if (logoData.bgColor && palette.logoPlateMultiply && palette.logoPlateMultiply.toLowerCase() !== '#ffffff') {
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = palette.logoPlateMultiply;
        ctx.fillRect(plateX, plateY, plateW, plateH);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();

      ctx.save();
      drawRoundedRect(ctx, plateX, plateY, plateW, plateH, innerRadius);
      ctx.lineWidth = isDedicated ? 2.5 : 1.5;
      ctx.strokeStyle = palette.cardBorder;
      ctx.stroke();
      ctx.restore();

      drawRivet(ctx, x + rivetOffset, y + rivetOffset, rivetRadius);
      drawRivet(ctx, x + width - rivetOffset, y + rivetOffset, rivetRadius);
      drawRivet(ctx, x + rivetOffset, y + height - rivetOffset, rivetRadius);
      drawRivet(ctx, x + width - rivetOffset, y + height - rivetOffset, rivetRadius);
      ctx.restore();
      return;
    }

    // 3. Fallback Text Mode (only if logo is missing or failed to load)
    if (isDedicated) {
      drawRoundedRect(ctx, x + 12, y + 12, width - 24, height - 24, 12);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(180, 130, 40, 0.3)';
      ctx.stroke();
    }
    const rOff = isDedicated ? 28 : 16, rRad = isDedicated ? 10 : 7;
    drawRivet(ctx, x + rOff, y + rOff, rRad);
    drawRivet(ctx, x + width - rOff, y + rOff, rRad);
    drawRivet(ctx, x + rOff, y + height - rOff, rRad);
    drawRivet(ctx, x + width - rOff, y + height - rOff, rRad);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = isDedicated ? '800 48px "Cinzel", serif' : '700 24px "Cinzel", serif';
    ctx.fillStyle = createGoldGradient(ctx, x, y + (isDedicated ? 40 : 20), x, y + height - (isDedicated ? 40 : 20), palette.goldGradient);
    ctx.shadowColor = palette.textShadow;
    ctx.shadowBlur = isDedicated ? 6 : 3;
    ctx.shadowOffsetX = isDedicated ? 2 : 1;
    ctx.shadowOffsetY = isDedicated ? 4 : 2;

    const maxW = width - (isDedicated ? 120 : 48);
    const words = String(sponsor.name || '').toUpperCase().split(' ').filter(Boolean);
    let lines = [], cur = '';
    for (let w = 0; w < words.length; w++) {
      const test = cur ? cur + ' ' + words[w] : words[w];
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[w]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    if (!isDedicated && lines.length > 3) lines = lines.slice(0, 3);

    const lh = isDedicated ? 58 : 28;
    const sy = y + height / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((line, idx) => ctx.fillText(line, x + width / 2, sy + idx * lh));
    ctx.restore();
  }

  function drawHeaderSponsorCard(ctx, sponsor, logoData, x, y, width, height, palette) {
    drawSponsorPlaque(ctx, sponsor, logoData, x, y, width, height, palette, 'header');
  }


  function fitText(ctx, text, maxWidth) {
    if (!text) return '';
    const str = String(text);
    if (ctx.measureText(str).width <= maxWidth) return str;
    let truncated = str;
    while (truncated.length > 0 && ctx.measureText(truncated + '…').width > maxWidth) {
      truncated = truncated.slice(0, -1);
    }
    return truncated ? truncated + '…' : '';
  }

  function drawHeader(ctx, board, boardIndex, palette, sponsorsList, logoMap) {
    ctx.save();

    if (sponsorsList && sponsorsList.length > 0 && !board.isSponsorsBoard) {
      const leftSponsor = sponsorsList[(boardIndex * 2) % sponsorsList.length];
      const rightSponsor = sponsorsList.length > 1
        ? sponsorsList[(boardIndex * 2 + 1) % sponsorsList.length]
        : leftSponsor;

      const leftLogo = leftSponsor && logoMap ? logoMap.get(resolveLogoUrl(leftSponsor.logo)) || null : null;
      const rightLogo = rightSponsor && logoMap ? logoMap.get(resolveLogoUrl(rightSponsor.logo)) || null : null;

      const plaqueW = 520;
      const plaqueH = 176;
      const plaqueY = 112;
      drawHeaderSponsorCard(ctx, leftSponsor, leftLogo, 130, plaqueY, plaqueW, plaqueH, palette);
      drawHeaderSponsorCard(ctx, rightSponsor, rightLogo, CANVAS_WIDTH - 130 - plaqueW, plaqueY, plaqueW, plaqueH, palette);
    }

    const centerX = CANVAS_WIDTH / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 78px "Cinzel", serif';

    const titleGrad = createGoldGradient(ctx, centerX, 110, centerX, 195, palette.goldGradient);
    ctx.fillStyle = titleGrad;
    ctx.shadowColor = palette.textShadow;
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    ctx.fillText('GREEN ISLAND CRICKET CLUB', centerX, 160);

    const dividerY = 224;
    const dividerHalfWidth = 420;
    ctx.save();
    ctx.shadowBlur = 0;

    const leftGrad = ctx.createLinearGradient(centerX - dividerHalfWidth, dividerY, centerX - 36, dividerY);
    leftGrad.addColorStop(0, 'transparent');
    leftGrad.addColorStop(1, palette.goldSolid);
    ctx.strokeStyle = leftGrad;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX - dividerHalfWidth, dividerY);
    ctx.lineTo(centerX - 36, dividerY);
    ctx.stroke();

    const rightGrad = ctx.createLinearGradient(centerX + 36, dividerY, centerX + dividerHalfWidth, dividerY);
    rightGrad.addColorStop(0, palette.goldSolid);
    rightGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(centerX + 36, dividerY);
    ctx.lineTo(centerX + dividerHalfWidth, dividerY);
    ctx.stroke();

    ctx.font = '900 26px "Cinzel", serif';
    ctx.fillStyle = palette.goldSolid;
    ctx.fillText('◆', centerX, dividerY);
    ctx.restore();

    const sublineY = 295;
    const categoryName = String(board.categoryName || '').toUpperCase();

    ctx.font = '800 52px "Cinzel", serif';
    const subGrad = createGoldGradient(ctx, centerX, sublineY - 30, centerX, sublineY + 30, palette.goldGradient);
    ctx.fillStyle = subGrad;
    ctx.shadowColor = palette.textShadow;
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 3;

    if (board.totalPages > 1) {
      const catMetrics = ctx.measureText(categoryName);
      const pillText = `PAGE ${board.pageNumber} OF ${board.totalPages}`;
      ctx.font = '700 24px "Cinzel", serif';
      const pillMetrics = ctx.measureText(pillText);
      const gap = 32;
      const pillBoxW = pillMetrics.width + 44;
      const pillBoxH = 46;

      const totalGroupW = catMetrics.width + gap + pillBoxW;
      const startX = centerX - totalGroupW / 2;

      ctx.font = '800 52px "Cinzel", serif';
      ctx.textAlign = 'left';
      ctx.fillText(categoryName, startX, sublineY);

      const pillX = startX + catMetrics.width + gap;
      const pillY = sublineY - pillBoxH / 2 - 2;

      ctx.save();
      drawRoundedRect(ctx, pillX, pillY, pillBoxW, pillBoxH, 14);
      ctx.fillStyle = 'rgba(24, 7, 2, 0.85)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 6;
      ctx.fill();

      ctx.lineWidth = 1.8;
      ctx.strokeStyle = palette.cardBorder;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 24px "Cinzel", serif';
      ctx.fillStyle = palette.goldHighlight;
      ctx.shadowColor = palette.textShadow;
      ctx.shadowBlur = 2;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      ctx.fillText(pillText, pillX + pillBoxW / 2, pillY + pillBoxH / 2 + 1);
      ctx.restore();
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(categoryName, centerX, sublineY);
    }

    ctx.restore();
  }


  function drawStageRecords(ctx, board, palette) {
    ctx.save();

    const stageTop = 380;
    const stageBottom = 2050;
    const availableHeight = stageBottom - stageTop;
    const stageLeft = 140;
    const stageRight = CANVAS_WIDTH - 140;
    const availableWidth = stageRight - stageLeft;

    const colCount = board.visualColumns || 2;
    const rowsPerCol = board.rowsPerColumn || 22;
    const items = board.items || [];

    const columnsData = [];
    let remainingItems = items.length;
    let itemIdx = 0;
    for (let c = 0; c < colCount; c++) {
      const remainingCols = colCount - c;
      const countForThisCol = Math.min(rowsPerCol, Math.ceil(remainingItems / remainingCols));
      columnsData.push(items.slice(itemIdx, itemIdx + countForThisCol));
      itemIdx += countForThisCol;
      remainingItems -= countForThisCol;
    }

    const colWidth = (availableWidth - (colCount - 1) * 60) / colCount;
    const rowHeight = availableHeight / 23;

    for (let c = 0; c < colCount; c++) {
      const colX = stageLeft + c * (colWidth + 60);
      const colRows = columnsData[c] || [];

      if (c > 0) {
        const divX = colX - 30;
        const divGrad = ctx.createLinearGradient(divX, stageTop, divX, stageBottom);
        divGrad.addColorStop(0.00, 'rgba(168, 124, 40, 0.15)');
        divGrad.addColorStop(0.12, palette.goldSolid);
        divGrad.addColorStop(0.88, palette.goldMuted);
        divGrad.addColorStop(1.00, 'rgba(168, 124, 40, 0.15)');

        ctx.save();
        ctx.strokeStyle = divGrad;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(divX, stageTop + 10);
        ctx.lineTo(divX, stageBottom - 10);
        ctx.stroke();
        ctx.restore();
      }

      // Dynamically measure column widths for this visual column to prevent any text cut-offs
      const sampleRow = colRows[0] || [];
      const colFieldCount = sampleRow.length;

      let c1Width = 0;
      let c2Width = 0;

      if (colFieldCount === 2) {
        ctx.font = '600 34px "Montserrat", sans-serif';
        let maxField0 = 0;
        for (const row of colRows) {
          if (row && row[0]) {
            const w = ctx.measureText(String(row[0])).width;
            if (w > maxField0) maxField0 = w;
          }
        }
        // Left column sized with padding; minimum 220px, capped at 65% of colWidth
        c1Width = Math.min(Math.max(maxField0 + 36, 220), colWidth * 0.65);
      } else if (colFieldCount === 3) {
        ctx.font = '600 33px "Montserrat", sans-serif';
        let maxField0 = 0;
        for (const row of colRows) {
          if (row && row[0]) {
            const w = ctx.measureText(String(row[0])).width;
            if (w > maxField0) maxField0 = w;
          }
        }
        c1Width = Math.min(Math.max(maxField0 + 36, 180), colWidth * 0.48);

        ctx.font = '700 34px "Montserrat", sans-serif';
        let maxField1 = 0;
        for (const row of colRows) {
          if (row && row[1]) {
            const w = ctx.measureText(String(row[1])).width;
            if (w > maxField1) maxField1 = w;
          }
        }
        c2Width = maxField1;
      }

      for (let r = 0; r < colRows.length; r++) {
        const row = colRows[r];
        const rowY = stageTop + r * rowHeight + rowHeight * 0.65;

        ctx.save();
        ctx.shadowColor = palette.textShadow;
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 2;

        if (colFieldCount === 1) {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '700 38px "Cinzel", serif';
          ctx.fillStyle = palette.goldSolid;
          const text = fitText(ctx, row[0], colWidth - 40);
          ctx.fillText(text, colX + colWidth / 2, rowY);
        } else if (colFieldCount === 2) {
          const nameWidth = colWidth - c1Width - 25;

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '600 34px "Montserrat", sans-serif';
          ctx.fillStyle = palette.goldMuted;
          const leftText = fitText(ctx, row[0], c1Width - 10);
          ctx.fillText(leftText, colX + 10, rowY);

          ctx.font = '700 35px "Montserrat", sans-serif';
          ctx.fillStyle = palette.goldSolid;
          const rightText = fitText(ctx, row[1], nameWidth);
          ctx.fillText(rightText, colX + c1Width + 15, rowY);
        } else if (colFieldCount === 3) {
          // Col 1: left aligned (season / milestone category)
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '600 33px "Montserrat", sans-serif';
          ctx.fillStyle = palette.goldMuted;
          const c1Text = fitText(ctx, row[0], c1Width - 10);
          ctx.fillText(c1Text, colX + 10, rowY);

          // Col 3: right aligned at column edge (scores / player figures / player name)
          ctx.textAlign = 'right';
          ctx.font = '700 34px "Montserrat", sans-serif';
          ctx.fillStyle = palette.goldHighlight;
          const c3Available = colWidth - c1Width - c2Width - 40;
          const c3Text = fitText(ctx, row[2], Math.max(c3Available, colWidth * 0.45));
          ctx.fillText(c3Text, colX + colWidth - 10, rowY);

          // Col 2: middle field left aligned after Col 1
          ctx.textAlign = 'left';
          ctx.font = '700 34px "Montserrat", sans-serif';
          ctx.fillStyle = palette.goldSolid;
          const actualC3Width = ctx.measureText(c3Text).width;
          const c2Available = colWidth - c1Width - actualC3Width - 50;
          const c2Text = fitText(ctx, row[1], Math.max(c2Available, 150));
          ctx.fillText(c2Text, colX + c1Width + 15, rowY);
        } else {
          const fieldW = (colWidth - 20) / colFieldCount;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '600 32px "Montserrat", sans-serif';
          ctx.fillStyle = palette.goldSolid;
          row.forEach((cell, idx) => {
            const txt = fitText(ctx, cell, fieldW - 10);
            ctx.fillText(txt, colX + 10 + idx * fieldW, rowY);
          });
        }

        ctx.restore();
      }
    }

    ctx.restore();
  }


  function buildSponsorRowCounts(count) {
    if (count <= 0) return [];
    if (count <= 3) return [count];
    if (count === 4) return [2, 2];
    if (count === 5) return [3, 2];
    if (count === 6) return [3, 3];

    const maxCols = count >= 9 ? 4 : 3;
    const rows = Math.ceil(count / maxCols);
    const counts = [];
    let remaining = count;
    for (let r = 0; r < rows; r++) {
      const remainingRows = rows - r;
      const c = Math.ceil(remaining / remainingRows);
      counts.push(c);
      remaining -= c;
    }
    return counts;
  }

  function drawDedicatedSponsorsBoard(ctx, board, palette, logoMap) {
    ctx.save();

    const stageTop = 380;
    const stageBottom = 2040;
    const availableHeight = stageBottom - stageTop;
    const stageLeft = 180;
    const stageRight = CANVAS_WIDTH - 180;
    const availableWidth = stageRight - stageLeft;

    const sponsors = board.items || [];
    const count = sponsors.length;
    if (count === 0) {
      ctx.restore();
      return;
    }

    const rowCounts = buildSponsorRowCounts(count);
    const rows = rowCounts.length;
    const maxCols = Math.max(...rowCounts);
    const cardGapX = maxCols >= 3 ? 68 : 84;
    const cardGapY = rows >= 3 ? 52 : 68;
    const cardWidth = Math.min((availableWidth - (maxCols - 1) * cardGapX) / maxCols, 1480);
    const cardHeight = Math.min((availableHeight - (rows - 1) * cardGapY) / rows, 540);

    const totalGridH = rows * cardHeight + (rows - 1) * cardGapY;
    const startY = stageTop + (availableHeight - totalGridH) / 2;

    let sponsorIdx = 0;
    rowCounts.forEach((colsInRow, rowIdx) => {
      const rowWidth = colsInRow * cardWidth + (colsInRow - 1) * cardGapX;
      const rowStartX = stageLeft + (availableWidth - rowWidth) / 2;
      const cardY = startY + rowIdx * (cardHeight + cardGapY);

      for (let colIdx = 0; colIdx < colsInRow; colIdx++) {
        const sp = sponsors[sponsorIdx++];
        if (!sp) continue;
        const cardX = rowStartX + colIdx * (cardWidth + cardGapX);
        const logoData = logoMap ? logoMap.get(resolveLogoUrl(sp.logo)) || null : null;
        drawSponsorPlaque(ctx, sp, logoData, cardX, cardY, cardWidth, cardHeight, palette, 'dedicated');
      }
    });

    ctx.restore();
  }


  async function renderBoardTo4KCanvas(board, boardIndex, options = {}) {
    const paletteKey = options.palette || 'yealinkNight';
    const palette = PALETTES[paletteKey] || PALETTES.yealinkNight;
    const sponsorsList = options.sponsors || [];

    // Preload sponsor logos needed for this board in parallel with fonts
    let sponsorsToPreload = [];
    if (board.isSponsorsBoard) {
      sponsorsToPreload = board.items || [];
    } else if (sponsorsList.length > 0) {
      const leftSponsor = sponsorsList[(boardIndex * 2) % sponsorsList.length];
      const rightSponsor = sponsorsList.length > 1
        ? sponsorsList[(boardIndex * 2 + 1) % sponsorsList.length]
        : leftSponsor;
      sponsorsToPreload = [leftSponsor, rightSponsor].filter(Boolean);
    }

    const [, logoMap] = await Promise.all([
      (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve(),
      preloadSponsorLogos(sponsorsToPreload)
    ]);

    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d', { alpha: false });

    // 1. Procedural 4K Hardwood Timber & Frame
    drawProceduralTimberBackdrop(ctx, palette);

    // 2. Straight Header, Diamond Divider & Subline Title
    drawHeader(ctx, board, boardIndex, palette, sponsorsList, logoMap);

    // 3. Stage Content
    if (board.isSponsorsBoard) {
      drawDedicatedSponsorsBoard(ctx, board, palette, logoMap);
    } else {
      drawStageRecords(ctx, board, palette);
    }

    return canvas;
  }

  async function exportCanvasBlob(canvas, requestedFormat = 'image/jpeg', initialQuality = 0.94) {
    let format = requestedFormat;
    let quality = initialQuality;

    function getBlob(fmt, q) {
      return new Promise((resolve, reject) => {
        try {
          canvas.toBlob((b) => {
            if (!b) reject(new Error('Canvas export returned empty image blob.'));
            else resolve(b);
          }, fmt, q);
        } catch (err) {
          if (err && err.name === 'SecurityError') {
            reject(new Error('Browser blocked 4K export because local images were opened via file://. Run "npm start" or open via a web server (e.g. VS Code Live Server / GitHub Pages).'));
          } else {
            reject(err);
          }
        }
      });
    }

    let blob = await getBlob(format, quality);

    // Strict < 5MB Guarantee: If PNG exceeds 4.8MB, convert to high-fidelity JPEG
    if (format === 'image/png' && blob.size > MAX_FILE_SIZE_BYTES) {
      console.warn(`[GICC 4K] PNG size (${(blob.size / 1024 / 1024).toFixed(2)} MB) exceeded 4.8MB limit. Converting to 4K JPEG to guarantee < 5MB.`);
      format = 'image/jpeg';
      quality = 0.94;
      blob = await getBlob(format, quality);
    }

    // If JPEG exceeds 4.8MB, step down quality
    if (format === 'image/jpeg') {
      const qualitySteps = [0.92, 0.88, 0.84, 0.80, 0.75];
      let stepIdx = 0;
      while (blob.size > MAX_FILE_SIZE_BYTES && stepIdx < qualitySteps.length) {
        quality = qualitySteps[stepIdx++];
        console.warn(`[GICC 4K] Image size was > 4.8MB. Stepping down JPEG quality to ${quality}...`);
        blob = await getBlob(format, quality);
      }
    }

    return {
      blob,
      sizeBytes: blob.size,
      sizeFormatted: (blob.size / (1024 * 1024)).toFixed(2) + ' MB',
      format,
      quality,
      isUnder5MB: blob.size < 5.0 * 1024 * 1024
    };
  }

  function generateSequentialFilename(board, boardIndex, totalBoards, extension = 'jpg') {
    const padLength = totalBoards >= 100 ? 3 : 2;
    const prefix = String(boardIndex + 1).padStart(padLength, '0');

    let cleanName = String(board.categoryName || 'Board')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    if (board.totalPages > 1) {
      cleanName += `_Page_${board.pageNumber}_of_${board.totalPages}`;
    }

    return `${prefix}_GICC_${cleanName}.${extension}`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 400);
  }

  window.Canvas4K = {
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    MAX_FILE_SIZE_BYTES,
    PALETTES,
    renderBoardTo4KCanvas,
    exportCanvasBlob,
    generateSequentialFilename,
    downloadBlob
  };
})(window);

