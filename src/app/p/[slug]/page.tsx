import type { Metadata } from 'next';
import { PrintButton } from '@/components/client';
import { PixelAvatar } from '@/components/pixel';
import { Portfolio } from '@/components/portfolio';
import { Alert, PageTitle } from '@/components/ui';
import { APP_NAME } from '@/lib/constants';
import { fmtPlainDate, vnDateInput } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { PublicProfile } from '@/lib/types';

export const metadata: Metadata = { title: 'Hồ sơ ca làm', robots: { index: false, follow: false } };

export default async function PublicProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_public_profile', { p_slug: slug });
  if (error) {
    return (
      <div className="space-y-4">
        <PageTitle>Hồ sơ ca làm</PageTitle>
        <Alert tone="red"><span className="text-lg">Chưa tải được hồ sơ. Vui lòng thử lại sau ít phút.</span></Alert>
      </div>
    );
  }
  const p = data as PublicProfile;

  if (!p) {
    return (
      <div className="space-y-4">
        <PageTitle>Hồ sơ ca làm</PageTitle>
        <Alert tone="gray"><span className="text-lg">Hồ sơ này không tồn tại hoặc đang tắt chia sẻ.</span></Alert>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {p.share_enabled === false ? (
        <div className="print:hidden">
          <Alert tone="amber">Hồ sơ đang tắt chia sẻ, chỉ bạn thấy trang này.</Alert>
        </div>
      ) : null}

      <article className="overflow-hidden rounded-ui border border-rule bg-white print:border-ink print:bg-white">
        <header className="bg-brand-deep px-4 py-6 text-center text-white print:border-b-2 print:border-ink print:bg-white print:text-ink">
          <PixelAvatar name={p.name} className="mb-4 h-28 w-28 border-2 border-white print:border-ink" />
          <h1 className="break-words font-display text-5xl font-extrabold leading-tight">{p.name}</h1>
          <p className="mt-2 text-base text-brand-tint print:text-ink">Hồ sơ ca làm · {APP_NAME}</p>
        </header>

        <div className="p-4 sm:p-6">
          <Portfolio stats={p} empty={<p className="text-base text-ink-soft">Chưa có ca nào được xác nhận.</p>} />

          <footer className="mt-6 space-y-2 border-t border-rule pt-4 text-base text-ink-soft">
            <p>Quán đã xác nhận các ca trên qua {APP_NAME}.</p>
            <p>Ngày in: {fmtPlainDate(vnDateInput())}</p>
          </footer>
        </div>
      </article>

      <PrintButton />
    </div>
  );
}
