import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

// Phải nằm trong `src/` (cùng cấp `app/`): đặt ở gốc repo thì Next bỏ qua mà không báo gì. Build đúng thì có dòng "ƒ Middleware".
// Thiếu nó thì sau 1 giờ (token hết hạn) token mới không được lưu, người dùng bị đá về /login lúc được lúc không.
export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Bỏ qua file tĩnh và các trang token công khai (không cần phiên đăng nhập).
  // Bỏ qua cả server action (tự lưu được cookie) và lượt tải nội bộ Next làm ngay sau `redirect()` của action (có `rsc` nhưng
  // không có `next-router-state-tree`): chạy ở đó thì nút đăng nhập thỉnh thoảng bị treo. Next bắt buộc viết thẳng chuỗi, không dùng biến.
  matcher: [
    {
      source: '/((?!_next/static|_next/image|favicon.ico|confirm|consent|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
      missing: [{ type: 'header', key: 'rsc' }, { type: 'header', key: 'next-action' }],
    },
    {
      source: '/((?!_next/static|_next/image|favicon.ico|confirm|consent|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
      has: [{ type: 'header', key: 'next-router-state-tree' }],
      missing: [{ type: 'header', key: 'next-action' }],
    },
  ],
};
