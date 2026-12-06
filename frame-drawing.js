// ==================== ENGINE VẼ KHUNG (frame-drawing) ====================
// Tách khỏi app.js để giữ ngân sách dòng: toàn bộ code vẽ khung canvas
// (Chuẩn Studio, khung adaptive theo chủ đề, glyph trang trí) nằm ở đây.
// app.js gọi qua window.SnapboxFrameDraw.* trong nhánh xuất PNG 300 DPI.

(function (global) {
  'use strict';

function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color) {
  let rot = Math.PI / 2 * 3;
  let x = cx;
  let y = cy;
  let step = Math.PI / spikes;

  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

const ADAPTIVE_FRAME_GLYPHS = {
  'ai-tet-an-vui': '🏮 ✦ 🏮',
  'ai-hoi-an': '🏮 ✦ 🏮',
  'ai-trung-thu': '🌕 🏮 🐇',
  'ai-graduation': '🎓 ✦ 🎓',
  'ai-womens-day': '🌸 ♡ 🌸',
  'ai-birthday-cherry': '🍒 ♡ 🍓',
  'ai-couple-rose': '🌹 ♡ 🌹',
  'ai-wedding-gold': '✦ ♡ ✦',
  'ai-kpop-neon': '★ ✦ ★',
  'ai-scrapbook': '★ ☺ ♡',
  'polaroid-onestep-film': '▭ ▭ ▭',
  'onestep-burgundy-bloom': '✿ ✦ ✿'
};

function drawAdaptiveThemedFrame(ctx, w, h, frameCfg) {
  const accent = (frameCfg && frameCfg.color) || '#795290';
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, shadeColor(accent, -0.28));
  grad.addColorStop(1, accent);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const borderInset = Math.max(6, Math.round(w * 0.016));
  ctx.strokeStyle = shadeColor(accent, 0.45);
  ctx.lineWidth = Math.max(3, Math.round(w * 0.006));
  ctx.strokeRect(borderInset, borderInset, w - borderInset * 2, h - borderInset * 2);

  const glyphs = (frameCfg && ADAPTIVE_FRAME_GLYPHS[frameCfg.id]) || '✦ ✦ ✦';
  const glyphSize = Math.max(16, Math.round(w * 0.045));
  ctx.font = `${glyphSize}px sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillText(glyphs, borderInset + 8, borderInset + glyphSize + 4);
  ctx.textAlign = 'right';
  ctx.fillText(glyphs, w - borderInset - 8, h - borderInset - 10);
  ctx.textAlign = 'left';
}

function shadeColor(hex, percent) {
  const c = hex.replace('#', '');
  const num = parseInt(c.length === 3 ? c.split('').map(ch => ch + ch).join('') : c, 16);
  let r = (num >> 16) & 0xff, g = (num >> 8) & 0xff, b = num & 0xff;
  const mix = (channel) => {
    const target = percent < 0 ? 0 : 255;
    return Math.round(channel + (target - channel) * Math.abs(percent));
  };
  r = mix(r); g = mix(g); b = mix(b);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawCustomFramePattern(ctx, w, h, frameCfg) {
  const id = frameCfg ? frameCfg.id : 'photoism-navy';
  const baseColor = frameCfg ? (frameCfg.color || '#1B2430') : '#1B2430';

  // Base background fill
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Bộ khung "Chuẩn Studio" — trang trí mảnh đúng phong cách booth ngoài hàng
  if (id && id.startsWith('std-')) {
    const inner = Math.round(Math.min(w, h) * 0.02); // khoảng cách viền trong
    const lineW = Math.max(2, Math.round(w * 0.005));

    if (id === 'std-photoism-cream') {
      // Hairline kép mảnh quanh mép — kiểu Photoism Classic
      ctx.strokeStyle = 'rgba(22, 19, 31, 0.35)';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.strokeStyle = 'rgba(22, 19, 31, 0.12)';
      ctx.strokeRect(inner + lineW * 2.2, inner + lineW * 2.2, w - (inner + lineW * 2.2) * 2, h - (inner + lineW * 2.2) * 2);
    } else if (id === 'std-haru-black') {
      // Thanh trắng mảnh ở chân dải — kiểu HaruFilm
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(0, h - h * 0.018, w, h * 0.018);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
    } else if (id === 'std-seongsu-mint') {
      ctx.strokeStyle = 'rgba(27, 36, 48, 0.3)';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      // Chấm tròn nhỏ hai góc — điểm nhấn cửa hàng mint
      ctx.fillStyle = 'rgba(27, 36, 48, 0.28)';
      const dot = Math.max(3, w * 0.008);
      [inner, w - inner].forEach(cx => {
        ctx.beginPath();
        ctx.arc(cx, inner + dot, dot / 2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'std-ivory-gold') {
      // Viền vàng đồng mảnh + đường chỉ đôi
      ctx.strokeStyle = '#C9A227';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.strokeStyle = 'rgba(201, 162, 39, 0.45)';
      ctx.lineWidth = Math.max(1, lineW / 2);
      ctx.strokeRect(inner + lineW * 2, inner + lineW * 2, w - (inner + lineW * 2) * 2, h - (inner + lineW * 2) * 2);
    } else if (id === 'std-seoul-night') {
      // Dải gradient neon tím-hồng trên đỉnh — đèn phố Seoul
      const band = ctx.createLinearGradient(0, 0, w, 0);
      band.addColorStop(0, '#7C3AED');
      band.addColorStop(0.5, '#EC4899');
      band.addColorStop(1, '#7C3AED');
      ctx.fillStyle = band;
      ctx.fillRect(0, 0, w, Math.max(6, h * 0.012));
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.4)';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
    } else if (id === 'std-film-date') {
      // Thanh cam kiểu máy film dùng 1 lần + khung date chữ nhật
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(0, h - h * 0.016, w, h * 0.016);
      const stampW = w * 0.16, stampH = h * 0.016;
      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = Math.max(2, lineW);
      ctx.strokeRect(w - stampW - inner, h * 0.02, stampW, stampH);
      ctx.fillStyle = '#EA580C';
      ctx.font = `bold ${Math.round(stampH * 0.62)}px "DM Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const now = new Date();
      const stamp = `'${String(now.getFullYear()).slice(-2)} ${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}`;
      ctx.fillText(stamp, w - stampW - inner + stampW / 2, h * 0.02 + stampH / 2);
    } else if (id === 'std-cheongdam-gray') {
      // Viền mảnh + thanh đen dưới chân — tối giản kiểu Cheongdam
      ctx.strokeStyle = 'rgba(22, 19, 31, 0.22)';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.fillStyle = '#16131F';
      ctx.fillRect(0, h - h * 0.014, w, h * 0.014);
    } else if (id === 'std-rose-quartz') {
      ctx.strokeStyle = '#D98CA6';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.strokeStyle = 'rgba(217, 140, 166, 0.4)';
      ctx.strokeRect(inner + 8, inner + 8, w - (inner + 8) * 2, h - (inner + 8) * 2);
    } else if (id === 'std-champagne') {
      // Nền kem ánh kim + viền vàng đồng + chấm sao nhỏ tinh tế ở mép
      ctx.strokeStyle = '#C9A227';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.save();
      ctx.fillStyle = 'rgba(201, 162, 39, 0.65)';
      const step = Math.max(40, Math.round(w * 0.12));
      for (let x = inner * 2; x <= w - inner * 2; x += step) {
        drawStar(ctx, x, inner * 0.55, 4, Math.max(4, w * 0.008), Math.max(2, w * 0.0035));
        drawStar(ctx, x, h - inner * 0.55, 4, Math.max(4, w * 0.008), Math.max(2, w * 0.0035));
      }
      ctx.restore();
    } else if (id === 'std-retro-film') {
      // Nền đen than + lỗ phim cổ điển ở 2 mép dải
      ctx.strokeStyle = 'rgba(244, 239, 230, 0.35)';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.save();
      ctx.fillStyle = 'rgba(244, 239, 230, 0.45)';
      const holeW = Math.max(8, Math.round(w * 0.018));
      const holeH = Math.max(12, Math.round(holeW * 1.4));
      const holeGap = holeH * 2.2;
      for (let y = inner; y < h - inner; y += holeGap) {
        ctx.fillRect(inner * 0.35, y, holeW, holeH);
        ctx.fillRect(w - inner * 0.35 - holeW, y, holeW, holeH);
      }
      ctx.restore();
    } else if (id === 'std-matcha') {
      // Nền xanh kem dịu + viền xanh trà + chấm nhỏ tinh tế ở mép
      ctx.strokeStyle = '#4A7C59';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.save();
      ctx.fillStyle = 'rgba(74, 124, 89, 0.45)';
      const step = Math.max(36, Math.round(w * 0.1));
      const r = Math.max(2.5, w * 0.004);
      for (let x = inner * 2; x <= w - inner * 2; x += step) {
        ctx.beginPath();
        ctx.arc(x, inner * 0.55, r, 0, Math.PI * 2);
        ctx.arc(x, h - inner * 0.55, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (id === 'std-lavender') {
      // Nền tím pastel + viền tím studio + sao nhỏ ở mép
      ctx.strokeStyle = '#795290';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.save();
      ctx.fillStyle = 'rgba(121, 82, 144, 0.5)';
      const step = Math.max(40, Math.round(w * 0.12));
      for (let x = inner * 2; x <= w - inner * 2; x += step) {
        drawStar(ctx, x, inner * 0.55, 4, Math.max(4, w * 0.008), Math.max(2, w * 0.0035));
        drawStar(ctx, x, h - inner * 0.55, 4, Math.max(4, w * 0.008), Math.max(2, w * 0.0035));
      }
      ctx.restore();
    } else if (id === 'std-denim') {
      // Nền xanh denim + viền chỉ khâu nét đứt ở mép ngoài
      ctx.save();
      ctx.strokeStyle = '#E8D8C4';
      ctx.lineWidth = Math.max(2, lineW * 1.1);
      ctx.setLineDash([Math.max(8, w * 0.015), Math.max(6, w * 0.01)]);
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.restore();
    } else if (id === 'std-coral') {
      // Nền cam san hô dịu + viền mảnh + chấm tròn nhỏ tinh tế
      ctx.strokeStyle = '#FF6B6B';
      ctx.lineWidth = lineW;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 107, 107, 0.45)';
      const step = Math.max(36, Math.round(w * 0.1));
      const r = Math.max(2.5, w * 0.004);
      for (let x = inner * 2; x <= w - inner * 2; x += step) {
        ctx.beginPath();
        ctx.arc(x, inner * 0.55, r, 0, Math.PI * 2);
        ctx.arc(x, h - inner * 0.55, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    return; // Bộ khung chuẩn không cần các pattern generic bên dưới
  }

  if (id === 'photoism-navy') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
  } else if (id === 'y2k-chrome') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#CBD5E1');
    grad.addColorStop(0.3, '#F8FAFC');
    grad.addColorStop(0.5, '#94A3B8');
    grad.addColorStop(0.75, '#F1F5F9');
    grad.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
  } else if (id === 'cd-holo' || id === 'prism-holo') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#A5F3FC');
    grad.addColorStop(0.25, '#C4B5FD');
    grad.addColorStop(0.5, '#FBCFE8');
    grad.addColorStop(0.75, '#FEF08A');
    grad.addColorStop(1, '#6EE7B7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (id === 'borahae-purple') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#4C1D95');
    grad.addColorStop(0.5, '#6D28D9');
    grad.addColorStop(1, '#8B5CF6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (id === 'kodak-gold') {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, h - 26, w, 26);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, 14);
  } else if (id === 'sprocket-35mm') {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFF';
    const holeW = 16, holeH = 26, holeRadius = 4;
    const count = Math.floor(h / 45);
    for (let i = 0; i < count; i++) {
      const y = 20 + i * 45;
      roundRect(ctx, 12, y, holeW, holeH, holeRadius);
      roundRect(ctx, w - 12 - holeW, y, holeW, holeH, holeRadius);
    }
  } else if (id === 'polaroid-rainbow') {
    const colors = ['#EF4444', '#F97316', '#FBBF24', '#10B981', '#06B6D4'];
    const stripeW = w / colors.length;
    colors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(idx * stripeW, h - 16, stripeW, 16);
    });
  } else if (id === 'strawberry-milk') {
    ctx.fillStyle = '#FFE4E8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 120, 150, 0.18)';
    const size = 30;
    for (let x = 0; x < w; x += size * 2) {
      ctx.fillRect(x, 0, size, h);
    }
    for (let y = 0; y < h; y += size * 2) {
      ctx.fillRect(0, y, w, size);
    }
  } else if (id === 'golden-wedding') {
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(22, 22, w - 44, h - 44);
  } else if (id === 'cyber-punk' || id === 'neon-disco') {
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
  } else if (id === 'vn-co-do-sao-vang') {
    ctx.fillStyle = '#DA251D';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#FFFF00';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    drawStar(ctx, w / 2, 45, 5, 16, 7, '#FFFF00');
    drawStar(ctx, w / 2, h - 45, 5, 14, 6, '#FFFF00');
  } else if (id === 'vn-dong-son') {
    ctx.fillStyle = '#5A3D28';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(212, 163, 89, 0.25)';
    ctx.lineWidth = 3;
    const cx = w / 2, cy = h / 2;
    for (let r = 60; r < Math.max(w, h); r += 45) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  } else if (id === 'vn-saigon-retro') {
    ctx.fillStyle = '#DDA834';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#E0533C';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, w - 36, h - 36);
  } else if (id === 'vn-lotus-pink') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#FFB6C1');
    grad.addColorStop(0.4, '#FF8DA1');
    grad.addColorStop(1, '#FF6584');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4E878C';
    ctx.fillRect(0, h - 18, w, 18);
  } else if (id === 'vn-hanoi-autumn') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#F4C430');
    grad.addColorStop(0.5, '#E5A93C');
    grad.addColorStop(1, '#C87D25');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  } else if (id === 'world-ny-metro') {
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, w - 24, h - 24);
  } else if (id === 'world-london-tartan') {
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(30, 58, 138, 0.45)';
    for (let x = 0; x < w; x += 40) ctx.fillRect(x, 0, 20, h);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    for (let y = 0; y < h; y += 40) ctx.fillRect(0, y, w, 20);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, w - 24, h - 24);
  } else if (id === 'world-paris-chic') {
    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(30, 58, 138, 0.15)';
    for (let y = 0; y < h; y += 24) ctx.fillRect(0, y, w, 6);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, h - 16, w, 16);
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
  } else if (id === 'world-korea-hanbok') {
    ctx.fillStyle = '#FAFAF9';
    ctx.fillRect(0, 0, w, h);
    const hanbokColors = ['#EF4444', '#FBBF24', '#FFFFFF', '#3B82F6', '#18181B'];
    const barW = w / hanbokColors.length;
    hanbokColors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(idx * barW, h - 20, barW, 20);
    });
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(0, 0, w, 10);
  } else if (id === 'world-santorini') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0284C7');
    grad.addColorStop(0.7, '#0369A1');
    grad.addColorStop(0.7, '#FFFFFF');
    grad.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, w - 24, h - 24);
  } else if (id === 'pin-coquette-bow') {
    ctx.fillStyle = '#FFF0F5';
    ctx.fillRect(0, 0, w, h);
    // Draw delicate lace border
    ctx.strokeStyle = 'rgba(255, 105, 180, 0.4)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    // Draw top ribbon bow
    drawRibbonBow(ctx, w / 2, 38, 22, '#FF69B4');
    // Draw bottom ribbon bow
    drawRibbonBow(ctx, w / 2, h - 38, 18, '#FF69B4');
  } else if (id === 'pin-scrapbook-washi') {
    ctx.fillStyle = '#FDFBF7';
    ctx.fillRect(0, 0, w, h);
    // Washi tape 1 (top-left)
    drawWashiTape(ctx, 35, 30, 80, 20, -12, 'rgba(255, 182, 193, 0.7)');
    // Washi tape 2 (bottom-right)
    drawWashiTape(ctx, w - 45, h - 45, 80, 20, 15, 'rgba(176, 224, 230, 0.7)');
    // Postmark stamp
    drawPostmark(ctx, w - 60, 45, 28, '#C2410C');
  } else if (id === 'pin-korean-butter-bear') {
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    // Draw cute chibi bear at footer
    drawChibiBear(ctx, w / 2, h - 42, 26);
    drawStar(ctx, 35, 30, 5, 8, 4, '#F59E0B');
    drawStar(ctx, w - 35, 30, 5, 8, 4, '#F59E0B');
  } else if (id === 'pin-flight-boarding-pass') {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, w, h);
    // Boarding pass header
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(10, 10, w - 20, 36);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✈ BOARDING PASS • SEOUL ➔ VIETNAM', w / 2, 32);
    // Barcode at bottom
    drawBarcode(ctx, w / 2, h - 40, w - 60, 24);
  } else if (id === 'pin-vintage-cinema') {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    // Draw star decorations
    drawStar(ctx, 30, 32, 5, 10, 5, '#B45309');
    drawStar(ctx, w - 30, 32, 5, 10, 5, '#B45309');
  } else if (id === 'pin-y2k-cyberstar') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    drawStar(ctx, w / 2, 32, 4, 18, 4, '#E0F2FE');
    drawStar(ctx, w / 2, h - 35, 4, 16, 4, '#E0F2FE');
  } else if (id === 'pin-tet-vietnam') {
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    // Draw yellow blossoms
    drawStar(ctx, 30, 32, 5, 12, 6, '#FBBF24');
    drawStar(ctx, w - 30, 32, 5, 12, 6, '#FBBF24');
    drawStar(ctx, 30, h - 32, 5, 12, 6, '#FBBF24');
    drawStar(ctx, w - 30, h - 32, 5, 12, 6, '#FBBF24');
  } else if (id === 'pin-saigon-retro') {
    ctx.fillStyle = '#D97706';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 5;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, w - 36, h - 36);
  } else if (id === 'pin-hanoi-vintage') {
    ctx.fillStyle = '#451A03';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  } else if (id === 'pin-birthday-party') {
    ctx.fillStyle = '#FF70A6';
    ctx.fillRect(0, 0, w, h);
    // Draw pastel confetti
    const confettiColors = ['#FEF08A', '#A7F3D0', '#BAE6FD', '#DDD6FE', '#FFFFFF'];
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = confettiColors[i % confettiColors.length];
      const cx = 20 + ((i * 37) % (w - 40));
      const cy = 20 + ((i * 73) % (h - 40));
      ctx.fillRect(cx, cy, 5, 5);
    }
  } else if (id === 'pin-love-polaroid') {
    ctx.fillStyle = '#FFF1F2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    drawKissMark(ctx, w - 45, 35, 16, '#E11D48');
  } else if (id === 'pin-black-film-35mm') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    const holeW = 14, holeH = 22, holeR = 3;
    const count = Math.floor(h / 38);
    for (let i = 0; i < count; i++) {
      const y = 16 + i * 38;
      roundRect(ctx, 8, y, holeW, holeH, holeR);
      roundRect(ctx, w - 8 - holeW, y, holeW, holeH, holeR);
    }
    // Film numbers
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('▶ 01A', 26, 36);
    ctx.fillText('▶ 02A', 26, h / 2);
    ctx.fillText('▶ 03A', 26, h - 26);
  }
}




  // ==================== FRAME STUDIO — KHUNG NGƯỜI DÙNG TỰ TẠO ====================
  // cfg: { bg, pattern, topText, bottomText, textLight }. Vẽ nền + hoa văn chỉ ở
  // dải mép trên/dưới và viền hai bên (vùng ảnh ở giữa để trống cho ảnh đè lên),
  // chữ nằm trong dải mép tránh đè header/caption mà nhánh xuất tự vẽ.
  function drawStudioFrame(ctx, w, h, cfg) {
    const fg = cfg.textLight ? '#ffffff' : '#181424';
    const soft = cfg.textLight ? 'rgba(255,255,255,0.55)' : 'rgba(24,20,36,0.4)';

    // Nền: gradient 2 tông cùng màu nếu chọn pattern 'gradient', còn lại nền phẳng
    if (cfg.pattern === 'gradient') {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, shadeColor(cfg.bg || '#181424', -0.22));
      g.addColorStop(0.5, cfg.bg || '#181424');
      g.addColorStop(1, shadeColor(cfg.bg || '#181424', 0.24));
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = cfg.bg || '#181424';
    }
    ctx.fillRect(0, 0, w, h);

    // Hoa văn trong 2 dải mép ngang + 2 cột biên dọc
    const topBand = h * 0.065, botBand = h * 0.075, side = w * 0.045;
    if (cfg.pattern && cfg.pattern !== 'none' && cfg.pattern !== 'gradient') {
      ctx.save();
      ctx.fillStyle = soft;
      const step = Math.max(18, Math.round(w * 0.045));
      const zones = [
        [0, 0, w, topBand],
        [0, h - botBand, w, botBand],
        [0, 0, side, h],
        [w - side, 0, side, h]
      ];
      for (const [zx, zy, zw, zh] of zones) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(zx, zy, zw, zh);
        ctx.clip();
        if (cfg.pattern === 'dots') {
          for (let y = zy + step / 2; y < zy + zh; y += step) {
            for (let x = zx + step / 2; x < zx + zw; x += step) {
              ctx.beginPath();
              ctx.arc(x, y, Math.max(2, step * 0.14), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (cfg.pattern === 'stripes') {
          ctx.lineWidth = Math.max(2, step * 0.16);
          ctx.strokeStyle = soft;
          for (let x = zx - zh; x < zx + zw; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, zy + zh);
            ctx.lineTo(x + zh, zy);
            ctx.stroke();
          }
        } else if (cfg.pattern === 'hearts') {
          ctx.font = Math.max(12, step * 0.5) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (let y = zy + step / 2; y < zy + zh; y += step) {
            for (let x = zx + step / 2; x < zx + zw; x += step) ctx.fillText('♥', x, y);
          }
        } else if (cfg.pattern === 'flowers') {
          ctx.font = Math.max(12, step * 0.55) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (let y = zy + step / 2; y < zy + zh; y += step) {
            for (let x = zx + step / 2; x < zx + zw; x += step) ctx.fillText('✿', x, y);
          }
        } else if (cfg.pattern === 'grid') {
          ctx.lineWidth = Math.max(1, step * 0.06);
          ctx.strokeStyle = soft;
          for (let x = zx; x <= zx + zw; x += step) { ctx.beginPath(); ctx.moveTo(x, zy); ctx.lineTo(x, zy + zh); ctx.stroke(); }
          for (let y = zy; y <= zy + zh; y += step) { ctx.beginPath(); ctx.moveTo(zx, y); ctx.lineTo(zx + zw, y); ctx.stroke(); }
        } else if (cfg.pattern === 'stars') {
          ctx.font = Math.max(12, step * 0.5) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (let y = zy + step / 2; y < zy + zh; y += step) {
            for (let x = zx + step / 2; x < zx + zw; x += step) ctx.fillText('★', x, y);
          }
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Viền mảnh quanh mép cho nội khung
    ctx.strokeStyle = soft;
    ctx.lineWidth = Math.max(2, Math.round(w * 0.004));
    ctx.strokeRect(side * 0.6, topBand * 0.9, w - side * 1.2, h - topBand * 0.9 - botBand * 0.9);

    // Chữ trên/dưới trong dải mép
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.max(16, Math.round(h * 0.016));
    ctx.font = '800 ' + fontSize + 'px "Plus Jakarta Sans", sans-serif';
    if (cfg.topText) ctx.fillText(cfg.topText, w / 2, topBand * 0.5, w * 0.9);
    if (cfg.bottomText) ctx.fillText(cfg.bottomText, w / 2, h - botBand * 0.5, w * 0.9);
  }


  global.SnapboxFrameDraw = { drawCustomFramePattern, drawAdaptiveThemedFrame, shadeColor, drawStudioFrame };
})(window);
