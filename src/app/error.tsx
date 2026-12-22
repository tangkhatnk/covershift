'use client';

import Link from 'next/link';
import { PageTitle, btn } from '@/components/ui';

// Không hiện nội dung hay mã lỗi cho người dùng; chi tiết nằm ở log phía máy chủ.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="space-y-6">
      <PageTitle sub="Hệ thống đang trục trặc, bạn không làm gì sai cả.">Chưa tải được trang này</PageTitle>
      <p className="text-base text-ink">Bạn bấm Thử lại nhé. Vẫn không được thì về trang chủ, vài phút nữa mở lại.</p>
      <div className="max-w-xs space-y-4">
        <button type="button" onClick={() => reset()} className={btn('primary')}>Thử lại</button>
        <Link href="/" className={btn('secondary')}>Về trang chủ</Link>
      </div>
    </div>
  );
}
