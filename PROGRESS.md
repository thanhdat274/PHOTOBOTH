# PROGRESS — Snapbox Studio

## Tầm nhìn sản phẩm

Photobooth web **100% client-side** phong cách booth Hàn Quốc (Photoism / Life 4 Cuts), dùng thật tại Việt Nam: mở trang là chụp được, ảnh đẹp chuẩn in 300 DPI, riêng tư tuyệt đối (ảnh không rời thiết bị trừ khi người dùng tự chia sẻ).

- **Cảm giác cốt lõi:** nhanh — vui — đẹp, như đứng vào booth thật: bấm chụp, đếm ngược, flash "tách", dải ảnh trượt ra, dán sticker, gửi Zalo.
- **Vòng lặp sử dụng:** chụp (loạt, phím tắt) → chọn ảnh vào ô (pan/zoom) → chọn khung + filter + nền AI → trang trí (sticker kéo thả, chữ) → xuất PNG 300 DPI / gửi Zalo / in / QR.
- **Phong cách hình ảnh:** Seoul studio — nền kem, hồng `#FF416C`, tím `#795290`, font Plus Jakarta Sans + DM Mono, nút bo tròn lớn, modal pill. Hệ thống thiết kế nằm trong biến `--studio-*` của `style.css`.
- **Đối tượng chính:** nhóm bạn, gia đình, sự kiện (sinh nhật, đám cưới, lễ hội VN) — khung có bộ Việt Nam/lễ hội là điểm khác biệt.

## Trạng thái hiện tại

Ngày 2026-11-30: đủ vòng lặp cốt lõi + kiosk + GIF (làm & chia sẻ) + pose/giọng + AR props + in đôi + best-shot + PWA offline + fullscreen.

### Giai đoạn đang làm — chưa có (GĐ018–099 đã hoàn tất)

### Các giai đoạn đã xong gần đây:

- **GĐ092 — Rà an toàn dữ liệu (Luật 5):** `app.js` chỉ chèn nhãn hằng/đã `escapeHtml` vào `innerHTML` (không còn chỗ nào chèn chữ người dùng chưa thoát); `snapbox.settings.v1` hỏng JSON → app vẫn khởi động, về cài đặt mặc định, không lỗi console ngoài camera. Không sửa code.
- **GĐ093 — Rà phím tắt khi gõ trong ô chữ Frame Studio:** n/x/a/k/q/d không kích hoạt phím tắt (kho ảnh giữ nguyên, không mở modal, không hỏi confirm). Không sửa code.
- **GĐ094 — Audit enum Frame Studio:** 8 pattern trong UI (none/dots/stripes/hearts/stars/flowers/grid/gradient) đều có nhánh vẽ trong `drawStudioFrame`; giá trị lạ rơi về nền phẳng, không lỗi. Backlog 0(b) xong. Không sửa code.
- **GĐ095 — Chạy thật audit họa tiết:** gọi `drawStudioFrame` với 8 pattern + `plain` + giá trị lạ trên canvas 300×900, chữ có ký tự HTML: không ném lỗi, mỗi pattern ra pixel khác nhau, giá trị lạ về nền phẳng. Không sửa code.
- **GĐ096 — Xem bằng mắt 6 họa tiết Frame Studio:** chấm bi, sọc, trái tim, ngôi sao, hoa, kẻ ô đều vẽ đúng và đọc rõ chữ trên nền hồng. Không sửa code.
- **GĐ097 — Khôi phục phiên sau reload (desktop):** ảnh trong kho còn nguyên sau khi tải lại trang (Luật 5 đạt); đã dọn dữ liệu thử khỏi trình duyệt QA. Không sửa code.
- **GĐ098 — Nút header không xuống dòng ở 320px:** `.header-pill-btn` thêm `white-space: nowrap`, padding ngang 14→10px; 3 nút cao 32px thay vì 50px, không tràn ngang. Payload tăng chỉ vài byte (đo tổng 400.756 B). Bump cache gd098.
- **GĐ099 — Vá tiếp GĐ098:** ở 320px nút "Chụp mới" vẫn bị cắt 11px; thêm `@media (max-width:360px)` trong responsive.css (font 11px, padding 8px). 3 nút nằm gọn 12–308px. Desktop không đổi. Bump cache gd099 (responsive.css từ `v=1` lên gd099).

- **GĐ091 — Sửa lỗi chữ có `"` / `<` làm vỡ ô nhập Frame Studio:** thêm `esc()` thoát HTML cho `value` ô chữ trên/dưới và nhãn mẫu (`frame-studio.js`); test chữ `A"B<i>x` giữ nguyên trong ô, không chèn thẻ. Payload +~230 B.

- **GĐ090 — Frame Studio tự chọn chữ sáng/tối theo độ sáng màu nền (Luật 1):** chọn màu nền tối không còn bị chữ tối khó đọc; công thức độ sáng 0.299R+0.587G+0.114B < 140 → chữ sáng, vẫn chỉnh tay được. Test: nền kem → chữ tối; đen/đỏ → chữ sáng; không lỗi console. Payload +~330 B.

- **GĐ089 — Rà UI modal Khung ở 375px:** không phần tử nào cuộn ngang, ô nhập Frame Studio nằm trong màn hình; thanh cuộn ngang chỉ xuất hiện khi pane ~290px (ngoài phạm vi hỗ trợ). Không sửa gì.

- **GĐ087 — Giảm payload: bỏ thụt lề `index.html`:** 40.719→33.410 B; chứng minh tương đương khi gộp khoảng trắng (HTML cũng gộp như vậy), không có `<pre>`/`<textarea>`/template string; kiểm tra app khởi động, 5 modal / 3 pill / 4 dock đúng ngân sách. Payload ≈ 394.7 KB.

- **GĐ086 — Giảm payload: bỏ comment CSS + dòng trống thừa:** `style.css` 117.703→111.038 B (3.736→~3.3xx dòng); chứng minh tương đương: sau khi bỏ comment/khoảng trắng, bản cũ và mới giống hệt từng ký tự. Payload 408.6→402.0 KB (đã mở lại trang sau thay đổi: bố cục/màu/nút đúng, không lỗi ngoài camera bị chặn; vẫn > 380 KB, còn ~22 KB; phần còn lại là comment/thụt lề `app.js`).

- **GĐ085 — Đọc được phiên cũ có `pattern:'plain'` (Luật 5):** chuẩn hóa về `'none'` khi nạp `studioFrame` (`frame-studio.js`); test nạp phiên giả + reload: chip Trơn sáng, màu nền giữ. Payload +~90 B (chấp nhận do bảo vệ dữ liệu người dùng).

- **GĐ084 — QA mobile 375px cho 8 chip họa tiết Frame Studio + cập nhật bảng ngân sách:** chip wrap 2 cột, không tràn; trần payload tạm 410 KB (đóng băng).

- **GĐ083 — QA end-to-end họa tiết Hoa của GĐ080:** chọn chip Hoa → Áp dụng → `state.studioFrame.pattern='flowers'`, `state.frame='custom'`, chip sáng đúng, không lỗi console. Việc tiếp: test điện thoại thật (chờ người dùng), giảm payload khi được duyệt.

- **GĐ080 — Thêm họa tiết Hoa (✿) và Kẻ ô cho Frame Studio:** thêm 2 nhánh vào `drawStudioFrame` (`frame-drawing.js`) + 2 chip trong `PATTERNS` (`frame-studio.js`), không đụng `app.js` (3.978 dòng); verify canvas có pixel họa tiết, chip hiện đủ 8.

- **GĐ079 — Sửa "Đặt lại" Frame Studio dùng pattern `'none'` đúng chip:** trước đó đặt `'plain'` nên không chip nào sáng; QA GĐ078+079 pass desktop + mobile (không tràn ngang, không lỗi console ngoài camera bị chặn trong pane).

