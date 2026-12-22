import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageTitle, btn } from '@/components/ui';

// Khung chung của hai trang công khai (/f và /s). AppShell không bọc nội dung các trang này (SELF_LAID_OUT trong client.tsx)
// nên dải đầu tràn mép nối liền thanh trên `brand-deep`. Trang mở trong trình duyệt nhúng của Zalo: không chuyển động, không ảnh.

/** Dải đầu mỏng: tên quán / loại việc lớn, chữ trắng trên `brand-deep`. */
export function PublicBand({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="surface-dark bg-brand-deep text-white">
      <div className="mx-auto max-w-3xl px-4 pb-8 pt-4 lg:px-8 lg:pb-10 lg:pt-10">
        <h1 className="break-words font-display text-[2.5rem] font-extrabold leading-[1.15] text-white sm:text-6xl">{title}</h1>
        {sub ? <p className="mt-2 break-words text-lg text-brand-tint">{sub}</p> : null}
        {children}
      </div>
    </div>
  );
}

/** Thân trang: cột `max-w-3xl` căn giữa, đúng lề của các trang còn lại. */
export function PublicBody({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 lg:px-8">{children}</div>;
}

/** "Không tìm thấy" cho /f và /s (notFound() ném trong hai nhánh này): giống app/not-found.tsx nhưng nằm trong `PublicBody`. */
export function PublicNotFound() {
  return (
    <PublicBody>
      <PageTitle sub="Có thể link đã cũ hoặc bị gõ sai.">Không tìm thấy trang</PageTitle>
      <p className="text-base text-ink">Bạn xem lại link rồi mở lần nữa nhé.</p>
      <div className="sm:max-w-xs">
        <Link href="/" className={btn('primary')}>Về trang chủ</Link>
      </div>
    </PublicBody>
  );
}
