---
name: SafeShift
description: "Thời khóa biểu: giấy trắng xanh lạnh, mực tím, bút dạ quang, lề đỏ. Ca làm ngắn hạn an toàn ở Vũng Tàu, xếp vừa giờ học, đọc được ngoài nắng trên điện thoại."
colors:
  chalk: "#F4F5FA"
  ink: "#1C1631"
  ink-soft: "#4F4A63"
  brand: "#5530B8"
  brand-deep: "#2B1766"
  brand-tint: "#EAE5FA"
  accent: "#F5E35A"
  accent-tint: "#FBF6CF"
  danger: "#C2283A"
  danger-tint: "#FBE2E5"
  info: "#1B5EA6"
  info-tint: "#E0EAF7"
  ok: "#12704A"
  ok-tint: "#DBF1E5"
  rule: "#D9D6E7"
  rule-strong: "#6B6683"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Lexend, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.05
  headline:
    fontFamily: "Bricolage Grotesque, Lexend, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Lexend, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5rem
  body-strong:
    fontFamily: "Lexend, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.75rem
  label:
    fontFamily: "Lexend, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25rem
  shift-hours:
    fontFamily: "Bricolage Grotesque (wdth 75), system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.25
    fontFeature: "'tnum' 1"
rounded:
  ui: "10px"
  badge: "9999px"
spacing:
  unit: "0.5rem"
  touch: "3rem"
  chrome-top: "3.5rem"
  chrome-bottom: "4.5rem"
  rail: "15rem"
---

# Design System: SafeShift

Tài liệu này **mô tả** hệ hình ảnh đang chạy trong mã (đọc từ `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/{ui,client,map}.tsx`, `src/app/page.tsx`). Quy tắc bắt buộc nằm ở `AGENTS.md` mục 18-24; hướng sản phẩm ở `PRODUCT.md`. Khi mâu thuẫn, `AGENTS.md` thắng. Sidecar `.impeccable/design.json` của hướng cũ đã bỏ; muốn có lại thì chạy `/impeccable extract` trên mã hiện tại.

## Overview

**Creative North Star: "Thời khóa biểu"** (chủ dự án duyệt 09/12/2026, thay "Biển & Nắng").

Người làm là học sinh, sinh viên; ca làm phải xếp vừa giờ học. Nên giao diện lấy từ hộp bút và quyển vở: giấy trắng ngả xanh lạnh, dòng kẻ ô ly, mực tím, bút dạ quang, lề đỏ, bút bi xanh. Chủ quán lớn tuổi cũng từng cầm những thứ này, nên không cần học. Đơn vị của sản phẩm là **một khoảng giờ trong ngày**, và hình của nó là **thước giờ** (`DayRuler`): thanh 24 tiếng, đêm tô xám, khung 06:00–22:00 để trắng, ca là một khối mực tím. Rào giờ làm cho người dưới 18 vì vậy thấy được ngay trên mọi thẻ ca (nguyên tắc 1 của `PRODUCT.md`), còn chặn thật vẫn ở database.

Trang chủ mở bằng **một tuần thời khóa biểu mẫu**: sáng là giờ học (ô nét đứt), ca nằm vào giờ trống, cộng ra số giờ trong tuần so với giới hạn 40 giờ. Đó là khoảnh khắc chuyển động duy nhất của trang: các ca được "tô" vào lần lượt như nét dạ quang.

Phần còn lại im lặng và kỷ luật: một nút chính mỗi màn hình, mô-đun viền hairline, khung chrome mực tím đậm, mục đang chọn tô dạ quang. Phẳng: không bóng (trừ pin bản đồ), không gradient, không kính mờ.

Nhận ra được dù xóa hết chữ: rail mực tím có một mục tô vàng chanh, thẻ ca có thước giờ 0h–24h, ô ly có dấu tick, huy hiệu tròn như nhãn dán, tiêu đề Bricolage đậm.

## Colors

Có **hai bộ màu cùng tên token**: "Thời khóa biểu" (mặc định, bảng dưới) và "Biển & Nắng" (bảng sau). Chỉ đổi màu; font, bo góc, logo, thước giờ, ô ly và màu nền bản đồ dùng chung. Token trong `tailwind.config.ts` là `rgb(var(--c-<tên>) / <alpha-value>)`; giá trị nằm ở `globals.css` (`:root` và `[data-theme="bien-nang"]`, dạng kênh R G B). Nút "Đổi sang màu …" (`ThemeToggle`, icon `Palette`) ở chân trang đổi `data-theme` của `<html>` ngay và lưu cookie `theme` một năm; `layout.tsx` đọc cookie và gắn sẵn từ server. `themeColor`, `manifest.ts`, favicon và icon PWA theo bộ mặc định.

| Token | Hex | Vai trò |
|---|---|---|
| `chalk` | `#F4F5FA` | giấy: nền của cả app, nền đường kẻ thời khóa biểu (không ngả kem) |
| `white` | `#FFFFFF` | mô-đun, ô nhập |
| `ink` / `ink-soft` | `#1C1631` / `#4F4A63` | mực: chữ chính / chữ phụ |
| `brand` | `#5530B8` | mực tím: nút chính, liên kết, khối ca trên thước giờ, ô ly đã có người |
| `brand-deep` | `#2B1766` | khung: thanh trên, rail, nav dưới, chân trang, dải đầu trang công khai |
| `brand-tint` | `#EAE5FA` | dải đầu mô-đun (`Card tab`, `ShiftCard`, thẻ tin tuyển dụng), hover nhẹ, chip đang chọn |
| `accent` | `#F5E35A` | bút dạ quang: **chỉ** làm nền sau chữ `ink`, hoặc làm chữ/nét trên `brand-deep` |
| `accent-tint` | `#FBF6CF` | cảnh báo nhẹ, thứ cần chú ý (`Alert amber`, thông báo mới, việc cần xác nhận) |
| `danger` / `danger-tint` | `#C2283A` / `#FBE2E5` | lề đỏ: "GẤP", lỗi, hủy, nguy hiểm |
| `info` / `info-tint` | `#1B5EA6` / `#E0EAF7` | bút bi xanh: thông tin |
| `ok` / `ok-tint` | `#12704A` / `#DBF1E5` | thành công |
| `rule` | `#D9D6E7` | dòng kẻ ô ly: viền hairline, đoạn đêm của thước giờ |
| `rule-strong` | `#6B6683` | viền ô nhập, ô tick, viền thước giờ, ô ly còn trống |