- **GĐ078 — Lưu phiên khi "Đặt lại" Frame Studio:** gọi `scheduleSessionSave()` trong nhánh reset (`frame-studio.js`) để khôi phục không về khung cũ; bump cache gd078; `node --check` pass.

- **GĐ077 — Dọn gọn dòng trống & chuẩn hóa UTF-8 LF `app.js`:** `app.js` 3.978 dòng (187.932 bytes, `<= 4.000` dòng), QA pass desktop + mobile.

- **GĐ076 — Phản hồi trạng thái ngắn khi nhấn `Esc`:** cập nhật `shotStatus.textContent` khi hủy đổi ô hoặc bỏ chọn ô ảnh (`app.js`); `app.js` 3.978 dòng, QA pass desktop + mobile.

- **GĐ075 — Phản hồi trạng thái ngắn khi dùng phím tắt `S`:** cập nhật `shotStatus.textContent` hiển thị Tab đang mở (`app.js`); `app.js` 3.976 dòng, QA pass desktop + mobile.

- **GĐ074 — Phản hồi trạng thái ngắn khi dùng phím tắt `M`:** cập nhật `shotStatus.textContent` hiển thị trạng thái bật/tắt âm thanh (`app.js`); `app.js` 3.973 dòng, QA pass desktop + mobile.

- **GĐ073 — Phản hồi trạng thái ngắn khi dùng phím tắt `T`:** cập nhật `shotStatus.textContent` hiển thị mức hẹn giờ mới (`app.js`); `app.js` 3.970 dòng, QA pass desktop + mobile.

- **GĐ072 — Phản hồi trạng thái ngắn khi dùng phím tắt `X`, `N`:** cập nhật `shotStatus.textContent` khi dọn kho (`X`) hoặc chụp mới (`N`) (`app.js`); `app.js` 3.968 dòng, QA pass desktop + mobile.

- **GĐ071 — Phản hồi trạng thái ngắn khi dùng phím tắt `V`, `A`:** cập nhật `shotStatus.textContent` khi điền nhanh (`A`) hoặc đảo thứ tự (`V`) (`app.js`); `app.js` 3.962 dòng, QA pass desktop + mobile.

- **GĐ070 — Phản hồi trạng thái ngắn khi dùng phím tắt `H`, `0`:** cập nhật `shotStatus.textContent` khi lật ngang hoặc đặt lại ô ảnh (`app.js`); `app.js` 3.956 dòng, QA pass desktop + mobile.

- **GĐ069 — Dọn gọn dòng trống thừa trong `app.js`:** chuẩn hóa UTF-8 không BOM + LF `\n`, `app.js` 3.953 dòng (<= 4.000), QA pass desktop + mobile.

- **GĐ068 — Phím tắt `+` / `-` phóng to / thu nhỏ ô ảnh đang chọn:** thêm phím `=`/`+`/`-` chỉnh `t.z` ±0.25 cho ô `activeSlotIndex`, cập nhật `#shortcutModal`; `app.js` 3.953 dòng, QA pass desktop + mobile.

- **GĐ067 — Phím tắt `0` đặt lại pan/zoom/lật của ô ảnh đang chọn:** thêm phím `0` đặt lại `{ z: 1, tx: 0, ty: 0, flipH: false }` cho ô `activeSlotIndex`, cập nhật `#shortcutModal`; `app.js` 3.943 dòng, QA pass desktop + mobile.

- **GĐ066 — Phím `Esc` bỏ chọn ô ảnh đang chọn:** đặt `state.activeSlotIndex = null` và `updateStripPreview()` trong nhánh `Escape` (`app.js`); `app.js` 3.934 dòng, QA pass desktop + mobile.

- **GĐ065 — Phím tắt `S` chuyển nhanh giữa Tab Trang trí & Tab Xuất ảnh:** thêm phím `S` chuyển sang `.tab-btn:not(.active)` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.929 dòng, QA pass desktop + mobile.

- **GĐ064 — Phím tắt `V` đảo ngược thứ tự ảnh trên dải:** thêm phím `V` gọi `reverseSlotsBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.924 dòng, QA pass desktop + mobile.

- **GĐ063 — Phím tắt `X` dọn nhanh kho ảnh:** thêm phím `X` gọi `clearPoolBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.922 dòng, QA pass desktop + mobile.

- **GĐ062 — Phím tắt `T` chuyển nhanh hẹn giờ chụp:** thêm phím `T` xoay vòng qua `#timerSelector .timer-chip` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.920 dòng, QA pass desktop + mobile.

- **GĐ061 — Phím tắt `Q` mở nhanh modal QR Chia sẻ:** thêm phím `Q` gọi `qrBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.912 dòng, QA pass desktop + mobile.

- **GĐ060 — Phím tắt `L` mở nhanh modal Bộ lọc màu:** thêm phím `L` mở `filterModal` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.910 dòng, QA pass desktop + mobile.

- **GĐ059 — Phím tắt `K` mở nhanh modal Khung ảnh:** thêm phím `K` mở `frameModal` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.908 dòng, QA pass desktop + mobile.

- **GĐ058 — Phím tắt `B` mở nhanh modal Tách nền AI & Phụ kiện:** thêm phím `B` mở `bgModal` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.906 dòng, QA pass desktop + mobile.

- **GĐ057 — Phím tắt `A` điền nhanh ảnh vào khung:** thêm phím `A` gọi `autoFillBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.904 dòng, QA pass desktop + mobile.

- **GĐ056 — Phím tắt `N` bắt đầu phiên chụp mới:** thêm phím `N` gọi `clearAllBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.902 dòng, QA pass desktop + mobile.

- **GĐ055 — Phím tắt `W` gửi nhanh qua Zalo/Mess:** thêm phím `W` gọi `shareBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.900 dòng, QA pass desktop + mobile.

- **GĐ054 — Phím tắt `D` tải nhanh dải ảnh PNG 300 DPI:** thêm phím `D` gọi `downloadBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.898 dòng, QA pass desktop + mobile.

- **GĐ053 — Phím tắt `G` tạo nhanh GIF Boomerang:** thêm phím `G` gọi `gifBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.896 dòng, QA pass desktop + mobile.

- **GĐ052 — Phím tắt `P` In nhanh dải ảnh:** thêm phím `P` gọi `printBtn.click()` khi không bận & không đang gõ, cập nhật `#shortcutModal`; `app.js` 3.894 dòng, QA pass desktop + mobile.

- **GĐ051 — Phím `Esc` luôn đóng modal kể cả khi đang gõ:** đặt nhánh `Escape` đóng modal trước `if (typing) return;` và gọi `active.blur()` (`app.js`); QA pass desktop + mobile.

- **GĐ050 — Nhấn `Enter` ở ô Chữ kỷ niệm tự ẩn bàn phím trên mobile:** thêm `keydown` `Enter` gọi `captionInput.blur()` (`app.js`); QA pass desktop + mobile.

- **GĐ049 — Tự động hủy chế độ Đổi ô khi bấm "Chụp mới":** đặt `state.swapSourceSlot = null` trong handler Chụp mới (`app.js`); QA pass desktop + mobile.

- **GĐ048 — Tự động hủy chế độ Đổi ô khi bắt đầu chụp mới:** đặt `state.swapSourceSlot = null` đầu `startShootingSequence()` (`app.js`); QA pass desktop + mobile.

- **GĐ047 — Tự động hủy chế độ Đổi ô khi đổi bố cục hoặc dọn kho:** đặt `state.swapSourceSlot = null` trong `applyLayout()` và `clearPoolBtn` (`app.js`); QA pass desktop + mobile.

- **GĐ046 — Bổ sung 2 màu preset mới trong Frame Studio (Kem Bơ & Xanh Denim):** thêm `#FFF3B0` và `#2B4162` vào `COLORS` (`frame-studio.js`); QA pass desktop + mobile.

