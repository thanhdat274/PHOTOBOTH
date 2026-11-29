// ==================== BEST-SHOT — CHẤM ĐỘ NÉT ẢNH (BLUR DETECTION) ====================
// Tách khỏi app.js để giữ ngân sách dòng. Chụp dư 8–10 tấm cho vài ô là cách
// chơi thật của booth: "Điền nhanh" sẽ ưu tiên những tấm SHARP nhất thay vì thứ
// tự chụp. Đo bằng Laplacian variance trên ảnh thu nhỏ — nhanh, deterministic,
// không cần model AI, chạy 100% client-side.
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

    // Chuyển xám trước cho nhẹ tính toán
    const gray = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    }

    // Laplacian [0,1,0; 1,-4,1; 0,1,0] — biên càng nhiều, tấm càng nét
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

  // Sắp xếp kho ảnh theo độ nét giảm dần; ngang điểm thì ảnh chụp trước ưu tiên.
  // Trả về [{ id, score }] — lỗi từng ảnh không làm chết cả danh sách.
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
