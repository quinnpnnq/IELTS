# Khu Vườn IELTS · 4.0 → 6.5 trong 12 tuần

Ứng dụng học IELTS theo lộ trình riêng: 60 phút/ngày, học bằng **Cambridge 17 & 18** (Listening dùng Cam 18), mỗi bài chỉ làm một lần.

## Chạy

Nhấp đúp **`start.bat`**. Lần đầu sẽ tự cài thư viện. Trình duyệt mở `http://localhost:8765`, cửa sổ đen là server, cứ để nguyên trong lúc học.

Cần cài Node.js 22 trở lên.

| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Chạy chế độ phát triển (tự tải lại khi sửa code) |
| `npm run build` | Kiểm tra kiểu và build ra `dist/` |
| `npm start` | Chạy bản đã build |
| `npm test` | Kiểm tra lộ trình (không trùng bài, đủ trang PDF, tính điểm) |
| `npm run images` | Tối ưu lại ảnh cáo trong `Style/` thành WebP |

## Tài liệu Cambridge

App đọc trực tiếp từ thư mục `Tài liệu/`, khai báo trong `materials.config.json`:

- `Cambridge 17 Bản Đẹp.pdf`
- `Cambridge 18 - The IELTS Workshop/Cambridge 18.pdf` và `AUDIO FILES/` (16 part)

Số trang của mỗi part, passage, task, phần Speaking, transcript, đáp án và bài mẫu nằm trong `src/domain/pages.ts`. Hai file PDF là bản scan nên các số trang này được đo bằng cách xem ảnh từng trang. Nếu đổi sang file PDF khác, chạy `node scripts/contact-sheets.mjs <file.pdf> <thư-mục-ra>` để xem các trang rồi sửa lại số trang.

Thêm sách thi thử (Cam 16, 19): chép PDF vào `Tài liệu/` rồi thêm một dòng vào `books` trong `materials.config.json`. Hoặc tải lên ở trang **Thư viện** (lưu trong trình duyệt).

## Kiến trúc

```text
server.mjs              server tĩnh (dist/ + /materials, hỗ trợ tua mp3/pdf), không dùng thư viện ngoài
server/materials.mjs    quét Tài liệu/ theo materials.config.json; dùng chung cho Vite dev
src/
  domain/               logic thuần, không phụ thuộc giao diện (có test)
    content.ts          lộ trình 12 tuần, kho bài Cam, từ vựng, checklist, gợi ý Speaking
    pages.ts            số trang PDF của từng bài
    plan.ts             dựng nhiệm vụ mỗi ngày, % theo số phút
    vocab.ts            thẻ từ (hộp Leitner) · scoring.ts band IELTS · lessons.ts
  store/                Zustand + localStorage (khoá ielts_app_v1, tự đọc dữ liệu bản cũ)
  lib/                  router #hash, IndexedDB, tìm tài liệu, đồng hồ, ghi âm
  components/           Layout (sidebar, tìm kiếm Ctrl+K, nhắc nhở), PdfPage (pdf.js), ảnh cáo, ui
  features/<trang>/     today, study, roadmap, vocab, writing, speaking, progress, library, settings
  styles/app.css        design system: token màu/chữ trong @theme của Tailwind v4
```

Công nghệ: Vite 8 · React 19 · TypeScript 7 · Tailwind CSS 4 · Zustand 5 · pdf.js 6 (nạp lười) · lucide-react · font tự host (Fraunces, Nunito, Caveat, Patrick Hand), chạy được khi không có mạng.

Thêm một trang mới: tạo `src/features/<tên>/<Tên>Page.tsx`, thêm `case` vào `src/App.tsx`, thêm mục vào `NAV` trong `src/components/Layout.tsx`.

## Dữ liệu và đồng bộ

Tiến độ luôn được lưu trong trình duyệt (localStorage), nên app vẫn dùng được khi mất mạng.

Đồng bộ qua **Supabase** là tuỳ chọn, gói Free là đủ:

1. Tạo project tại supabase.com.
2. Vào **SQL Editor**, chạy file [`supabase/schema.sql`](supabase/schema.sql). File này tạo bảng `progress` và bật RLS để mỗi tài khoản chỉ thấy dữ liệu của mình.
3. Chép `.env.example` thành `.env.local`, điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`. Không dùng service_role key.
4. Vào **Authentication → URL Configuration**, đặt Site URL là `http://localhost:8765`. Khi đưa lên web thì thêm địa chỉ web vào Redirect URLs.
5. Mở lại `start.bat`, vào **Cài đặt** để tạo tài khoản hoặc đăng nhập.

Cách đồng bộ hoạt động (code ở [`src/lib/sync.ts`](src/lib/sync.ts)):

- Đẩy lên 2 giây sau mỗi thay đổi.
- Kéo về khi mở app, khi quay lại tab, khi có mạng lại và mỗi 60 giây.
- Trước khi ghi, app kiểm tra `updated_at` để không ghi đè bản mà máy khác vừa sửa. Nếu cả hai máy cùng sửa thì gộp bằng [`src/domain/merge.ts`](src/domain/merge.ts): việc đã xong ở máy nào cũng giữ, thẻ từ lấy lần ôn mới nhất, mục đã xoá không bị khôi phục.

Gói Free không tự sao lưu, nên vẫn vào **Cài đặt → Xuất dữ liệu** mỗi tuần.

### Kho tài liệu riêng (cho bản web / điện thoại)

`supabase/schema.sql` tạo thêm bucket **riêng tư** `materials`. Mỗi tài khoản chỉ đọc và ghi được thư mục `<user_id>/` của mình.

- Đẩy tài liệu lên một lần: mở app bằng `start.bat` trên máy tính có thư mục `Tài liệu`, đăng nhập, vào **Thư viện**, bấm **Đẩy tài liệu trong máy lên kho**.
- PDF lớn hơn 45 MB được tách thành nhiều phần ([`src/lib/cloudUpload.ts`](src/lib/cloudUpload.ts)), vì gói Free giới hạn 50 MB mỗi file. Ví dụ Cam 18 được tách thành trang 1–74 và 75–147. Số trang trong app vẫn tính theo cuốn gốc.
- Trên bản web, app mở file bằng link ký tên có hạn 1 giờ ([`src/lib/cloudMaterials.ts`](src/lib/cloudMaterials.ts)).
- Thứ tự app tìm tài liệu: thư mục `Tài liệu` trong máy, rồi kho trên mây, rồi file đã nạp vào trình duyệt.

Sách Cambridge có bản quyền: chỉ để trong kho riêng tư cho chính bạn dùng, không đưa lên GitHub hay trang công khai.
