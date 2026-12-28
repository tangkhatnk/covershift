# SafeShift — quy tắc cho Claude Code

Web app kết nối ca làm ngắn hạn giữa cơ sở dịch vụ nhỏ ở Vũng Tàu và học sinh (từ 15 tuổi) / sinh viên.
Bối cảnh đầy đủ, lịch sử và các quyết định: đọc `PROJECT_HANDOFF.md` trước khi làm bất cứ việc gì.

## Hiện trạng
Các mốc deploy 20/11, đợt chạy 21–22/11 và demo 26/11/2026 đã qua; mốc tiếp theo chưa được ghi lại, cần thì hỏi chủ dự án. Ổn định vẫn quan trọng hơn tính năng mới. Việc còn lại: `PROJECT_HANDOFF.md` mục 7.

Theo quyết định 17/11/2026, app là **bản mô phỏng**, chỉ dùng dữ liệu mẫu, không người thật. Đã deploy production ở https://safeshift-vn.vercel.app (Vercel project `safeshift`; merge vào `main` là tự deploy). Đăng nhập chỉ bằng 3 nút demo ở `/login` (và 2 nút "Thử vai" cuối trang chủ) qua server action `demoLogin` (mật khẩu chung công khai, đặt bởi `seed.sql`); đã bỏ Google OAuth và magic link. Không đưa dữ liệu thật vào project này.

## Luật không được phá
- Quy tắc nghiệp vụ chặn ở **database** (trigger, constraint, RLS, RPC), không chỉ ở giao diện.
- Client **không có** quyền INSERT/UPDATE/DELETE trên bảng nào. Không thêm policy ghi, không `grant insert/update/delete` cho `anon`/`authenticated`.
- Muốn ghi dữ liệu mới: viết RPC `SECURITY DEFINER` + `set search_path = public`, thêm vào khối `grant execute` cuối migration, thêm server action vào `src/app/actions.ts`.
- Web chỉ dùng anon key. Không đưa service-role key vào Next.js hay Vercel.
- Giữa người làm và chủ quán, số điện thoại chỉ lộ qua `get_shift_contacts()`. Ngoại lệ có chủ đích: chính chủ đọc SĐT của mình; admin xem SĐT qua các RPC `admin_*` (điều phối, danh sách người làm/cơ sở/báo cáo) để vận hành; (theo chỉ thị chủ dự án 19/11/2026, tuyển dụng lâu dài) `get_job_contacts()` chỉ khi đơn ứng tuyển ở `shortlisted`/`hired`; và (theo chỉ thị chủ dự án 19/11/2026) SĐT chủ quán trong seed là hotline công khai của 9 quán thật (3 quán có số 8 hoặc 11 chữ số nên cần migration 0004 đã áp trước khi chạy seed; `0004` đã áp ngày 19/11/2026). SĐT người làm và phụ huynh vẫn là số giả `0900000…`. SĐT và tên phụ huynh không cấp cho client (`parental_consents` chỉ grant theo cột). Không trả số điện thoại ở bất kỳ RPC/trang nào khác.
- RPC công khai (`anon`) hiện có bảy hàm: năm hàm gốc (`get_parental_consent`, `submit_parental_consent`, `get_confirmation`, `submit_confirmation`, `get_public_profile`) và hai hàm chủ dự án duyệt ngày 19/11/2026 (`get_public_facility` trang quán công khai, `get_public_shift` chia sẻ ca; không SĐT, không tên chủ quán, không nhận xét). Không mở thêm.
- Không thu CCCD, ảnh chân dung, địa chỉ nhà. Không SMS. Không thanh toán. Chỉ gói miễn phí.
- Giữ nguyên văn hằng `DISCLAIMER` và `NO_FEE` trong `src/lib/constants.ts`.
- Không bịa tên pháp nhân, địa chỉ, email, số điện thoại liên hệ.

