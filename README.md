# Thiệp cưới online 3D

Thiệp cưới dạng web: phong bì 3D (dấu sáp, nắp mở, thiệp trượt ra), lịch & đếm ngược, thông tin lễ cưới, chuyện tình yêu, album ảnh, xác nhận tham dự (RSVP), hộp mừng cưới VietQR, nhạc nền, cá nhân hoá tên khách.

**Công nghệ:** Next.js 16 · React Three Fiber (three.js) · GSAP · Tailwind CSS 4

---

## 1. Chạy trên máy

```powershell
npm install
npm run dev
```

Mở http://localhost:3000. Thử link cho khách: http://localhost:3000/?to=Anh+Tuấn

## 2. Sửa nội dung — chỉ cần sửa 1 file

Mọi nội dung nằm trong **`src/wedding.config.ts`**: tên cô dâu chú rể, bố mẹ, ngày giờ, ngày âm lịch, các lễ (vu quy / thành hôn / tiệc), câu chuyện tình yêu, ảnh, tài khoản mừng cưới, màu chủ đạo.

| Muốn đổi | Làm gì |
|---|---|
| Ảnh cưới | Chép ảnh vào `public/gallery/` (vd `1.jpg`), sửa mảng `gallery` |
| Nhạc nền | Chép file vào `public/music.mp3` — nút nhạc tự hiện khi có file |
| Mã QR mừng cưới | Sửa `gifts` (mã ngân hàng `bankId` theo VietQR: VCB, TCB, MB, ACB, BIDV, ICB, VPB, TPB…) |
| Màu sắc | Sửa `theme` |
| Link Google Maps | Mở Google Maps → Chia sẻ → Sao chép đường liên kết → dán vào `mapUrl` |

> Nên nén ảnh trước khi đưa lên (rộng ~1600px, < 400KB/ảnh) để khách mở trên điện thoại nhanh.

### Link riêng cho từng khách

Thêm `?to=` vào cuối link, khoảng trắng thay bằng `+`:

```
https://ten-mien-cua-ban.vercel.app/?to=Anh+Tuấn+%26+Chị+Hà
```

(`%26` là dấu `&`). Tên sẽ hiện trên phong bì, trang đầu và tự điền vào form RSVP.

## 3. Lưu RSVP & lời chúc vào Google Sheets (miễn phí)

Một Google Sheet dùng chung cho cả **Xác nhận tham dự** và **Sổ lời chúc**. Chưa cấu hình thì form vẫn chạy, nhưng lời chúc chỉ hiện trên máy người gửi.

1. Tạo một Google Sheet mới → **Tiện ích mở rộng → Apps Script**.
2. Xoá code mẫu, dán đoạn sau, bấm Lưu:

   ```js
   const HEADERS = ["Thời gian", "Loại", "Tên", "Tham dự", "Số người", "Khách của", "Lời chúc", "Ẩn"];

   function sheet_() {
     const sh = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
     if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
     return sh;
   }

   // Nhận RSVP / lời chúc từ thiệp
   function doPost(e) {
     const p = e.parameter;
     const attending = p.attending === "yes" ? "Có" : p.attending === "no" ? "Không" : "";
     sheet_().appendRow([
       new Date(), p.type === "wish" ? "Lời chúc" : "RSVP", (p.name || "").slice(0, 60),
       attending, p.guests || "", p.side || "", (p.message || "").slice(0, 500), "",
     ]);
     return ContentService.createTextOutput("ok");
   }

   // Trả danh sách lời chúc cho Sổ lời chúc (bỏ các dòng có đánh dấu ở cột "Ẩn")
   function doGet() {
     const rows = sheet_().getDataRange().getValues().slice(1);
     const wishes = rows
       .filter((r) => r[6] && !r[7])
       .map((r) => ({ time: r[0], name: r[2], message: r[6] }))
       .reverse()
       .slice(0, 300);
     return ContentService.createTextOutput(JSON.stringify(wishes))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```

3. **Triển khai → Tùy chọn triển khai mới → Ứng dụng web**: “Thực thi với tư cách: Tôi”, “Người có quyền truy cập: Bất kỳ ai” → Triển khai, cấp quyền.
4. Sao chép URL dạng `https://script.google.com/macros/s/.../exec` dán vào `rsvp.endpoint` trong `src/wedding.config.ts`.

**Duyệt lời chúc:** lời chúc không phù hợp → gõ `x` vào cột **Ẩn** của dòng đó, nó sẽ biến mất khỏi thiệp.

> Sửa code Apps Script sau này: **Triển khai → Quản lý các bản triển khai → ✏️ → Phiên bản: Mới** để giữ nguyên URL.

## 4. Chia sẻ qua link

- Ảnh xem trước (tên, ngày cưới) tự tạo khi build — hiện khi gửi link qua Zalo, Messenger, Facebook.
- Phần **Chia sẻ** trên thiệp: nút chia sẻ của điện thoại (Zalo, Messenger…), sao chép link, Facebook. Link được chia sẻ là link chung (không kèm tên khách).
- Nếu dùng tên miền riêng, điền vào `siteUrl` trong config để ảnh xem trước dùng đúng địa chỉ.
- Zalo/Facebook lưu ảnh xem trước một thời gian; nếu đổi nội dung mà ảnh cũ vẫn hiện, dùng [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) → “Scrape Again”.

## 5. Deploy lên Vercel (miễn phí)

1. Tạo repo trống trên GitHub (vd `wedding`), rồi trong thư mục dự án:

   ```powershell
   git init
   git add .
   git commit -m "Thiệp cưới"
   git branch -M main
   git remote add origin https://github.com/<tai-khoan>/wedding.git
   git push -u origin main
   ```

2. Vào https://vercel.com → đăng nhập bằng GitHub → **Add New → Project** → chọn repo `wedding` → **Deploy** (không cần chỉnh gì).
3. Sau ~1 phút có link `https://wedding-xxx.vercel.app`. Có thể đổi tên miền trong **Settings → Domains**.

Từ đó, mỗi lần sửa config và `git push`, Vercel tự deploy lại.

## 6. Cấu trúc

```
src/
  wedding.config.ts          ← NỘI DUNG THIỆP
  app/layout.tsx             font, tiêu đề trang
  components/
    EnvelopeIntro.tsx        màn hình phong bì
    envelope/EnvelopeScene.tsx  cảnh 3D (phong bì, dấu sáp, cánh hoa)
    Invitation.tsx           ghép các phần
    sections/                Hero, Families, SaveTheDate, Events, MapSection, Story,
                             Gallery, Rsvp, Wishes, Gifts, Share, Footer
  app/opengraph-image.tsx    ảnh xem trước khi chia sẻ link
  lib/wishes.ts              gửi/đọc lời chúc (Google Sheets)
public/gallery/              ảnh cưới
```
