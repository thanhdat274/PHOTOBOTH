# PROGRESS — Snapbox Studio

## Tầm nhìn sản phẩm

Photobooth web **100% client-side** phong cách booth Hàn Quốc (Photoism / Life 4 Cuts), dùng thật tại Việt Nam: mở trang là chụp được, ảnh đẹp chuẩn in 300 DPI, riêng tư tuyệt đối (ảnh không rời thiết bị trừ khi người dùng tự chia sẻ).

- **Cảm giác cốt lõi:** nhanh — vui — đẹp, như đứng vào booth thật: bấm chụp, đếm ngược, flash "tách", dải ảnh trượt ra, dán sticker, gửi Zalo.
- **Vòng lặp sử dụng:** chụp (loạt, phím tắt) → chọn ảnh vào ô (pan/zoom) → chọn khung + filter + nền AI → trang trí (sticker kéo thả, chữ) → xuất PNG 300 DPI / gửi Zalo / in / QR.
- **Phong cách hình ảnh:** Seoul studio — nền kem, hồng `#FF416C`, tím `#795290`, font Plus Jakarta Sans + DM Mono, nút bo tròn lớn, modal pill. Hệ thống thiết kế nằm trong biến `--studio-*` của `style.css`.
- **Đối tượng chính:** nhóm bạn, gia đình, sự kiện (sinh nhật, đám cưới, lễ hội VN) — khung có bộ Việt Nam/lễ hội là điểm khác biệt.

## Trạng thái hiện tại

Ngày 2026-11-30: đủ vòng lặp cốt lõi + gói kiosk + GIF Boomerang. GĐ003 vừa xong (chi tiết ở Mục lục). Ba giai đoạn gần nhất:

- **GĐ001 — Trình sửa sticker (A1):** bấm chọn, kéo di chuyển, đổi cỡ (−/+), xoay ±15°, xóa từng cái (✕/phím Delete), tự bỏ chọn; sticker lưu `size`/`rotation` theo % khung; xuất PNG giữ đúng cỡ/góc ở cả 3 nhánh render.
- **GĐ002 — Gói kiosk + khung Chuẩn Studio (A2–A5):** nút "Gửi qua Zalo/Mess." (Web Share API) + modal QR trung thực với cảnh báo localhost; lưu phiên (IndexedDB ảnh/khung/nền tự tải + localStorage cài đặt, khôi phục có chào mừng, dữ liệu rác tự lọc); phím tắt Space/Enter/1-9/Esc + hủy chụp giữa đường + bảng phím tắt; pan/zoom từng ô ảnh (kéo + −/+/⟲, đồng bộ preview↔xuất); 8 khung "Chuẩn Studio" vẽ canvas theo tỷ lệ booth ngoài hàng, hỗ trợ đủ 8 bố cục.
- **GĐ003 — GIF Boomerang (backlog #1):** file mới `gif-encoder.js` (GIF89a thuần JS — không thêm CDN); nút "GIF Boomerang" trong tab Xuất ảnh ghép các ảnh đang trong khung thành GIF ping-pong lặp vô hạn (frame 480×320 cover-crop 3:2, delay 100ms, bảng màu thích nghi 255 màu + LZW); nút bật khi ≥2 ảnh, mờ khi <2. Test: roundtrip encoder qua decoder tham chiếu (Node) + ImageDecoder của Chrome decode đủ 6 frame pixel khác nhau + tải file `.gif` thành công desktop & mobile.

- **GĐ001 — Trình sửa sticker (A1):** bấm chọn, kéo di chuyển, đổi cỡ (−/+), xoay ±15°, xóa từng cái (✕/phím Delete), tự bỏ chọn; sticker lưu `size`/`rotation` theo % khung; xuất PNG giữ đúng cỡ/góc xoay ở cả 3 nhánh render.
- **GĐ002 — Gói kiosk + khung Chuẩn Studio (A2–A5):** nút "Gửi qua Zalo/Mess." (Web Share API) + modal QR trung thực với cảnh báo localhost; lưu phiên (IndexedDB ảnh/khung/nền tự tải + localStorage cài đặt, khôi phục có chào mừng, dữ liệu rác tự lọc); phím tắt Space/Enter/1-9/Esc + hủy chụp giữa đường + bảng phím tắt; pan/zoom từng ô ảnh (kéo + −/+/⟲, đồng bộ preview↔xuất); 8 khung "Chuẩn Studio" vẽ canvas theo tỷ lệ booth ngoài hàng, hỗ trợ đủ 8 bố cục.

## Quy ước kỹ thuật cần nhớ

- **Version cache:** sửa `app.js`/`style.css` xong phải bump `?v=` trong `index.html` (hiện `20261129-gif-v1`; `gif-encoder.js` giữ cùng nhịp bump khi sửa).
- **GIF Boomerang:** encoder nằm ở `gif-encoder.js` (IIFE gắn `window.SnapboxGif`, nạp trước app.js) — API `SnapboxGif.encode(framesImageData, delayCs)` trả Blob; gọi từ `buildBoomerangGif()` trong app.js. Sửa encoder phải chạy lại test roundtrip (decoder tham chiếu trong /tmp/qa-snapbox, script qa-stage3-*.js).
- **Debug handle:** `window.__snapbox = { state, applyLayout, renderPhotoPool, updateStripPreview, generateHighResStrip, getSlotTransform, clampSlotTransform }` — dùng cho test tự động; không xóa.
- **Lưu phiên:** settings `localStorage['snapbox.settings.v1']`; ảnh + khung/nền tự tải (data URL) `IndexedDB: snapbox-studio / session / photoPool` (bản ghi `{ photos, customFrameUrl, customBgUrl }`). Lưu debounce 600ms qua `scheduleSessionSave()` (gọi trong `updateStripPreview` + `renderPhotoPool` + các handler).
- **Pan/zoom ô ảnh:** `state.slotTransforms[photoId] = { z, tx, ty }`; z 1–3, biên dịch ±(z−1)/2×100%; CSS `translate(tx%,ty%) scale(z)` ↔ canvas cửa sổ nguồn trong `drawImageCover` — hai bên phải luôn khớp nhau khi sửa.
- **Khung:** raster PNG `assets/frames/<id>/<layout>.png` + spec ô ảnh trong `FRAME_ASSET_SPECS`; khung vẽ canvas mới thêm vào `framesConfig` (category `studio-standard`) + nhánh `std-*` trong `drawCustomFramePattern` + CSS class `.frame-<id>` — luôn làm cặp preview/xuất.
- **Kích thước chuẩn 300 DPI:** bố cục 1/2/3/6 → 1200×1800 (4×6"), bố cục 4 → 600×1800 (2×6"), bố cục 8/9 → 1800×2400 (6×8"); ô ảnh 3:2.
- **AI tách nền:** MediaPipe tasks-vision qua CDN; không chặn vòng render (`segBusy`); lỗi camera/AI không được làm chết UI.
- **Server test:** `python -m http.server 8099` tại thư mục dự án.

## Quyết định lớn

- **QR không chứa được ảnh** (giới hạn ~3KB/mã) → QR chỉ dẫn link trang + cảnh báo khi chạy localhost; chia sẻ ảnh thật đi qua Web Share API. (GĐ002)
- **Cỡ sticker tính theo % chiều ngang khung** thay vì px cố định → preview và file xuất khớp tỉ lệ ở mọi bố cục. (GĐ001)
- **Khung "Chuẩn Studio" vẽ canvas thay vì PNG** → hỗ trợ tự động đủ 8 bố cục với tỷ lệ chuẩn, không cần vẽ 8 file mỗi mẫu. (GĐ002)
- **Encoder GIF tự viết thuần JS thay vì thêm thư viện CDN** → giữ trần 4 thư viện CDN và 100% client-side; file tách riêng `gif-encoder.js` đúng luật payload "tách file khi vượt". (GĐ003)

## Cần theo dõi / Cần duyệt

- Đã test gói kiosk + GIF trên trình duyệt thật headless Chrome (desktop 1280×720 + viewport mobile 390×844, camera giả); chưa test trên điện thoại thật có camera trước/sau — cần một lần chạy thật trước khi đem ra sự kiện.
- Payload local đã 344/350 KB — gần trần. Giai đoạn thêm code lớn tới nên cân nhắc tách file/gộp tính năng ngay từ đầu thiết kế.
- Bộ khung PNG tham chiếu một số file asset không tồn tại ở đường dẫn phẳng (vd `assets/frames/tet-an-vui.png`) — chưa thấy ảnh hưởng lúc chạy (probe quét toàn bộ khung×bố cục không gặp 404 runtime, chỉ thiếu favicon đã vá trong GĐ003); rà lại khi làm Frame Studio.

## Backlog (theo thứ tự ưu tiên)

1. **AR props bám mặt** — MediaPipe FaceLandmarker (đã dùng tasks-vision): kính, vương miện, tai thỏ dán theo mặt ở live view; phải tắt được, không làm tụt preview.
2. **Pose prompt + giọng đọc** — dáng gợi ý ngẫu nhiên giữa các lần đếm ngược (kiểu Photoism) + SpeechSynthesis tiếng Việt "3, 2, 1, cười lên nào!".
3. **Chế độ Event/Kiosk** — fullscreen, nút to, nhập tên khách in lên dải, hàng đợi phiên cho tiệc; hướng đến chạy booth thật.
4. **In đôi dải 2×6 trên giấy 4×6** + số bản in, đường cắt — chuẩn máy in photobooth.
5. **Frame Studio** — UI cho người dùng tự dựng khung từ màu/pattern/text (nâng cấp engine `drawCustomFramePattern` hiện có).
6. **Best-shot AI** — chấm ảnh nét nhất (đo blur) đề xuất điền khung khi chụp dư.
7. **PWA offline** — service worker cache model AI + khung PNG; chạy booth ở mạng yếu vẫn sống.
8. **Đa ngôn ngữ UI** (VI/EN/KR) — làm khi có người dùng quốc tế, chưa gấp.
9. **Rà UI tổng thể** — soi từng màn hình tìm CSS lệch/không đồng bộ (chạy mỗi ~5 giai đoạn).

## Mục lục giai đoạn

- GĐ001 (2026-11-29): Trình sửa sticker — chọn/kéo/cỡ/xoay/xóa từng cái, xuất đúng cỡ góc.
- GĐ002 (2026-11-29): Gói kiosk — Web Share + QR trung thực, lưu phiên IndexedDB/localStorage, phím tắt + Esc hủy, pan/zoom ô ảnh, 8 khung Chuẩn Studio.
- GĐ003 (2026-11-30): GIF Boomerang — encoder GIF89a thuần JS (file `gif-encoder.js`), nút trong tab Xuất ảnh ghép ảnh trong khung thành ping-pong lặp vô hạn; nút export phụ nâng min-height 40px; vá favicon 404.