### Bộ "Biển & Nắng"

| Token | Hex | Token | Hex |
|---|---|---|---|
| `chalk` | `#F6F3EA` | `accent` / `accent-tint` | `#FFC247` / `#FFF1CE` |
| `ink` / `ink-soft` | `#0F2230` / `#42525E` | `ok` / `ok-tint` | `#146B45` / `#DAF0E4` |
| `brand` | `#0B5C8A` | `danger` / `danger-tint` | `#B8321F` / `#FBDFD8` |
| `brand-deep` | `#083F5F` | `info` / `info-tint` | `#0F6F7E` / `#D4EDEF` |
| `brand-tint` | `#DCEBF5` | `rule` / `rule-strong` | `#D6D1BE` / `#6F7C86` |

Bộ này là bảng màu đã chạy từ 19/11 đến 09/12/2026; các cặp chữ/nền đã tính đạt AA khi đó. `accent` cũng chỉ làm nền sau chữ `ink` hoặc trên `brand-deep`.

### Tỉ lệ tương phản bộ "Thời khóa biểu" (WCAG 2.x, tính từ hex ở trên)

| Cặp | Tỉ lệ |
|---|---|
| `ink` trên `chalk` | 15,96 |
| `ink-soft` trên `chalk` / trắng / `brand-tint` / `accent-tint` | 7,74 / 8,43 / 6,86 / 7,70 |
| `brand` trên trắng / `chalk` / `brand-tint` | 8,40 / 7,71 / 6,83 |
| trắng trên `brand` / `brand-deep` | 8,40 / 14,82 |
| `accent` trên `brand-deep` (mục nav, logo, `NO_FEE`) | 11,30 |
| `brand-tint` trên `brand-deep` (`DISCLAIMER` ở chân trang) | 12,06 |
| `ink` trên `accent` / `accent-tint` | 13,25 / 15,88 |
| `ok` trên `ok-tint` | 5,15 |
| `danger` trên `danger-tint` / trắng; trắng trên `danger` | 4,68 / 5,74 / 5,74 |
| `info` trên `info-tint` | 5,40 |
| `rule-strong` trên trắng / `chalk` (viền ô nhập, >= 3:1) | 5,45 / 5,01 |
| `accent` trên trắng (**không dùng** làm chữ/viền) | 1,31 |

### Named Rules
**The Highlighter Rule.** Dạ quang (`accent`) là mực tô, không phải mực viết: chỉ nằm **sau** chữ `ink` (huy hiệu `amber`, mục rail đang chọn, nút "Đăng nhập", dải cuối trang chủ, `::selection`) hoặc **trên** `brand-deep`. Không bao giờ là chữ, viền mảnh hay icon trên nền sáng.

**The Red Margin Rule.** `danger` chỉ cho "GẤP", lỗi, hủy, nguy hiểm. `info` chỉ cho thông tin, `ok` chỉ cho thành công.

**The Token-Only Rule.** Không viết mã hex trong trang. Ngoại lệ có sẵn: hai khối `--c-*` trong `globals.css` (mọi màu khác ở đó, kể cả `::selection`, `caret-color`, thanh cuộn, vòng focus, dùng `rgb(var(--c-*))`), `themeColor` ở `layout.tsx` và `manifest.ts`, `src/app/icon.svg`, `public/icon-*.png`, và bảng `MAP_COLOR` của bản đồ.

**The Two-Sets Rule.** Thêm hay sửa một màu là sửa cả hai khối trong `globals.css` và tính lại tương phản ở cả hai bộ; không thêm bộ thứ ba.

## Typography

**Chữ đọc:** Lexend (biến thiên `wght`, `font-sans`, đặt ở `<body>`). Lexend được thiết kế để tăng tốc độ đọc: nét rộng, khoảng chữ thoáng, dấu tiếng Việt rõ; hợp với chủ quán lớn tuổi đọc ngoài nắng và với học sinh.
**Tiêu đề và giờ ca:** Bricolage Grotesque (biến thiên `wght`/`wdth`; không nạp trục `opsz` để file latin còn khoảng 78KB thay vì 131KB). `font-display` cho tiêu đề (chữ hơi khít, `-0.01em`); `font-num` cho giờ ca và số liệu, nén hẹp bằng `wdth` 75 để "08:00–12:00" vẫn to mà không xuống dòng ở 360px. Bricolage có chữ số bảng (`tnum`), Lexend thì không: đã đo, `11:11` và `00:00` rộng bằng nhau ở Bricolage, lệch 27px ở Lexend cỡ 64px.
Cả hai nạp bằng `next/font/google` (`display: 'swap'`, subsets `latin`, `vietnamese`), tự host sau build.

Cỡ chữ gốc `html { font-size: 18px }`: `text-base` = 18px, `text-lg` = 20,25px, `text-2xl` = 27px, `text-3xl` = 33,75px, `text-5xl` = 54px, `text-6xl` = 67,5px, `text-sm` = 15,75px.

### Hierarchy
- **Display** (Bricolage 800, `text-5xl lg:text-6xl`, `leading-[1.05]`): tiêu đề trang chủ.
- **Headline** (Bricolage 700, `text-2xl sm:text-3xl`, `leading-tight`): `PageTitle`; tiêu đề mục trang chủ `text-4xl`.
- **Body** (Lexend 400, `text-base`); **Body-strong** (Lexend 600, `text-lg`): nút, ô nhập, lương `…/giờ`.
- **Label** (Lexend 600, `text-sm`): Badge, nhãn nav dưới, số trên thước giờ, chân trang.
- **Shift-hours** (Bricolage 700 `wdth` 75, `text-5xl` trong `ShiftCard` và `/shifts/[id]`, `text-4xl` ở trang chủ quán, `tabular`).

