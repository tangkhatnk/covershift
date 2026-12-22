import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
import { JobSprite, RoleScene } from '@/components/pixel';
import { Alert, Badge, Empty, PageTitle, btn } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { EMPLOYMENT_LABEL, JOB_LABEL, type JobType } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import type { JobPost } from '@/lib/types';
import { JobCard, one } from './_parts';

export const metadata = { title: 'Việc làm lâu dài' };

export default async function JobsPage({ searchParams }: {
  searchParams: Promise<{ viec?: string | string[]; hinh?: string | string[] }>;
}) {
  const { supabase } = await requireRole('worker');
  const sp = await searchParams;
  // Chỉ nhận giá trị hợp lệ; giá trị lạ coi như không lọc.
  const viec = Object.hasOwn(JOB_LABEL, one(sp.viec)) ? one(sp.viec) : '';
  const hinh = Object.hasOwn(EMPLOYMENT_LABEL, one(sp.hinh)) ? one(sp.hinh) : '';
  const filtering = Boolean(viec || hinh);

  // Loại việc lọc ở đây, không lọc trong RPC, để ô nào cũng đếm được số tin đang có.
  const { data, error } = await supabase.rpc('feed_job_posts', { p_job: null, p_employment: hinh || null });
  const all = (data ?? []) as JobPost[];
  const jobs = viec ? all.filter((j) => j.job_type === viec) : all;
  const href = (next: { viec?: string; hinh?: string }) => {
    const q = new URLSearchParams(Object.entries({ viec, hinh, ...next }).filter(([, v]) => v)).toString();
    return q ? `/jobs?${q}` : '/jobs';
  };

  return (
    <div className="space-y-4">
      <PageTitle sub="Việc làm đều mỗi tuần ở các quán đã xác minh. Hiện chỉ nhận người từ 18 tuổi." art={<RoleScene role="worker" />}>Việc làm lâu dài</PageTitle>

      <Link href="/my-applications" className={`${btn('secondary')} sm:w-auto`}>
        <ClipboardList className="h-5 w-5" aria-hidden="true" />
        Đơn ứng tuyển của tôi
      </Link>

      {error ? null : (
        <>
          {/* Chạm lại ô đang chọn thì bỏ lọc. */}
          <nav aria-label="Loại việc" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {(Object.keys(JOB_LABEL) as JobType[]).map((k) => {
              const n = all.filter((j) => j.job_type === k).length;
              const on = viec === k;
              return (
                <Link key={k} href={href({ viec: on ? '' : k })} aria-current={on ? 'true' : undefined}
                  className={`flex items-center gap-2 rounded-ui border-2 p-2 ${on ? 'border-brand bg-brand text-white' : 'border-rule bg-white text-ink hover:border-brand'}`}>
                  <JobSprite job={k} className={`h-12 w-12 sm:h-16 sm:w-16 ${n ? '' : 'opacity-50'}`} />
                  <span className="min-w-0 text-base leading-tight">
                    <b className="block">{JOB_LABEL[k]}</b>
                    <span className="text-sm">{n ? `${n} tin` : 'Chưa có tin'}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
          <nav aria-label="Hình thức" className="flex flex-wrap items-center gap-2">
            {[['', 'Tất cả'], ...Object.entries(EMPLOYMENT_LABEL)].map(([k, label]) => (
              <Link key={k} href={href({ hinh: k })} aria-current={hinh === k ? 'true' : undefined}
                className={`inline-flex min-h-[3rem] items-center rounded-ui border-2 px-4 text-base font-semibold ${hinh === k ? 'border-brand bg-brand text-white' : 'border-rule-strong bg-white text-ink hover:bg-brand-tint'}`}>
                {label}
              </Link>
            ))}
            {filtering ? <Link href="/jobs" className={`${btn('ghost', false)} whitespace-nowrap`}>Bỏ lọc</Link> : null}
          </nav>
        </>
      )}

      {error ? (
        // Chưa được duyệt, dưới 18 tuổi hoặc lỗi hệ thống: hiện đúng câu của database.
        <Alert tone={error.code === 'P0001' ? 'amber' : 'red'}>
          {friendlyError(error)}{' '}
          {error.code === 'P0001' ? <Link href="/profile" className="font-semibold text-brand underline underline-offset-4">Xem hồ sơ của tôi</Link> : null}
        </Alert>
      ) : jobs.length === 0 ? (
        <Empty>{filtering ? 'Không có tin nào khớp bộ lọc. Thử bỏ lọc xem sao.' : 'Hiện chưa có tin tuyển dụng nào. Bạn quay lại sau nhé.'}</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((j) => (
            <JobCard key={j.id} job={j} href={`/jobs/${j.id}`}
              tab={j.my_application ? <Badge tone="green">Bạn đã ứng tuyển</Badge> : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
