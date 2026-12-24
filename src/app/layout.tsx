import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { Bricolage_Grotesque, Lexend } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import { AppShell, ThemeToggle } from '@/components/client';
import { APP_NAME, DISCLAIMER, NO_FEE } from '@/lib/constants';
import { getContext, homeFor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { MyNotifications } from '@/lib/types';

// Font tự host qua next/font (tải lúc build, không gọi CDN khi người dùng mở trang).
// Lexend: chữ đọc, nét rộng và thoáng, dễ đọc cho người lớn tuổi ngoài nắng và cho học sinh. Không có chữ số bảng (tnum),
// nên giờ ca và số liệu dùng `font-num` (= Bricolage, xem --font-num trong globals.css).
const sans = Lexend({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
// Bricolage Grotesque: tiêu đề và giờ ca; có chữ số bảng, trục độ rộng (wdth) để giờ ca nén hẹp mà vẫn to.
const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display', display: 'swap' });
// Phần chữ tiếng Việt của hai phông trên, đứng trước chúng trong tailwind.config.ts. CSS của Google xếp file latin-ext sau file
// tiếng Việt, nên nếu lấy từ đó thì "ă đ ơ ư" kéo thêm hai file latin-ext (67 KB). next/font bắt buộc viết thẳng chuỗi, không dùng biến.
const sansVi = localFont({
  src: './fonts/lexend-vietnamese.woff2', weight: '100 900', variable: '--font-sans-vi', display: 'swap', adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
});
const displayVi = localFont({
  src: './fonts/bricolage-grotesque-vietnamese.woff2', weight: '200 800', variable: '--font-display-vi', display: 'swap', adjustFontFallback: false,
  declarations: [{ prop: 'font-stretch', value: '75% 100%' }, { prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
});

export const metadata: Metadata = {
  title: { default: `${APP_NAME}: ca làm ngắn hạn ở Vũng Tàu`, template: `%s · ${APP_NAME}` },
  description: 'Quán cà phê, nhà hàng, homestay, khách sạn nhỏ ở Vũng Tàu đăng ca. Học sinh, sinh viên rảnh giờ nào nhận ca giờ đó.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#2B1766' };

/**
 * Số thông báo chưa đọc cho chuông. Tự đọc danh tính cục bộ (getClaims kiểm JWT bằng JWKS đã cache, không gọi mạng) rồi
 * gọi RPC, nên chạy song song với getContext (đọc profiles) thay vì nối tiếp sau nó. Lỗi hay chưa đăng nhập thì 0.
 */
async function getUnread() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims?.sub) return 0;
    const { data: n } = await supabase.rpc('my_notifications', { p_limit: 1 });
    return (n as MyNotifications | null)?.unread ?? 0;
  } catch {
    return 0;
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ user, profile }, unread, jar] = await Promise.all([getContext(), getUnread(), cookies()]);
  // Bộ màu do người dùng chọn ở chân trang (cookie `theme`, chỉ là sở thích giao diện); gắn từ server nên không nháy màu khi tải.
  const theme = jar.get('theme')?.value === 'bien-nang' ? 'bien-nang' : undefined;
  const role = profile && profile.status === 'active' ? profile.role : null;
  return (
    <html lang="vi" data-theme={theme} className={`${sans.variable} ${display.variable} ${sansVi.variable} ${displayVi.variable}`}>
      <body className="font-sans">
        <AppShell
          role={role}
          signedIn={!!user}
          unread={role ? unread : null}
          userName={profile?.full_name.split(' ').slice(-1)[0] ?? null}
          homeHref={profile ? homeFor(profile.role) : '/'}
          footer={
            <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 lg:px-8">
              <p className="text-lg font-bold text-accent">{NO_FEE}</p>
              <p className="text-base text-brand-tint">{DISCLAIMER}</p>
              <p className="flex flex-wrap gap-x-6 text-base font-semibold">
                <Link href="/terms" className="inline-flex min-h-[3rem] items-center underline">Điều khoản</Link>
                <Link href="/privacy" className="inline-flex min-h-[3rem] items-center underline">Chính sách dữ liệu</Link>
              </p>
              <ThemeToggle initial={theme ?? 'tkb'} />
            </div>
          }
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