Không dùng `text-xs` hay `text-[...]`. Không nhãn eyebrow, không chữ hoa cả câu (trừ "GẤP").

## Layout

Khung do `AppShell` (`src/components/client.tsx`) dựng; `layout.tsx` chỉ truyền vai trò, tên, chân trang.

| Thành phần | Điện thoại (< 1024px) | Từ `lg` (1024px) |
|---|---|---|
| Thanh trên | dính, cao `3.5rem` (`--chrome-top`), nền `brand-deep` (mực tím đậm), nội dung trong `max-w-6xl` với `px-4` (`lg:px-8`, cùng lề với `main` và chân trang; logo lùi `-ml-2` để chữ thẳng lề nội dung, phần đệm chỉ nới vùng chạm); có nav chính thì ẩn ở `lg` | ẩn khi có rail; còn lại vẫn hiện |
| Điều hướng | nav dưới cố định, cao `4.5rem` + `env(safe-area-inset-bottom)` (`--chrome-bottom`); mục `border-t-4` dạ quang và chữ dạ quang khi đang chọn; người làm 4 mục (Tìm ca, Ca của tôi, Việc làm, Hồ sơ), chủ quán 4 mục (Ca của quán, Đăng ca, Tuyển dụng, Tài khoản), nhóm vận hành 4 tab (Điều phối, Cơ sở, Người làm, Báo cáo) + "Thêm" (`<details>`) | rail trái cố định rộng `15rem` (`w-60`), nền `brand-deep`, đủ các mục, có Tài khoản và Đăng xuất; nội dung lùi `lg:pl-60` |
| Chân trang | nền `brand-deep`, chứa `NO_FEE` và `DISCLAIMER`; có nav thì thêm padding đáy bằng `--chrome-bottom` | giống |
| Nội dung | `mx-auto w-full px-4 py-6` | `lg:px-8 lg:py-8` |

Bề rộng nội dung do `contentWidth(pathname)`: `/`, `/f/[slug]` và `/s/[id]` tự dựng bố cục (không bị khung bao); `max-w-6xl` (72rem) cho `/login`, `/terms`, `/privacy`, `/shifts`, `/my-shifts`, `/jobs`, `/my-applications`, `/employer`, `/employer/jobs`, `/admin` và `/admin/*`; `max-w-3xl` (48rem) cho mọi trang còn lại. Trang token và công khai (`/confirm`, `/consent`, `/p`, `/f`, `/s`) và khi chưa đăng nhập, chưa đăng ký hoặc bị khóa: không có nav chính, chỉ thanh trên. Nhóm `lg:grid` hai cột cho danh sách ca + bản đồ (`ShiftExplorer`) và các lưới `md:grid-cols-2/3`. Breakpoint dùng: `sm` 640, `md` 768, `lg` 1024 (mặc định Tailwind, không khai lại). Tờ đọc `Doc`: cột 40rem căn giữa, mục lục dính bên phải `w-56` ở `lg`, trong `<details>` ở điện thoại.

Khoảng cách luôn là bội của `0.5rem` (9px ở cỡ gốc): `gap-2`, `p-4`, `py-6`, `lg:py-8`. Nút và ô nhập cao tối thiểu `3rem` (54px). `scroll-padding` của `<html>` theo `--chrome-top`/`--chrome-bottom`. In (`@media print`): ẩn mọi phần có `data-chrome`, bỏ padding và giới hạn bề rộng của `main`, nền trắng.

Chuỗi dài (tên người, quán, địa chỉ) xuống dòng, không `truncate`. Không cuộn ngang.

## Elevation & Depth

Phẳng hoàn toàn. Chiều sâu đến từ viền hairline (`border border-rule`), nền trắng trên nền giấy, dải đầu `brand-tint`, và khung chrome mực tím đậm. Không `box-shadow`, không gradient, không `backdrop-filter`, không viền trái màu.

Ngoại lệ duy nhất: pin trên bản đồ, để nổi khỏi nền bản đồ nhiều màu: `shadow-md` lúc thường, `shadow-lg` khi chọn hoặc sáng lên; chấm ghim của `LocationPicker` cũng `shadow-md`. Giá trị Tailwind mặc định, ghi ở sidecar.

### Named Rules
**The Flat-By-Default Rule.** Không thêm bóng ở chỗ nào ngoài pin bản đồ. Muốn nhấn thì dùng viền `brand` hoặc tô nền `accent` sau chữ `ink`.

## Shapes

Hai mức bo: `rounded-ui` = **10px** (px cố định) cho nút, ô nhập, mô-đun, `Alert`, `Check`, `Empty`, pin, khối trong thời khóa biểu; `rounded-full` cho huy hiệu (`Badge`, số thông báo) và thanh thước giờ, như nhãn dán và cây thước. Viền: hairline 1px `rule` cho mô-đun; 2px `rule-strong` cho ô nhập và ô tick (đổi sang `brand` khi focus hoặc được chọn); 2px `brand` cho nút phụ; 2px nét đứt `rule-strong` cho `Empty`, giờ học trong thời khóa biểu và ô ly dự phòng.

Hình riêng: ô ly (SVG 32x32, `rx` 5, viền 2px; đã có người thì tô `brand` với dấu tick trắng nét 3px), thước giờ (mục Components), và logo: dấu tick mực tím (nét 8/64, đầu tròn) trên nét tô dạ quang (chữ nhật bo 4/64) trong ô vuông bo 14/64. `Mark` ở `client.tsx` là bản ô trắng dùng trên khung mực tím, kèm chữ "Safe" trắng + "Shift" `accent` bằng `font-display`; `src/app/icon.svg` và `public/icon-*.png` là bản nền `brand-deep`, tick trắng (bản maskable thu nhỏ 66% vào vùng an toàn). Pin bản đồ là biển chữ nhật có đuôi vuông xoay 45 độ.

## Components

