import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { requireRole } from '@/lib/auth';
import { APP_NAME } from '@/lib/constants';

// Tiêu đề chuỗi trơn ở layout sẽ chặn mẫu của layout gốc cho các trang con, nên khai lại mẫu.
export const metadata: Metadata = {
  title: { default: 'Vận hành', template: `%s · ${APP_NAME}` },
  robots: { index: false, follow: false },
};

// Chặn sớm cả nhánh /admin. Quyền thật vẫn do RPC admin_* trong database kiểm tra.
export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireRole('admin');
  return <>{children}</>;
}
