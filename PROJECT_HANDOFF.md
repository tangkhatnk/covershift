# PROJECT_HANDOFF — SafeShift

Tài liệu bàn giao cho AI agent tiếp theo (Claude Code). Viết ngày **16/11/2026, 21:00 (giờ VN)**.

**Quy ước nhãn trong tài liệu này**

- **[ĐÃ KIỂM]** — tôi đã tự chạy/đo trong phiên làm việc này.
- **[ĐỀ BÀI]** — chủ dự án nói rõ trong yêu cầu.
- **[TỰ QUYẾT]** — đề bài không nói; agent trước tự quyết, chủ dự án CHƯA xác nhận.
- **[CHƯA KIỂM]** — đã viết mã nhưng chưa từng chạy thật.
- **[KHÔNG CÓ DỮ LIỆU]** — không xuất hiện trong bất kỳ trao đổi nào; đừng suy đoán.

Bản đầu viết từ **một phiên làm việc duy nhất** (16/11/2026). Mục 0, 3 và 7 được viết lại ngày **24/12/2026** theo mã trên `main`, danh sách PR và issue. Các mục còn lại chủ yếu là bản ghi từ tháng 11: chỗ nào mâu thuẫn thì tin `CLAUDE.md` và mã nguồn.

`AGENTS.md` đã bị xóa ngày 16/12/2026 (#68). Chỗ nào dưới đây còn ghi "`AGENTS.md` mục …" là dẫn chiếu cũ; quy tắc đang dùng nằm ở `CLAUDE.md`.

---

## 0. Đọc cái này trước

| | |
|---|---|
| Thư mục dự án | `/Users/macpro/Desktop/Project/startup` |
| Các mốc đã qua | Deploy trước 20/11/2026 · đợt chạy 21–22/11 · demo 26/11. **[KHÔNG CÓ DỮ LIỆU]** về kết quả buổi demo và về mốc tiếp theo. |
| Hiện trạng (24/12/2026) | `main` = `4c473dd` (#96), đã deploy tại https://safeshift-vn.vercel.app. App là **bản mô phỏng**, chỉ dùng dữ liệu mẫu. Migration `0001` đến `0007` đều đã áp lên Supabase thật. Đăng nhập chỉ bằng 3 nút demo ở `/login`. Không có mã dở dang; PR duy nhất còn mở là #19 (draft). |
| Việc tiếp theo | Đang chờ chủ dự án: #39 (kiểm tay trên điện thoại thật và trong Zalo), #38 (câu hỏi nghiệp vụ, thông tin liên hệ), #36 (PR #19). Chi tiết ở mục 7. |

Lệnh kiểm tra nhanh trạng thái (kết quả mong đợi ghi ở `CLAUDE.md`):

```bash
npm run test:db
```

```bash
npx tsc --noEmit
```

```bash
NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy npx next build
```

---

## 1. PROJECT OVERVIEW

### Mục tiêu [ĐỀ BÀI]
SafeShift: web app kết nối ca làm ngắn hạn giữa cơ sở dịch vụ nhỏ ở Vũng Tàu (quán cà phê, nhà hàng, homestay, khách sạn nhỏ) và người làm là học sinh từ 15 tuổi hoặc sinh viên.

### Vấn đề cần giải quyết [ĐỀ BÀI]
- Cơ sở đã xác minh đăng ca; người làm nhận ca; mỗi ca có 1 người chính + 1 người dự phòng.
- Sau ca, chủ quán xác nhận qua link không cần đăng nhập; ca đã xác nhận được ghi vào "hồ sơ ca làm" công khai của người làm.
- Nền tảng **chỉ kết nối**. Lương, hợp đồng, điều kiện làm việc do hai bên tự thỏa thuận. Nền tảng chịu trách nhiệm **kiểm duyệt**: ai được đăng, việc gì được đăng, ai được nhận ca.
- Không thu phí, không có thanh toán trong app.

### Đối tượng người dùng [ĐỀ BÀI]
| Vai trò | Ai | Đặc điểm ảnh hưởng thiết kế |
|---|---|---|
| `worker` | Học sinh ≥ 15 tuổi, sinh viên | Người 15–17 cần phụ huynh đồng ý + admin duyệt |
| `employer` | Chủ quán | Có người lớn tuổi: chữ to, nút to, mỗi việc ≤ 3 bước |
| `admin` | Nhóm vận hành | Duyệt, điều phối, nhắc ca qua Zalo (dán tay) |
| (không tài khoản) | Phụ huynh; chủ quán khi xác nhận sau ca | Mở link có token, không đăng nhập |

### Phạm vi
- **Trong phạm vi [ĐỀ BÀI]:** toàn bộ chức năng ở mục 6.
- **Ngoài phạm vi [ĐỀ BÀI]:** thanh toán, thu phí, SMS, thu CCCD/ảnh chân dung/địa chỉ nhà.
- **Quy mô:** bản mô phỏng với dữ liệu mẫu của `seed.sql` (1 admin, 5 quán, 10 người làm, 12 ca). Đừng tối ưu cho quy mô lớn hơn.

---

## 2. PROJECT HISTORY

### Quá trình hình thành ý tưởng
**[KHÔNG CÓ DỮ LIỆU].** Chủ dự án đưa thẳng một bản đặc tả hoàn chỉnh ở tin nhắn đầu tiên. Không có trao đổi nào về nguồn gốc ý tưởng, nghiên cứu thị trường, hay vì sao chọn Vũng Tàu. Bối cảnh tổ chức (cuộc thi? môn học? startup?) cũng không được nói — chỉ biết có "demo ngày 26/11".

### Diễn biến trong phiên làm việc (16/11/2026)
1. **~10:20** — Chủ dự án giao đề bài dạng "hợp đồng": tự quyết kiến trúc, không hỏi lại những gì tự quyết hợp lý được, làm hết trong một lượt.
2. Agent thiết kế và viết `supabase/migrations/0001_init.sql`. Lúc này máy **không có Postgres/Docker/Supabase CLI**.
3. Chủ dự án fork cuộc trò chuyện sang một phiên khác. **Phiên fork đó đã tạo thư mục `db-test/`** (Postgres nhúng qua gói npm `embedded-postgres` + `run.mjs`). Phiên fork sau đó bị dừng giữa chừng; agent chính **không đọc nội dung phiên fork**, chỉ dùng lại `db-test/run.mjs` có sẵn trên đĩa.
4. Chủ dự án nhắn: *"tôi đã cài postgres, bạn hãy triển khai"*. Thực tế không có Postgres hệ thống (không `psql`, không Homebrew) — "postgres" chính là bản nhúng trong `db-test/node_modules`.
5. Agent viết `seed.sql`, `tests/edge_cases.sql`, `db-test/race.mjs`; chạy đạt 79/79 + chạy đua 5/5.
6. Chủ dự án nhắn: *"khuyến khích bạn chạy subagents để tối ưu hóa nhé, bạn tự chia việc cho subagent"*.
7. Agent viết khung dùng chung của Next.js rồi giao 3 nhóm trang cho 3 subagent chạy song song.
8. **Cả 3 subagent chết vì chạm giới hạn dùng 5 giờ (HTTP 429)**, chưa ghi file nào. Sau 15:10 được gọi lại. Hai subagent (người làm, admin) hoàn thành. **Subagent thứ ba (chủ quán + trang công khai) bị dừng khi phiên kết thúc**: đã viết 6/8 trang, thiếu 2 trang pháp lý.
9. **~20:50** — Chủ dự án yêu cầu tài liệu bàn giao này để chuyển sang Claude Code.

### Hướng đã thử / phương án bị loại (đều là quyết định của agent, xem lý do)
| Phương án bị loại | Lý do | Thay bằng |
|---|---|---|
| Kiểm tra quy tắc ở giao diện / server action | Đề bài yêu cầu chặn ở tầng database | Trigger + RPC + RLS |
| Cho client INSERT/UPDATE qua RLS policy | Khó chứng minh đúng; dễ hở khi thêm cột | Không có policy ghi nào; ghi 100% qua RPC `SECURITY DEFINER` |
| Dùng service-role key ở Next.js | Lộ key = mất hết | Web chỉ dùng anon key |
| Số điện thoại là cột trong `profiles` | RLS theo dòng không che được cột | Bảng riêng `private_contacts` + RPC `get_shift_contacts` |
| Sinh token xác nhận bằng cron lúc hết giờ ca | Phụ thuộc `pg_cron`, thêm điểm hỏng | Sinh lười khi chủ quán/admin mở trang; hạn = giờ kết thúc ca + 72h |
| PGlite (Postgres WASM) để test | Đã có `embedded-postgres` (Postgres 18.6 thật) | `db-test/` |
| Chạy thử web trên máy với DB local | Web cần PostgREST + GoTrue, không chỉ Postgres; máy không có Docker | Chỉ `next build`; chạy thật phải có Supabase project |
| Chủ quán sửa ca sau khi đăng | Giảm bề mặt lỗi trước deadline | Chỉ có: đăng, nhân bản, hủy |
| Trang `/admin/tai-khoan` riêng | Thừa | Khóa/mở nằm trong trang người làm và trang cơ sở |

### Thay đổi tư duy/chiến lược trong phiên
- **Giới hạn 40 giờ/tuần:** ban đầu định áp 40h cho người dưới 18 và 48h cho người lớn; **đổi thành 40h cho tất cả** vì đề bài đặt câu này trong mục về người dưới 18 nhưng viết ở dạng tổng quát, còn kịch bản test "ca thứ 41 giờ" không nói tuổi. Chặt hơn thì không sai trong đợt chạy 2 ngày. → **cần chủ dự án xác nhận.**
- **Cách làm việc:** từ "một agent viết hết" sang "agent chính viết khung + hợp đồng dùng chung, subagent viết trang" theo đề nghị của chủ dự án.

---

## 3. CURRENT STATUS

### Đã hoàn thành (24/12/2026)
| Hạng mục | Trạng thái |
|---|---|
| Database: migration `0001` đến `0007`, `seed.sql`, `tests/edge_cases.sql`, `db-test/` | **[ĐÃ KIỂM]** 24/12/2026: `npm run test:db` ra 375/375, `privileges_check` 0 dòng SAI/KIỂM, tái chạy ĐẠT, 5/5 lượt chạy đua, dọn demo ĐẠT. Cả bảy migration đã áp lên Supabase thật (bảng ở mục 7) |
| Dữ liệu mẫu tự làm mới | Hàm `_reset_demo()`; pg_cron đặt lịch chạy lúc 03:00 giờ Việt Nam mỗi đêm (`0005`, dữ liệu hiện khai ở `0006`). **[ĐÃ KIỂM]** chạy thành công cả 9 đêm từ 16/12 đến 24/12/2026. Không cần chạy `seed.sql` bằng tay trước mỗi lần cho xem |
| Người làm: tìm ca, nhận ca, ca của tôi, hồ sơ dạng portfolio, việc làm lâu dài, đơn ứng tuyển, thông báo | Đang chạy trên production |
| Chủ quán: trang quán, đăng ca, chi tiết ca, tin tuyển dụng, xác nhận sau ca | Đang chạy trên production |
| Nhóm vận hành: điều phối, cơ sở, người làm, báo cáo, đánh giá, tin tuyển dụng, KPI (+CSV), nhật ký | Đang chạy trên production |
| Trang công khai: `/confirm`, `/consent`, `/p`, `/f`, `/s` | Đang chạy trên production; chưa thử trong Zalo/Facebook thật |
| Giao diện "Thời khóa biểu", mỗi vai một màu, hai bộ màu, cảnh pixel góc xiên, chuyển động GSAP ở `/` và `/login` | Mô tả đầy đủ ở `DESIGN.md` |
| `/terms`, `/privacy` | Có trên production. **Chủ dự án chưa đọc duyệt**, chưa có thông tin liên hệ; không phải văn bản do luật sư soạn |
| `supabase/functions/shift-reminders` (nhắc ca qua email) | Viết xong, mặc định tắt. **[CHƯA KIỂM]**: chưa deploy, chưa chạy lần nào |

Kiểm trình duyệt tới nay do agent làm trên máy tính (Chromium và WebKit, bề rộng điện thoại đến desktop), theo từng PR. Chưa có ai ghi lại kết quả chạy trọn `TESTING.md` mục B.

### Lỗi và vấn đề tồn đọng đã biết
| # | Vấn đề | Mức độ |
|---|---|---|
| 1 | Hai trang pháp lý chưa được chủ dự án duyệt; thiếu thông tin liên hệ | Chờ chủ dự án (#38) |
| 2 | Next 15.5 / React đôi khi nhận xong dữ liệu mà không vẽ lại trang sau khi bấm lọc hoặc chuyển trang. `AppShell` đang vá bằng cách nhắc React mỗi 500ms trong 20 giây (#86) | Đã vá tạm; phản hồi chậm hơn 20 giây thì chưa xử lý. Bỏ khi bản Next mới hết lỗi |
| 3 | `/shifts/<id lạ>` trả HTTP 200 thay vì 404, vì `loading.tsx` gửi khung chờ trước khi `notFound()` chạy | Chấp nhận: trang vẫn hiện đúng "Không tìm thấy" và đứng sau đăng nhập |
| 4 | Lỗi hydration React #418 thỉnh thoảng xuất hiện (thấy ở `/p` ngày 25/11, một lần khi làm #71), chưa tìm ra nguyên nhân | Theo dõi: ngày 24/12 không gặp lần nào trong 357 lượt tải |
| 5 | Ca hết giờ mà không ai nhận nằm mãi ở trạng thái `open` trong database (giao diện hiện "Không có người nhận") | Không ảnh hưởng người dùng |
| 6 | `admin_set_facility_status` nhận cả `pending` nhưng giao diện chỉ có nút "Gỡ cơ sở"; mở lại bằng phiếu xác minh mới | Thiếu nhỏ |
| 8 | `db-test/run.mjs` có thể in "SYNCHRONOUS TERMINATION NOTICE" khi kết thúc | Vô hại (thư viện `embedded-postgres`) |
| 9 | Thỉnh thoảng một yêu cầu tới trang do Vercel dựng không có trả lời (nút đăng nhập đứng ở "Đang gửi…") | Ngày 24/12, đo từ một máy: tải trang trong Chromium 9 trên khoảng 4.250 lượt; đăng nhập 1 trên khoảng 130 khi middleware không chạy, 6 trên khoảng 130 khi middleware chạy ở mọi yêu cầu (nên nay nó bỏ qua lúc đăng nhập); ngoài trình duyệt 0 trên 3.326; chạy trên máy 0 trên hơn 12.000. Chưa rõ nguyên nhân gốc. Gặp thì tải lại trang |

Các quan sát nhỏ khác nằm ở mục "Known gaps" của `DESIGN.md`. #37 đã đo lại toàn bộ ngày 24/12/2026.

**Không phải lỗi:** `pageerror: [object Event]` khi kiểm tự động ngay sau đăng nhập. Tái hiện được đúng thông báo này bằng cách chặn CSS của bản đồ; trang vẫn hiện đủ. Hai lần gặp trước đó đều do script mở trang khác khi web còn đang chuyển trang. Script nên đợi tới trang của vai (`/shifts`, `/employer`, `/admin`) rồi mới đi tiếp.

**Tab mở từ trước một lần deploy** (thử 24/12/2026, tab từ các bản build cũ, mọi request sau đó đi vào web thật; Chromium và WebKit, cả ba vai):
- **Xem và chuyển trang: chạy.** Nav, mở ca, chuông, nút Làm mới, bản đồ đều được; web tự tải lại cả trang một lần để sang bản mới. `/shifts` và `/admin` tự tải lại ở lần tự cập nhật kế tiếp (tối đa 30 giây), nên ai đang xem bản đồ ở `/shifts` bị đưa về Danh sách. Đang gõ dở (ghi chú "Người chính báo bận", ô ngày của bộ lọc) thì tự cập nhật tạm dừng, chữ không mất (sửa 25/12/2026); bấm "Làm mới" hoặc chuyển trang thì vẫn tải lại.
- **Gửi form: tùy mã server action.** Mã được trộn với một khóa ngẫu nhiên nằm trong cache build; Next đổi khóa sau 14 ngày hoặc khi mất cache (`encryption-utils-server.js`). Khóa chưa đổi thì nút đăng nhập ở tab cũ vẫn chạy (form khác chưa gửi thật, chỉ so mã). Khóa đã đổi thì form ở tab cũ, kể cả nút đăng nhập, ra "Trang bị lỗi"; bấm "Thử lại" thì trang tải lại và gửi được, nhưng **chữ đã gõ mất hết**. Web thật đổi khóa ở lần deploy #109 (24/12/2026), nên lần đổi kế tiếp là lần deploy đầu tiên từ khoảng 07/01/2027, sớm hơn nếu mất cache. Tránh merge sát giờ cho xem.
- **Phần gửi form chưa sửa.** Cách chặn từ gốc: chủ dự án đặt biến môi trường `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` cố định trên Vercel (đã thử trên máy: mã giữ nguyên dù mất cache). Không ghi khóa vào repo.

---

## 4. IMPORTANT DECISIONS

### Quyết định đã thống nhất với chủ dự án [ĐỀ BÀI]
- Stack: Next.js (App Router) + TypeScript + Tailwind + Supabase (Postgres, Auth, RLS, Edge Functions) + Vercel, **chỉ gói miễn phí**.
- Đăng nhập: ban đầu Google OAuth hoặc email magic link, **không SMS**. Đã thay bằng đăng nhập demo, xem quyết định D2 bên dưới.
- UI tiếng Việt, ưu tiên điện thoại 360–414px.
- **Ổn định quan trọng hơn nhiều tính năng.**
- Quy tắc nghiệp vụ chặn ở tầng database.
- Nhắc ca qua email là phần phụ: được phép bỏ nếu gây rủi ro cho deadline, miễn ghi rõ.

### Quyết định của chủ dự án ngày 17/11/2026 [CHỦ DỰ ÁN]
| # | Quyết định | Hệ quả |
|---|---|---|
| D1 | App chỉ là **bản mô phỏng**; đợt 21–22/11 không dùng người thật, chỉ dữ liệu mẫu | Không cần đưa người dùng thật vào; quy tắc migration (không sửa `0001`) giữ nguyên |
| D2 | **Bỏ Google OAuth và magic link.** `/login` có 3 nút một chạm (người làm `nguoilam1@`, chủ quán `quan1@`, nhóm vận hành `admin@`, đều `@demo.safeshift.test`). Server action `demoLogin` gọi `signInWithPassword` với mật khẩu chung công khai `safeshift-demo` (đặt trong `seed.sql` bằng `extensions.crypt`) | `demoLogin` là ngoại lệ duy nhất của quy tắc "1 action = 1 RPC", chỉ nhận vai trò, không nhận email tùy ý. Không cần Google Cloud, SMTP, Redirect URL. Confirm email vẫn BẬT trên Supabase. Không đưa dữ liệu thật vào project |
| D3 | Test 10m đổi thành "mọi user demo đều có mật khẩu" | Số test vẫn 86 |
| D4 | Khôi phục dữ liệu mẫu bằng cách chạy lại `seed.sql` trong SQL Editor (seed tự xóa và tạo lại 20 user demo) | **Không chạy** `xoa_du_lieu_demo.sql`: xóa user demo thì nút đăng nhập hỏng |
| D5 | Web đã deploy production tại https://safeshift-vn.vercel.app (Vercel project `safeshift`, team `safeshift`, nối GitHub, merge vào `main` là tự deploy; biến `NEXT_PUBLIC_*` đã đặt) | Deploy web không cần hỏi trước (`AGENTS.md` mục 5) |
| D6 | Theo chỉ thị chủ dự án 19/11/2026: **đường dẫn web đổi sang tiếng Anh** (bảng đổi tên ở `AGENTS.md` mục 18), giữ nguyên kiến trúc server trên Vercel; đường dẫn cũ (`/dang-nhap`, `/ca/[id]`, `/xac-nhan/[token]`…) redirect vĩnh viễn 308 trong `next.config.mjs`, giữ query string | Link cũ đã gửi (Zalo, phụ huynh, chủ quán) vẫn mở được. Không static export, không `basePath`, không đổi database. Các chỗ còn ghi đường dẫn cũ trong file này (nếu có) là lịch sử |

### Quyết định do agent tự đưa ra [TỰ QUYẾT] — chủ dự án chưa xác nhận từng điểm
| # | Quyết định | Lý do |
|---|---|---|
| G1 | Múi giờ nghiệp vụ `Asia/Ho_Chi_Minh` cho mọi quy tắc (22:00, tuần thứ Hai–Chủ nhật, tuổi) | Server Vercel/Supabase chạy UTC |
| G2 | Tuổi tính **tại ngày diễn ra ca**, không phải ngày đăng ký | Người sắp sinh nhật 18 |
| G3 | "Kết thúc trước 22:00" = kết thúc **≤ 22:00**, cùng ngày, và bắt đầu **≥ 06:00** | Thêm vế 06:00 để chặn ca rạng sáng |
| G4 | **40 giờ/tuần áp cho MỌI người làm**, tính cả suất dự phòng | Xem mục 2. Tham số `weekly_hours_cap` |
| G5 | "Số người cần" = N người chính (1–5) + luôn 1 người dự phòng | Đề bài vừa nói "1 chính + 1 dự phòng" vừa có trường "số người cần" |
| G6 | Mỗi chủ quán đúng **một** cơ sở (`facilities.owner_id` unique) | Đơn giản hóa giao diện |
| G7 | Mọi người làm (kể cả ≥ 18) đều cần admin duyệt | Đề bài: "duyệt người làm" |
| G8 | Giấy phép kinh doanh: **ghi nhận, không bắt buộc**. Bắt buộc: đúng địa chỉ + đúng người liên hệ | Nhiều hộ kinh doanh nhỏ |
| G9 | Loại hình cơ sở là **allowlist** 4 giá trị enum; thêm trigger chặn tên chứa bar/pub/club/karaoke/massage/mát xa/vũ trường; thêm ô tick tự khai | Có thể chặn nhầm tên như "Snack Bar" → admin xử lý tay |
| G10 | Hủy dưới 2 tiếng: ghi `late_cancel` **và vẫn đưa người dự phòng lên**, đồng thời tạo báo cáo cho admin | Đề bài chỉ nói "ghi late_cancel" |
| G11 | Không cho nhận hai ca trùng giờ | Đề bài không nói |
| G12 | Ca dài 1–12 giờ; đăng trước tối đa 60 ngày | Đề bài không nói |
| G13 | Một link xác nhận cho **cả ca** (liệt kê mọi người chính), không phải mỗi người một link | Chủ quán bấm một lần |
| G14 | Token lưu **dạng thô** trong bảng không có policy đọc | Để admin/chủ quán sao chép lại link. Đánh đổi: ai đọc được database thì thấy token |
| G15 | Số điện thoại hai bên còn xem được đến **7 ngày sau ca** | Đề bài không nói thời hạn |
| G16 | "Đã được trả đủ chưa" chỉ trả lời **một lần**, không sửa | Admin xử lý tiếp qua báo cáo |
| G17 | Tên và ngày sinh không tự sửa được trong app | Chống gian lận tuổi |
| G18 | Hồ sơ công khai hiện **họ tên đầy đủ**; mặc định **tắt** chia sẻ | Là "CV" của người làm |
| G19 | Xóa tài khoản = xóa cứng, cascade toàn bộ; KPI lịch sử giảm theo | Đề bài: "xóa tài khoản và toàn bộ dữ liệu" |
| G20 | Tài khoản admin không tự xóa/tự khóa được trong app; tạo admin bằng SQL `make_admin()` (bản mô phỏng: `admin@demo.safeshift.test` do seed tạo, xem D2) | An toàn vận hành |
| G21 | Khu vực: Bãi Trước, Bãi Sau, Thắng Tam, Trung tâm, **Rạch Dừa**, Khác | Đề bài ghi "…" — Rạch Dừa là agent tự thêm |
| G22 | Khung giờ rảnh: 6 ô (ngày thường/cuối tuần × sáng/chiều/tối) | Đề bài chỉ ghi "khung giờ rảnh" |
| G23 | Next.js **15.5.31** + Tailwind **3.4.19**, không dùng bản mới hơn | Chọn bản agent nắm chắc; ưu tiên ổn định |

### Giả định mới, chưa xác nhận, theo chỉ thị chủ dự án 19/11/2026 (tuyển dụng lâu dài, migration `0003`)
Chỉ thị: thêm "tuyển dụng lâu dài" (tin + đơn ứng tuyển) và cho phép SĐT hai bên lộ qua một RPC riêng. Các điểm dưới do agent chính chốt, chủ dự án có thể đổi:
| # | Giả định | Ghi chú |
|---|---|---|
| H1 | Chỉ người làm đã duyệt và **đủ 18 tuổi** ứng tuyển và xem tin; chưa mở cho 15–17 | Cần chủ dự án duyệt nếu muốn mở cho 15–17 (liên quan phụ huynh, giờ làm của người dưới 18) |
| H2 | Lương thấp nhất bắt buộc: giờ ≥ `min_hourly_wage` (25.500), tháng ≥ khóa mới `min_monthly_wage` (5.310.000, admin đổi được) | Con số tháng do agent chọn |
| H3 | Tin tối đa 30 ngày, 1–10 chỗ, 1–48 giờ/tuần; không sửa nội dung, chỉ đóng; tin không tự đóng khi đủ người | |
| H4 | Chủ quán xem thống kê hồ sơ ca làm của người ứng tuyển **không cần** họ bật chia sẻ; không có ngày sinh, trường, lớp, SĐT | Ngoại lệ so với "mặc định tắt chia sẻ" (mục 13 `AGENTS.md`) |
| H5 | **Ngoại lệ SĐT mới:** `get_job_contacts()` trả SĐT hai bên khi đơn ở `shortlisted`/`hired` (chủ quán, người nộp hoặc admin); chặn nếu cơ sở bị gỡ hoặc người làm bị khóa (trừ admin) | Ghi ở `AGENTS.md` mục 13, `CLAUDE.md` |
| H6 | Người bị loại (`rejected`) vẫn nộp lại được vào cùng tin (đơn cũ không còn hiệu lực) | Chưa chặn nộp lại, có thể cần giới hạn nếu bị làm phiền |

### Quyết định của chủ dự án ngày 19/11/2026: dữ liệu quán thật trong bản mô phỏng [CHỦ DỰ ÁN]
| # | Quyết định | Hệ quả |
|---|---|---|
| P1 | Chủ dự án cho dùng **tên, địa chỉ và hotline công khai** của 9 quán thật ở Vũng Tàu (SOHO Coffee, Phê La Vũng Tàu, OASIS SEA Coffee & Tea, An Coffee Bean, KATINAT, Quán Ốc Thiên Nhiên 2, Bọt, Phuc Long Coffee & Tea, Texas Chicken) trong `seed.sql`, thay "Quán Demo 1–5" | 9 cơ sở, 9 chủ quán demo (`quan1–9@`; chủ `quan6–9@` mới), seed tạo 20 user demo. 5 cơ sở cũ giữ id và trạng thái (số 4 bị test 10j gỡ, số 5 chờ xác minh) |
| P2 | Hotline nằm ở `private_contacts.phone` của chủ quán tương ứng; SĐT người làm và phụ huynh vẫn là số giả `0900000…` | Cả 9 quán có hotline thật. Phê La (8 chữ số), Phuc Long và Texas Chicken (11 chữ số) chỉ qua được ràng buộc đã nới ở `0004` (`0001` chỉ nhận đúng 10 số): **seed này cần `0004` đã áp** trước khi chạy (`0004` đã áp ngày 19/11/2026) |
| P3 | Hotline hiện cho người làm qua `get_shift_contacts()` | Giao diện hiện dòng nhắc "Dữ liệu mô phỏng. Không gọi số này để hỏi về ca." (`DEMO_PHONE_NOTE`, thành phần `DemoPhoneNote`) cạnh SĐT quán ở `/shifts/[id]`, `/admin`, `/admin/facilities`, `/admin/reports` |
| P4 | Tọa độ ghim lấy từ OpenStreetMap, gần đúng (chỉ quán OASIS SEA ra đúng số nhà); `area` gán theo khu gần nhất trong enum | Chủ quán hoặc nhóm vận hành sửa ghim bằng `set_facility_location` |

Việc sau khi merge: chạy lại `seed.sql` trên Supabase thật (không trong 21–22/11).

### Giả định mới, chưa xác nhận, theo chỉ thị chủ dự án 19/11/2026 (thông báo, trang quán công khai, đánh giá quán, chia sẻ ca; migration `0004`)
Chỉ thị: "khỏi giới hạn, cứ làm hết mình"; chủ dự án đã duyệt hai RPC công khai `anon` mới và việc nới SĐT chủ quán. Các điểm dưới do agent tự chốt:
| # | Giả định | Ghi chú |
|---|---|---|
| I1 | **Hai RPC công khai mới** `get_public_facility`, `get_public_shift` (nay có bảy RPC `anon`); lỗi chung cho mọi trường hợp không đủ điều kiện | Chủ dự án đã duyệt; `AGENTS.md` mục 11, 13 |
| I2 | Trang quán công khai chỉ có điểm trung bình và số lượt đánh giá, **không có nhận xét**, không có tên/SĐT chủ quán | Để không lộ danh tính người làm; muốn hiện nhận xét là quyết định riêng |
| I3 | Đánh giá quán: chỉ người được chủ quán xác nhận "đã làm", mỗi ca một lần, không sửa, không giới hạn thời gian sau ca; nhóm vận hành ẩn/hiện | Chưa có hạn (vd. 30 ngày) và chưa cho chủ quán xem nhận xét |
| I4 | Mô tả ca (≤ 500 ký tự, do chủ quán gõ) hiện công khai ở `get_public_shift`; chủ quán có thể tự ghi SĐT vào đó | Cần nhắc ở form đăng ca; DB không lọc được |
| I5 | Thông báo: sinh bằng trigger (6 loại), không có hạn lưu, người dự phòng bị đổi xuống không được báo, người làm tự rút đơn không báo chủ quán; seed không sinh thông báo tự động (chế độ `_bypass`) | Có thể thêm sau |
| I6 | SĐT: cột `private_contacts.phone` nới chung (`0` + 9–10 số, hoặc `1800`/`1900` + 4–6 số); người làm và phụ huynh vẫn 10 số | Quán thật nhập hotline; mọi SĐT cũ vẫn hợp lệ |
| I7 | Mã công khai của quán ngẫu nhiên 12 ký tự hex, đổi không có RPC (chủ quán chưa tự đổi/thu hồi mã được) | Lộ mã thì chỉ lộ thông tin đã công khai, nhưng chưa có cách thu hồi |

### Quyết định của chủ dự án ngày 09/12/2026: hướng giao diện "Thời khóa biểu" [CHỦ DỰ ÁN]
Chủ dự án yêu cầu làm lại toàn bộ giao diện theo hướng mới hẳn, bỏ "Biển & Nắng" (19/11) và các luật hình ảnh đi kèm. Hướng mới lấy từ đồ dùng học trò: giấy trắng xanh lạnh, mực tím (`brand`), bút dạ quang (`accent`, chỉ làm nền sau chữ mực), lề đỏ (`danger`), bút bi xanh (`info`); font Lexend (chữ đọc) và Bricolage Grotesque (tiêu đề, giờ ca); bo `rounded-ui` 10px, huy hiệu tròn. Hình đặc trưng: thước giờ 24 tiếng (`DayRuler`) trên mọi thẻ ca, tô sẵn khung 06:00–22:00; ô ly có dấu tick (`SlotStrip`); trang chủ mở bằng tuần thời khóa biểu mẫu. Bỏ nền WebGL của hero (`hero-fx.tsx`, `public/fx/`). Tên token giữ nguyên nên mọi trang đổi theo. Chi tiết: `DESIGN.md`; quy tắc: `AGENTS.md` mục 19–22.

### Giả định chưa được kiểm chứng [CHƯA KIỂM]
- (Đã kiểm) Migration, phân quyền và seed chạy được trên Supabase thật (mục 7). Khóa và xóa tài khoản (`delete_my_account()`) cũng đã thử ở đó ngày 24/12/2026 trên một người làm mẫu: xóa sạch, không còn dữ liệu mồ côi.
- Gói miễn phí Supabase tạm dừng project sau ~1 tuần không truy cập (**chưa tra cứu lại**).
- Resend gói miễn phí cần tên miền đã xác minh mới gửi cho người nhận tùy ý (**chưa tra cứu lại**).

---

## 5. TECHNICAL INFORMATION

### Công nghệ (phiên bản đã cài, khóa trong `package.json`)
Next.js 15.5.31 · React 19 · TypeScript 5.9.3 · Tailwind 3.4.19 · `@supabase/ssr` 0.12.7 · `@supabase/supabase-js` 2.119.0 · Node 24.16 trên máy (yêu cầu ≥ 20). Test DB: `embedded-postgres` (Postgres 18.6) + `pg`.

### Kiến trúc
```
Trình duyệt ─► Next.js (Server Component đọc, Server Action ghi; anon key + cookie phiên)
                   │ supabase.rpc() / select
                   ▼
             Postgres (Supabase)
             ├─ RLS bật ở MỌI bảng; chỉ có policy SELECT
             ├─ RPC SECURITY DEFINER = đường ghi DUY NHẤT; tự kiểm tra vai trò
             └─ Trigger/constraint = chặn lần hai (kể cả service-role)
```
- Web **không có** service-role key và không có biến môi trường bí mật.
- `src/middleware.ts` chỉ làm mới cookie phiên khi mở trang và chuyển trang, không chạy cho server action. File phải nằm trong `src/`: tới 24/12/2026 nó nằm ở gốc repo nên Next bỏ qua, và sau 1 giờ người dùng bị đá về `/login` khoảng 1 trên 4 lượt; bỏ qua `/confirm`, `/consent`. Phân quyền thật nằm ở database; `requireRole()` chỉ để điều hướng.

### Cấu trúc thư mục
```
supabase/
  migrations/0001_init.sql        NGUỒN SỰ THẬT của mọi quy tắc nghiệp vụ
  seed.sql                        dữ liệu demo, chạy lại được
  tests/edge_cases.sql            86 test; có ghi dữ liệu → chạy lại seed sau khi test
  functions/shift-reminders/      Edge Function email (tùy chọn)
db-test/                          run.mjs (migration→seed→test), race.mjs (chạy đua)
src/
  app/actions.ts                  TẤT CẢ server action; mỗi action = 1 RPC
  app/**/page.tsx                 trang (xem sơ đồ route trong README.md)
  lib/constants.ts                nhãn tiếng Việt cho enum, APP_NAME, DISCLAIMER, NO_FEE
  lib/types.ts                    kiểu của JSON mà RPC trả về (viết tay)
  lib/format.ts                   định dạng giờ VN, shiftState(), normalizePhone()
  lib/auth.ts                     getContext(), requireRole(), homeFor()
  lib/supabase/{server,client,middleware}.ts
  components/ui.tsx               server-safe: btn(), Card, Badge, Alert, Field, Check, ShiftCard, Tel, Stars…
  components/client.tsx           ActionForm, SubmitButton, CopyButton, PrintButton
README.md                         cài đặt, deploy, OAuth, vận hành
TESTING.md                        A: test tự động · B: kịch bản tay trên giao diện
```

### Database
**Bảng (15):** `app_config`, `profiles`, `private_contacts`, `worker_profiles`, `parental_consents`, `facilities`, `facility_verifications`, `shifts`, `shift_claims`, `shift_confirmation_tokens`, `shift_results`, `payment_feedback`, `reports`, `worker_events`, `admin_audit_log`.

**Trigger chặn quy tắc:** `worker_profiles_guard` (≥ 15 tuổi, khóa ngày sinh) · `facilities_guard` (tên bị cấm, `verified` cần phiếu xác minh) · `shifts_validate` (cơ sở đã xác minh, lương tối thiểu, giờ cho người dưới 18; từ `0007`: homestay và khách sạn nhỏ chỉ từ 18 tuổi) · `claims_validate` (duyệt, phụ huynh, giờ dưới 18, trùng giờ, 40h/tuần, số chỗ) · `payment_feedback_report` (tự tạo báo cáo).

**Chống nhận trùng:** `claim_shift()` khóa dòng ca bằng `SELECT … FOR UPDATE` + hai unique index một phần trên `shift_claims`.

**RPC cho client** (đều trả `jsonb` hoặc kiểu đơn; chữ ký đầy đủ ở cuối file migration, khối `grant execute`):
- Không cần đăng nhập: `get_parental_consent`, `submit_parental_consent`, `get_confirmation`, `submit_confirmation`, `get_public_profile`
- Tài khoản: `register_worker`, `register_employer`, `update_worker_profile`, `set_profile_sharing`, `regenerate_consent_link`, `delete_my_account`
- Ca: `create_shift`, `cancel_shift`, `claim_shift`, `cancel_claim`, `swap_roles`, `get_shift_contacts`, `feed_shifts`, `shift_detail`, `my_shifts`, `employer_shifts`, `submit_payment_feedback`, `create_report`
- Admin: `admin_verify_facility`, `admin_set_facility_status`, `admin_review_worker`, `admin_set_account_status`, `admin_primary_busy`, `admin_resolve_report`, `admin_hide_comment`, `admin_set_config`, `admin_dispatch_board`, `admin_list_workers`, `admin_list_facilities`, `admin_list_reports`, `admin_audit`, `admin_kpis`
- Chỉ chạy bằng quyền postgres: `make_admin(email, tên)`; chỉ service-role: `generate_due_confirmation_tokens()`

**Tham số cấu hình** (`app_config`, sửa ở `/admin/kpi`): `min_hourly_wage` = 25500, `weekly_hours_cap` = 40.

### Tích hợp
| Tích hợp | Trạng thái |
|---|---|
| Supabase Auth (mật khẩu demo qua `demoLogin`; đã bỏ Google OAuth và magic link) | Chạy trên production: cả 3 nút đăng nhập được trên trình duyệt; nút người làm kiểm lại ngày 24/12/2026 |
| Vercel | Đã deploy: https://safeshift-vn.vercel.app (đổi ngày 23/12/2026; địa chỉ cũ `safeshift-beta.vercel.app` tự chuyển hướng sang) |
| Resend (email nhắc ca) | Tùy chọn, chưa cấu hình |
| Zalo | **Không tích hợp API** — admin bấm "sao chép tin nhắn" rồi dán tay [ĐỀ BÀI] |

### Biến môi trường
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (dùng tạo link gửi phụ huynh/chủ quán — sai là link hỏng). Mẫu ở `.env.example`.

### Lưu ý khi phát triển
- **Đừng thêm policy INSERT/UPDATE/DELETE hay `grant insert…` cho client.** Cần thao tác ghi mới → viết RPC `SECURITY DEFINER` có `set search_path = public`, thêm vào khối `grant execute` cuối migration, thêm action vào `actions.ts`.
- Hàm tạo sau khối `revoke execute on all functions` sẽ **tự được cấp quyền cho mọi người** theo mặc định của Supabase → luôn revoke rồi grant lại rõ ràng.
- Thông báo lỗi nghiệp vụ là **tiếng Việt, viết ngay trong `raise exception`** và hiện nguyên văn cho người dùng (`friendly()` trong `actions.ts`). Test khớp theo chuỗi này — sửa câu chữ thì sửa cả `edge_cases.sql`.
- Trong một câu SQL, phần đọc **không thấy** dữ liệu mà hàm volatile vừa ghi trong chính câu đó. Vì vậy test dùng `t_do(hành động, kiểm tra)` hai câu riêng. Đã mắc lỗi này một lần.
- Server chạy UTC: mọi hiển thị giờ phải qua `src/lib/format.ts`.
- Next 15: `params` / `searchParams` là `Promise`.
- `_bypass()` (bỏ qua trigger khi seed) chỉ bật khi `app.seed_mode = 'on'` **và** `session_user` là `postgres`/`supabase_admin`. Không nới điều kiện này.
- **Migration `0001` đến `0007` đã áp lên Supabase thật → không sửa file nào trong bảy file này nữa.** Mọi thay đổi schema hoặc dữ liệu mẫu là file migration mới (`0008_...sql`) kèm test.
- `next build` và `next dev` dùng chung `.next/` — đừng chạy song song.

---

## 6. USER REQUIREMENTS

### Yêu cầu bắt buộc [ĐỀ BÀI] và trạng thái
| # | Quy tắc | Database | Giao diện |
|---|---|---|---|
| 1 | < 15 tuổi không đăng ký được; 15–17 cần phụ huynh đồng ý qua link token (họ tên, SĐT, tick) + admin duyệt | ✅ test 1a–1i | có, chưa chạy thử |
| 2 | Chỉ cơ sở `verified = true` đăng ca; admin bật sau xác minh thực tế kèm checklist (địa chỉ, người liên hệ, giấy phép, ngày, người xác minh, ghi chú) | ✅ 4e, 4j, 4k | có, chưa chạy thử |
| 3 | Loại việc enum cố định 7 giá trị; chặn bar, karaoke, massage, công trường, việc dưới nước, giao hàng xe máy | ✅ 4g–4i | có |
| 4 | < 18: chỉ thấy và nhận ca kết thúc trước 22:00, ≤ 8 giờ; tổng giờ tuần ≤ 40 | ✅ 2a–2f, 3a–3b | có |
| 5 | Lương/giờ bắt buộc; < mức tối thiểu (mặc định 25.500đ) thì từ chối | ✅ 4a–4d | có |
| 6 | Đăng ca phải tick cam kết: không thu phí, không đặt cọc, không giữ giấy tờ | ✅ 4f | có |
| 7 | SĐT chỉ hiện cho nhau sau khi ghép ca; không đọc được qua API khi chưa ghép | ✅ 7a–7j | có |
| 8 | Dữ liệu tối thiểu; không CCCD/ảnh/địa chỉ nhà; có xóa tài khoản + toàn bộ dữ liệu | ✅ 11a | có |
| 9 | Xin đồng ý xử lý dữ liệu khi đăng ký; trang Điều khoản + Chính sách dữ liệu có câu "…chỉ kết nối người làm và nơi thuê…"; chân trang "Không bao giờ thu phí người làm." | ✅ 1c | có (hai trang dùng hằng `DISCLAIMER`), chưa chạy thử |

Chức năng: đăng ca / nhân bản / đổi thứ tự chính–dự phòng ✅ · feed (gấp lên đầu, lọc ngày/khu vực/loại việc) ✅ · nhận ca có khóa ✅ · hủy ca (mốc 2 tiếng) ✅ · câu hỏi trả đủ → báo cáo ✅ · hồ sơ công khai bật/tắt + in ✅ · link xác nhận dùng một lần, hết hạn 72h ✅ · admin: duyệt, điều phối 24h, sao chép tin nhắc ca, "người chính báo bận", hộp báo cáo, khóa/mở, gỡ cơ sở, KPI + CSV (đủ 11 chỉ số đề bài + số ca bị hủy), audit log ✅ · email nhắc ca: viết xong, **mặc định tắt**.

(✅ ở cột giao diện = có mã và build được; **chưa cái nào được bấm thử trên trình duyệt**.)

### Những điều không được thay đổi [ĐỀ BÀI]
- Stack và ràng buộc "chỉ gói miễn phí".
- Không SMS. Không thanh toán/thu phí trong app.
- Không thu CCCD, ảnh chân dung, địa chỉ nhà.
- Quy tắc nghiệp vụ phải ở tầng database, không chỉ giao diện.
- Danh sách 7 loại việc và các loại hình bị cấm.
- Hai câu chữ nguyên văn: *"SafeShift chỉ kết nối người làm và nơi thuê. Lương, hợp đồng và điều kiện làm việc do hai bên tự thỏa thuận."* (hằng `DISCLAIMER`) và *"Không bao giờ thu phí người làm."* (hằng `NO_FEE`).
- Cách làm việc chủ dự án muốn: tự quyết những gì hợp lý, ghi lại giả định, chỉ hỏi khi quyết định ảnh hưởng nghiệp vụ mà đề bài chưa nói; không giải thích kiến thức cơ bản.

### Tiêu chí đánh giá kết quả
- [ĐỀ BÀI] Deploy và chạy ổn định trước 20/11; qua được đợt chạy 21–22/11 (bản mô phỏng); demo 26/11.
- [ĐỀ BÀI] 7 trường hợp biên phải bị chặn: 14 tuổi đăng ký · dưới 18 nhận ca 23:00 · giờ thứ 41 trong tuần · lương dưới tối thiểu · token đã dùng / hết hạn · hai người cùng nhận chỗ cuối · người chưa ghép gọi API lấy SĐT. → Cả 7 đã có test tự động đạt.
- [ĐỀ BÀI] 7 hạng mục giao hàng: (1) giả định, kiến trúc, route · (2) SQL migration · (3) mã nguồn · (4) seed · (5) README · (6) kịch bản test · (7) danh sách việc chưa làm/rủi ro. → (1)(7) nằm trong tài liệu này; **chưa có bản tổng kết cuối gửi chủ dự án**.
- Tiêu chí chấm điểm của buổi demo: **[KHÔNG CÓ DỮ LIỆU]**.

---

## 7. NEXT STEPS

### Cập nhật 24/12/2026: trạng thái và việc còn lại
Khối này thay các khối ngày 19/11 và 25/11. Cần bản cũ thì xem `git show 4c473dd:PROJECT_HANDOFF.md`.

**Đã làm từ 25/11 (PR #49 đến #96, đều đã merge)**
- 25–26/11 (#49 đến #57): sửa lỗi và tinh chỉnh tìm ca, chi tiết ca, trang chủ quán, khung chờ, chuyển động CSS.
- 08–09/12 (#58 đến #65): làm lại giao diện theo hướng "Thời khóa biểu", thêm nút đổi giữa hai bộ màu, sửa bố cục ở 360px và 1024px.
- 15–16/12 (#66 đến #68): dữ liệu mẫu tự làm mới mỗi đêm (`0005`); xóa `AGENTS.md`.
- 22–23/12 (#69 đến #85): giao diện màu đậm theo vai, viết lại câu chữ, hồ sơ dạng portfolio, hình pixel và avatar, đổi kiểu xem danh sách, cảnh cuộn trang chủ bằng GSAP, ba ca mẫu đã xác nhận (`0006`), nơi lưu trú chỉ nhận người từ 18 tuổi và báo chủ quán khi người dự phòng lên thay (`0007`).
- 23/12 (#86 đến #96): vá lỗi trang không vẽ lại, sửa trang báo lỗi, cảnh góc xiên ở `/login`, `/jobs`, `/account` và trang lỗi, đổi địa chỉ web sang `safeshift-vn.vercel.app`, chỉnh `/jobs` trên điện thoại.

**Migration trên Supabase thật**
| File | Ngày áp | Nội dung |
|---|---|---|
| `0001_init.sql` | 17/11/2026 | Lược đồ gốc, trigger, RLS, RPC |
| `0002_toa_do_co_so.sql` | 18/11/2026 | Tọa độ cơ sở |
| `0003_viec_lam_dai_han.sql` | 19/11/2026 | Tuyển dụng lâu dài |
| `0004_thong_bao_quan_cong_khai.sql` | 19/11/2026 | Thông báo, trang quán công khai, đánh giá quán, chia sẻ ca |
| `0005_tu_reset_demo.sql` | 15/12/2026 | `_reset_demo()` và lịch pg_cron |
| `0006_ca_mau_da_xac_nhan.sql` | 22/12/2026 | Ba ca mẫu đã xác nhận cho Minh Anh |
| `0007_noi_luu_tru_tu_18_tuoi.sql` | 23/12/2026 | Nơi lưu trú từ 18 tuổi; thông báo `shift_backup_promoted` |

**Việc còn lại, chờ chủ dự án**
1. **#39:** chạy tay `TESTING.md` mục B trên điện thoại thật và trong Zalo. Ưu tiên B1 (luồng chính), B6 (xác nhận sau ca), B4 (số điện thoại). Làm cùng lúc phần đo tốc độ bằng 4G (danh sách trong bình luận của issue). Dữ liệu bị đổi khi thử sẽ về như cũ sau 03:00.
2. **#38:** trả lời các câu hỏi ở cuối mục này; đọc duyệt `/terms`, `/privacy` và cho thông tin liên hệ. **Không bịa tên pháp nhân, địa chỉ, email, số điện thoại.**
3. **#36:** giữ hay đóng PR #19 (script `apply-remote.mjs`). Nhánh này tạo ngày 19/11, muốn giữ thì phải rebase.

**Việc agent làm được khi được giao**
- **#37:** thỉnh thoảng một lượt tải trang bị treo, chưa rõ nguyên nhân (bảng lỗi ở mục 3). Cần đo từ mạng khác hoặc xem log Vercel. Kết nối Vercel của Claude thấy team `khaproj` nhưng chưa được cấp project `safeshift` (thử 25/12/2026); chủ dự án cấp thêm project này thì đọc được log.

**Khi cho xem luồng xác nhận sau ca:** đi từ tài khoản nhóm vận hành (`/admin` → "Xem chi tiết ca" → "Xác nhận ngay"). Token mẫu `demo-token-con-han` thuộc quán OASIS SEA Coffee & Tea, không thuộc SOHO Coffee của tài khoản chủ quán demo. Mở thẳng `/confirm/demo-token-con-han` thì chạy được mà không cần đăng nhập.

**Lưu ý kỹ thuật**
- Hiệu năng đã đo lại ngày 24/12/2026 (#40, đã đóng; số liệu trong issue). Đã cân nhắc và không làm: cache dữ liệu (mỗi truy vấn trong database trung bình 0,1–7 ms), tải trước cả nội dung trang ở nav (khung chờ đã hiện gần như ngay; tải trước cả trang thì ca có thể cũ tới 5 phút).
- Đăng xuất chỉ thu hồi phiên trên máy đó (`signOut({ scope: 'local' })`, #24), vì tài khoản demo dùng chung.
- `getClaims()` thay `getUser()`: phiên bị thu hồi ở thiết bị khác vẫn qua bước giao diện đến khi token hết hạn (tối đa 1 giờ). Quyền thật vẫn ở RLS và RPC.
- Lịch làm mới ban đêm xóa và tạo lại 20 user demo: ai đang đăng nhập phải bấm nút demo lại.
- Không tự ghi lên Supabase thật khi chưa được chủ dự án cho phép cho đúng lần đó.

Không làm nữa: cấu hình SMTP, Google OAuth, Redirect URL; chạy `xoa_du_lieu_demo.sql`.

### Cần chủ dự án trả lời
- **G4:** 40 giờ/tuần áp cho mọi người hay chỉ người dưới 18?
- **G5:** hiểu "số người cần" là N người chính + 1 dự phòng có đúng không?
- **G8:** giấy phép kinh doanh có bắt buộc không?
- **G10:** hủy sát giờ có nên tự đưa người dự phòng lên không?
- **H1–H6, I1–I7** (mục 4): các giả định về tuyển dụng lâu dài, thông báo và trang quán công khai có đúng ý không?
- **`0007`:** coi homestay giống khách sạn, nhà nghỉ (Điều 147 Bộ luật Lao động 2019) là giả định của dự án, không phải tư vấn pháp lý. Có đúng ý không?
- Thông tin liên hệ / tên đơn vị để ghi vào Điều khoản và Chính sách dữ liệu.
- Có cho Google lập chỉ mục `/f/[slug]` và `/s/[id]` không? Hiện là `noindex`.
- Có tên miền riêng không (quyết định email nhắc ca, nếu muốn bật)?

---

## 8. IMPORTANT CONVERSATION INSIGHTS

### Thông tin chỉ có trong hội thoại
- Chủ dự án giao việc theo kiểu **hợp đồng**: muốn sản phẩm chạy được, không muốn bị hỏi lại. Ba tin nhắn chen giữa đều rất ngắn: *"tôi đã cài postgres, bạn hãy triển khai"*, *"khuyến khích bạn chạy subagents…"*, *"Try again"*.
- "Đã cài postgres" nghĩa là bản nhúng trong `db-test/`, do **phiên fork** tạo ra. Không có Postgres hệ thống, không Docker, không Homebrew, không Supabase CLI trên máy này (kiểm tra lúc ~12:30).
- Chủ dự án **chủ động muốn dùng subagent** để chạy song song.
- Tài khoản đang dùng có **giới hạn dùng theo cửa sổ 5 giờ**; đã chạm trần một lần lúc ~15:00 khi 3 subagent chạy cùng lúc.
- Chủ dự án chuyển từ Claude Desktop sang Claude Code; lý do **[KHÔNG CÓ DỮ LIỆU]**.

### Phản biện và góp ý đã được đưa ra
Từ chủ dự án: không có phản biện nào về nội dung kỹ thuật — chưa có bản tổng kết nào được gửi để họ nhận xét.

Từ subagent (agent chính đã xử lý hoặc ghi nhận):
- `admin_list_reports` cắt 300 dòng trước khi xếp "đang mở lên đầu" → **đã sửa** trong migration.
- Lo rằng ca không ai nhận lọt vào danh sách "chờ xác nhận" → **không đúng**: `_ensure_token()` không sinh token khi ca không có người chính.
- Lo tên `worker_events.kind` không khớp → **khớp** (`late_cancel`, `no_show`).
- Các điểm còn lại nằm trong bảng "vấn đề tồn đọng" ở mục 3.

### Bài học không được lặp lại
1. **Chạy 3 subagent song song đốt hạn mức rất nhanh** và khi chết thì không để lại file nào. Nếu dùng lại: chạy tuần tự hoặc tối đa 2, và yêu cầu ghi từng file ra đĩa ngay khi viết xong.
2. **Subagent bị dừng không báo cáo gì.** Phải kiểm tra đĩa (`find src/app -type f`) thay vì tin vào trạng thái "đã gọi lại". Subagent thứ ba trông như đang chạy nhưng bỏ sót 2 trang.
3. **`tsc` sạch và `next build` thành công không có nghĩa là chạy đúng.** Chưa trang nào được mở trên trình duyệt. Đừng báo "xong" cho chủ dự án trước khi làm bước 4–6 ở mục 7.
4. **Đừng viết test kiểu `select f() and exists(select …)`** — phần `exists` không thấy dữ liệu `f()` vừa ghi.
5. **Nhiều phiên cùng ghi một thư mục không có git** (phiên chính, phiên fork, 3 subagent). Đã không xảy ra ghi đè, nhưng không có gì bảo đảm. Bật git trước khi làm tiếp.
6. **README đã viết trước khi mã xong** nên từng mô tả thứ chưa tồn tại (2 trang pháp lý, nay đã có). Khi sửa mã, đối chiếu lại README và TESTING.

### Những gì tài liệu này KHÔNG biết
- Nội dung phiên fork (`local_818ee1b6-…`) ngoài việc nó tạo `db-test/`.
- Mọi cuộc trao đổi của chủ dự án ngoài phiên này.
- Bối cảnh tổ chức, thành viên nhóm, người chấm demo, ngân sách.
- Danh sách quán và người làm thật cho đợt 21–22/11.