### Buttons (`btn(variant, full)`)
Cao tối thiểu `3rem`, `px-6 py-2`, `text-lg font-semibold`, `rounded-ui`, `gap-2`, `disabled:opacity-50 cursor-not-allowed`; nhấn thì co `scale(0.97)` 120ms (chỉ khi không giảm chuyển động, không khi bị khóa), `transition` chỉ liệt kê `color, background-color, border-color, opacity, transform`. Mặc định rộng hết khung (`full`); `full=false` cho nút nằm cạnh nhau.
- **primary**: nền `brand`, chữ trắng; hover và active `brand-deep`. Một nút chính mỗi màn hình.
- **secondary**: nền trắng, viền 2px `brand`, chữ `brand`; hover `brand-tint`.
- **danger**: nền `danger`, chữ trắng; hover `brightness-90`. Luôn kèm bước xác nhận (xem Accessibility).
- **ghost**: chữ `brand` gạch chân `underline-offset-4`; hover `brand-tint`. Là nút đứng riêng nên cũng cao `3rem`.
Nút gửi form dùng `SubmitButton`: tự khóa và đổi nhãn "Đang gửi…" kèm vòng quay `motion-safe:animate-spin`; `confirm` dùng `window.confirm` chỉ ở trang cần đăng nhập.

### Inputs / Fields (`inputCls`, `Field`, `Check`)
- **Ô nhập**: nền trắng, viền 2px `rule-strong`, `rounded-ui`, cao `3rem`, `px-4 py-2`, chữ `text-lg ink`, placeholder `ink-soft/80`. Focus: viền `brand` **và** vòng 3px toàn cục (không `outline-none`).
- **Field**: nhãn `text-base font-semibold` phía trên ô, gợi ý `text-sm ink-soft` phía dưới; bọc input trong `<label>`.
- **Check**: cả hàng là một `<label>` có viền 2px; được chọn thì viền `brand` + nền `brand-tint` (`has-[:checked]`), không chỉ dựa vào dấu tick; ô tick `1.5rem`, `accent-brand`.
- Lỗi/thành công của form do `ActionForm` hiện bằng `Alert`.

### Cards / Containers (`Card`, `PageTitle`, `Empty`, `Disclosure`)
- **Card**: trắng, viền hairline `rule`, `rounded-ui`, `p-4`. Prop `tab` thêm dải đầu `brand-tint` (viền dưới `rule`, `px-4 py-2`) chứa **dữ liệu thật** của mô-đun (trạng thái, loại việc, "GẤP"), không phải nhãn trang trí.
- **PageTitle**: không có khối nền, không gạch trang trí: `h1` `font-display text-2xl sm:text-3xl font-bold ink`, phụ đề `mt-2 text-base ink-soft`. Chiều cao: 33,75px (điện thoại) / 42,19px (từ `sm`) cộng 36px mỗi dòng phụ đề (đo ở 360px: phụ đề 2 dòng = 96,75px); `SKELETON_TITLE` của `PageSkeleton` khớp các số này (CLS 0).
- **PageSkeleton** (`loading.tsx` của trang có dữ liệu): khung chờ nhấp nháy `motion-safe:animate-pulse`, cao tối thiểu một màn hình. Cấu hình theo trang thật bằng prop: `lead` (`back` cho link quay lại, `refresh` cho dòng `LiveRefresh`), `sub` (0/1/2 dòng phụ đề), `action`, `form`, `filter` (thanh "Bộ lọc" thu gọn, hàng chip ngày và, ở điện thoại, thanh Danh sách/Bản đồ của `/shifts`), `map`, `boxes` (chiều cao từng mô-đun) và `side` (mô-đun cột phải rộng `20rem` từ `lg`, xếp dưới cùng ở điện thoại).
- **Empty**: viền nét đứt 2px `rule-strong`, `text-base ink-soft`, căn giữa.
- **Disclosure**: `<details>`; dòng tóm tắt cao `3rem`, chữ `brand font-semibold`, mũi tên `ChevronDown` xoay khi mở; chạy bằng bàn phím.

### Badges (`Badge`, `StateBadge`)
`min-h-[2rem]`, `px-4`, `text-sm font-semibold`, `whitespace-nowrap`, bo `rounded-full` (nhãn dán). Tông: `green` (`ok-tint`/`ok`), `amber` (nền `accent` tô dạ quang, chữ `ink`), `red` (`danger-tint`/`danger`), `blue` (`info-tint`/`info`), `gray` (`chalk` + viền `rule`/`ink-soft`). `StateBadge` là từ điển đóng của trạng thái ca: mỗi trạng thái đúng một icon Lucide + nhãn + tông (nhãn và tông lấy từ `format.ts`): `open` DoorOpen, `filled` DoorClosed, `in_progress` CirclePlay, `awaiting_confirm` Hourglass, `expired` TriangleAlert, `unfilled` CircleAlert, `confirmed` CircleCheck, `cancelled` Ban. Không tự ghép Badge trạng thái ca ở trang khác.

### Alert
Nền tint + viền 1px + icon `h-6 w-6` (CircleCheck, TriangleAlert, OctagonAlert, Info) + chữ `ink`, `rounded-ui px-4 py-2`. Tông đỏ là `role="alert"`, còn lại `role="status"`; `ActionForm` truyền rõ theo lỗi/thành công và thêm `scroll-my-4`.

### Tel, Stars
- **Tel** `inline` (mặc định): nằm giữa dòng chữ, `py-2` chỉ nới vùng chạm, không nới dòng, không `min-h`. `block`: đứng riêng một hàng, cao `3rem`, kèm icon Phone. Không có số: "(chưa có số)".
- **Stars**: năm icon `Star` `h-5 w-5` (đầy `fill-accent stroke-brand-deep`, rỗng chỉ `stroke-rule-strong`); bao ngoài `role="img"` có `aria-label="… trên 5 sao"`.

