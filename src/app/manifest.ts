import type { MetadataRoute } from 'next';
import { APP_NAME } from '@/lib/constants';

// Màu khung = `brand-deep` của bộ màu mặc định (cùng giá trị với `themeColor` ở layout.tsx; token giờ là biến CSS nên ghi hex ở đây).
// Không có service worker: chỉ để "Thêm vào màn hình chính".
const BRAND_DEEP = '#2B1766';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: 'Quán ở Vũng Tàu đăng ca, học sinh và sinh viên rảnh giờ nào nhận ca giờ đó.',
    start_url: '/',
    display: 'standalone',
    lang: 'vi',
    theme_color: BRAND_DEEP,
    background_color: BRAND_DEEP,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