- **GĐ045 — Thêm 2 phông nền AI mới (Kem Hồng Seoul & Xanh Bạc Hà):** thêm `seoul-blush` (`#FFF0F3`) và `mint-mist` (`#E6F7F2`) vào `backgroundsConfig` (`app.js`); QA pass desktop + mobile.

- **GĐ044 — Thêm tùy chọn hẹn giờ nhanh 1s:** thêm `<button class="timer-chip" data-time="1">1s</button>` vào `#timerSelector` (`index.html`); QA pass desktop + mobile.

- **GĐ043 — Nhấn `Enter` để Áp dụng nhanh trong Frame Studio:** thêm listener `keydown` `Enter` trên `[data-sf-top]` / `[data-sf-bottom]` trong `frame-studio.js` để áp dụng khung ngay; QA pass desktop + mobile.

- **GĐ042 — Dọn gọn payload & chuẩn hóa UTF-8 LF:** dọn khoảng trắng cuối dòng và dòng trống liên tiếp trong `app.js` (3.872 dòng, 182.207 bytes) & `style.css` (3.736 dòng, 117.703 bytes), giữ UTF-8 không BOM + LF; QA pass desktop + mobile.

- **GĐ041 — Nút "↺ Mặc định" trong Frame Studio:** thêm `data-sf-reset` vào `frame-studio.js` đặt lại cấu hình về nền trắng/trơn/chữ rỗng, cập nhật preview & `regenerate()`; QA pass desktop + mobile.

- **GĐ040 — Cập nhật bảng Phím tắt (`H`, `[`/`]`, `,`/`.`):** bổ sung 3 dòng mô tả phím tắt mới vào `#shortcutModal` (`index.html`); payload 377.1 KB, QA pass desktop + mobile.

- **GĐ039 — Phím `H` lật ngang nhanh ô ảnh đang chọn:** bấm `H` đảo `flipH` của ô `activeSlotIndex`, lưu phiên & cập nhật preview; `app.js` 3.872 dòng, payload 376.8 KB, QA pass desktop + mobile.

- **GĐ038 — Phím tắt `,` / `.` xoay sticker đang chọn ±15°:** bấm `,` xoay trái, `.` xoay phải qua `handleStickerAction`; `app.js` 3.863 dòng, payload 376.4 KB, QA pass desktop + mobile.

- **GĐ037 — Phím tắt `[` / `]` đổi cỡ sticker đang chọn:** bấm `[` thu nhỏ, `]` phóng to sticker đang chọn qua `handleStickerAction`; `app.js` 3.858 dòng, payload 376.2 KB, QA pass desktop + mobile.

- **GĐ036 — Phím tắt M bật/tắt Âm thanh nhanh:** thêm phím `M` (bỏ qua khi đang gõ/giữ modifier) gọi `soundToggleBtn.click()`, cập nhật `#shortcutModal`; `app.js` 3.853 dòng, payload 375.9 KB, QA pass desktop + mobile.

- **GĐ035 — Tự động cuộn tới dải ảnh trên mobile:** sau khi chụp xong (`startShootingSequence`), nếu `window.innerWidth <= 768` tự cuộn mượt tới `stripPreview`; `app.js` 3.851 dòng, payload 375.7 KB, QA pass desktop + mobile.

- **GĐ034 — Phím tắt nhanh R & C:** phím `R` chụp lại ô đang chọn, phím `C` sao chép dải ảnh vào clipboard (bỏ qua khi đang gõ/giữ modifier), cập nhật `#shortcutModal`; `app.js` 3.848 dòng, payload 375.6 KB, QA pass desktop + mobile.

- **GĐ033 — Thêm 2 khung Chuẩn Studio (Denim Blue & Coral Sunset):** thêm `std-denim` và `std-coral` vào `framesConfig`, `frame-drawing.js` và `.frame-std-*` trong `style.css`; `app.js` 3.842 dòng, payload 375.0 KB, QA pass desktop + mobile.

- **GĐ032 — Bảo vệ ảnh chưa xuất (Unsaved Photos Guard):** thêm `hasUnexportedChanges` + `beforeunload` cảnh báo khi đóng/tải lại trang nếu còn ảnh chưa xuất; `app.js` 3.840 dòng, payload 373.4 KB, QA pass desktop + mobile.

- **GĐ031 — Dọn nhanh kho ảnh (Clear Photo Pool):** thêm nút `#clearPoolBtn` ("🗑️ Dọn kho") xóa sạch `photoPool`, `slotAssignments`, `slotTransforms` (tự `disabled` khi kho trống); `app.js` 3.827 dòng, payload 373.0 KB, QA pass desktop + mobile.

- **GĐ030 — Rà soát ngân sách payload & syntax:** `node --check` pass toàn bộ `*.js`, `app.js` 3.814 dòng (<= 4.000), `style.css` 3.722 dòng (<= 4.100), payload 372.3 KB (<= 380 KiB), QA pass desktop + mobile.

- **GĐ029 — Bổ sung 4 dáng Pose Prompt mới:** thêm 4 dáng gợi ý cho nhóm bạn & cặp đôi vào `POSE_PROMPTS` (`pose-voice.js`); payload 372.3 KB, QA pass desktop + mobile.

- **GĐ028 — Thêm 2 phụ kiện AR bám mặt mới (Má hồng tim & Lấp lánh):** thêm `hearts` (`cheeks`) và `sparkles` (`temples`) vào `face-props.js`, 2 chip vào `#facePropPicker` (`index.html`), `PROP_EMOJI` (`app.js`); payload 368.4 KB, QA pass desktop + mobile.

- **GĐ027 — Thêm 2 bộ lọc màu mới (Seoul Film & Soft Peach):** thêm `seoul-film` và `soft-peach` vào `getCssFilterString`, `filterNames` (`app.js`) và `#filterModal` (`index.html`); `app.js` 3.814 dòng, payload 367.5 KB, QA pass desktop + mobile.

- **GĐ026 — Thêm 2 khung Chuẩn Studio (Matcha Cream & Lavender Haze):** thêm `std-matcha` và `std-lavender` vào `framesConfig`, `frame-drawing.js` và `.frame-std-*` trong `style.css`; `app.js` 3.808 dòng, payload 366.7 KB, QA pass desktop + mobile.

- **GĐ025 — Đảo ngược thứ tự ảnh trên dải (Reverse Strip Order):** thêm nút `#reverseSlotsBtn` ("⇄ Đảo thứ tự") cạnh `#autoFillBtn` để đảo ngược `state.slotAssignments` (giữ `slotTransforms`); `app.js` 3.806 dòng, payload 364.9 KB, QA pass desktop + mobile.

- **GĐ024 — Rà UI lần 4:** tinh chỉnh `.slot-zoom-controls` (`max-width: calc(100% - 8px)`, `flex-wrap: wrap`, `border-radius: 14px`) để không tràn trên ô ảnh hẹp/mobile 390px; `style.css` 3.710 dòng, payload 364.2 KB, QA pass desktop + mobile.

- **GĐ023 — Thêm 2 khung Chuẩn Studio (Champagne Gold & Retro Film):** thêm `std-champagne` và `std-retro-film` vào `framesConfig`, `frame-drawing.js` và `.frame-std-*` trong `style.css`; `app.js` 3.795 dòng, payload 364.1 KB, QA pass desktop + mobile.

- **GĐ022 — Bổ sung 8 sticker Lễ hội / Sinh nhật / Tiệc:** thêm 8 sticker mới (`🎈`, `🥂`, `📸`, `🎉`, `🥳`, `💐`, `💍`, `🎊`) vào `#stickerPalette` trong `index.html`; payload 340.5 KB, QA pass desktop + mobile.

- **GĐ021 — Sao chép dải ảnh vào Clipboard (Copy Strip to Clipboard):** thêm nút `#copyStripBtn` ("Sao chép ảnh") trong Tab Xuất ảnh gọi `generateHighResStrip()` → `navigator.clipboard.write` (degrade sạch khi không hỗ trợ); `app.js` 3.793 dòng, payload 339.8 KB, QA pass desktop + mobile.

