// ==================== BỘ GHÉP GIF THUẦN JAVASCRIPT ====================
// GIF89a encoder tự viết — 100% client-side, không thư viện ngoài, không server.
// Chỉ dùng cho nút "GIF Boomerang": ghép các tấm ảnh trong khung thành ảnh động.
// Bảng màu thích nghi 255 màu (histogram RGB 5:5:5 trên toàn bộ frame) + nén LZW.

(function (global) {
  'use strict';

  // --- Nén LZW theo spec GIF (đóng gói bit LSB-first, sinh sub-block ≤255 byte) ---
  function lzwEncode(indexStream, minCodeSize) {
    const clearCode = 1 << minCodeSize;
    const eoiCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let nextCode = eoiCode + 1;
    let dict = new Map();

    const out = [];
    let cur = 0;
    let curBits = 0;

    function emitCode(code) {
      cur |= code << curBits;
      curBits += codeSize;
      while (curBits >= 8) {
        out.push(cur & 0xff);
        cur >>= 8;
        curBits -= 8;
      }
    }

    emitCode(clearCode);
    let prefix = indexStream[0];
    for (let i = 1; i < indexStream.length; i++) {
      const k = indexStream[i];
      const key = (prefix << 8) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        emitCode(prefix);
        if (nextCode === 4096) {
          // Bảng mã đầy — gửi mã Clear để giải nén phía bên kia dọn bảng theo.
          emitCode(clearCode);
          nextCode = eoiCode + 1;
          codeSize = minCodeSize + 1;
          dict = new Map();
        } else {
          if (nextCode >= (1 << codeSize)) codeSize++;
          dict.set(key, nextCode++);
        }
        prefix = k;
      }
    }
    emitCode(prefix);
    emitCode(eoiCode);
    if (curBits > 0) out.push(cur & 0xff);

    // Đóng gói thành sub-block: [độ dài ≤255][dữ liệu]… rồi byte kết thúc 0x00
    const blocks = [];
    for (let i = 0; i < out.length; i += 255) {
      const chunk = out.slice(i, i + 255);
      blocks.push(chunk.length);
      for (let j = 0; j < chunk.length; j++) blocks.push(chunk[j]);
    }
    blocks.push(0);
    return blocks;
  }

  // --- Bảng màu toàn cục: đếm màu phổ biến nhất trên mọi frame (RGB 5:5:5) ---
  // pixelDataList: mảng ImageData — dữ liệu màu nằm trong .data
  function buildPalette(pixelDataList) {
    const histogram = new Map();
    for (const frame of pixelDataList) {
      const pixels = frame.data;
      for (let i = 0; i < pixels.length; i += 4 * 3) { // lấy mẫu 1/3 pixel cho nhanh
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const bin = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        histogram.set(bin, (histogram.get(bin) || 0) + 1);
      }
    }

    // Chọn 255 bin đông pixel nhất → màu đại diện (tâm bin)
    const sorted = Array.from(histogram.entries()).sort((a, b) => b[1] - a[1]).slice(0, 255);
    const palette = new Uint8Array(256 * 3); // bảng màu 256 ô, phần thừa tô đen
    const binToIndex = new Map();
    for (let i = 0; i < sorted.length; i++) {
      const bin = sorted[i][0];
      palette[i * 3] = (((bin >> 10) & 31) << 3) | 4;
      palette[i * 3 + 1] = (((bin >> 5) & 31) << 3) | 4;
      palette[i * 3 + 2] = ((bin & 31) << 3) | 4;
      binToIndex.set(bin, i);
    }

    // Cache màu hiếm (không nằm trong 255 màu) → tìm màu gần nhất 1 lần duy nhất
    const missCache = new Map();
    function nearestIndex(r, g, b) {
      const bin = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      let idx = binToIndex.get(bin);
      if (idx !== undefined) return idx;
      idx = missCache.get(bin);
      if (idx !== undefined) return idx;
      let best = 0;
      let bestDist = Infinity;
      for (let p = 0; p < sorted.length; p++) {
        const pr = palette[p * 3], pg = palette[p * 3 + 1], pb = palette[p * 3 + 2];
        const dr = pr - r, dg = pg - g, db = pb - b;
        const dist = dr * dr + dg * dg + db * db;
        if (dist < bestDist) { bestDist = dist; best = p; }
      }
      missCache.set(bin, best);
      return best;
    }

    return { palette, nearestIndex };
  }

  // --- Ghép chuỗi frame ImageData thành file GIF (Blob), lặp vô hạn ---
  // frames: mảng ImageData (cùng kích thước); delayCs: thời gian mỗi frame (1/100 giây)
  function encode(frames, delayCs) {
    const w = frames[0].width;
    const h = frames[0].height;

    const { palette, nearestIndex } = buildPalette(frames);
    const indexStreams = frames.map(frame => {
      const pixels = frame.data;
      const n = w * h;
      const idx = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        idx[i] = nearestIndex(pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]);
      }
      return idx;
    });

    const bytes = [];
    const push = (...vals) => { for (const v of vals) bytes.push(v); };
    const pushU16 = (v) => push(v & 0xff, (v >> 8) & 0xff);

    // Header + Logical Screen Descriptor (có bảng màu toàn cục 256 màu)
    push(0x47, 0x49, 0x46, 0x38, 0x39, 0x61); // "GIF89a"
    pushU16(w); pushU16(h);
    push(0x80 | 0x70 | 7); // GCT bật, độ phân giải màu 8 bit, bảng 256 ô
    push(0, 0); // nền + tỷ lệ pixel mặc định

    bytes.push(...palette);

    // Netscape Looping: lặp vô hạn (boomerang chạy mãi khi xem ở Zalo/trình duyệt)
    push(0x21, 0xFF, 0x0B);
    for (const ch of 'NETSCAPE2.0') push(ch.charCodeAt(0));
    push(0x03, 0x01); pushU16(0); push(0x00);

    for (let f = 0; f < frames.length; f++) {
      // Graphic Control Extension: giữ nguyên frame trước (disposal 1) + độ trễ
      push(0x21, 0xF9, 0x04, 0x04); pushU16(delayCs); push(0x00, 0x00);
      // Image Descriptor: toàn khung, không bảng màu riêng, không interlace
      push(0x2C); pushU16(0); pushU16(0); pushU16(w); pushU16(h); push(0x00);
      push(8); // cỡ mã LZW tối thiểu
      // lzwEncode đã đóng gói sub-block kèm byte kết thúc 0x00 ở cuối
      bytes.push(...lzwEncode(indexStreams[f], 8));
    }

    push(0x3B); // Trailer
    return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
  }

  global.SnapboxGif = { encode };
})(window);
