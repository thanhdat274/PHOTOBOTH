// ==================== FRAME STUDIO — NGƯỜI DÙNG TỰ TẠO KHUNG ====================
// Chèn mục "Tự tạo khung" vào modal Thư viện Khung (không thêm modal mới).
// v2: canvas xem trước cập nhật tức thì khi đổi thiết kế + lưu tối đa 5 mẫu
// ("Mẫu của tôi") vào settings. Áp dụng = sinh PNG nền đúng tỷ lệ giấy của bố
// cục hiện tại rồi cấp vào đường `customFrameUrl` có sẵn (preview, xuất PNG,
// in, lưu phiên dùng lại toàn bộ).
(function (global) {
  'use strict';

  // Kích thước giấy chuẩn 300 DPI theo bố cục (khớp generateHighResStrip)
  const PAPER = {
    '1': [1200, 1800], '2': [1200, 1800], '3': [1200, 1800], '6': [1200, 1800],
    '4': [600, 1800], '8': [1800, 2400], '9': [1800, 2400]
  };
  const COLORS = [
    ['#181424', 'Đen ngầu'], ['#FF385C', 'Hồng Snapbox'], ['#795290', 'Tím Seoul'],
    ['#1B2430', 'Navy cổ điển'], ['#0F4C3A', 'Xanh rêu'], ['#FFF7EE', 'Kem Photoism'],
    ['#FFE3EC', 'Hồng pastel'], ['#F7E8D0', 'Be ấm'], ['#FFF3B0', 'Kem Bơ'], ['#2B4162', 'Xanh Denim']
  ];
  const PATTERNS = [['none', 'Trơn'], ['dots', 'Chấm bi'], ['stripes', 'Sọc'], ['hearts', 'Trái tim'], ['stars', 'Ngôi sao'], ['flowers', 'Hoa'], ['grid', 'Kẻ ô'], ['gradient', 'Gradient']];
  const MAX_SAMPLES = 5;

  let cfg = { bg: '#181424', pattern: 'dots', topText: '', bottomText: '', textLight: true };

  function app() { return global.__snapbox; }

  function paintPreview() {
    const cv = document.querySelector('#studioFramePreview');
    if (!cv || !global.SnapboxFrameDraw) return;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    SnapboxFrameDraw.drawStudioFrame(ctx, cv.width, cv.height, cfg);
  }

  // Sinh PNG nền theo bố cục hiện tại rồi cấp vào đường khung riêng có sẵn
  function regenerate() {
    const s = app();
    if (!s || !s.state || !global.SnapboxFrameDraw) return;
    const [w, h] = PAPER[s.state.layout] || [1200, 1800];
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    SnapboxFrameDraw.drawStudioFrame(c.getContext('2d'), w, h, cfg);
    s.state.customFrameUrl = c.toDataURL('image/png');
    s.state.frame = 'custom';
    s.updateStripPreview();
    s.renderFramePicker();
    s.scheduleSessionSave();
  }

  // Thoát ký tự HTML cho chữ người dùng nhập (tránh vỡ thuộc tính value / chèn thẻ)
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function chip(label, title, isActive, style, dataset) {
    return `<button type="button" class="f-chip${isActive ? ' active' : ''}" ${dataset} ${style ? `style="${style}"` : ''} title="${title}">${label}</button>`;
  }

  function renderControls() {
    const box = document.querySelector('#studioFrameBox');
    if (!box) return;
    const s = app();
    const isApplied = s && s.state && s.state.frame === 'custom' && s.state.studioFrame;
    const samples = (s && s.state && s.state.studioSamples) || [];
    box.innerHTML = `
      <div class="flex gap-3">
        <canvas id="studioFramePreview" width="96" height="144" class="rounded-lg border border-stone-200 shrink-0" title="Xem trước khung"></canvas>
        <div class="flex-1 min-w-0">
          <div class="flex gap-1.5 flex-wrap mb-2">
            ${COLORS.map(([c, t]) => chip('', t, cfg.bg === c, `background:${c};width:30px;height:24px;border:2px solid ${cfg.bg === c ? 'var(--studio-pink)' : 'rgba(0,0,0,0.12)'}`, `data-sf-color="${c}"`)).join('')}
          </div>
          <div class="flex gap-1.5 flex-wrap mb-2">
            ${PATTERNS.map(([p, t]) => chip(t, t, cfg.pattern === p, '', `data-sf-pattern="${p}"`)).join('')}
            <button type="button" class="f-chip${cfg.textLight ? ' active' : ''}" data-sf-textlight title="Đổi màu chữ sáng/tối cho khớp nền">Chữ sáng</button>
          </div>
          <div class="flex gap-1.5 flex-wrap">
            <div class="input-with-icon flex-1 min-w-[130px]">
              <input type="text" data-sf-top maxlength="24" placeholder="Chữ trên khung" value="${esc(cfg.topText)}" />
            </div>
            <div class="input-with-icon flex-1 min-w-[130px]">
              <input type="text" data-sf-bottom maxlength="24" placeholder="Chữ dưới khung ✦" value="${esc(cfg.bottomText)}" />
            </div>
          </div>
        </div>
      </div>
      <div class="flex gap-1.5 flex-wrap items-center mt-2">
        <button type="button" class="f-chip active" data-sf-apply>✨ Áp dụng khung này</button>
        <button type="button" class="f-chip" data-sf-reset title="Đặt lại về mặc định">↺ Mặc định</button>
        ${isApplied ? '<button type="button" class="f-chip" data-sf-clear title="Bỏ khung tự tạo, về khung mặc định">Bỏ khung này</button>' : ''}
        <span class="text-stone-300">|</span>
        <button type="button" class="f-chip" data-sf-save title="Lưu thiết kế hiện tại vào Mẫu của tôi (tối đa 5)">＋ Lưu mẫu</button>
        ${samples.map((sm, i) => chip(`● ${esc(sm.topText || sm.bg)}`, 'Nạp lại mẫu này', false, '', `data-sf-load="${i}"`) + `<button type="button" class="text-stone-300 hover:text-rose-500 text-[10px]" data-sf-del="${i}" title="Xóa mẫu này">✕</button>`).join('')}
      </div>
      <small class="text-[11px] text-stone-500 block mt-1" data-sf-hint>Khung áp dụng cho bố cục hiện tại (${app().state.layout} ô) — đổi bố cục sẽ tự sinh lại khớp giấy.</small>
    `;
    paintPreview();
  }

  function wireEvents() {
    const box = document.querySelector('#studioFrameBox');
    box.addEventListener('click', (e) => {
      const s = app();
      if (!s) return;
      const colorEl = e.target.closest('[data-sf-color]');
      if (colorEl) {
        cfg.bg = colorEl.dataset.sfColor;
        // Tự chọn chữ sáng/tối theo độ sáng nền để luôn đọc được (vẫn đổi tay được sau đó)
        const n = parseInt(cfg.bg.replace('#', ''), 16);
        cfg.textLight = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 140;
        renderControls();
        return;
      }
      const patternEl = e.target.closest('[data-sf-pattern]');
      if (patternEl) { cfg.pattern = patternEl.dataset.sfPattern; renderControls(); return; }
      const lightEl = e.target.closest('[data-sf-textlight]');
      if (lightEl) { cfg.textLight = !cfg.textLight; renderControls(); return; }
      const applyEl = e.target.closest('[data-sf-apply]');
      if (applyEl) {
        s.state.studioFrame = { ...cfg };
        regenerate();
        renderControls();
        return;
      }
      if (e.target.closest('[data-sf-reset]')) {
        cfg = { bg: '#FFFFFF', pattern: 'none', topText: '', bottomText: '', textLight: false };
        if (s.state.frame === 'custom' && s.state.studioFrame) {
          s.state.studioFrame = { ...cfg };
          regenerate();
        }
        if (typeof s.scheduleSessionSave === 'function') s.scheduleSessionSave();
        renderControls();
        return;
      }
      const clearEl = e.target.closest('[data-sf-clear]');
      if (clearEl) {
        s.state.studioFrame = null;
        s.state.frame = 'photoism-navy';
        s.updateStripPreview();
        s.renderFramePicker();
        s.scheduleSessionSave();
        renderControls();
        return;
      }
      const saveEl = e.target.closest('[data-sf-save]');
      if (saveEl) {
        const samples = s.state.studioSamples || [];
        const hint = box.querySelector('[data-sf-hint]');
        const json = JSON.stringify(cfg);
        if (samples.some(x => JSON.stringify(x) === json)) {
          // Không re-render để thông báo không bị xóa ngay (chips không đổi gì)
          if (hint) hint.textContent = 'Mẫu này đã có trong danh sách rồi nhé ✦';
          return;
        }
        if (samples.length >= MAX_SAMPLES) {
          if (hint) hint.textContent = `Đủ ${MAX_SAMPLES} mẫu — xóa bớt 1 mẫu để lưu mẫu mới.`;
          return;
        }
        s.state.studioSamples = [...samples, { ...cfg }];
        s.scheduleSessionSave();
        renderControls();
        return;
      }
      const loadEl = e.target.closest('[data-sf-load]');
      if (loadEl) {
        const sm = (s.state.studioSamples || [])[Number(loadEl.dataset.sfLoad)];
        if (sm) { cfg = { ...cfg, ...sm }; regenerate(); renderControls(); }
        return;
      }
      const delEl = e.target.closest('[data-sf-del]');
      if (delEl) {
        const i = Number(delEl.dataset.sfDel);
        const samples = s.state.studioSamples || [];
        s.state.studioSamples = samples.filter((_, idx) => idx !== i);
        s.scheduleSessionSave();
        renderControls();
      }
    });
    box.addEventListener('input', (e) => {
      if (e.target.matches('[data-sf-top]')) { cfg.topText = e.target.value; paintPreview(); return; }
      if (e.target.matches('[data-sf-bottom]')) { cfg.bottomText = e.target.value; paintPreview(); }
    });
    box.addEventListener('change', (e) => {
      // Gõ chữ xong rời ô — nếu đang dùng khung studio thì vẽ lại PNG thật
      if ((e.target.matches('[data-sf-top]') || e.target.matches('[data-sf-bottom]')) && app() && app().state.frame === 'custom' && app().state.studioFrame) {
        app().state.studioFrame = { ...cfg };
        regenerate();
      }
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.target.matches('[data-sf-top]') || e.target.matches('[data-sf-bottom]'))) {
        e.preventDefault();
        const s = app();
        if (!s) return;
        s.state.studioFrame = { ...cfg };
        regenerate();
        renderControls();
      }
    });
  }

  function injectSection() {
    const card = document.querySelector('#frameModal .studio-modal-card');
    if (!card || document.querySelector('#studioFrameBox')) return;
    const section = document.createElement('div');
    section.className = 'mt-3 pt-2 border-t border-stone-100';
    section.innerHTML = '<div id="studioFrameBox"></div>';
    const hint = card.querySelector('p.text-\\[10px\\], .text-\\[10px\\]');
    if (hint) card.insertBefore(section, hint.parentElement || hint);
    else card.appendChild(section);
    renderControls();
    wireEvents();
  }

  // Khôi phục khung studio + mẫu đã lưu từ phiên trước (nếu có)
  function restoreFromState() {
    const s = app();
    if (!s || !s.state) return;
    if (Array.isArray(s.state.studioSamples)) {
      // samples được load từ settings — không cần làm gì thêm
    }
    if (s.state.studioFrame) {
      cfg = { ...cfg, ...s.state.studioFrame };
      if (cfg.pattern === 'plain') cfg.pattern = 'none'; // phiên cũ lưu giá trị lỗi 'plain'
      regenerate();
    }
    renderControls();
  }

  global.SnapboxStudioFrame = {
    onLayoutChanged() {
      const s = app();
      if (s && s.state && s.state.frame === 'custom' && s.state.studioFrame) regenerate();
    },
    refreshControls: renderControls,
    restoreFromState
  };

  function boot() {
    if (!app()) { setTimeout(boot, 300); return; }
    injectSection();
    renderControls();
    restoreFromState();
  }
  boot();
})(window);
