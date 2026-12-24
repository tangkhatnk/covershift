import Link from 'next/link';
import { DocTitle } from '@/components/client';
import { PageTitle, btn } from '@/components/ui';
import { getContext, homeFor } from '@/lib/auth';
import { APP_NAME } from '@/lib/constants';

const TITLE = 'Không tìm thấy trang';
export const metadata = { title: TITLE };

export default async function NotFound() {
  const { profile } = await getContext();
  return (
    <div className="space-y-6">
      <PageTitle sub="Có thể link đã cũ hoặc bị gõ sai.">{TITLE}</PageTitle>
      <DocTitle title={`${TITLE} · ${APP_NAME}`} />
      <p className="text-base text-ink">Bạn xem lại link, hoặc bấm nút bên dưới để quay về.</p>
      <div className="sm:max-w-xs">
        <Link href={profile ? homeFor(profile.role) : '/'} className={btn('primary')}>
          {profile ? 'Về trang chính' : 'Về trang chủ'}
        </Link>
      </div>
    </div>
  );
}