### Signature: Thước giờ (`DayRuler`)
Thanh `h-4 rounded-full`, viền 1px `rule-strong`, nền trắng; hai đoạn đêm 00–06 và 22–24 tô `rule`; vạch mảnh ở 6h, 12h, 18h; ca là khối `brand` đặt theo `vnHours()` (giờ Việt Nam, số thập phân), ca qua nửa đêm thành hai khối. Dưới thanh là năm mốc `0h 6h 12h 18h 24h` (`font-num text-sm font-semibold ink-soft`; tắt bằng `ticks={false}`). Toàn bộ `aria-hidden`: giờ ca bằng chữ luôn nằm ngay trên. Có ở `ShiftCard`, `/shifts/[id]`, `/employer/shifts/[id]`, thẻ ca công khai (`/f`, `/s`).

### Signature: Dãy ô ly (`Slot`, `SlotStrip`)
Hàng ô ly SVG `h-8 w-8`: mỗi người chính một ô; đã có người = tô `brand` có dấu tick trắng; còn chỗ = ô trắng viền `rule-strong`; sau một vạch `rule` (`h-8 w-1 rounded-full`) là một ô dự phòng nét đứt `5 4` (tô khi đã có dự phòng) kèm chữ "Dự phòng" `text-sm`. Hình `aria-hidden`; luôn có câu chữ bên dưới ("2/3 người chính · chưa có dự phòng"). Không rút gọn chữ "Dự phòng".

### Shift card (`ShiftCard`)
Mô-đun hairline (viền `danger` khi gấp và còn sắp diễn ra, `hover:border-brand` khi là link). Dải đầu `brand-tint`: nhãn "GẤP" đỏ, loại việc `text-base font-bold`, Badge xanh "Hợp với người dưới 18", `StateBadge` khi `showState`. Thân `p-4`: dòng "ngày · số giờ" `text-base ink-soft` (`fmtDateRel` khi có `now`); **giờ `font-num tabular text-5xl font-bold`** và lương `text-lg font-semibold brand` cùng một hàng (`flex-wrap`, hết chỗ thì lương xuống dòng); **thước giờ**; tên quán · khu vực; `SlotStrip` nếu ca sắp diễn ra; phần `extra`. Cả thẻ là `Link` khi có `href`.

### Chip ngày của Tìm ca
Dưới khối "Bộ lọc" của `/shifts` có hai link "Hôm nay" và "Ngày mai" (`?ngay=YYYY-MM-DD` theo giờ Việt Nam, giữ `khu` và `viec` đang chọn), cao tối thiểu `3rem`, `text-base font-semibold`. Chip đang chọn nền `brand-tint`, viền `brand`, chữ `brand-deep`, mang `aria-current="date"`; bấm lại thì bỏ ngày. Ô chọn ngày vẫn nằm trong "Bộ lọc" cho ngày khác. Người làm dưới 18 tuổi (tính hôm nay theo giờ Việt Nam) thấy thêm một `Alert` xanh nói vì sao danh sách ít ca.

### Navigation
Nền `brand-deep`, chữ trắng, mục đang chọn mang `aria-current="page"`.
- **Rail (lg)**: mục `min-h-[3rem] px-4 rounded-ui text-lg font-semibold`, icon `h-6 w-6`; đang chọn tô dạ quang (nền `accent`, chữ `ink`); hover `brand`. Người làm và chủ quán 4 mục như nav dưới; nhóm vận hành đủ 9 mục (4 tab + 5 mục của "Thêm"). Mục "Việc làm" của người làm cũng sáng ở `/my-applications`, "Tuyển dụng" của chủ quán sáng ở `/employer/jobs/*` (nhóm `also` trong `NAV`; mục đang chọn là đường dẫn khớp dài nhất). Dưới có chuông Thông báo, Tài khoản (nếu chưa nằm trong nav) và nút Đăng xuất.
- **Nav dưới (điện thoại)**: ô cao `4.5rem`, icon `h-6 w-6` trên nhãn `text-sm leading-tight` căn giữa; đang chọn `border-t-4 border-accent text-accent`. Mục chia theo độ rộng nhãn (`flex-auto`, `whitespace-nowrap`) nên nhãn như "Điều phối", "Người làm" không xuống dòng ở 360–414px (4 mục + "Thêm" vừa vặn ở 360px, nhãn sát lề). Nav không có viền trên: chân trang cùng màu `brand-deep` nên khi vừa lộ ra phía trên nav hai khối liền nhau, không có đường kẻ. "Thêm" của nhóm vận hành là `<details>`: đóng bằng Esc, chạm ra ngoài hoặc khi đổi trang; danh sách thả `w-60` trắng viền hairline (Tin tuyển dụng, Đánh giá quán, KPI, Nhật ký, Tài khoản).
- **Thanh trên**: logo `Mark` (ô trắng bo, tick `brand` trên nét tô `accent`; chữ "Safe" trắng + "Shift" `accent`, `font-display`) trong liên kết về trang chủ; bên phải chuông thông báo (khi có nav) và tên người dùng (tới `/account`), hoặc nút dạ quang "Đăng nhập" (ẩn ở chính `/login`). Ở trang token và công khai (`/confirm`, `/consent`, `/p`, `/f`, `/s`) chỉ còn logo.
- **Chuông thông báo** (`BellLink`): ở điện thoại nằm trên thanh trên (`h-12 w-12`), ở desktop là một hàng trong rail ("Thông báo"); có thông báo chưa đọc thì hiện huy hiệu tròn `accent` chữ `ink` ở góc ("9+" khi quá 9; số là hình `aria-hidden`, nhãn của link nói đủ "Thông báo, N chưa đọc"). Số lấy từ `my_notifications` ở `layout.tsx`, 0 khi lỗi hay chưa đăng nhập. Đang ở `/notifications` thì chuông mang `aria-current="page"`.

### Doc, DocSection, DocList (chế độ Read)
Tờ đọc: `PageTitle`, khối thông báo, mục lục (dính bên phải ở `lg`, trong `<details>` ở điện thoại, mục cao `3rem`), bài `rounded-ui border border-rule bg-white px-4 sm:px-8`. `DocSection` có tiêu đề đánh số `text-xl font-bold`, kẻ trên `border-rule`, `scroll-mt-4`; `DocList` chấm `marker:text-brand`.

