// ==================== BEST-SHOT — CHẤM ĐỘ NÉT (BLUR DETECTION) ====================
// "Điền nhanh" ưu tiên tấm SHARP nhất khi chụp dư. Laplacian variance trên ảnh
// thu nhỏ — nhanh, deterministic, không model, 100% client-side.
(function (global) {
  'use strict';

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  // Điểm nét: phương sai biên Laplacian trên ảnh thu nhỏ 160px ngang
  // (đủ lớn giữ được chi tiết thật, nhỏ enough để chấm 10 ảnh < 100ms)
  function scoreImage(img) {
    const w = 160;
    const h = Math.max(32, Math.round(w * img.naturalHeight / img.naturalWidth));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    // Chuyển xám
    const gray = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    }

    // Laplacian [0,1,0; 1,-4,1; 0,1,0] — biên nhiều = nét
    let sum = 0, sumSq = 0, count = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const lap = gray[i - w] + gray[i - 1] + gray[i + 1] + gray[i + w] - 4 * gray[i];
        sum += lap; sumSq += lap * lap; count++;
      }
    }
    if (!count) return 0;
    const mean = sum / count;
    return sumSq / count - mean * mean; // phương sai
  }

  // Sắp giảm dần theo độ nét; ngang điểm ưu tiên chụp trước; lỗi 1 ảnh không chết cả danh sách
  async function rank(photoPool) {
    const scored = [];
    for (const p of photoPool) {
      try {
        const img = await loadImage(p.src);
        scored.push({ id: p.id, score: scoreImage(img), order: p.timestamp || 0 });
      } catch (e) {
        scored.push({ id: p.id, score: -1, order: p.timestamp || 0 });
      }
    }
    scored.sort((a, b) => b.score - a.score || a.order - b.order);
    return scored;
  }

  global.SnapboxBestShot = { rank };
})(window);