- **GĐ020 — Tải nhanh ảnh lẻ từng ô (Single Slot Download):** thêm nút `⬇` (`data-slot-download`) vào `.slot-zoom-controls` để tải ngay ảnh gốc của ô đang chọn (`snapbox-photo-<timestamp>.png`); `app.js` 3.771 dòng, payload 338.4 KB, QA pass desktop + mobile.

- **GĐ019 — Lật ngang từng ô ảnh (Per-slot Flip H):** thêm `flipH` vào `slotTransforms[photoId]`, nút `↔` trong `.slot-zoom-controls` đảo `flipH` (đồng bộ CSS `scale(-z, z)` và `drawImageCover` xuất PNG 300 DPI), `⟲` reset cả `flipH: false`, lưu/khôi phục trong `snapbox.settings.v1`; `app.js` 3.750 dòng, payload 337.6 KB, QA pass desktop + mobile.

- **GĐ018 — Đổi chỗ & Chụp lại từng ô ảnh:** thêm 2 nút `⇄` (đổi chỗ 2 ô kèm `slotTransforms`, Esc để hủy) và `📷` (chụp lại trực tiếp vào ô đang chọn) ngay trong `.slot-zoom-controls` (0 modal/nút header/nhóm dock mới); `app.js` 3.726 dòng, payload 336.7 KB, QA pass desktop + mobile.

### Các giai đoạn đã xong gần đây:

