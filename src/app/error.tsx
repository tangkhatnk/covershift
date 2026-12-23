'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { contentWidth } from '@/components/client';
import { RoleScene } from '@/components/pixel';
import { PageTitle, btn } from '@/components/ui';

// Không hiện nội dung hay mã lỗi cho người dùng; chi tiết nằm ở log phía máy chủ.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // `reset()` một mình chỉ vẽ lại dữ liệu lỗi cũ; phải `refresh()` để máy chủ dựng lại trang.
  const retry = () => startTransition(() => { router.refresh(); reset(); });
  return (
    // Trang tự dựng bố cục ('/', /login, /f, /s) không được AppShell bọc lề, nên trang lỗi tự bọc.
    <div className={contentWidth(pathname) ? '' : 'mx-auto w-full max-w-3xl px-4 py-6 lg:px-8 lg:py-8'}>
      <PageTitle sub="Lỗi do hệ thống, không phải do bạn.">Trang bị lỗi</PageTitle>
      <div className="grid items-center gap-6 sm:grid-cols-2 lg:gap-8">
        <RoleScene role="closed" className="mx-auto w-full max-w-60 sm:max-w-none" />
        <div className="space-y-4">
          <p className="text-lg text-ink">Bạn bấm Thử lại để tải lại trang. Nếu vẫn lỗi, đợi vài phút rồi mở lại nhé.</p>
          <button type="button" onClick={retry} disabled={pending} className={btn('primary')}>{pending ? 'Đang tải lại…' : 'Thử lại'}</button>
          {pathname === '/' ? null : <Link href="/" className={btn('secondary')}>Về trang chủ</Link>}
        </div>
      </div>
    </div>
  );
}
