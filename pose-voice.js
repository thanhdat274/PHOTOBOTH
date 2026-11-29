// ==================== GỢI Ý DÁNG + GIỌNG ĐỌC (pose-voice) ====================
// Tách khỏi app.js để giữ ngân sách dòng. Dáng gợi ý ngẫu nhiên trên live view
// + đọc tiếng Việt nếu máy có giọng vi, không thì giữ beep (degrade sạch).
(function (global) {
  'use strict';

  const POSE_PROMPTS = [
    'Giơ hai ngón tay thôi ✌️',
    'Cười thật to nào 😄',
    'Làm mặt lạnh kiểu Seoul 😎',
    'Đứng nghiêng người nhẹ nhàng 💫',
    'Nhìn xuống rồi ngước lên 😊',
    'Vén tóc một bên cho ngầu 💇',
    'Hai tay gập trước ngực 🤍',
    'Giơ đồ uống lên nào 🧋',
    'Ôm vai người bên cạnh 🤗',
    'Cả nhóm giơ tay cao quá đầu 🙌',
    'Áp má sát nhau đi 🥰',
    'Chụm đầu sát lại nhau 😊',
    'Đá chân một góc cho vui 🦵',
    'Nhắm mắt lại rồi mở ra ✨'
  ];

  // Bảng số đọc bằng tiếng Việt (đếm ngược từ 10 về 1)
  const VI_NUMBERS = [null, 'Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười'];

  const chip = document.querySelector('#posePromptChip');
  let lastPoseIdx = -1;
  let beepFn = null; // beep do app.js cung cấp (AudioContext ở phía app)

  function getVietnameseVoice() {
    if (!('speechSynthesis' in window)) return null;
    try {
      return speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)) || null;
    } catch (e) {
      return null;
    }
  }

  function speakVietnamese(text) {
    if (!text) return;
    try {
      if (!('speechSynthesis' in window)) return;
      const voice = getVietnameseVoice();
      if (!voice) return; // không có giọng vi — giữ beep, không đọc giọng lạ
      speechSynthesis.cancel(); // dọn câu cũ để số đếm không trễ nhịp
      const utter = new SpeechSynthesisUtterance(text);
      utter.voice = voice;
      utter.lang = voice.lang || 'vi-VN';
      utter.rate = 1.15;
      utter.pitch = 1.05;
      speechSynthesis.speak(utter);
    } catch (e) {
      // Giọng đọc lỗi thì thôi — âm thanh không được làm chết luồng chụp
    }
  }

  function showPose(text, shotIndex, totalShots) {
    if (!chip) return;
    chip.innerHTML = `<small>✨ Dáng gợi ý ${shotIndex}/${totalShots}</small><strong>${text}</strong>`;
    chip.hidden = false;
  }

  global.SnapboxVoice = {
    // App nạp hàm beep một lần lúc khởi tạo
    init(beep) { beepFn = beep; },

    // Bắt đầu đếm cho 1 tấm: chọn dáng (không lặp liền trước), hiện chip, đọc dáng
    beginPose(shotIndex, totalShots, soundEnabled) {
      let idx = Math.floor(Math.random() * POSE_PROMPTS.length);
      if (idx === lastPoseIdx) idx = (idx + 1) % POSE_PROMPTS.length;
      lastPoseIdx = idx;
      const pose = POSE_PROMPTS[idx];
      showPose(pose, shotIndex, totalShots);
      if (soundEnabled) {
        // Bỏ emoji khi đọc để giọng không nhét ký tự lạ
        speakVietnamese(pose.replace(/[^\p{L}\s]/gu, '').trim());
      }
    },

    // Mỗi giây đếm: giây cuối beep cao + "Cười lên nào!"; có giọng vi đọc số
    countdownTick(sec, soundEnabled) {
      if (sec === 1) {
        if (beepFn) beepFn(1000, 0.12);
        if (soundEnabled) speakVietnamese('Cười lên nào!');
        return 'final';
      }
      if (soundEnabled && getVietnameseVoice()) {
        speakVietnamese(VI_NUMBERS[sec] || String(sec));
      } else if (beepFn) {
        beepFn(750, 0.12);
      }
      return 'tick';
    },

    hidePose() {
      if (chip) chip.hidden = true;
    },

    cancelSpeech() {
      if ('speechSynthesis' in window) {
        try { speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ }
      }
      this.hidePose();
    },

    // Hỗ trợ QA: giọng vi có sẵn hay không (không đếm giây bằng beep)
    hasVoice: getVietnameseVoice
  };
})(window);
