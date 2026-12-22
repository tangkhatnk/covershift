import Link from 'next/link';
import { adminCloseJobPost } from '@/app/actions';
import { ActionForm, SubmitButton, ViewSwitch } from '@/components/client';
import { Alert, Empty, Field, PageTitle, btn, inputCls } from '@/components/ui';
import { ItemView, JOB_HEADS, jobItem } from '@/components/views';
import { requireRole } from '@/lib/auth';
import { JOB_VIEWS } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { getView } from '@/lib/view';
import type { EmployerJobPost } from '@/lib/types';
import { JobCard, jobClosedBadge } from '@/app/jobs/_parts';

export const metadata = { title: 'Tin tuyển dụng' };

const COLUMNS = [{ key: 'open', label: 'Đang mở' }, { key: 'closed', label: 'Đã đóng' }];

export default async function AdminJobsPage({ searchParams }: { searchParams: Promise<{ xem?: string | string[]; mo?: string | string[] }> }) {
  const sp = await searchParams;
  const view = await getView('/admin/jobs', sp.xem, JOB_VIEWS);
  // Admin: employer_job_posts() trả mọi tin của mọi cơ sở.
  const { supabase } = await requireRole('admin');
  const { data, error } = await supabase.rpc('employer_job_posts');
  const jobs = (data ?? []) as EmployerJobPost[];
  const open = jobs.filter((j) => j.status === 'open');
  const closed = jobs.filter((j) => j.status !== 'open');

  const manage = (j: EmployerJobPost) => (
        <div className="space-y-4">
          <p className="text-base text-ink">Chờ xem: <b>{j.applied_count}</b> · Đã chọn: <b>{j.shortlisted_count}</b></p>
          <Link href={`/employer/jobs/${j.id}`} className={`${btn('secondary')}`}>Xem người ứng tuyển</Link>
          {j.status === 'open' ? (
            <ActionForm action={adminCloseJobPost}>
              <input type="hidden" name="job_id" value={j.id} />
              <Field label="Lý do đóng tin" hint="Ghi vào nhật ký. Ví dụ: tin có dấu hiệu thu phí.">
                <input name="reason" required maxLength={300} className={inputCls} />
              </Field>
              <SubmitButton variant="danger" confirm="Đóng tin này? Đóng rồi không mở lại được.">Đóng tin</SubmitButton>
            </ActionForm>
          ) : null}
        </div>
  );
  const card = (j: EmployerJobPost) => <JobCard key={j.id} job={j} extra={manage(j)} />;
  const items = (list: EmployerJobPost[]) => list.map((j) => jobItem(j, {
    href: `/admin/jobs?xem=dong&mo=${j.id}#ca-${j.id}`, group: j.status, open: sp.mo === j.id, badges: jobClosedBadge(j), detail: manage(j),
  }));
  const show = (list: EmployerJobPost[]) => view === 'khung'
    ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map(card)}</div>
    : <ItemView view={view} heads={JOB_HEADS} items={items(list)} />;

  return (
    <div className="space-y-6">
      <PageTitle sub="Tin của tất cả cơ sở. Thấy dấu hiệu vi phạm thì đóng tin.">Tin tuyển dụng</PageTitle>
      {error ? (
        <Alert tone="red">{friendlyError(error)}</Alert>
      ) : jobs.length === 0 ? (
        <Empty>Chưa có tin tuyển dụng nào.</Empty>
      ) : (
        <>
          <ViewSwitch base="/admin/jobs" view={view} options={JOB_VIEWS} />
          {view === 'cot' ? <ItemView view={view} heads={JOB_HEADS} columns={COLUMNS} items={items(jobs)} /> : null}
          {open.length && view !== 'cot' ? (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Đang mở <span className="font-normal text-ink-soft">({open.length})</span></h2>
              {show(open)}
            </section>
          ) : null}
          {closed.length && view !== 'cot' ? (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Đã đóng <span className="font-normal text-ink-soft">({closed.length})</span></h2>
              {show(closed)}
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