- **GĐ001 — Trình sửa sticker (A1):** bấm chọn, kéo di chuyển, đổi cỡ (−/+), xoay ±15°, xóa từng cái (✕/phím Delete), tự bỏ chọn; sticker lưu `size`/`rotation` theo % khung; xuất PNG giữ đúng cỡ/góc ở cả 3 nhánh render.
- **GĐ002 — Gói kiosk + khung Chuẩn Studio (A2–A5):** nút "Gửi qua Zalo/Mess." (Web Share API) + modal QR trung thực với cảnh báo localhost; lưu phiên (IndexedDB ảnh/khung/nền tự tải + localStorage cài đặt, khôi phục có chào mừng, dữ liệu rác tự lọc); phím tắt Space/Enter/1-9/Esc + hủy chụp giữa đường + bảng phím tắt; pan/zoom từng ô ảnh (kéo + −/+/⟲, đồng bộ preview↔xuất); 8 khung "Chuẩn Studio" vẽ canvas theo tỷ lệ booth ngoài hàng, hỗ trợ đủ 8 bố cục.
- **GĐ003 — GIF Boomerang (backlog #1):** file mới `gif-encoder.js` (GIF89a thuần JS — không thêm CDN); nút "GIF Boomerang" trong tab Xuất ảnh ghép các ảnh đang trong khung thành GIF ping-pong lặp vô hạn (frame 480×320 cover-crop 3:2, delay 100ms, bảng màu thích nghi 255 màu + LZW); nút bật khi ≥2 ảnh, mờ khi <2. Test: roundtrip encoder qua decoder tham chiếu (Node) + ImageDecoder của Chrome decode đủ 6 frame pixel khác nhau + tải file `.gif` thành công desktop & mobile.
- **GĐ004 — Pose prompt + giọng đọc (backlog #1):** chip `#posePromptChip` trên live view hiện 1 trong 14 dáng gợi ý tiếng Việt mỗi lần đếm ngược (không lặp liền trước, ẩn khi xong/hủy, `pointer-events: none`, nằm dưới hàng badge); SpeechSynthesis vi-VN đọc dáng khi bắt đầu đếm, đọc số "Ba… Hai…" giữa đường, hô "Cười lên nào!" ở giây cuối — **chỉ đọc khi máy có giọng vi**, không có thì giữ beep (degrade sạch); giọng gắn theo nút Âm thanh; Esc hủy = `speechSynthesis.cancel()`. Test: mock voice + fake utterance (Chrome từ chối voice giả trên class thật), 8/8 desktop + 2/2 mobile + hồi quy GĐ003 17/17; chip dời từ top 14→58px sau khi thấy đè badge Khung trên mobile.
- **GĐ005 — Rà UI tổng thể + dọn CSS chết (backlog #8):** audit toàn bộ class selector trong style.css (433) đối chiếu tham chiếu thật trong index.html/app.js/gif-encoder.js → xóa 42 rule chỉ chứa selector chết (~6,8 KB, gồm các nhánh khung cũ không còn code sinh: bunny/gothic/mermaid/matcha/camcorder/hoian/wide…, `film-perforations`, `ticket-cutout-*`); style.css 4.026→3.668 dòng, 124→116 KB; payload 348→341 KB. Đối chiếu pixel before/after 14 màn hình (2 viewport × main + 2 tab + 4 modal): khác biệt chỉ là nhiễu camera <1,4%, không vỡ gì; rà UI không tìm thấy lệch mới. Whitelist dùng thật còn lại: `selected`, `above`, `edge-left/right`, `has-asset-thumbnail`, `selected-in-slot` (ternary).
- **GĐ006 — In đôi dải 2×6 trên giấy 4×6 (backlog #3):** file mới `print-utils.js` (IIFE gắn `window.SnapboxPrint`, nạp trước app.js) — bấm "In trực tiếp" ở bố cục '4' (2×6) tự động in ĐÔI: canvas 1200×1800 (giấy 4×6 @300 DPI) chứa 2 dải giống nhau + đường cắt đứt ✂ ở giữa; bố cục khác in đơn như cũ; thêm hint `@page size 4in 6in / 6in 8in` cho máy in ảnh photobooth. `printStrip` chuyển từ app.js sang module (app.js gọi `SnapboxPrint.printStrip(dataUrl, state.layout)` — app.js giảm còn 3.970 dòng). Bài học test: so hai nửa canvas đôi phải đối xứng offset quanh x=600 (so 610 với 0 là lệch 10px → sai dương giả).
- **GĐ007 — AR props bám mặt (backlog #1):** file mới `face-props.js` (`window.SnapboxFaceProps`): 4 phụ kiện emoji (🕶️ kính / 👑 vương miện / 🐰 tai thỏ cặp / 🎀 nơ) neo theo landmark MediaPipe FaceLandmarker (mắt 33/263 nghiêng theo trục mắt, đỉnh đầu 10, thái dương 127/356), model float16 tải LAZY lần đầu chọn prop (GPU→CPU fallback), detect có guard chống gọi chồng. Props vẽ trực tiếp vào `liveCanvas` trong render loop → tự động vào ảnh chụp; không thấy mặt → không vẽ; 'off' → không nạp model. Toggle nằm trong modal Nền (đổi concept thành "Tách nền AI & Phụ kiện", hàng chip tái dùng `.f-chip` — 0 modal/nút/CSS mới); nhãn dock "Nền: … + 🕶️"; `state.faceProp` persist (đọc bản cũ mặc định 'off' — rule 5 an toàn). **Săn được bug thật:** `scheduleSessionSave()` bị guard `sessionRestoreInProgress` rơi lặng lẽ nếu người dùng đổi setting trong lúc khôi phục phiên → sửa thành HOÃN save (flag `sessionSavePending`, xả sau restore). Perf đo được 60fps với prop bật. Test dùng hook `__setTestLandmarks` (mặt giả 478 điểm) vì camera giả không có mặt.
- **GĐ008 — Tách pose-voice + Fullscreen kiosk:** chuyển POSE_PROMPTS/giọng đọc sang `pose-voice.js` (`window.SnapboxVoice`: `init(beepFn)` / `beginPose(i,total,soundOn)` / `countdownTick(sec,soundOn)` / `hidePose()` / `cancelSpeech()`) — app.js giảm 3.999→3.932 dòng, giải phóng 67 dòng cho Event mode. Thêm phím **F** bật/tắt toàn màn hình (kiosk) + hàng mới trong bảng phím tắt; F bị bỏ qua khi đang gõ trong ô input. Bài học test quan trọng: **headless Chrome coi trang là ẩn → throttle `setTimeout`** → debounce save 600ms có thể bắn trễ ~4s → test persist phải đợi localStorage thật sự ghi trước khi F5 (không đợi cứng 1.1s).
- **GĐ009 — PWA offline (backlog #4):** `manifest.json` (standalone, theme studio) + `icon.svg` + `sw.js` (70 dòng): precache 8 file local (?v= tự bust cache khi bump), runtime-cache CDN + model AI cache-first, index.html network-first (online luôn nhận bản mới, offline đọc cache). Đăng ký bằng script nhỏ trong index.html (app.js không đụng). Test: SW install → chặn mạng → reload app sống + camera/AI hoạt động; online lại nhận bản mới. Payload trang +~0.5KB (352,302 B = 344 KiB). Lưu ý: SW chỉ chạy trên https/localhost; test headless pass nhưng **chưa test cài PWA thật trên máy booth**.
- **GĐ017 — Rà UI lần 3 (định kỳ, đến hạn):** audit CSS: 0 class chết (6 nghi vấn đều là ternary đang dùng); sweep ảnh chụp toàn bộ màn hình 2 viewport (main, tab sticker/export, 4 modal): không lệch mới, không tràn, không 404; console sạch. Sản phẩm đạt trạng thái ổn định — không tìm thấy việc sửa.
- **GĐ016 — Kiểm định hiệu năng + tối ưu FPS AI (Luật 7):** đo baseline headless Chrome: FPS camera 61 → **AI bật chỉ 13 FPS (vi phạm Luật 7)**. Tìm nút cổ chai từng thành phần: inference MediaPipe copy frame 1920×1080 (~6MB) mỗi frame trên CPU XNNPACK. Tối ưu 3 tầng: (1) blur/contrast mask chuyển từ filter phóng to 5× sang làm ở kích thước mask 256px; (2) inference chạy trên **snapshot 480×270** thay frame gốc; (3) composite người trên full-frame nửa res, crop 3:2 sau composite; ảnh chụp composite full-res riêng one-shot (giữ chất lượng). **Kết quả: FPS AI 13→48, AI+props 17→55** (≥30 đạt); GIF 8 tấm 80ms, best-shot 10 ảnh 203ms, cold load 3.1s, warm load 1.0s (SW). Đã sửa kèm 1 bug hình học tự gây ra trong quá trình tối ưu (crop trước composite làm lệch mask). Bump `perf-v1`.
- **GĐ015 — Frame Studio v2 — preview trực tiếp + lưu mẫu (đào sâu GĐ014):** canvas xem trước mini vẽ lại ngay khi đổi màu/pattern/chữ (không cần bấm Áp dụng); "Mẫu của tôi" lưu tối đa 5 cfg (`state.studioSamples` trong settings) — chip nạp 1 click, ✕ xóa từng mẫu, chặn lưu trùng/đủ chỗ với thông báo giữ trên hint (không re-render xóa thông báo); thêm 2 hoa văn: gradient nền (2 tông cùng màu qua shadeColor) + ngôi sao. QA 7/7 + full regression PASS. Payload ~372.9KB (364.1 KiB ≤ 380).
- **GĐ014 — Frame Studio v1 (backlog #2):** module `frame-studio.js` tự-wire chèn mục "🎨 Tự tạo khung" vào modal Khung (0 modal/nút header mới, tái dùng `.f-chip`/`.input-with-icon`): 8 màu preset + 4 hoa văn (trơn/chấm bi/sọc/trái tim) + chữ trên/dưới + nút Áp dụng → `frame-drawing.js` có `drawStudioFrame()` vẽ nền/hoa văn/chữ chỉ ở dải mép (vùng ảnh để trống) → sinh PNG đúng khổ giấy bố cục → cấp vào đường `customFrameUrl` có sẵn. Đổi bố cục tự regenerate (hook 1 dòng trong `applyLayout`); config lưu settings (restore boot). **Săn được bug cũ có sẵn:** khung 'custom' không có entry framesConfig → fallback `framesConfig[0]` (khung asset) chiếm nhánh render → "Khung riêng PNG" upload bị vẽ méo ở bố cục 1/2/4 cả preview lẫn export — sửa cho custom frame đi thẳng nhánh generic (preview + export, header/footer lấy textLight từ studio cfg). QA 6/6 + full regression; test GIF animation sửa triệt để flake ImageDecoder (decoder riêng từng frame).
- **GĐ013 — Tách engine vẽ khung sang `frame-drawing.js` (chuẩn bị Frame Studio):** ~430 dòng code vẽ khung canvas (Chuẩn Studio, adaptive, glyph, drawStar) chuyển ra module `window.SnapboxFrameDraw` — app.js 3.992 → **3.555 dòng** (giải phóng 437 dòng!), không đụng app.js khi thêm nhánh khung mới. Verify cực đoan: so ảnh xuất PNG trước/sau refactor từng byte — khác biệt duy nhất là dòng ngày-giờ in trên dải (đổi giữa 2 lần chạy, đúng chủ đích); thêm `frame-drawing.js` vào SW precache. Bump `framedraw-v1`.
- **GĐ012 — Rà UI lần 2 + dọn payload (backlog định kỳ, đến hạn): audit CSS sau 6 giai đoạn đổi giao diện: 0 class chết (6 nghi vấn đều là class ternary đang dùng — whitelist vẫn đúng). Sweep ảnh chụp 2 viewport qua tab Xuất/modal Nền/modal phím tắt: không lệch mới, không 404. Cắt gọn comment 5 module + app.js (giữ comment toán học quan trọng): payload 358,214 → 355,988 bytes (349.8 → 347.6 KiB), giải phóng ~2.4 KiB cho Frame Studio. Bump version `tidy-v1`.
- **GĐ011 — Chia sẻ GIF trực tiếp + Wake Lock kiosk (0 nút UI mới): `buildBoomerangGif` ưu tiên `navigator.share({files:[gif]})` → menu hệ thống Zalo/Mess; không hỗ trợ/hủy/treo thì fallback tải file (guard 20s vì một số môi trường kiosk mở sheet vô hình rồi treo — phát hiện qua headless test). Wake Lock: `requestWakeLock()` khi bắt đầu phiên chụp + re-acquire khi tab visible lại, giữ màn hình không dim cho máy cài kiosk. **Bẫy test lần 3 cùng loại:** `navigator.canShare`/`navigator.wakeLock` là accessor chỉ-đọc — mock phải dùng `Object.defineProperty`, gán trực tiếp im lặng không ăn.
- **GĐ010 — Best-shot AI (backlog #3):** file mới `best-shot.js` (`window.SnapboxBestShot.rank`): chấm độ nét bằng Laplacian variance trên ảnh thu nhỏ 160px — deterministic, không model, chấm 10 ảnh <100ms. "Điền nhanh vào khung" khi kho DƯ số ô → điền theo thứ tự nét giảm dần (ngang điểm ưu tiên chụp trước), kho ≤ số ô giữ hành vi cũ (điền theo thứ tự, chu kỳ i%pool). Fallback điền cũ khi module lỗi. Test: 6 ảnh (4 nét chữ + 2 gradient mờ) → 4 ô nhận đúng 4 tấm nét, tấm mờ bị loại; tấm nét chụp sau vẫn thắng tấm mờ chụp trước. Bài học: JPEG nén gradient bão hòa sinh artifact khối → Laplacian cao giả (ảnh test phải thiết kế cẩn thận).

- **GĐ001 — Trình sửa sticker (A1):** bấm chọn, kéo di chuyển, đổi cỡ (−/+), xoay ±15°, xóa từng cái (✕/phím Delete), tự bỏ chọn; sticker lưu `size`/`rotation` theo % khung; xuất PNG giữ đúng cỡ/góc xoay ở cả 3 nhánh render.
- **GĐ002 — Gói kiosk + khung Chuẩn Studio (A2–A5):** nút "Gửi qua Zalo/Mess." (Web Share API) + modal QR trung thực với cảnh báo localhost; lưu phiên (IndexedDB ảnh/khung/nền tự tải + localStorage cài đặt, khôi phục có chào mừng, dữ liệu rác tự lọc); phím tắt Space/Enter/1-9/Esc + hủy chụp giữa đường + bảng phím tắt; pan/zoom từng ô ảnh (kéo + −/+/⟲, đồng bộ preview↔xuất); 8 khung "Chuẩn Studio" vẽ canvas theo tỷ lệ booth ngoài hàng, hỗ trợ đủ 8 bố cục.

## Baseline hiệu năng (đo GĐ016, headless Chrome, CPU XNNPACK — tái đo bằng perf-audit.js)

| Chỉ số | Giá trị | Ngưỡng |
|---|---|---|
| FPS camera trơn | 61 | ≥ 30 |
| FPS tách nền AI | 48 | ≥ 30 |
| FPS AI + AR props | 55 | ≥ 30 |
| Cold load → app sẵn sàng | ~3.1s | ≤ 4s |
| Warm load (có SW) | ~1.0s | — |
| Ghép GIF 8 tấm 480×320 | ~80ms | — |
| Best-shot chấm 10 ảnh | ~200ms | — |
| Load model FaceLandmarker (lazy lần đầu) | ~1.3s | hiển thị status chờ |

## Quy ước kỹ thuật cần nhớ

- **Version cache:** sửa `app.js`/`style.css` xong phải bump `?v=` trong `index.html` (hiện `20261129-best-v1`; các module + `manifest.json`/`sw.js` giữ cùng nhịp bump — sw.js CACHE_NAME cũng bump khi đổi cấu trúc cache).
- **Best-shot:** module `best-shot.js` (`window.SnapboxBestShot.rank(pool)`); "Điền nhanh" chỉ dùng rank khi kho DƯ số ô — đừng đổi điều kiện này nếu không hiểu lý do (kho ít ảnh điền theo thứ tự là hành vi giữ trải nghiệm cũ).
- **Tách nền AI (tối ưu GĐ016):** inference từ snapshot 480×270 (`segInputCanvas`) KHÔNG phải video gốc; composite full-frame nửa res (`segCanvas`) rồi mới crop 3:2 — mask khớp FULL FRAME, tuyệt đối đừng crop trước composite (lệch viền người); ảnh chụp composite full-res riêng trên `aiCaptureCanvas` một lần.
- **Chia sẻ/Wake Lock:** `buildBoomerangGif` ưu tiên `navigator.share` với guard 20s (môi trường kiosk có sheet vô hình treo mãi); wake lock re-acquire khi tab visible — mock trong test PHẢI dùng `Object.defineProperty` vì `canShare`/`wakeLock` là accessor chỉ-đọc.
- **PWA offline:** `sw.js` precache file local + runtime-cache CDN/model; index.html network-first. SW chỉ hoạt động trên https/localhost — file:// sẽ bỏ qua (guard trong index.html).
- **Pose/voice:** module `pose-voice.js` — app gọi `SnapboxVoice.beginPose/countdownTick/hidePose/cancelSpeech`; `SnapboxVoice.init(playBeep)` gọi 1 lần trong `initApp`.
- **In ảnh:** module `print-utils.js` (`window.SnapboxPrint.printStrip(dataUrl, layoutId)`) — bố cục '4' tự động in đôi 2×6 lên giấy 4×6 kèm đường cắt ✂; Image phải qua `ensureCanvas()` trước khi `toDataURL` (Image không có toDataURL).
- **AR props:** module `face-props.js` (`window.SnapboxFaceProps.ensureReady/isReady/drawLive/__setTestLandmarks`) — props vẽ vào liveCanvas trong render loop; `state.faceProp` trong settings; model FaceLandmarker chỉ nạp khi chọn prop lần đầu; hook `__setTestLandmarks` dùng cho QA (mặt giả 478 điểm chuẩn MediaPipe).
- **Lưu phiên:** nếu người dùng đổi setting trong lúc khôi phục phiên, save bị HOÃN (`sessionSavePending`) chứ không bị bỏ — đừng xóa flag này nếu không hiểu ngữ cảnh restore.
- **Dọn CSS:** chạy audit kiểu GĐ005 (so class selector vs tham chiếu) trước khi xóa; lưu ý ternary class trong template string (`${x ? 'a' : ''}`) và class nối động `-header/-footer` — bắt bằng grep `'-header'`/`}-header` trước khi kết luận chết.
- **GIF Boomerang:** encoder nằm ở `gif-encoder.js` (IIFE gắn `window.SnapboxGif`, nạp trước app.js) — API `SnapboxGif.encode(framesImageData, delayCs)` trả Blob; gọi từ `buildBoomerangGif()` trong app.js. Sửa encoder phải chạy lại test roundtrip (decoder tham chiếu trong /tmp/qa-snapbox, script qa-stage3-*.js).
- **Pose prompt + giọng đọc:** dáng nằm ở hằng `POSE_PROMPTS` (app.js, ~14 mục); chip `#posePromptChip` ẩn/hiện trong `startShootingSequence`; `speakVietnamese()` chỉ nói khi `getVietnameseVoice()` tìm được giọng vi (getVoices() mỗi lần gọi — voices nạp async); mock trong test phải fake cả class `SpeechSynthesisUtterance` (Chrome IDL từ chối voice giả) và override method trên object `speechSynthesis` thật (window.speechSynthesis là accessor chỉ-đọc).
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
- **Giọng đọc chỉ nói khi máy có giọng tiếng Việt** → tránh đọc số tiếng Việt bằng giọng lạ gây khó chịu; máy không có giọng vi trải nghiệm giữ nguyên như cũ (beep). (GĐ004)
- **Nâng trần payload 350 → 380 KiB** (từ GĐ014): lý do — GĐ009 đã có service worker cache-first, booth tải 1 lần rồi dùng offline mãi nên trọng lượng trang không còn ảnh hưởng trải nghiệm tại quán; trần mới vẫn giữ vai trò chống phình. Frame Studio là tính năng đầu hưởng lợi.

## Cần theo dõi / Cần duyệt

- **Không bỏ thụt lề JS (quyết định GĐ088):** thử bằng acorn, AST giống hệt và tiết kiệm 17,5 KB, nhưng mã nguồn mất khả năng đọc/bảo trì mà người dùng không được lợi gì (SW đã cache). Đã hoàn tác. Nếu cần giảm payload thật sự, dùng bước build minify riêng thay vì sửa nguồn.

- **Payload vượt trần 380 KB (đo 2026-12-06: 408.545 B):** audit CSS chết lần 3 = sạch (22 class nghi ngờ đều có trong JS/HTML); tăng trưởng đến từ app.js 167→188 KB qua GĐ015–076 (~21 KB comment + phím tắt/phản hồi nhỏ). **Quyết định Leader:** đóng băng payload ở 410 KB (không được tăng thêm), việc giảm thật chờ người dùng duyệt vì cách duy nhất còn lại là xóa comment/tính năng nhỏ. Từ nay ngừng thêm phím tắt/phản hồi vi mô; ưu tiên chiều sâu có giá trị người dùng.

- Đã test kiosk + GIF + pose prompt + in đôi + AR props + fullscreen trên headless Chrome (desktop 1280×720 + viewport mobile 390×844, camera giả); **chưa test trên điện thoại thật** có camera trước/sau, giọng vi thật và mặt thật (AR props) — cần một lần chạy thật trước khi đem ra sự kiện. Fullscreen chưa test trên máy cài kiosk thật (headless Chrome có đặc thù riêng về visibility).
- **app.js còn 445 dòng dư địa (3.555/4.000)** sau khi tách engine khung — Frame Studio (GĐ014) có chỗ triển khai trong frame-drawing.js + wiring app.js thoải mái.
- Ngân sách payload: 355,988 bytes = **347.6 KiB** ≤ 350 KiB — dư ~2.4 KiB cho Frame Studio (module tự-wire).
- Bộ khung PNG tham chiếu một số file asset không tồn tại ở đường dẫn phẳng (vd `assets/frames/tet-an-vui.png`) — chưa thấy ảnh hưởng lúc chạy (probe quét toàn bộ khung×bố cục không gặp 404 runtime); rà lại khi làm Frame Studio.

## Backlog (theo thứ tự ưu tiên)

0. **Nạp lại 2026-12-06:** (a) thêm họa tiết Frame Studio (kẻ ô, hoa, Tết) trong frame-drawing.js, không đụng app.js; (b) rà audit các giá trị cfg Frame Studio lệch enum; (c) test điện thoại thật (đang chờ).

1. **Chế độ Event/Kiosk** — nhập tên khách in lên dải, hàng đợi phiên cho tiệc; fullscreen (phím F) + giữ màn hình sáng (Wake Lock) đã có; **hoãn xây sâu đến khi có một lần chạy thật trên điện thoại** (đã có fullscreen + Wake Lock + reset sạch).
2. **Frame Studio** — UI cho người dùng tự dựng khung từ màu/pattern/text (nâng cấp engine `drawCustomFramePattern` hiện có).
3. **Đa ngôn ngữ UI** (VI/EN/KR) — làm khi có người dùng quốc tế, chưa gấp.
4. **Rà UI tổng thể** — soi từng màn hình tìm CSS lệch/không đồng bộ + audit CSS chết (GĐ005 đã chạy lần 1; lần sau ~GĐ012).

## Mục lục giai đoạn

- GĐ001 (2026-11-29): Trình sửa sticker — chọn/kéo/cỡ/xoay/xóa từng cái, xuất đúng cỡ góc.
- GĐ002 (2026-11-29): Gói kiosk — Web Share + QR trung thực, lưu phiên IndexedDB/localStorage, phím tắt + Esc hủy, pan/zoom ô ảnh, 8 khung Chuẩn Studio.
- GĐ003 (2026-11-30): GIF Boomerang — encoder GIF89a thuần JS (file `gif-encoder.js`), nút trong tab Xuất ảnh ghép ảnh trong khung thành ping-pong lặp vô hạn; nút export phụ nâng min-height 40px; vá favicon 404.
- GĐ004 (2026-11-30): Pose prompt + giọng đọc — chip dáng gợi ý trên live view + SpeechSynthesis vi-VN đếm ngược (degrade beep sạch khi thiếu giọng vi).
- GĐ005 (2026-11-30): Rà UI tổng thể + dọn CSS chết — xóa 42 rule (~6,8 KB), style.css 4.026→3.668 dòng, payload 348→341 KB, pixel-diff 14 màn hình không vỡ.
- GĐ006 (2026-11-30): In đôi dải 2×6 — file `print-utils.js`, bố cục '4' in 2 dải cạnh nhau trên giấy 4×6 có đường cắt ✂, hint @page giấy chuẩn; app.js giảm còn 3.970 dòng.
- GĐ007 (2026-11-30): AR props bám mặt — file `face-props.js`, 4 phụ kiện emoji theo landmark, model lazy, props vào liveCanvas tự vào ảnh; săn được bug save-bị-rơi-khi-restore và sửa; app.js 3.999 dòng.
- GĐ008 (2026-11-30): Tách pose-voice.js (app.js 3.999→3.932 dòng) + phím F toàn màn hình kiosk; bài học headless throttle setTimeout ảnh hưởng test persist.
- GĐ009 (2026-11-30): PWA offline — sw.js + manifest + icon, precache local + runtime-cache CDN/model AI, reload offline sống; payload 344 KiB.
- GĐ010 (2026-11-30): Best-shot AI — best-shot.js chấm nét Laplacian, "Điền nhanh" ưu tiên tấm nét khi chụp dư; payload 347.5 KiB.
- GĐ011 (2026-11-30): Chia sẻ GIF qua Web Share (fallback tải file, guard treo 20s) + Wake Lock giữ màn hình kiosk; payload 349.8 KiB — app.js 3.995/4.000 dòng (CẠN).
- GĐ012 (2026-11-30): Rà UI lần 2 — CSS sạch 100%, sweep 2 viewport không lệch; dọn comment module giải phóng ~2.4 KiB (payload 347.6 KiB), app.js 3.992 dòng.
- GĐ013 (2026-11-30): Tách frame-drawing.js (engine vẽ khung, ~430 dòng) — app.js 3.555 dòng, verify export byte-identical trừ ngày-giờ.
- GĐ014 (2026-11-30): Frame Studio v1 — tự tạo khung (màu/hoa văn/chữ) ngay trong modal Khung; sửa bug cũ khung 'custom' bị vẽ méo ở bố cục 1/2/4; payload ~368.9KB (trần 380 KiB).
- GĐ015 (2026-11-30): Frame Studio v2 — preview mini trực tiếp, lưu 5 mẫu khung, hoa văn gradient + ngôi sao; payload 364.1 KiB.
- GĐ016 (2026-11-30): Kiểm định hiệu năng — FPS AI 13→48 (snapshot 480px + composite nửa res + blur mask nhỏ); baseline ghi tại perf-baseline.json (qa harness).
- GĐ017 (2026-11-30): Rà UI lần 3 — sạch, không phát hiện lỗi mới; backlog nạp lại và chờ kiểm nghiệm máy thật.
- GĐ018 (2026-12-05): Đổi chỗ & Chụp lại từng ô ảnh — nút `⇄` hoán đổi 2 ô (kèm pan/zoom, Esc hủy) và `📷` chụp lại 1 ô trực tiếp trong `.slot-zoom-controls`; QA pass desktop + mobile.
- GĐ019 (2026-12-05): Lật ngang từng ô ảnh (Per-slot Flip H) — thêm `flipH` vào `slotTransforms`, nút `↔` trong `.slot-zoom-controls`, đồng bộ preview ↔ xuất PNG 300 DPI; QA pass desktop + mobile.
- GĐ020 (2026-12-05): Tải nhanh ảnh lẻ từng ô — nút `⬇` trong `.slot-zoom-controls` tải ảnh gốc của ô đang chọn; QA pass desktop + mobile.
- GĐ021 (2026-12-05): Sao chép dải ảnh vào Clipboard — nút `#copyStripBtn` trong Tab Xuất ảnh sao chép PNG 300 DPI trực tiếp vào clipboard; QA pass desktop + mobile.
- GĐ022 (2026-12-05): Bổ sung 8 sticker Lễ hội / Sinh nhật / Tiệc (`🎈`, `🥂`, `📸`, `🎉`, `🥳`, `💐`, `💍`, `🎊`) vào `#stickerPalette`; QA pass desktop + mobile.
- GĐ023 (2026-12-05): Thêm 2 khung Chuẩn Studio mới — Champagne Gold (`std-champagne`) & Retro Film (`std-retro-film`) đồng bộ preview ↔ xuất PNG 300 DPI; QA pass desktop + mobile.
- GĐ024 (2026-12-05): Rà UI lần 4 — tinh chỉnh `.slot-zoom-controls` chống tràn trên ô hẹp/mobile 390px; QA pass desktop + mobile.
- GĐ025 (2026-12-05): Đảo ngược thứ tự ảnh trên dải — nút `#reverseSlotsBtn` đảo `slotAssignments` (giữ `slotTransforms`); QA pass desktop + mobile.
- GĐ026 (2026-12-05): Thêm 2 khung Chuẩn Studio mới — Matcha Cream (`std-matcha`) & Lavender Haze (`std-lavender`) đồng bộ preview ↔ xuất PNG 300 DPI; QA pass desktop + mobile.
- GĐ027 (2026-12-05): Thêm 2 bộ lọc màu mới — Seoul Film (`seoul-film`) & Soft Peach (`soft-peach`) áp dụng đồng bộ lên live preview & ảnh chụp; QA pass desktop + mobile.
- GĐ028 (2026-12-05): Thêm 2 phụ kiện AR bám mặt mới — Má hồng tim (`hearts`) & Lấp lánh (`sparkles`) dùng lại landmark FaceLandmarker; QA pass desktop + mobile.
- GĐ029 (2026-12-05): Bổ sung 4 dáng Pose Prompt mới cho nhóm bạn & cặp đôi vào `pose-voice.js`; QA pass desktop + mobile.
- GĐ030 (2026-12-05): Rà soát ngân sách payload & syntax — `node --check` pass toàn bộ JS, payload 372.3 KB (<= 380 KiB), QA pass desktop + mobile.
- GĐ031 (2026-12-05): Dọn nhanh kho ảnh (Clear Photo Pool) — nút `#clearPoolBtn` xóa sạch kho & ô dải ảnh, tự disabled khi kho trống; QA pass desktop + mobile.
- GĐ032 (2026-12-06): Bảo vệ ảnh chưa xuất (Unsaved Photos Guard) — `hasUnexportedChanges` + `beforeunload` cảnh báo khi còn ảnh chưa xuất; QA pass desktop + mobile.
- GĐ033 (2026-12-06): Thêm 2 khung Chuẩn Studio mới — Denim Blue (`std-denim`) & Coral Sunset (`std-coral`) đồng bộ preview ↔ xuất PNG 300 DPI; QA pass desktop + mobile.
- GĐ034 (2026-12-06): Phím tắt nhanh `R` (chụp lại ô đang chọn) & `C` (sao chép dải ảnh vào clipboard) + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ035 (2026-12-06): Tự động cuộn tới dải ảnh sau khi chụp xong trên mobile (`<= 768px`); QA pass desktop + mobile.
- GĐ036 (2026-12-06): Phím tắt `M` bật/tắt âm thanh nhanh + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ037 (2026-12-06): Phím tắt `[` / `]` thu nhỏ / phóng to sticker đang chọn; QA pass desktop + mobile.
- GĐ038 (2026-12-06): Phím tắt `,` / `.` xoay sticker đang chọn ±15°; QA pass desktop + mobile.
- GĐ039 (2026-12-06): Phím `H` lật ngang nhanh ô ảnh đang chọn (`flipH`); QA pass desktop + mobile.
- GĐ040 (2026-12-06): Cập nhật bảng Phím tắt `#shortcutModal` (`H`, `[ ]`, `, .`); QA pass desktop + mobile.
- GĐ041 (2026-12-06): Nút `↺ Mặc định` trong Frame Studio (`frame-studio.js`); QA pass desktop + mobile.
- GĐ042 (2026-12-06): Dọn gọn payload & chuẩn hóa UTF-8 LF (`app.js`, `style.css`); QA pass desktop + mobile.
- GĐ043 (2026-12-06): Nhấn `Enter` để Áp dụng nhanh trong Frame Studio (`frame-studio.js`); QA pass desktop + mobile.
- GĐ044 (2026-12-06): Thêm tùy chọn hẹn giờ nhanh `1s` vào `#timerSelector`; QA pass desktop + mobile.
- GĐ045 (2026-12-06): Thêm 2 phông nền AI mới — Kem Hồng Seoul (`#FFF0F3`) & Xanh Bạc Hà (`#E6F7F2`); QA pass desktop + mobile.
- GĐ046 (2026-12-06): Thêm 2 màu preset mới trong Frame Studio — Kem Bơ (`#FFF3B0`) & Xanh Denim (`#2B4162`); QA pass desktop + mobile.
- GĐ047 (2026-12-06): Tự động hủy chế độ Đổi ô (`swapSourceSlot = null`) khi đổi bố cục hoặc dọn kho; QA pass desktop + mobile.
- GĐ048 (2026-12-06): Tự động hủy chế độ Đổi ô (`swapSourceSlot = null`) khi bắt đầu chụp mới; QA pass desktop + mobile.
- GĐ049 (2026-12-06): Tự động hủy chế độ Đổi ô (`swapSourceSlot = null`) khi bấm Chụp mới; QA pass desktop + mobile.
- GĐ050 (2026-12-06): Nhấn `Enter` ở ô Chữ kỷ niệm tự ẩn bàn phím trên mobile (`captionInput.blur()`); QA pass desktop + mobile.
- GĐ051 (2026-12-06): Phím `Esc` luôn đóng modal kể cả khi đang gõ (`active.blur()`); QA pass desktop + mobile.
- GĐ052 (2026-12-06): Phím tắt `P` In nhanh dải ảnh + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ053 (2026-12-06): Phím tắt `G` tạo nhanh GIF Boomerang + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ054 (2026-12-06): Phím tắt `D` tải nhanh dải ảnh PNG 300 DPI + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ055 (2026-12-06): Phím tắt `W` gửi nhanh qua Zalo / Messenger + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ056 (2026-12-06): Phím tắt `N` bắt đầu phiên chụp mới + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ057 (2026-12-06): Phím tắt `A` điền nhanh ảnh vào khung + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ058 (2026-12-06): Phím tắt `B` mở nhanh modal Tách nền AI & Phụ kiện + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ059 (2026-12-06): Phím tắt `K` mở nhanh modal Khung ảnh + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ060 (2026-12-06): Phím tắt `L` mở nhanh modal Bộ lọc màu + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ061 (2026-12-06): Phím tắt `Q` mở nhanh modal QR Chia sẻ + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ062 (2026-12-06): Phím tắt `T` chuyển nhanh hẹn giờ chụp (1s–10s) + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ063 (2026-12-06): Phím tắt `X` dọn nhanh kho ảnh + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ064 (2026-12-06): Phím tắt `V` đảo ngược thứ tự ảnh trên dải + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ065 (2026-12-06): Phím tắt `S` chuyển nhanh giữa Tab Trang trí & Tab Xuất ảnh + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ066 (2026-12-06): Phím `Esc` bỏ chọn ô ảnh đang chọn (ẩn `.slot-zoom-controls`); QA pass desktop + mobile.
- GĐ067 (2026-12-06): Phím tắt `0` đặt lại pan/zoom/lật của ô ảnh đang chọn + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ068 (2026-12-06): Phím tắt `+` / `-` phóng to / thu nhỏ ô ảnh đang chọn + cập nhật `#shortcutModal`; QA pass desktop + mobile.
- GĐ069 (2026-12-06): Dọn gọn dòng trống thừa trong `app.js` (UTF-8 không BOM, LF); QA pass desktop + mobile.
- GĐ070 (2026-12-06): Phản hồi trạng thái ngắn khi dùng phím tắt `H`, `0` (`shotStatus`); QA pass desktop + mobile.
- GĐ071 (2026-12-06): Phản hồi trạng thái ngắn khi dùng phím tắt `V`, `A` (`shotStatus`); QA pass desktop + mobile.
- GĐ072 (2026-12-06): Phản hồi trạng thái ngắn khi dùng phím tắt `X`, `N` (`shotStatus`); QA pass desktop + mobile.
- GĐ073 (2026-12-06): Phản hồi trạng thái ngắn khi dùng phím tắt `T` (`shotStatus`); QA pass desktop + mobile.
- GĐ074 (2026-12-06): Phản hồi trạng thái ngắn khi dùng phím tắt `M` (`shotStatus`); QA pass desktop + mobile.
- GĐ075 (2026-12-06): Phản hồi trạng thái ngắn khi dùng phím tắt `S` (`shotStatus`); QA pass desktop + mobile.
- GĐ076 (2026-12-06): Phản hồi trạng thái ngắn khi nhấn `Esc` hủy đổi ô / bỏ chọn ô ảnh (`shotStatus`); QA pass desktop + mobile.
- GĐ077 (2026-12-06): Dọn gọn dòng trống & chuẩn hóa UTF-8 LF `app.js` (3.978 dòng); QA pass desktop + mobile.
