import type { Config } from 'tailwindcss';

const c = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

// Hai bộ màu cùng tên token (chủ dự án duyệt 09/12/2026): "Thời khóa biểu" (mặc định: giấy trắng xanh lạnh, mực tím,
// bút dạ quang, lề đỏ, bút bi xanh) và "Biển & Nắng" (xanh biển, vàng nắng, nền vôi), người dùng đổi bằng nút ở chân trang.
// Chỉ đổi màu; font, bo góc, logo, hình minh họa dùng chung. Mọi cặp chữ/nền của cả hai bộ đã tính WCAG AA (DESIGN.md).
// Không viết mã hex trong trang, chỉ dùng tên ở đây.
export default {
  content: ['./src/**/*.{ts,tsx}'],
  // `hover:` chỉ chạy trên thiết bị có con trỏ thật (@media (hover: hover) and (pointer: fine)): chạm trên điện thoại không bị kẹt trạng thái hover.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      // Giá trị nằm ở biến CSS (`--c-*` trong globals.css): hai bộ màu "Thời khóa biểu" (mặc định) và "Biển & Nắng"
      // (`<html data-theme="bien-nang">`), cùng tên token. Dạng `rgb(var(--c-x) / <alpha-value>)` để `bg-rule-strong/40` vẫn chạy.
      colors: {
        chalk: c('chalk'), // giấy: nền của cả app
        ink: { DEFAULT: c('ink'), soft: c('ink-soft') }, // mực: chữ chính / chữ phụ
        brand: { DEFAULT: c('brand'), deep: c('brand-deep'), tint: c('brand-tint') }, // khung, nút chính, liên kết
        accent: { DEFAULT: c('accent'), tint: c('accent-tint') }, // điểm nhấn: chỉ làm nền sau chữ `ink`, hoặc trên `brand-deep`
        ok: { DEFAULT: c('ok'), tint: c('ok-tint') }, // thành công
        danger: { DEFAULT: c('danger'), tint: c('danger-tint') }, // gấp, lỗi, nguy hiểm
        info: { DEFAULT: c('info'), tint: c('info-tint') }, // thông tin
        rule: { DEFAULT: c('rule'), strong: c('rule-strong') }, // viền hairline / viền ô nhập
      },
      fontFamily: {
        sans: ['var(--font-sans-vi)', 'var(--font-sans)', 'system-ui', 'sans-serif'], // Lexend: chữ đọc
        display: ['var(--font-display-vi)', 'var(--font-display)', 'var(--font-sans-vi)', 'var(--font-sans)', 'system-ui', 'sans-serif'], // Bricolage Grotesque: tiêu đề
        num: ['var(--font-num)', 'system-ui', 'sans-serif'], // giờ ca, số liệu (chữ số bảng cố định)
      },
      // Hai mức bo: `ui` cho nút, ô nhập, mô-đun; huy hiệu (Badge) là viên tròn `rounded-full` như nhãn dán.
      borderRadius: { ui: '10px' },
      // Chuyển động giao diện: ease-out mạnh, ngắn (<= 200ms). Mọi `transition-*` của Tailwind dùng mặc định này.
      transitionTimingFunction: { DEFAULT: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      transitionDuration: { DEFAULT: '150ms' },
    },
  },
  plugins: [],
} satisfies Config;
