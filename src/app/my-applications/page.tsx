import Link from 'next/link';
import { Alert, Badge, Empty, PageTitle, btn } from '@/components/ui';
import { ViewSwitch } from '@/components/client';
import { ItemView, JOB_HEADS, jobItem } from '@/components/views';
import { requireRole } from '@/lib/auth';
import { JOB_VIEWS } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { APPLICATION_STATUS_LABEL, APPLICATION_STATUS_TONE, fmtDate } from '@/lib/format';
import { getView } from '@/lib/view';
import type { MyApplication } from '@/lib/types';
import { ContactBox, JobCard } from '../jobs/_parts';

export const metadata = { title: 'Đơn ứng tuyển của tôi' };

const COLUMNS = Object.entries(APPLICATION_STATUS_LABEL).map(([key, label]) => ({ key, label }));

export default async function MyApplicationsPage({ searchParams }: { searchParams: Promise<{ xem?: string | string[]; mo?: string | string[] }> }) {
  const sp = await searchParams;
  const view = await getView('/my-applications', sp.xem, JOB_VIEWS);
  const { supabase } = await requireRole('worker');
  const { data, error } = await supabase.rpc('my_applications');
  const apps = (data ?? []) as MyApplication[];

  // SĐT quán chỉ lấy cho đơn đã được chọn hoặc nhận; các lượt gọi độc lập nên chạy song song.
  const contacts = await Promise.all(
    apps.map((a) => (a.status === 'shortlisted' || a.status === 'hired'
      ? supabase.rpc('get_job_contacts', { p_application: a.id })
      : null)),
  );

  const status = (a: MyApplication) => <Badge tone={APPLICATION_STATUS_TONE[a.status]}>{APPLICATION_STATUS_LABEL[a.status]}</Badge>;
  const extra = (a: MyApplication, i: number) => {
    const c = contacts[i];
    return (
      <div className="space-y-2">
        <p className="text-base text-ink-soft">Nộp ngày {fmtDate(a.created_at)}</p>
        {a.note ? <p className="whitespace-pre-line break-words text-base text-ink">&ldquo;{a.note}&rdquo;</p> : null}
        {c ? <ContactBox res={c} /> : null}
        <Link href={`/jobs/${a.job.id}`} className="inline-flex min-h-[3rem] items-center font-semibold text-brand underline underline-offset-4">Xem tin</Link>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <PageTitle sub="Tin bạn đã nộp đơn và quán trả lời ra sao.">Đơn ứng tuyển của tôi</PageTitle>
      {error ? (
        <Alert tone="red">{friendlyError(error)}</Alert>
      ) : apps.length === 0 ? (
        <>
          <Empty>Bạn chưa ứng tuyển tin nào.</Empty>
          <Link href="/jobs" className={`${btn('secondary')} sm:w-auto`}>Xem việc làm lâu dài</Link>
        </>
      ) : (
        <>
          <ViewSwitch base="/my-applications" view={view} options={JOB_VIEWS} />
          {view === 'khung' ? (
            <div className="grid gap-4 md:grid-cols-2">
              {apps.map((a, i) => <JobCard key={a.id} job={a.job} tab={status(a)} extra={extra(a, i)} />)}
            </div>
          ) : (
            // Nộp lại một tin thì có hai đơn cùng tin: khóa theo id đơn, không theo id tin.
            <ItemView view={view} heads={JOB_HEADS} columns={COLUMNS.filter((c) => apps.some((a) => a.status === c.key))}
              items={apps.map((a, i) => ({
                ...jobItem(a.job, { href: `/my-applications?xem=dong&mo=${a.id}#ca-${a.id}`, group: a.status, open: sp.mo === a.id, badges: status(a), detail: extra(a, i) }),
                id: a.id,
              }))} />
          )}
        </>
      )}
    </div>
  );
}