## Cách làm việc
- Chủ dự án muốn: tự quyết những gì hợp lý, ghi lại giả định, chỉ hỏi khi quyết định ảnh hưởng nghiệp vụ mà đề bài chưa nói.
- Trả lời bằng tiếng Việt.
- Mỗi thay đổi ở `supabase/` phải chạy lại `npm run test:db` (kỳ vọng `375/375`, `privileges_check: … 0 dòng SAI/KIỂM`, `tái chạy … ĐẠT`, 5 dòng `✔ chạy đua`, `dọn dữ liệu demo … ĐẠT`; hoặc nhiều test hơn nếu thêm test).
- Mỗi thay đổi ở `src/` phải chạy `npx tsc --noEmit`; trước khi báo xong chạy thêm `next build` (lệnh ở mục Lệnh).
- `tsc` và `build` sạch **không** có nghĩa là chạy đúng. Chưa mở trên trình duyệt thì nói rõ là chưa kiểm.
- Migration `0001_init.sql` **đã áp lên Supabase thật ngày 17/11/2026** (lúc đó 85/85 test đạt trên Supabase; từ đó thêm test 11b nên là 86; migration `0002_toa_do_co_so.sql` thêm 18 test nhóm 12 nên là 104; migration `0003_viec_lam_dai_han.sql` (tuyển dụng lâu dài, đã áp lên Supabase thật ngày 19/11/2026) thêm 125 test nhóm 13 nên là 229; migration `0004_thong_bao_quan_cong_khai.sql` (thông báo, trang quán công khai, đánh giá quán, chia sẻ ca, nới SĐT chủ quán; đã áp lên Supabase thật ngày 19/11/2026, cùng đợt với `0003`; `privileges_check` ra 0 dòng SAI/KIỂM, đã chạy lại seed) thêm 128 test nhóm 14 và PR dữ liệu quán thật thêm test 10n nên là 358) → **KHÔNG sửa `0001`, `0002`, `0003`, `0004` nữa**. Migration `0005_tu_reset_demo.sql` (hàm `_reset_demo()` chứa dữ liệu mẫu, `seed.sql` chỉ gọi hàm này; pg_cron chạy lại lúc 03:00 giờ Việt Nam) thêm 3 test nhóm 15 nên nay là 361; **đã áp lên Supabase thật ngày 15/12/2026**. Sửa dữ liệu mẫu = migration mới thay `_reset_demo()`. **Không sửa `0005` nữa.** Migration `0006_ca_mau_da_xac_nhan.sql` thay `_reset_demo()` để thêm ba ca đã xác nhận cho Minh Anh (dữ liệu mẫu nay khai ở đây; vẫn 361 test, thêm một dòng kiểm seed trong `db-test/run.mjs`); **đã áp lên Supabase thật ngày 22/12/2026** (`privileges_check` 0 dòng SAI/KIỂM, đã chạy lại seed). **Không sửa `0006` nữa.** Migration `0007_noi_luu_tru_tu_18_tuoi.sql` (homestay, khách sạn nhỏ chỉ nhận người từ 18 tuổi; thông báo `shift_backup_promoted` cho chủ quán) thêm 14 test nhóm 16 nên nay là 375; **đã áp lên Supabase thật ngày 23/12/2026** (`privileges_check` 0 dòng SAI/KIỂM; không cần chạy lại seed). **Không sửa `0007` nữa.** Mọi thay đổi schema là file migration mới (`0008_...sql` trở đi) kèm test, chủ dự án dán bằng SQL Editor, rồi chạy `supabase/tests/privileges_check.sql`.
- Thông báo lỗi nghiệp vụ là tiếng Việt trong `raise exception`; `edge_cases.sql` khớp theo chuỗi này → sửa câu chữ thì sửa cả test.
- Test SQL: hành động và kiểm tra phải là hai câu lệnh riêng (`pg_temp.t_do`), vì một câu không thấy dữ liệu hàm volatile vừa ghi.
- Server chạy UTC: mọi hiển thị giờ đi qua `src/lib/format.ts`.
- `'use client'` chỉ còn sáu file: `src/components/client.tsx` (có `AppShell`), `src/components/day-story.tsx` (cảnh cuộn ở trang chủ), `src/app/login/login-motion.tsx` (chuyển động ba cảnh ở `/login`; hình vẫn vẽ ở server), `src/components/map.tsx` (bản đồ MapLibre, cần trình duyệt), `src/app/confirm/[token]/confirm-form.tsx`, `src/app/error.tsx` (error boundary của Next bắt buộc là Client Component). `/login` là Server Component, không có client Supabase cho đăng nhập.
- Next 15: `params` / `searchParams` là `Promise`.
- Không chạy `next dev` và `next build` cùng lúc (chung thư mục `.next`).

