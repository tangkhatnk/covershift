import type { Config } from 'tailwindcss';

// Bảng màu "Thời khóa biểu" (chủ dự án duyệt 09/12/2026, thay "Biển & Nắng"): đồ dùng học trò.
// Giấy trắng xanh lạnh, mực tím làm khung và nút chính, bút dạ quang làm điểm nhấn, lề đỏ cho việc gấp/lỗi,
// bút bi xanh cho thông tin. Tên token giữ nguyên từ bảng cũ để mọi trang đổi theo; nghĩa mới ghi ở DESIGN.md.
// Mọi cặp chữ/nền đã tính WCAG AA (DESIGN.md). Không viết mã hex trong trang, chỉ dùng tên ở đây.
export default {
  content: ['./src/**/*.{ts,tsx}'],
  // `hover:` chỉ chạy trên thiết bị có con trỏ thật (@media (hover: hover) and (pointer: fine)): chạm trên điện thoại không bị kẹt trạng thái hover.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        chalk: '#F4F5FA', // giấy: nền của cả app (trắng ngả xanh lạnh, không ngả kem)
        ink: { DEFAULT: '#1C1631', soft: '#4F4A63' }, // mực: chữ chính / chữ phụ
        brand: { DEFAULT: '#5530B8', deep: '#2B1766', tint: '#EAE5FA' }, // mực tím: khung, nút chính, liên kết
        accent: { DEFAULT: '#F5E35A', tint: '#FBF6CF' }, // bút dạ quang: chỉ làm nền sau chữ `ink`, hoặc trên `brand-deep`
        ok: { DEFAULT: '#12704A', tint: '#DBF1E5' }, // thành công
        danger: { DEFAULT: '#C2283A', tint: '#FBE2E5' }, // lề đỏ: gấp, lỗi, nguy hiểm
        info: { DEFAULT: '#1B5EA6', tint: '#E0EAF7' }, // bút bi xanh: thông tin
        rule: { DEFAULT: '#D9D6E7', strong: '#6B6683' }, // dòng kẻ ô ly / viền ô nhập
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'], // Lexend: chữ đọc
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'], // Bricolage Grotesque: tiêu đề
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