### Bản đồ (`src/components/map.tsx`, MapLibre, tải động)
- **Nền**: style `positron` của OpenFreeMap (`tiles.openfreemap.org`), tô lại theo bảng màu bằng `restyle()` khi style tải xong. Màu (bảng `MAP_COLOR`, nguồn chuẩn: mã):

| Lớp | Hex |
|---|---|
| Đất / nền (`land`) | `#EEEFF5` (giấy xám lạnh) |
| Công viên, rừng (`park`) | `#DCEADF` |
| Nước (`water`) | `#CFE0F2` (bút bi xanh nhạt) |
| Nhà (`building`) | `#E2E1EC` |
| Đường thường (`road`) | `#FFFFFF`, viền `#D3D0E0` (`roadEdge`) |
| Đường lớn (`major`) | `#FAF1A8` (dạ quang nhạt), viền `#C8B743` (`majorEdge`) |
| Nhãn (`label`) | `#2A2440` (12,84 trên đất) |
| Nhãn nước (`waterLabel`) | `#1B4F86` (6,22 trên nước) |

Viền pin so với nền bản đồ: `brand` >= 6,24, `danger` >= 4,26, `brand-deep` >= 11,01 trên đất, công viên, nước, đường, đường lớn.

- **Pin = biển giờ** (nút `<button>` có `aria-label` đầy đủ, `aria-pressed`): chữ `font-num` (Bricolage nén) `text-lg font-bold`, `min-w-[3.5rem]`, viền 2px, đuôi vuông xoay 45 độ, vùng chạm nới bằng `::after` cho đủ 48px. Tông: `open` nền `brand` chữ trắng; `urgent` nền `danger` chữ trắng; `full` nền trắng chữ và viền `brand`; `pending` nền `accent` chữ `ink` viền `brand-deep`; `removed` nền `rule` chữ `ink-soft` viền `ink-soft` (viền mọi tông đều >= 3:1 với đất, nước, công viên, đường; xem bảng tương phản). Chọn hoặc sáng lên (hover thẻ): nền `accent`, viền 3px `brand-deep`, nhấc lên 4px (`-translate-y-1`), `shadow-lg`.
- **Pin chồng**: nhiều ca cùng tọa độ (một quán) xếp dọc cách nhau 60px (offset pixel, không đổi khi zoom; pin dưới cùng vẫn chỉ đúng điểm). Pin của các quán khác nhau mà chồng nhau trên màn hình (đo sau mỗi `moveend`/`zoomend`) rút gọn chữ (`18:00` thành `18h`, tên nhiều từ lấy từ cuối, còn lại cắt 3 ký tự; `min-w-[2.5rem]`) cho tới khi được chọn hoặc zoom đủ gần; tên đầy đủ ở `aria-label`.
- **`ShiftMap`**: khung `rounded-ui border border-rule`; lazy bằng `IntersectionObserver` (`rootMargin` 200px) rồi mới `import('maplibre-gl')`; trung tâm `[107.09, 10.36]` zoom 12,5; `maxBounds` quanh Vũng Tàu; `cooperativeGestures` (một ngón cuộn trang, hai ngón kéo bản đồ; chú thích tiếng Việt); nút +/- to `3rem`, chữ ghi nguồn (văn bản, không thu gọn thành nút) `text-sm` có đệm dọc `py-1`; khung nhìn ôm các điểm (`fitBounds`, lề `top 64, bottom 64, left 56, right 100`), người dùng đã kéo thì không giật lại; Esc bỏ chọn; chưa tải được thì hiện chữ "Chưa tải được bản đồ. Danh sách ca vẫn ở bên dưới."; ghim được chọn hiện dòng tóm tắt + nút "Xem ca" bên dưới. Điểm chỉ mang `id, lat, lng, text, label, href, tone`: **không có số điện thoại**.
- **Chú giải** (prop `caption` của `ShiftMap`): một dòng `text-sm ink-soft` ngay dưới khung bản đồ, cũng là `aria-label` của khung. `ShiftExplorer` ghi: "Bản đồ các ca. Ghim xanh là ca còn chỗ, ghim đỏ là ca gấp, ghim trắng là ca đã đủ người, ghim vàng là ca đang chọn."; trang chủ ghi "Bản đồ minh họa, dữ liệu mẫu".
- **`ShiftExplorer`**: danh sách ca + bản đồ; điện thoại có hai nút "Danh sách"/"Bản đồ" (`aria-pressed`), từ `lg` hai cột, bản đồ dính (`sticky`). Thẻ ca không có nút "Xem vị trí trên bản đồ": đổi tab bằng hai nút trên, Mở tab Bản đồ thì thanh hai nút cuộn lên sát thanh trên; ở điện thoại khung bản đồ cao `min(28rem, 100dvh - --chrome-bottom - 11rem)` (tối thiểu `14rem`) nên mọi ghim nằm trên thanh điều hướng dưới, và chọn ghim thì ô thông tin ca dưới bản đồ cuộn vào tầm nhìn (`scrollIntoView` nearest). Chọn pin cũng cuộn thẻ vào tầm nhìn (giảm chuyển động thì không mượt); hover/focus thẻ thì pin sáng lên.
- **`LiveRefresh`**: nằm ngay dưới tiêu đề trang (`/shifts`, `/admin`); tự `router.refresh()` mỗi **30 giây** (chỉ khi tab đang hiện, `document.visibilityState === 'visible'`). Một dòng cao cố định `3rem` (`h-12`): chữ `text-sm` "Tự cập nhật · hh:mm" (giờ `tabular`, "--:--" trước khi hydrate không đổi chiều cao) và nút ghost "Làm mới" có icon `RefreshCw` (vùng chạm `3rem`, quay khi đang làm mới và không giảm chuyển động). Khung bản đồ của `ShiftExplorer` cao cố định: `h-[max(14rem,min(28rem,calc(100dvh-var(--chrome-bottom)-11rem)))]` trên điện thoại, `lg:h-[min(36rem,calc(100dvh-8rem))]` từ `lg`.
- **`LocationPicker`** (chủ quán, nhóm vận hành): bấm bản đồ hoặc kéo chấm ghim (tròn `1.5rem`, nền `danger`, viền trắng 3px) để chọn; nút "Dùng vị trí hiện tại", "Xóa ghim", mục "Nhập tọa độ" (`<details>`, vĩ độ/kinh độ); báo sớm nếu ngoài khung Vũng Tàu (database mới là nơi chặn). Tọa độ nằm trong input ẩn, chỉ gửi khi form được lưu; không lưu hay gửi vị trí người dùng đi đâu khác.
- Chuyển động: `prefers-reduced-motion` thì `fitBounds` tắt hoạt ảnh và `easeTo` thành `jumpTo`.
- Kết nối ngoài `tiles.openfreemap.org` đã được chủ dự án duyệt; không thêm nguồn khác.

