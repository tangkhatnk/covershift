import Link from 'next/link';
import { CalendarClock, MapPin, Users, type LucideIcon } from 'lucide-react';
import { Badge, DemoPhoneNote, Tel } from '@/components/ui';
import { JobSprite } from '@/components/pixel';
import { AREA_LABEL, EMPLOYMENT_LABEL, JOB_LABEL } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { fmtDate, fmtWageRange } from '@/lib/format';
import type { JobContacts, JobPost } from '@/lib/types';

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

/** Đã đóng hoặc hết hạn thì ghi rõ; còn mở thì null. */
export function jobClosedBadge(j: Pick<JobPost, 'status' | 'expired'>) {
  if (j.status === 'closed') return <Badge tone="gray">Đã đóng</Badge>;
  if (j.expired) return <Badge tone="gray">Hết hạn</Badge>;
  return null;
}

function Fact({ Icon, children }: { Icon: LucideIcon; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-base text-ink">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );
}

/** Thẻ tóm tắt một tin tuyển dụng. `href` có thì cả thẻ là link; `extra` hiện dưới cùng. */
export function JobCard({ job, href, extra, tab }: { job: JobPost; href?: string; extra?: React.ReactNode; tab?: React.ReactNode }) {
  const body = (
    <article className={`overflow-hidden rounded-ui border border-rule bg-white transition-colors ${href ? 'hover:border-brand-deep' : ''}`}>
      <div className={`px-4 pb-4 pt-3 ${job.status === 'open' && !job.expired ? 'bg-brand text-white' : 'bg-rule text-ink'}`}>
        <div className="flex flex-wrap items-center gap-2 text-lg font-bold">
          <span>{JOB_LABEL[job.job_type]}</span>
          <Badge tone="blue">{EMPLOYMENT_LABEL[job.employment]}</Badge>
          {jobClosedBadge(job)}
          {tab}
        </div>
        <div className="mt-2 flex items-start gap-4">
          <JobSprite job={job.job_type} className="h-16 w-16 sm:h-20 sm:w-20" />
          <h2 className="min-w-0 break-words font-display text-3xl font-extrabold leading-tight">{job.title}</h2>
        </div>
      </div>
      <div className="space-y-2 p-4">
        <p className="font-num text-3xl font-extrabold leading-tight text-brand">{fmtWageRange(job)}</p>
        <Fact Icon={MapPin}><b>{job.facility_name}</b> · {AREA_LABEL[job.area]}</Fact>
        <Fact Icon={CalendarClock}>
          {job.hours_per_week} giờ/tuần{job.status === 'open' && !job.expired ? ` · nhận đơn đến ${fmtDate(job.expires_at)}` : ''}
        </Fact>
        <Fact Icon={Users}>Cần {job.openings} người · đã nhận {job.hired_count}</Fact>
        {extra ? <div>{extra}</div> : null}
      </div>
    </article>
  );
  return href ? <Link href={href} className="block rounded-ui">{body}</Link> : body;
}

/**
 * SĐT của đơn đã được chọn / nhận (kết quả get_job_contacts, hoặc lỗi của nó). Chỉ chỗ này hiện SĐT trong nhóm trang tuyển dụng.
 * SĐT quán hiện kèm dòng nhắc dữ liệu mô phỏng.
 */
export function ContactBox({ res }: { res: { data: unknown; error: { code?: string; message: string } | null } }) {
  if (res.error) return <p className="text-base text-ink-soft">{friendlyError(res.error)}</p>;
  const c = res.data as JobContacts | null;
  if (!c) return null;
  return (
    <div className="space-y-2 rounded-ui border border-rule bg-chalk p-4">
      {c.facility ? (
        <div>
          <p className="text-lg">
            Liên hệ quán: <b className="break-words">{c.facility.contact_name}</b> · <Tel phone={c.facility.phone} />
          </p>
          <DemoPhoneNote />
        </div>
      ) : null}
      {c.worker ? (
        <p className="text-lg">
          Liên hệ người ứng tuyển: <b className="break-words">{c.worker.name}</b> · <Tel phone={c.worker.phone} />
        </p>
      ) : null}
    </div>
  );
}
