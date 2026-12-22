import type { ReactNode } from 'react';
import { CircleCheck, Clock } from 'lucide-react';
import { Badge, Stars } from '@/components/ui';
import { JOB_LABEL } from '@/lib/constants';
import { fmtPlainDate, hoursBetween, vnDateInput } from '@/lib/format';
import type { MyShift, WorkerStats } from '@/lib/types';

// Thân portfolio của người làm, dùng chung cho `/profile` (chính chủ) và `/p/[slug]` (trang chia sẻ, có bản in).
// Chỉ nhận dữ liệu của `get_public_profile`: không SĐT, ngày sinh, trường lớp.

const h2 = 'break-after-avoid font-display text-2xl font-extrabold leading-tight text-ink';

function Stat({ label, value, extra }: { label: string; value: string; extra?: ReactNode }) {
  return (
    <div className="flex flex-col-reverse justify-end bg-white p-4">
      <dt className="text-base text-ink-soft">{label}</dt>
      <dd>
        <span className="tabular block font-num text-4xl font-extrabold leading-tight text-ink sm:text-6xl sm:leading-tight">{value}</span>
        {extra}
      </dd>
    </div>
  );
}

/** Một ca: ngày khổ lớn bên trái, quán và nhận xét bên phải. */
function Entry({ date, place, children }: { date: string; place: string; children: ReactNode }) {
  const d = fmtPlainDate(date);
  return (
    <li className="grid gap-x-6 gap-y-2 py-6 break-inside-avoid sm:grid-cols-[6rem_minmax(0,1fr)]">
      <p className="text-base text-ink-soft">
        <span className="tabular font-num text-3xl font-extrabold leading-tight text-ink sm:block">{d.slice(0, 5)}</span>{' '}
        {d.slice(6)}
      </p>
      <div className="min-w-0 space-y-2">
        <h3 className="break-words text-lg font-bold text-ink">{place}</h3>
        {children}
      </div>
    </li>
  );
}

/** `pending`: ca đã làm nhưng quán chưa xác nhận; chỉ truyền ở `/profile`, trang chia sẻ không có. */
export function Portfolio({ stats, pending = [], empty }: { stats: WorkerStats; pending?: MyShift[]; empty: ReactNode }) {
  const reviews = stats.reviews ?? [];
  const jobs = (stats.job_types ?? []).map((j) => ({ j, n: reviews.filter((r) => r.job_type === j).length }));
  return (
    <div className="space-y-8 [container-type:inline-size]">
      {stats.confirmed_shifts > 0 ? (
        <>
          {/* 4 cột theo bề rộng khung chứa, không theo màn hình: "100%" cỡ 6xl cần ô rộng cỡ 190px. */}
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-ui border border-rule bg-rule [@container(min-width:760px)]:grid-cols-4 print:grid-cols-4">
            <Stat label="Ca đã xác nhận" value={String(stats.confirmed_shifts)} />
            <Stat label="Tổng số giờ" value={String(stats.total_hours)} />
            <Stat label="Điểm trung bình" value={stats.avg_rating != null ? `${stats.avg_rating}/5` : '—'} extra={<Stars value={stats.avg_rating} />} />
            <Stat label="Đúng giờ" value={stats.on_time_rate != null ? `${stats.on_time_rate}%` : '—'} />
          </dl>
          <section className="break-inside-avoid">
            <h2 className={h2}>Việc đã làm</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {jobs.map(({ j, n }) => <li key={j}><Badge tone="blue">{JOB_LABEL[j] ?? j} · {n} ca</Badge></li>)}
            </ul>
          </section>
        </>
      ) : empty}

      {reviews.length || pending.length ? (
        <section>
          <h2 className={h2}>Các ca đã làm</h2>
          <ul className="mt-2 divide-y divide-rule">
            {pending.map((x) => (
              <Entry key={x.id} date={vnDateInput(x.starts_at)} place={x.facility_name}>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-ink">
                  <span>{JOB_LABEL[x.job_type]} · {hoursBetween(x.starts_at, x.ends_at)} giờ</span>
                  <Badge icon={<Clock className="h-4 w-4 shrink-0" aria-hidden="true" />}>Chờ quán xác nhận</Badge>
                </p>
                <p className="text-base text-ink-soft">Quán xác nhận xong thì ca này mới được tính. Hiện chỉ mình bạn thấy.</p>
              </Entry>
            ))}
            {reviews.map((r, i) => (
              <Entry key={i} date={r.date} place={r.facility_name}>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-ink">
                  <span>{JOB_LABEL[r.job_type] ?? r.job_type}</span>
                  <Stars value={r.rating} />
                  {r.on_time ? (
                    <Badge tone="green" icon={<CircleCheck className="h-4 w-4 shrink-0" aria-hidden="true" />}>Đúng giờ</Badge>
                  ) : (
                    <Badge tone="amber" icon={<Clock className="h-4 w-4 shrink-0" aria-hidden="true" />}>Trễ</Badge>
                  )}
                </p>
                {r.comment ? <blockquote className="break-words text-lg text-ink">“{r.comment}”</blockquote> : null}
              </Entry>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
