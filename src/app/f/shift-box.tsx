import Link from 'next/link';
import { Badge, DayRuler, SlotStrip } from '@/components/ui';
import { JOB_LABEL } from '@/lib/constants';
import { fmtDate, fmtMoney, fmtTime, hoursBetween } from '@/lib/format';
import type { PublicShiftCard } from '@/lib/types';

/** Thẻ ca công khai (/f và /s): không SĐT, không danh sách người nhận. `href` có thì cả thẻ là link. `hero`: giờ ca và ô cửa làm hình chính (/s). */
export function PublicShiftBox({ shift: s, href, hero = false }: { shift: PublicShiftCard; href?: string; hero?: boolean }) {
  const body = (
    <article className={`overflow-hidden rounded-ui border bg-white transition-colors ${s.urgent ? 'border-danger' : 'border-rule'} ${href ? 'hover:border-brand' : ''}`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-rule bg-brand-tint px-4 py-2">
        {s.urgent ? <Badge tone="red">GẤP</Badge> : null}
        <span className="text-base font-bold text-ink">{JOB_LABEL[s.job_type]}</span>
        <Badge tone={s.adults_only ? 'amber' : 'green'}>{s.adults_only ? 'Chỉ từ 18 tuổi' : 'Hợp với người dưới 18'}</Badge>
      </div>
      <div className={hero ? 'space-y-4 p-4' : 'space-y-2 p-4'}>
        <div>
          <p className={`text-ink-soft ${hero ? 'text-lg' : 'text-base'}`}>{fmtDate(s.starts_at)}</p>
          <p className={`tabular font-num font-bold leading-tight text-ink ${hero ? 'text-5xl sm:text-6xl' : 'text-4xl'}`}>{fmtTime(s.starts_at)}–{fmtTime(s.ends_at)}</p>
          <div className="mt-2"><DayRuler starts={s.starts_at} ends={s.ends_at} /></div>
        </div>
        <p className={`font-semibold text-brand ${hero ? 'text-xl' : 'text-lg'}`}>
          {fmtMoney(s.hourly_wage)}/giờ <span className="font-normal text-ink-soft">· {hoursBetween(s.starts_at, s.ends_at)} giờ</span>
        </p>
        <div className={hero ? 'border-t border-rule pt-4' : ''}>
          <SlotStrip headcount={s.headcount} primary={s.headcount - s.primary_left} backup={s.backup_open ? 0 : 1} />
        </div>
      </div>
    </article>
  );
  return href ? <Link href={href} className="block rounded-ui">{body}</Link> : body;
}
