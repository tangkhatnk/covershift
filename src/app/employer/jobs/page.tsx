import Link from 'next/link';
import { CirclePlus } from 'lucide-react';
import { Alert, Badge, Empty, PageTitle, btn } from '@/components/ui';
import { ViewSwitch } from '@/components/client';
import { ItemView, JOB_HEADS, jobItem } from '@/components/views';
import { requireRole } from '@/lib/auth';
import { JOB_VIEWS, type View } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { getView } from '@/lib/view';
import type { EmployerJobPost } from '@/lib/types';
import { JobCard, jobClosedBadge } from '@/app/jobs/_parts';

export const metadata = { title: 'Tin tuyển dụng của quán' };

const isOpen = (j: EmployerJobPost) => j.status === 'open' && !j.expired;
const applicants = (j: EmployerJobPost) => <p className="text-base text-ink">Chờ xem: <b>{j.applied_count}</b> · Đã chọn: <b>{j.shortlisted_count}</b></p>;
const toItem = (j: EmployerJobPost) => jobItem(j, {
  href: `/employer/jobs/${j.id}`, group: isOpen(j) ? 'mo' : 'dong',
  badges: <>{jobClosedBadge(j)}{j.applied_count ? <Badge tone="amber">{j.applied_count} đơn chờ xem</Badge> : null}</>,
});
const COLUMNS = [{ key: 'mo', label: 'Đang tuyển' }, { key: 'dong', label: 'Đã đóng hoặc hết hạn' }];

function Group({ title, jobs, view }: { title: string; jobs: EmployerJobPost[]; view: View }) {
  if (!jobs.length) return null;
  return (
    <section className="space-y-4">
      <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">{title} <span className="font-normal text-ink-soft">({jobs.length})</span></h2>
      {view !== 'khung' ? <ItemView view={view} heads={JOB_HEADS} items={jobs.map(toItem)} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((j) => <JobCard key={j.id} job={j} href={`/employer/jobs/${j.id}`} extra={applicants(j)} />)}
        </div>
      )}
    </section>
  );
}

export default async function EmployerJobsPage({ searchParams }: { searchParams: Promise<{ xem?: string | string[] }> }) {
  const view = await getView('/employer/jobs', (await searchParams).xem, JOB_VIEWS);
  const { supabase } = await requireRole('employer');
  const { data, error } = await supabase.rpc('employer_job_posts');
  const jobs = (data ?? []) as EmployerJobPost[];
  const open = jobs.filter(isOpen);
  const rest = jobs.filter((j) => !isOpen(j));

  return (
    <div className="space-y-6">
      <PageTitle sub="Để tuyển người làm đều mỗi tuần. Chỉ cần một buổi thì đăng ca.">Tin tuyển dụng</PageTitle>
      <Link href="/employer/jobs/new" className={`${btn('primary')} sm:w-auto`}>
        <CirclePlus className="h-5 w-5" aria-hidden="true" />
        Đăng tin tuyển dụng
      </Link>
      {error ? (
        <Alert tone="red">{friendlyError(error)}</Alert>
      ) : jobs.length === 0 ? (
        <Empty>Quán chưa đăng tin tuyển dụng nào.</Empty>
      ) : (
        <>
          <ViewSwitch base="/employer/jobs" view={view} options={JOB_VIEWS} />
          {view === 'cot' ? <ItemView view={view} heads={JOB_HEADS} columns={COLUMNS} items={jobs.map(toItem)} /> : (
            <>
              <Group view={view} title="Đang tuyển" jobs={open} />
              <Group view={view} title="Đã đóng hoặc hết hạn" jobs={rest} />
            </>
          )}
        </>
      )}
    </div>
  );
}