## Thư viện chuyển động (chủ dự án duyệt ngày 27/11/2026)
Được dùng `gsap`, `lenis` và component React Bits. Phần này được ưu tiên khi mâu thuẫn với quy định "chỉ CSS" trong `DESIGN.md`; các quy tắc khác giữ nguyên (bảng màu, `rounded-ui`, không gradient, không đổ bóng). Mặc định vẫn là CSS.
- Cài `gsap`, `lenis` bằng `--save-exact`, commit kèm `package-lock.json`. Thư viện khác (`motion`, `three`, `ogl`...) phải được duyệt riêng.
- React Bits: chép mã bản TypeScript + Tailwind của từng component cần dùng vào `src/components/`, không chạy `shadcn init`. Component cần thư viện ngoài `gsap` thì hỏi trước.
- Chỉ import trong Client Component có dùng đến, không đưa vào bundle của trang không dùng. Thêm file `'use client'` mới thì cập nhật danh sách ở mục "Cách làm việc".
- Được dùng cả ở `/confirm`, `/consent`, `/p`, `/f`, `/s` (chủ dự án cho phép ngày 23/12/2026, bỏ lệnh cấm cũ). Các trang này mở từ trình duyệt nhúng của Zalo/Facebook: nội dung và nút phải dùng được khi hiệu ứng không chạy.
- `gsap` đã cài (23/12/2026), đang dùng ở `day-story.tsx` và `login-motion.tsx`. Dọn bằng `gsap.matchMedia()` + `revert()` trong `useEffect`; `@gsap/react` chưa duyệt nên chưa cài.
- Khi `prefers-reduced-motion: reduce`: bỏ trượt, co giãn và cuộn mượt của Lenis.
- Trước khi merge: `npx tsc --noEmit`, `next build`, xem trên trình duyệt ở 360, 390, 414px.

## Subagent
Mặc định mở `claude` là phiên thường, không tự chạy subagent (đã tắt ngày 22/11/2026; `.claude/settings.json` không còn khóa `agent`). Muốn chạy quy trình này thì mở bằng `claude --agent safeshift-lead`. Agent `safeshift-lead` chỉ điều phối, thiết kế và review cuối, không viết mã hay chạy test. Việc chạy qua `execution-manager` và tối đa 2 `worker`, cả hai chạy Sonnet 5.5, effort `high`.

## Lệnh
```bash
npm run test:db                 # migration (0001 → 0007) + seed + 375 test + kiểm quyền + tái chạy + chạy đua + dọn demo, trên Postgres nhúng
npx tsc --noEmit
NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy npx next build
npm run dev                     # cần .env.local trỏ tới Supabase thật
```

## Bản đồ nhanh
- `supabase/migrations/` (`0001` đến `0007`) — nguồn sự thật của mọi quy tắc; dữ liệu mẫu khai ở `_reset_demo()` trong `0006_ca_mau_da_xac_nhan.sql`
- `supabase/seed.sql` · `supabase/tests/edge_cases.sql` · `db-test/`
- `supabase/tests/check_before_migration.sql` (trước migration) · `supabase/tests/privileges_check.sql` (sau migration) — chỉ đọc, dán vào SQL Editor
- `supabase/xoa_du_lieu_demo.sql` — xóa dữ liệu demo theo đúng thứ tự. **Không chạy** khi app còn là bản mô phỏng: xóa user demo thì nút đăng nhập hỏng (khôi phục bằng chạy lại `seed.sql`). Không xóa user demo hàng loạt bằng tay: lỗi khóa ngoại 23503
- `src/app/actions.ts` — mọi server action (1 action = 1 RPC; ngoại lệ duy nhất là `demoLogin`); đã có sẵn action cho tuyển dụng lâu dài (0003) và thông báo/đánh giá quán (0004)
- `src/lib/{constants,types,format,auth}.ts` · `src/components/{ui,client}.tsx` · `src/components/views.tsx` + `src/lib/view.ts` (kiểu xem danh sách) · `src/components/portfolio.tsx` (thân chung của `/profile` và `/p/[slug]`) · `src/components/pixel.tsx` (hình pixel, avatar) · `src/components/iso.tsx` (cảnh góc xiên của ba vai trò và quán đóng cửa) · `tailwind.config.ts` (bảng màu, font) · `PRODUCT.md` (hướng giao diện) · `DESIGN.md` (hệ hình ảnh đang chạy) · `src/app/icon.svg` (biểu tượng trình duyệt)
- `README.md` (cài đặt, deploy) · `TESTING.md` (A: tự động, B: kịch bản tay)

## Model and effort
When you receive a task, first decide which model and effort level it needs and state that in one line. Use them for any subagent you start. If the main session should change, ask me to switch with `/model` or `/effort`.