## Motion

Chỉ CSS, không thư viện, không JS để chạy hiệu ứng. Hằng số: easing `cubic-bezier(0.23, 1, 0.32, 1)` (`--ease-out` trong `globals.css`, cũng là `transition` mặc định của Tailwind trong `tailwind.config.ts`); phản hồi giao diện <= 250ms, mặc định 150ms.
- **Vào trang** (`.page-enter` ở `<main>`, `key` theo đường dẫn nên chạy lại khi đổi trang): mờ dần + trượt lên 4px, 200ms. Không áp ở trang token và công khai (`/confirm`, `/consent`, `/p`, `/f`, `/s`): không thêm hiệu ứng ở trang mở trong trình duyệt nhúng của Zalo.
- **Danh sách** (`.stagger` ở phần tử cha): sáu mục đầu vào lần lượt cách nhau 40ms, từ mục thứ bảy hiện luôn. Chỉ gắn cho danh sách tải một lần; không gắn cho thứ đổi qua lại (tab, bộ lọc) hay tự làm mới.
- **Khối thu gọn** (`<details>`: `Disclosure`, mục lục `Doc`, "Báo cáo vấn đề", "Nhập tọa độ"): khi mở, phần dưới `<summary>` vào bằng `rise` 160ms (`.page-enter details[open] > :not(summary)`); đóng thì tức thì. Chỉ trong `.page-enter`, nên không có ở trang token và công khai.
- **Thông báo** của `ActionForm` và `Flash` (lớp `flash-in`): `rise` 200ms, cũng chỉ trong `.page-enter`.
- **Menu "Thêm"** (nhóm vận hành, popover mở lên trên từ nav dưới, lớp `more-pop`): mờ dần + `scale(0.97)` về 1 trong 150ms, gốc ở góc dưới phải (nơi nút neo). Ngoại lệ có phạm vi riêng vì nằm ngoài `.page-enter`; không animate nav dưới.
- **Nhấn nút**: `scale(0.97)` trong 120ms, chỉ khi không giảm chuyển động và không khi nút bị khóa. Không animate nav dưới và hành động lặp nhiều lần.
- **Không `transition: all`**: liệt kê thuộc tính (`color`, `background-color`, `border-color`, `opacity`, `transform`). `hover:` chỉ chạy trên thiết bị có con trỏ (`future.hoverOnlyWhenSupported` sinh `@media (hover: hover) and (pointer: fine)`, đã kiểm trong CSS build).
- **Giảm chuyển động** (`prefers-reduced-motion: reduce`): giữ mờ dần và đổi màu, bỏ trượt và co giãn; cuộn mượt về `auto`. Khung chờ `PageSkeleton` nhấp nháy bằng `motion-safe:animate-pulse`. Không dùng chuyển động để che việc đang tải.
- **Trang chủ**: một khoảnh khắc chạy một lần: các khối ca của thời khóa biểu tuần mẫu được "tô" vào lần lượt (`clip-path: inset(0 100% 0 0)` về `inset(0)`, 420ms, trễ 300ms + 160ms mỗi ca, CSS trong `page.tsx`); giảm chuyển động thì chỉ mờ dần. Không còn nền WebGL (`HeroFx` và `public/fx/` đã bỏ).

## Do's and Don'ts

### Do:
- **Do** dùng tên token (`bg-brand`, `text-ink-soft`, `border-rule`); đặt `surface-dark` lên mọi vùng nền mực tím đậm mới để vòng focus đổi sang dạ quang.
- **Do** lấy nút từ `btn()`, ô nhập từ `inputCls`, trạng thái ca từ `StateBadge`, hộp thông báo từ `Alert`; kéo khoảng cách theo bội `0.5rem`.
- **Do** để giờ ca là số lớn nhất của thẻ (`font-num tabular`), và đặt `DayRuler` ngay dưới giờ ca ở chỗ mới hiện một ca.
- **Do** kèm chữ cho mọi tín hiệu: ô ly luôn có "n/m người chính · …" và chữ "Dự phòng"; Badge và `Alert` luôn có icon + chữ.
- **Do** để link giữa dòng chữ (`Tel` inline) không đặt `min-h`; còn link hay nút đứng riêng một hàng phải cao tối thiểu `3rem`.
- **Do** cho dải đầu của mô-đun chứa dữ liệu thật (loại việc, trạng thái, "GẤP").
- **Do** thêm sắc mới vào `tailwind.config.ts`, kèm tính tỉ lệ tương phản (4,5:1 cho chữ thường) trước khi dùng.

### Don't:
- **Don't** dùng gradient, kính mờ, bóng đổ (trừ pin bản đồ), viền trái màu, `dark:`, nền WebGL.
- **Don't** dùng ký tự Unicode hoặc emoji làm icon; icon chỉ từ `lucide-react`, mỗi icon đi kèm chữ và `aria-hidden`.
- **Don't** thêm nhãn kicker hoặc eyebrow (dòng chữ nhỏ viết hoa trên tiêu đề).
- **Don't** đặt chữ, viền hay icon `accent` trên nền sáng (The Highlighter Rule); không đặt chữ nhạt hơn `ink-soft` cho nội dung.
- **Don't** bọc từng dòng trong thẻ, lồng thẻ trong thẻ, hay dùng thẻ làm trang trí.
- **Don't** bỏ `focus-visible` hoặc thêm `outline-none`; không hạ cỡ chữ gốc, không thêm `text-xs`/`text-[...]`.
- **Don't** đặt số điện thoại lên bản đồ hoặc vào dữ liệu của pin.
- **Don't** đưa vào font thứ ba, bảng màu thứ hai, mức bo thứ ba hay kiểu đổ bóng thứ hai.

