# QA Guide — Snapbox Studio

Hướng dẫn kiểm thử cho vòng phát triển liên tục. QA đọc file này trước mỗi giai đoạn test.

## Chuẩn bị

1. Chạy server test (nếu chưa có):
   ```bash
   python -m http.server 8099
   ```
   Mở `http://127.0.0.1:8099/index.html`.
2. Cho phép camera khi trình duyệt hỏi. Nếu không có camera, app vẫn phải dùng được toàn bộ phần khung/sticker/xuất (camera chỉ hiện placeholder).
3. Mở Console (F12) — **không được có lỗi đỏ** trong toàn bộ phiên test (warning CDN bỏ qua).

## Quy tắc bắt buộc trước khi test

- Code mới phải qua `node --check app.js` (không lỗi cú pháp).
- Đã bump `?v=` của `app.js`/`style.css` trong `index.html` nếu có sửa — refresh bằng Ctrl+Shift+R để chắc chắn nhận bản mới.
- Test cả **desktop (1280×720)** và **mobile viewport (390×844, cảm ứng)** — dùng device toolbar của DevTools hoặc tool tự động hóa.
- Không có camera thật thì nạp ảnh giả qua debug handle để test phần khung ảnh:
  ```js
  // Console:
  const S = window.__snapbox;
  S.state.photoPool.push({ id: 'qa1', src: ảnhDataURL, timestamp: Date.now() });
  S.state.slotAssignments[0] = 'qa1';
  S.renderPhotoPool(); S.updateStripPreview();
  ```

## Smoke test toàn diện (~8 phút) — chạy trước khi duyệt giai đoạn

1. **Mở trang:** camera placeholder hoặc camera chạy; không lỗi console; không vỡ bố cục.
2. **Chụp:** bấm "Bắt đầu chụp" (hoặc Space) — đếm ngược, beep, flash, ảnh vào kho và tự vào ô. Giữa lúc đếm ngược bấm **Esc** — dừng ngay, ảnh đã chụp vẫn giữ.
3. **Kho ảnh:** bấm ảnh trong kho → vào ô đang chọn; nút ✕ trên ảnh trong kho xóa đúng; "Điền nhanh vào khung" điền đủ ô trống.
4. **Bố cục:** bấm từng bố cục 1→9 + phím 1/2/3/4/6/8/9 — dải ảnh đổi đúng, không tràn, khung đang chọn còn hợp lệ.
5. **Khung:** chọn 1 khung PNG (vd Tết An Vui) + 1 khung Chuẩn Studio (vd Đen Classic) + 1 khung tự tải PNG — preview và file xuất giống nhau.
6. **Filter + nền AI:** đổi filter → áp vào camera; bật nền ảo → người được tách khỏi nền; tắt AI không lỗi.
7. **Sticker:** dán sticker → tự chọn (viền hồng + toolbar); kéo di chuyển (chuột + cảm ứng); −/+ đổi cỡ; ↺/↻ xoay; ✕ xóa; bấm ra ngoài tự bỏ chọn; phím Delete xóa sticker đang chọn.
8. **Pan/zoom:** phóng ô ảnh 150% → kéo ảnh dịch được và không tràn; ⟲ về giữa; xuất file ảnh đúng vị trí đã canh.
9. **Xuất/chia sẻ:** Tải PNG → file mở được, đúng tỷ lệ giấy (2×6/4×6/6×8), đủ chữ/ngày/sticker; nút Gửi qua Zalo/Mess. (trên máy hỗ trợ hiện menu chia sẻ, không hỗ trợ hiện hướng dẫn); QR modal hiện + cảnh báo localhost khi chạy 127.0.0.1; In mở cửa sổ in.
10. **Lưu phiên:** chụp vài ảnh + đổi khung + dán sticker → F5 → lời chào khôi phục, ảnh/sticker/khung/bố cục/pan-zoom giữ nguyên; "Chụp mới ↺" + xác nhận → sạch sẽ, F5 nữa không còn gì.
11. **Phím tắt:** bảng "?" mở được từ header; Space/Enter/1-9/Esc đúng chức năng; gõ chữ trong ô Caption thì phím tắt KHÔNG kích hoạt.

## Hồi quy (chạy khi sửa những phần này)

| Sửa gì | Test thêm gì |
|---|---|
| `updateStripPreview` / slot / kho ảnh | toàn bộ mục 3, 4, 8 của smoke |
| Sticker (render/kéo/export) | mục 7 + xuất PNG xem sticker đúng cỡ/góc |
| `drawImageCover` / pan-zoom / export | mục 8, 9 + đối chiếu preview ↔ file xuất với ảnh canh lệch tâm |
| Lưu phiên / restore | mục 10 + xóa từng ảnh rồi F5 (không còn id chết) |
| Phím tắt / chuỗi chụp | mục 2, 11 + Esc giữa từng bước đếm ngược |
| Khung mới (canvas/CSS) | mục 5 ở CẢ bố cục dọc (4) và lưới (9) — preview và xuất phải khớp |
| CSS giao diện | mục 1 + mở hết modal, từng tab, desktop + mobile |

## Checklist "Đồng nhất giao diện"

- Modal chỉ dùng các cỡ khung có sẵn; mở/đóng không nhảy khung.
- Nút trạng thái rõ: thường / hover / nhấn / disabled (nút export mờ khi chưa có ảnh).
- Font, bo góc, đổ bóng theo hệ `--studio-*`; không có style lẻ tẻ.
- Mobile: nút đủ to bấm bằng ngón, không chữ < 10px, không tràn ngang, toolbar sticker/thu phóng không bị che.

## Tiêu chí đạt giai đoạn

- Toàn bộ smoke + phần hồi quy liên quan: PASS, không lỗi console.
- `node --check app.js` pass; version cache đã bump.
- Ngân sách chống phình (bảng trong `PROMPT-DOI-PHAT-TRIEN.md`) không vượt.
- UI/UX đạt checklist đồng nhất.
- Có commit với message rõ ràng.

## Lưu ý khi dùng tool tự động hóa

- `confirm()` của "Chụp mới" sẽ **chặn** evaluate — xử lý hộp thoại song song (bấm click không await, rồi `getJsDialog().accept()`).
- Vòng render AI chiếm CPU — locator có thể chậm; ưu tiên click bằng `evaluate(() => el.click())` hoặc chờ thêm.
- `cua.keypress` không gửi được phím Space — test Space bằng synthetic `KeyboardEvent` (key `' '`, code `'Space'`).
