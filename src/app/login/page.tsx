import { redirect } from 'next/navigation';
import { Alert } from '@/components/ui';
import { getContext } from '@/lib/auth';
import { LoginForm } from './login-form';

export const metadata = { title: 'Đăng nhập' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  const { user } = await getContext();
  if (user) redirect('/');
  const sp = await searchParams;
  return (
    <div className="flex flex-col lg:min-h-[calc(100svh_-_3.5rem)]">
      <div className="px-4 py-6 lg:px-8 lg:py-8">
        <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.15] text-ink lg:text-[4rem]">Đăng nhập</h1>
        <p className="mt-2 text-lg text-ink-soft lg:text-xl">Đây là bản mô phỏng, chỉ có dữ liệu mẫu. Muốn xem thử vai nào thì bấm vai đó.</p>
        {sp.loi ? <Alert tone="red" className="mt-4">Link đăng nhập cũ không còn dùng được. Bạn bấm một trong ba nút bên dưới để vào nhé.</Alert> : null}
      </div>
      <LoginForm />
    </div>
  );
}