## Accessibility

- Chữ gốc 18px; nút, ô nhập, dòng tóm tắt, mục nav, link đứng riêng cao tối thiểu `3rem` (54px, vượt 48px).
- **Focus hai tông**: `:focus-visible { outline: 3px solid #2B1766; outline-offset: 2px }` (mực tím đậm, 13,61:1 trên `chalk`) và `.surface-dark :focus-visible { outline-color: #F5E35A }` (dạ quang, 11,30:1 trên `brand-deep`) cho thanh trên, rail, nav dưới, chân trang. Ô nhập vừa có vòng vừa đổi viền sang `brand`. Radio ẩn bằng `sr-only` dùng `focus-within:ring-4`.
- Thông báo: lỗi `role="alert"`, thành công/thông tin `role="status"`; `ActionForm` cuộn thông báo vào giữa tầm nhìn (`scroll-my-4` và `scroll-padding` của `<html>` tránh thanh dính).
- `prefers-reduced-motion: reduce`: `globals.css` rút mọi `animation`/`transition` về gần 0 và tắt cuộn mượt; cuộn mã (`scrollBehavior()`, `fitBounds`, `easeTo`) cũng tôn trọng. Vòng quay là `motion-safe`.
- Không chỉ dùng màu; HTML ngữ nghĩa trước (`button`, `Link`, `label`, `details`, `fieldset`); nav có `aria-label="Điều hướng chính"` và `aria-current="page"`.
- Trang token (`/confirm`, `/consent`) không dùng `window.confirm`, `alert`, cửa sổ mới hay bước đăng nhập (trình duyệt nhúng của Zalo/Facebook có thể bỏ qua hộp thoại); dùng câu nhắc cố định ngay trên nút.
- Menu "Thêm" dùng `<details>`/`<summary>`, chạy bằng bàn phím và trong trình duyệt nhúng.

## Page modes

| Chế độ | Trang | Cách dựng |
|---|---|---|
| Persuade | trang chủ `/` | hero trên nền giấy, hai cột từ `lg` (chữ 5/11, thời khóa biểu 6/11): tiêu đề Bricolage `text-5xl lg:text-6xl font-extrabold`, hai câu giới thiệu, `NO_FEE` có icon `ShieldCheck` `brand`, nút `primary` cao `3.75rem` "Dùng thử bản mô phỏng". Bên phải (dưới ở điện thoại) là **tuần thời khóa biểu mẫu** (`Week` trong `page.tsx`): 7 hàng T2–CN, thước 6h–22h, giờ học là ô nét đứt ("Học" ở điện thoại, "7–11:30" từ `sm`, "Học 7–11:30" từ `xl`), ca là khối `brand` chữ trắng (giờ ở điện thoại, loại việc + giờ từ `xl`, vì ở 1024–1279px khối 4 giờ quá hẹp cho cả hai), mỗi khối có chữ `sr-only` đầy đủ; chú giải "Giờ học / Ca làm", tổng "18 giờ ca trong tuần, giới hạn 40 giờ", câu về khung 06:00–22:00 cho người dưới 18 và dòng "Tuần minh họa của người làm 17 tuổi, dữ liệu mẫu.". Bên dưới: "Cách hoạt động" (6 bước, số lớn `font-num text-5xl brand`) với ba `SlotStrip` minh họa; bản đồ minh họa 3 ghim; "Những gì giữ cho ca làm an toàn"; hai cột "Dành cho người làm / chủ quán" trên nền trắng; dải `accent` cuối trang (chữ `ink`) kèm nút `primary`. Chưa có số liệu, lời chứng thực hay khách hàng. |
| Public | `/f/[slug]` (trang quán), `/s/[id]` (ca chia sẻ) | không nav chính; tự dựng bố cục (`SELF_LAID_OUT`). Dải đầu `PublicBand` nền `brand-deep` nối liền thanh trên: tên quán hoặc loại việc `font-display text-4xl` trắng, phụ đề `brand-tint`; thân `PublicBody` `max-w-3xl`; thẻ ca có thước giờ. Không SĐT, không chuyển động; mở trong trình duyệt nhúng của Zalo. Người làm đang hoạt động mở `/s/[id]` thấy nút "Mở ca trong ứng dụng"; người khác thấy "Đăng nhập để nhận ca". |
| Operate | mọi trang trong app (người làm, chủ quán, nhóm vận hành, gồm `/jobs`, `/my-applications`, `/notifications`), trang token `/confirm`, `/consent` | `PageTitle` rồi các mô-đun hairline xếp dọc; một hành động chính nổi bật; trang rộng (`max-w-6xl`) dùng nhiều cột và bảng thật. |
| Read | `/terms`, `/privacy` | `Doc`: cột đọc 40rem, mục lục, `leading-relaxed`. |

## Known gaps

Ghi nhận hiện trạng, không phải quy tắc cho trang mới. Mục (a)-(e) do người rà soát giao diện nêu; tài liệu này chưa tự kiểm lại bằng trình duyệt.

- (a) Ô số liệu lớn ở `/p/[slug]`, `/profile`, `/admin/workers` còn là hạng mục chưa làm lại (theo người rà soát; chưa tự kiểm).
- (b) Nhãn nav dưới của nhóm vận hành (4 mục + "Thêm") vừa vặn ở 360px nhưng sát lề trái/phải; không còn xuống 2 dòng.
- (c) Có khối trống ở `/login` ở bề rộng 1280px.
- (d) Pin dạng số ở bản đồ cơ sở (`/admin/facilities`) chưa có chú giải.
- (e) Chưa thử trong trình duyệt nhúng thật của Zalo/Facebook.
- Chưa có kiểm trực quan tự động (không có CI) cho các cặp màu hay bề rộng; bảng tỉ lệ ở trên chỉ tính từ hex, chưa đo trên màn hình thật.
