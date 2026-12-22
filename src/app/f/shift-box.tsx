import Link from 'next/link';
import { Badge, DayRuler, ShiftSlab, SlotStrip } from '@/components/ui';
import { JOB_LABEL } from '@/lib/constants';
import { fmtDate, hoursBetween } from '@/lib/format';
import type { PublicShiftCard } from '@/lib/types';

/** Thẻ ca công khai (/f và /s): không SĐT, không danh sách người nhận. `href` có thì cả thẻ là link. `hero`: trang /s đã có loại việc ở dải đầu nên thẻ không lặp lại. */
export function PublicShiftBox({ shift: s, href, hero = false }: { shift: PublicShiftCard; href?: string; hero?: boolean }) {
  const body = (
    <article className={`overflow-hidden rounded-ui border border-rule bg-white transition-colors ${href ? 'hover:border-brand-deep' : ''}`}>
      <ShiftSlab
        tone={s.urgent ? 'urgent' : 'open'}
        starts={s.starts_at} ends={s.ends_at} wage={s.hourly_wage}
        date={<>{fmtDate(s.starts_at)} · {hoursBetween(s.starts_at, s.ends_at)} giờ</>}
        top={
          <>
            {hero ? null : <span>{JOB_LABEL[s.job_type]}</span>}
            {s.urgent ? <Badge tone="red">GẤP</Badge> : null}
            <Badge tone={s.adults_only ? 'amber' : 'green'}>{s.adults_only ? 'Chỉ từ 18 tuổi' : 'Hợp với người dưới 18'}</Badge>
          </>
        }
      />
      <div className="space-y-4 p-4">
        <DayRuler starts={s.starts_at} ends={s.ends_at} />
        <SlotStrip headcount={s.headcount} primary={s.headcount - s.primary_left} backup={s.backup_open ? 0 : 1} />
      </div>
    </article>
  );
  return href ? <Link href={href} className="block rounded-ui">{body}</Link> : body;
}
