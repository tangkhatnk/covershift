import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { AREA_LABEL, EMPLOYMENT_LABEL, JOB_LABEL, type View } from '@/lib/constants';
import { fmtDate, fmtMoney, fmtTime, fmtWageRange, shiftState, vnDateInput } from '@/lib/format';
import type { JobPost, Shift } from '@/lib/types';
import { JobSprite } from './pixel';
import { Badge, DayRuler, StateBadge } from './ui';

// Các kiểu xem gọn cho danh sách dài. `khung` là thẻ đầy đủ do từng trang tự vẽ; bốn kiểu còn lại vẽ ở đây từ cùng một `Item`.

export type Item = {
  id: string;
  /** Bấm vào thì tới đâu. Khi có `detail`, kiểu Dòng / Cột / Theo giờ bung tại chỗ, chỉ Bảng dùng `href`. */
  href: string;
  media: ReactNode;
  /** Chữ số nổi bật đứng đầu (giờ ca, mức lương). */
  lead?: ReactNode;
  title: ReactNode;
  sub: ReactNode;
  badges?: ReactNode;
  /** Ô của kiểu Bảng, theo thứ tự `heads`. */
  cells: ReactNode[];
  /** Khóa cột của kiểu Cột. */
  group?: string;
  time?: { starts: string; ends: string; bar: string };
  detail?: ReactNode;
  open?: boolean;
};

const hover = 'transition-colors hover:bg-brand-tint';

function Wrap({ it, className, children }: { it: Item; className: string; children: ReactNode }) {
  if (!it.detail) return <Link href={it.href} className={`block ${hover} ${className}`}>{children}</Link>;
  return (
    <details className="group/row" open={it.open}>
      <summary className={`flex cursor-pointer items-center gap-2 ${hover} ${className}`}>
        <div className="min-w-0 flex-1">{children}</div>
        <ChevronDown className="h-5 w-5 shrink-0 text-brand transition-transform group-open/row:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-rule p-4">{it.detail}</div>
    </details>
  );
}

function Head({ it, wide = false }: { it: Item; wide?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      {it.media}
      <div className={`min-w-0 flex-1 ${wide ? '[@container(min-width:760px)]:flex [@container(min-width:760px)]:items-center [@container(min-width:760px)]:justify-between [@container(min-width:760px)]:gap-4' : ''}`}>
        <div className="min-w-0">
          <p className="break-words text-lg font-bold leading-tight text-ink">
            {it.lead ? <span className="tabular mr-2 whitespace-nowrap font-num text-2xl font-extrabold">{it.lead}</span> : null}
            {it.title}
          </p>
          <p className="break-words text-base text-ink-soft">{it.sub}</p>
        </div>
        {it.badges ? <div className={`mt-2 flex flex-wrap gap-2 ${wide ? '[@container(min-width:760px)]:mt-0 [@container(min-width:760px)]:shrink-0 [@container(min-width:760px)]:justify-end' : ''}`}>{it.badges}</div> : null}
      </div>
    </div>
  );
}

const box = 'overflow-hidden rounded-ui border border-rule bg-white';

function Rows({ items, selected, className = '' }: { items: Item[]; selected?: string | null; className?: string }) {
  return (
    <ul className={`divide-y divide-rule [container-type:inline-size] ${box} ${className}`}>
      {items.map((it) => (
        <li key={it.id} id={`ca-${it.id}`} className={it.id === selected ? 'bg-accent-tint' : ''}><Wrap it={it} className="p-2"><Head it={it} wide /></Wrap></li>
      ))}
    </ul>
  );
}

