// ==================== FRAME STUDIO — NGƯỜI DÙNG TỰ TẠO KHUNG ====================
// Chèn mục "Tự tạo khung" vào modal Thư viện Khung (không thêm modal mới).
// Áp dụng = sinh PNG nền đúng tỷ lệ giấy của bố cục hiện tại rồi cấp vào đường
// `customFrameUrl` có sẵn (preview, xuất PNG, in, lưu phiên dùng lại toàn bộ).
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
    ['#FFE3EC', 'Hồng pastel'], ['#F7E8D0', 'Be ấm']
  ];
  const PATTERNS = [['none', 'Trơn'], ['dots', 'Chấm bi'], ['stripes', 'Sọc'], ['hearts', 'Trái tim']];

  let cfg = { bg: '#181424', pattern: 'dots', topText: '', bottomText: '', textLight: true };

  function app() { return global.__snapbox; }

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

  function chip(label, title, isActive, style, dataset) {
    return `<button type="button" class="f-chip${isActive ? ' active' : ''}" ${dataset} ${style ? `style="${style}"` : ''} title="${title}">${label}</button>`;
  }

  function renderControls() {
    const box = document.querySelector('#studioFrameBox');
    if (!box) return;
    const s = app();
    const isApplied = s && s.state && s.state.frame === 'custom' && s.state.studioFrame;
    box.innerHTML = `
      <strong class="text-xs block text-stone-800 mb-1.5">🎨 Tự tạo khung (Frame Studio)</strong>
      <div class="flex gap-1.5 flex-wrap mb-2">
        ${COLORS.map(([c, t]) => chip('', t, cfg.bg === c, `background:${c};width:30px;height:24px;border:2px solid ${cfg.bg === c ? 'var(--studio-pink)' : 'rgba(0,0,0,0.12)'}`, `data-sf-color="${c}"`)).join('')}
      </div>
      <div class="flex gap-1.5 flex-wrap mb-2">
        ${PATTERNS.map(([p, t]) => chip(t, t, cfg.pattern === p, '', `data-sf-pattern="${p}"`)).join('')}
        <button type="button" class="f-chip${cfg.textLight ? ' active' : ''}" data-sf-textlight title="Đổi màu chữ sáng/tối cho khớp nền">Chữ sáng</button>
      </div>
      <div class="flex gap-1.5 flex-wrap mb-2">
        <div class="input-with-icon flex-1 min-w-[140px]">
          <input type="text" data-sf-top maxlength="24" placeholder="Chữ trên khung (VD: SINH NHẬT LAN)" value="${cfg.topText}" />
        </div>
        <div class="input-with-icon flex-1 min-w-[140px]">
          <input type="text" data-sf-bottom maxlength="24" placeholder="Chữ dưới khung (VD: 12.12.2026 ✦)" value="${cfg.bottomText}" />
        </div>
      </div>
      <div class="flex gap-1.5 items-center">
        <button type="button" class="f-chip active" data-sf-apply>✨ Áp dụng khung này</button>
        ${isApplied ? '<button type="button" class="f-chip" data-sf-clear title="Bỏ khung tự tạo, về khung mặc định">Bỏ khung này</button>' : ''}
      </div>
      <small class="text-[11px] text-stone-500 block mt-1">Khung áp dụng cho bố cục hiện tại (${(app().state.layout)} ô) — đổi bố cục sẽ tự sinh lại khớp giấy.</small>
    `;
  }

  function wireEvents() {
    const box = document.querySelector('#studioFrameBox');
    box.addEventListener('click', (e) => {
      const s = app();
      if (!s) return;
      const colorEl = e.target.closest('[data-sf-color]');
      if (colorEl) { cfg.bg = colorEl.dataset.sfColor; renderControls(); return; }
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
      const clearEl = e.target.closest('[data-sf-clear]');
      if (clearEl) {
        s.state.studioFrame = null;
        s.state.frame = 'photoism-navy';
        s.updateStripPreview();
        s.renderFramePicker();
        s.scheduleSessionSave();
        renderControls();
      }
    });
    box.addEventListener('input', (e) => {
      if (e.target.matches('[data-sf-top]')) { cfg.topText = e.target.value; return; }
      if (e.target.matches('[data-sf-bottom]')) { cfg.bottomText = e.target.value; }
    });
    box.addEventListener('change', (e) => {
      // Gõ chữ xong nhấn chỗ khác/đóng modal — nếu đang dùng khung studio thì vẽ lại
      if ((e.target.matches('[data-sf-top]') || e.target.matches('[data-sf-bottom]')) && app() && app().state.frame === 'custom' && app().state.studioFrame) {
        app().state.studioFrame = { ...cfg };
        regenerate();
      }
    });
  }

  function injectSection() {
    const card = document.querySelector('#frameModal .studio-modal-card');
    if (!card || document.querySelector('#studioFrameBox')) return;
    const section = document.createElement('div');
    section.className = 'mt-3 pt-2 border-t border-stone-100';
    section.innerHTML = '<div id="studioFrameBox"></div>';
    // Chèn trước ghi chú "Mẹo" ở cuối modal
    const hint = card.querySelector('p.text-\\[10px\\], .text-\\[10px\\]');
    if (hint) card.insertBefore(section, hint.parentElement || hint);
    else card.appendChild(section);
    renderControls();
    wireEvents();
  }

  // Khôi phục khung studio đã lưu từ phiên trước (nếu có)
  function restoreFromState() {
    const s = app();
    if (!s || !s.state) return;
    if (s.state.studioFrame) {
      cfg = { ...cfg, ...s.state.studioFrame };
      regenerate();
    }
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
