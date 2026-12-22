import Link from 'next/link';
import { PageTitle, btn } from '@/components/ui';
import { getContext, homeFor } from '@/lib/auth';

export const metadata = { title: 'Không tìm thấy trang' };

export default async function NotFound() {
  const { profile } = await getContext();
  return (
    <div className="space-y-6">
      <PageTitle sub="Có thể link đã cũ hoặc bị gõ sai.">Không tìm thấy trang</PageTitle>
      <p className="text-base text-ink">Bạn xem lại link, hoặc bấm nút bên dưới để quay về.</p>
      <div className="sm:max-w-xs">
        <Link href={profile ? homeFor(profile.role) : '/'} className={btn('primary')}>
          {profile ? 'Về trang chính' : 'Về trang chủ'}
        </Link>
      </div>
    </div>
  );
}