/** Mỗi ngày một khối; các ca xếp trên cùng trục 0h–24h nên thấy ngay ca nào trùng giờ. */
function ByHour({ items, selected }: { items: Item[]; selected?: string | null }) {
  const days = new Map<string, Item[]>();
  for (const it of items) {
    if (!it.time) continue;
    const day = vnDateInput(it.time.starts);
    days.set(day, [...(days.get(day) ?? []), it]);
  }
  return (
    <div className="space-y-6 [container-type:inline-size]">
      {[...days.values()].map((list) => (
        <section key={list[0].id} className={box}>
          <h3 className="bg-brand-tint px-4 py-2 text-lg font-bold text-ink">{fmtDate(list[0].time!.starts)} · {list.length} ca</h3>
          <ul className="divide-y divide-rule">
            {[...list].sort((a, b) => a.time!.starts.localeCompare(b.time!.starts)).map((it, i) => (
              <li key={it.id} id={`ca-${it.id}`} className={it.id === selected ? 'bg-accent-tint' : ''}>
                <Wrap it={it} className="p-2">
                  <div className="grid items-center gap-2 [@container(min-width:760px)]:grid-cols-[22rem_minmax(0,1fr)] [@container(min-width:760px)]:gap-4">
                    <Head it={it} />
                    <DayRuler starts={it.time!.starts} ends={it.time!.ends} bar={it.time!.bar} ticks={i === list.length - 1} />
                  </div>
                </Wrap>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Danh sách theo kiểu xem đã chọn (mọi kiểu trừ `khung`). Bảng cần bề ngang (menu bên đã chiếm 15rem) nên dưới `xl` tự thành Dòng. */
export function ItemView({ view, items, heads, columns = [], selected }: {
  view: View; items: Item[]; heads: string[]; columns?: { key: string; label: string }[]; selected?: string | null;
}) {
  if (view === 'gio') return <ByHour items={items} selected={selected} />;
  if (view === 'cot') {
    return (
      <div className="grid items-start gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
        {columns.map((c) => {
          const list = items.filter((it) => it.group === c.key);
          return (
            <section key={c.key} className={box}>
              <h3 className="flex items-baseline justify-between gap-2 bg-brand-tint px-4 py-2 text-lg font-bold text-ink">
                {c.label}<span className="tabular font-num text-2xl font-extrabold">{list.length}</span>
              </h3>
              {list.length ? (
                <ul className="divide-y divide-rule lg:max-h-[70vh] lg:overflow-y-auto">
                  {list.map((it) => (
                    <li key={it.id} id={`ca-${it.id}`}>
                      <Wrap it={it} className="p-4">
                        {it.lead ? <p className="tabular font-num text-2xl font-extrabold leading-tight text-ink">{it.lead}</p> : null}
                        <p className="break-words text-lg font-bold leading-tight text-ink">{it.title}</p>
                        <p className="break-words text-base text-ink-soft">{it.sub}</p>
                        {it.badges ? <div className="mt-2 flex flex-wrap gap-2">{it.badges}</div> : null}
                      </Wrap>
                    </li>
                  ))}
                </ul>
              ) : <p className="p-4 text-base text-ink-soft">Không có.</p>}
            </section>
          );
        })}
      </div>
    );
  }
  if (view === 'bang') {
    return (
      <>
        <Rows items={items} className="xl:hidden" />
        <div className={`hidden xl:block ${box}`}>
          <table className="w-full text-left text-base text-ink">
            <thead className="bg-brand-tint">
              <tr>{heads.map((h) => <th key={h} scope="col" className="p-2 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {items.map((it) => (
                <tr key={it.id} className={hover}>
                  <th scope="row" className="p-2 font-normal">
                    <Link href={it.href} className="flex min-h-[3rem] items-center gap-2 font-semibold text-brand underline underline-offset-4">{it.media}<span className="min-w-0 break-words">{it.title}</span></Link>
                  </th>
                  {it.cells.map((c, i) => <td key={i} className="p-2">{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }
  return <Rows items={items} selected={selected} />;
}

export const SHIFT_HEADS = ['Việc', 'Quán', 'Ngày', 'Giờ', 'Lương/giờ', 'Người chính', 'Trạng thái'];
/** Một ca thành một `Item`. `badges` thay cho huy hiệu trạng thái mặc định; `short`: còn thiếu người chính, tô đỏ. */
export function shiftItem(s: Shift, o: { href: string; now?: number; badges?: ReactNode; short?: boolean } & Pick<Item, 'group' | 'detail' | 'open'>): Item {
  const state = shiftState(s, o.now);
  const urgent = o.short || (s.urgent && (state === 'open' || state === 'filled'));
  const badges = o.badges ?? <><StateBadge state={state} />{s.urgent && urgent ? <Badge tone="red">GẤP</Badge> : null}</>;
  const hours = `${fmtTime(s.starts_at)}–${fmtTime(s.ends_at)}`;
  return {
    id: s.id, href: o.href, group: o.group, detail: o.detail, open: o.open, badges,
    media: <JobSprite job={s.job_type} />,
    lead: hours,
    title: JOB_LABEL[s.job_type],
    sub: <>{s.facility_name} · {fmtDate(s.starts_at)} · {fmtMoney(s.hourly_wage)}/giờ</>,
    cells: [s.facility_name, fmtDate(s.starts_at), <span key="h" className="tabular whitespace-nowrap font-num text-xl font-bold">{hours}</span>,
      fmtMoney(s.hourly_wage), `${s.primary_count}/${s.headcount}`, <div key="b" className="flex flex-wrap gap-2">{badges}</div>],
    // Cùng nghĩa màu với `ShiftSlab`: đỏ là gấp hoặc thiếu người, xanh lá đang làm, vàng chờ xác nhận, xám đã qua.
    time: {
      starts: s.starts_at, ends: s.ends_at,
      bar: urgent ? 'bg-danger' : state === 'in_progress' ? 'bg-ok' : state === 'awaiting_confirm' ? 'bg-accent' : state === 'open' || state === 'filled' ? 'bg-brand' : 'bg-rule-strong',
    },
  };
}

export const JOB_HEADS = ['Tin', 'Quán', 'Khu vực', 'Lương', 'Giờ/tuần', 'Đã nhận', 'Hình thức'];
export const JOB_COLUMNS = Object.entries(JOB_LABEL).map(([key, label]) => ({ key, label }));
/** Một tin tuyển dụng thành một `Item`; mặc định kiểu Cột chia theo loại việc. */
export function jobItem(j: JobPost, o: { href: string; badges?: ReactNode } & Pick<Item, 'group' | 'detail' | 'open'>): Item {
  const kind = <Badge tone="blue">{EMPLOYMENT_LABEL[j.employment]}</Badge>;
  return {
    id: j.id, href: o.href, group: o.group ?? j.job_type, detail: o.detail, open: o.open,
    media: <JobSprite job={j.job_type} />,
    title: j.title,
    sub: <>{j.facility_name} · {AREA_LABEL[j.area]} · <b className="text-brand">{fmtWageRange(j)}</b></>,
    badges: <>{kind}{o.badges}</>,
    cells: [j.facility_name, AREA_LABEL[j.area], <b key="w">{fmtWageRange(j)}</b>, j.hours_per_week, `${j.hired_count}/${j.openings}`, <div key="b" className="flex flex-wrap gap-2">{kind}{o.badges}</div>],
  };
}
