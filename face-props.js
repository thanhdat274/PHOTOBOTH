// ==================== AR PROPS BÁM MẶT (FACE LANDMARKER) ====================
// Model tải lazy lần đầu chọn prop; props vẽ lên liveCanvas → vào cả ảnh chụp.
(function (global) {
  'use strict';

  const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm';
  const FACE_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task';
  const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

  // anchor: điểm neo theo landmark (33/263 mắt, 10 đỉnh đầu, 127/356 thái dương);
  // size là tỉ lệ so với chiều rộng mặt.
  const PROPS = {
    shades: { emoji: '🕶️', anchor: 'eyes', size: 0.9, lift: 0.02 },
    crown: { emoji: '👑', anchor: 'head', size: 0.6, lift: 0.28 },
    bunny: { emoji: '🐰', anchor: 'ears', size: 0.38, lift: 0.34 },
    bow: { emoji: '🎀', anchor: 'side', size: 0.42, lift: 0.22 },
    hearts: { emoji: '🩷', anchor: 'cheeks', size: 0.24, lift: -0.22 },
    sparkles: { emoji: '✨', anchor: 'temples', size: 0.26, lift: 0.04 }
  };

  let landmarker = null;
  let loadingPromise = null;
  let faceBusy = false;
  let lastLandmarks = null;

  function onStatus(text) {
    const badge = document.querySelector('#aiStatusBadge');
    if (!badge) return;
    if (text) { badge.textContent = text; badge.classList.remove('off'); }
    else { badge.textContent = ''; badge.classList.add('off'); }
  }

  // Nạp model đúng 1 lần
  function ensureReady() {
    if (landmarker) return Promise.resolve(true);
    if (!loadingPromise) {
      loadingPromise = (async () => {
        try {
          onStatus('AI FACE ĐANG TẢI…');
          const { FilesetResolver, FaceLandmarker } = await import(WASM_URL.replace('/wasm', '/vision_bundle.mjs'));
          const vision = await FilesetResolver.forVisionTasks(WASM_URL);
          try {
            landmarker = await FaceLandmarker.createFromOptions(vision, {
              baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
              runningMode: 'VIDEO',
              numFaces: 1
            });
          } catch (gpuErr) {
            console.warn('FaceLandmarker GPU lỗi, chuyển CPU:', gpuErr);
            landmarker = await FaceLandmarker.createFromOptions(vision, {
              baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' },
              runningMode: 'VIDEO',
              numFaces: 1
            });
          }
          onStatus(null);
          return true;
        } catch (err) {
          console.warn('Không tải được FaceLandmarker:', err);
          onStatus('AI FACE LỖI');
          loadingPromise = null; // cho phép thử lại
          return false;
        }
      })();
    }
    return loadingPromise;
  }

  function isReady() { return !!landmarker; }

  function dist(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y;
    return Math.hypot(dx, dy);
  }

  // Nhận diện mặt mỗi frame (chỉ chạy khi props bật)
  function detect(video, timestampMs) {
    if (!landmarker || faceBusy || video.readyState < 2) return;
    faceBusy = true;
    try {
      const res = landmarker.detectForVideo(video, Math.round(timestampMs));
      lastLandmarks = (res && res.faceLandmarks && res.faceLandmarks[0]) || null;
    } catch (err) {
      lastLandmarks = null;
    }
    faceBusy = false;
  }

  // Vẽ prop lên liveCanvas. crop: vùng {x,y,width,height} đang hiển thị của video.
  function drawLive(ctx, video, crop, propId, timestampMs) {
    if (propId === 'off') { lastLandmarks = null; return; }
    const def = PROPS[propId];
    if (!def) return;
    detect(video, timestampMs);
    if (!lastLandmarks) return;

    const vw = video.videoWidth, vh = video.videoHeight;
    const lm = (i) => ({
      x: lastLandmarks[i].x * vw - crop.x,
      y: lastLandmarks[i].y * vh - crop.y
    });

    const eyeL = lm(33), eyeR = lm(263);
    const faceW = dist(eyeL, eyeR);
    const px = faceW * def.size; // cỡ emoji theo px

    ctx.save();
    ctx.font = Math.max(10, px) + 'px ' + EMOJI_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (def.anchor === 'eyes') {
      // Kính: nằm giữa hai mắt, nghiêng theo trục mắt
      const mx = (eyeL.x + eyeR.x) / 2, my = (eyeL.y + eyeR.y) / 2 + faceW * def.lift;
      const angle = Math.atan2(eyeR.y - eyeL.y, eyeR.x - eyeL.x);
      ctx.translate(mx, my);
      ctx.rotate(angle);
      ctx.fillText(def.emoji, 0, 0);
    } else if (def.anchor === 'ears') {
      // Tai thỏ: hai emoji gắn hai bên đỉnh đầu
      const top = lm(10);
      const left = lm(127), right = lm(356);
      ctx.fillText(def.emoji, left.x, top.y - faceW * def.lift);
      ctx.fillText(def.emoji, right.x, top.y - faceW * def.lift);
    } else if (def.anchor === 'side') {
      // Nơ: một bên đỉnh đầu
      const top = lm(10);
      const side = lm(356);
      ctx.fillText(def.emoji, side.x, top.y - faceW * def.lift);
    } else if (def.anchor === 'cheeks') {
      // Má hồng tim: hai bên gò má
      const left = lm(127), right = lm(356);
      const cxL = left.x + faceW * 0.14, cxR = right.x - faceW * 0.14;
      ctx.fillText(def.emoji, cxL, eyeL.y - faceW * def.lift);
      ctx.fillText(def.emoji, cxR, eyeR.y - faceW * def.lift);
    } else if (def.anchor === 'temples') {
      // Lấp lánh: hai bên thái dương
      const left = lm(127), right = lm(356);
      ctx.fillText(def.emoji, left.x, eyeL.y - faceW * def.lift);
      ctx.fillText(def.emoji, right.x, eyeR.y - faceW * def.lift);
    } else {
      // Đỉnh đầu (vương miện)
      const top = lm(10);
      ctx.fillText(def.emoji, top.x, top.y - faceW * def.lift);
    }
    ctx.restore();
  }

  global.SnapboxFaceProps = { ensureReady, isReady, drawLive, PROPS };
  // Hook test tự động (giống __snapbox): giả lập landmark không cần mặt thật
  global.SnapboxFaceProps.__setTestLandmarks = (lm) => { lastLandmarks = lm; };
})(window);
