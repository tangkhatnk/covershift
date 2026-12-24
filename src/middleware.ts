import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

// Phải nằm trong `src/` (cùng cấp `app/`): đặt ở gốc repo thì Next bỏ qua mà không báo gì. Build đúng thì có dòng "ƒ Middleware".
export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  runtime: 'nodejs',
  // Bỏ qua file tĩnh và các trang token công khai (không cần phiên đăng nhập).
  matcher: ['/((?!_next/static|_next/image|favicon.ico|confirm|consent|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
