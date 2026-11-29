// ==================== MODULE IN ẢNH (PHOTOBOTH PRINT) ====================
// Tách khỏi app.js để giữ ngân sách dòng. Chức năng:
//  - In đơn cho dải 4×6 / 6×8 (bố cục 1/2/3/6/8/9).
//  - In ĐÔI tự động cho dải 2×6 (bố cục '4'): 2 dải giống nhau cạnh nhau trên
//    giấy 4×6 chuẩn máy in photobooth, có đường cắt đứt ở giữa.
(function (global) {
  'use strict';

  // Dựng canvas in đôi: hai dải 2×6 cạnh nhau trên giấy 4×6 (1200×1800)
  function buildDoubleStripCanvas(stripImg) {
    const sheet = document.createElement('canvas');
    sheet.width = 1200;  // giấy 4×6 in @300 DPI
    sheet.height = 1800;
    const ctx = sheet.getContext('2d');

    // Nền trắng sạch cho phần in
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sheet.width, sheet.height);

    // Hai dải giống nhau, mỗi dải 600×1800
    ctx.drawImage(stripImg, 0, 0, 600, 1800);
    ctx.drawImage(stripImg, 600, 0, 600, 1800);

    // Đường cắt đứt ở giữa + ký hiệu kéo kéo
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(600, 24);
    ctx.lineTo(600, sheet.height - 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '26px "DM Mono", monospace';
    ctx.fillStyle = '#9ca3af';
    ctx.textAlign = 'center';
    ctx.fillText('✂', 600, 18);

    return sheet;
  }

  // Chuyển Image (không có toDataURL) sang canvas để lấy dữ liệu PNG
  function ensureCanvas(source) {
    if (typeof source.toDataURL === 'function') return source;
    const c = document.createElement('canvas');
    c.width = source.naturalWidth;
    c.height = source.naturalHeight;
    c.getContext('2d').drawImage(source, 0, 0);
    return c;
  }

  // Mở cửa sổ in với canvas đã dựng; hint @page cho máy in ảnh photobooth
  function openPrintWindow(canvasOrImg, paperSizeHint) {
    const dataUrl = ensureCanvas(canvasOrImg).toDataURL('image/png', 1.0);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return false;
    const pageRule = paperSizeHint
      ? `@page { size: ${paperSizeHint}; margin: 0; }`
      : '';
    printWindow.document.write(`
      <html>
        <head>
          <title>In ảnh Photobooth</title>
          <style>
            ${pageRule}
            body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #fff; }
            img { max-height: 96vh; max-width: 96vw; object-fit: contain; }
            @media print { body { margin: 0; } img { width: 100%; height: auto; } }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print(); window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
    return true;
  }

  // Điểm vào chính: printStrip(dataUrl, layoutId)
  // dataUrl: dải PNG 300 DPI từ generateHighResStrip(); layoutId: bố cục hiện tại.
  function printStrip(dataUrl, layoutId) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        let canvas = img;
        let paperHint = null;
        if (layoutId === '4') {
          // Dải 2×6 in đôi trên giấy 4×6 — chuẩn máy in photobooth
          canvas = buildDoubleStripCanvas(img);
          paperHint = '4in 6in';
        } else if (layoutId === '8' || layoutId === '9') {
          paperHint = '6in 8in';
        } else {
          paperHint = '4in 6in';
        }
        resolve(openPrintWindow(canvas, paperHint));
      };
      img.onerror = () => resolve(false);
      img.src = dataUrl;
    });
  }

  global.SnapboxPrint = { printStrip, buildDoubleStripCanvas };
})(window);
