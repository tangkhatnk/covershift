import Link from 'next/link';
import type { ReactNode, Ref } from 'react';
import {
  Ban, ChevronDown, ChevronLeft, CircleAlert, CircleCheck, CirclePlay, DoorClosed, DoorOpen, Hourglass, Info, OctagonAlert, Phone, Star, TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import { AREA_LABEL, DEMO_PHONE_NOTE, JOB_LABEL } from '@/lib/constants';
import {
  fmtDate, fmtDateRel, fmtMoney, fmtTime, hoursBetween, shiftState, SHIFT_STATE_LABEL, SHIFT_STATE_TONE, vnHours, type ShiftState,
} from '@/lib/format';
import type { Shift } from '@/lib/types';

// Thành phần giao diện dùng chung ("Thời khóa biểu"). Chữ to, nút cao tối thiểu 3rem cho người lớn tuổi.
// Khoảng cách luôn là bội của 0.5rem. Không đổ bóng, không viền trái màu. Hình đặc trưng: thước giờ (`DayRuler`) và ô ly (`SlotStrip`).

export type BtnVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
const BTN: Record<BtnVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-deep active:bg-brand-deep',
  secondary: 'border-2 border-brand bg-white text-brand hover:bg-brand-tint',
  danger: 'bg-danger text-white hover:brightness-90',
  ghost: 'text-brand underline underline-offset-4 hover:bg-brand-tint',
};
/** className cho nút / link dạng nút. `full` = rộng hết khung (mặc định). */
export function btn(variant: BtnVariant = 'primary', full = true) {
  // Nhấn nút co nhẹ 0.97 trong 120ms (bỏ khi giảm chuyển động hoặc nút bị khóa); liệt kê thuộc tính, không `transition: all`.
  return `inline-flex min-h-[3rem] items-center justify-center gap-2 rounded-ui px-6 py-2 text-lg font-semibold transition-[color,background-color,border-color,opacity,transform,filter] duration-[120ms] motion-safe:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
    full ? 'w-full' : ''
  } ${BTN[variant]}`;
}

// Không đặt focus:outline-none: vòng focus 3px toàn cục (globals.css) phải hiện thật.
export const inputCls =
  'block w-full min-h-[3rem] rounded-ui border-2 border-rule-strong bg-white px-4 py-2 text-lg text-ink placeholder:text-ink-soft/80 focus:border-brand';

// Dải tiêu đề tràn mép, nối liền thanh trên: màu theo vai (`.title-band` trong globals.css). Âm lề trên để nuốt phần đệm của <main>.
const BAND = 'title-band -mt-6 mb-6 pb-6 pt-4 lg:-mt-8 lg:mb-8 lg:pb-10 lg:pt-10';

/**
 * Tiêu đề trang: chữ Bricolage khổ lớn trên dải màu của vai đang dùng (người làm tím, chủ quán vàng, còn lại mực đậm).
 * Phải là phần tử ĐẦU TIÊN của trang. `back`: link quay lại nằm trong dải. `stat`: một con số thật của trang (vd. số ca).
 * `avatar`: hình đại diện đứng trước tên. `art`: cảnh minh họa ở góc phải; dưới `xl` thì nhỏ, sát mép phải, bỏ thẻ ca bay; `sub` chừa chỗ nên xuống thêm dòng.
 * Chiều cao ổn định theo số dòng chữ phụ; `SKELETON_TITLE` bên dưới khớp với nó.
 */
export function PageTitle({ children, sub, back, stat, avatar, art }: {
  children: ReactNode; sub?: ReactNode; back?: { href: string; label: string }; stat?: { n: number; label: string };
  avatar?: ReactNode; art?: ReactNode;
}) {
  return (
    <div className={`${BAND} ${art ? 'relative xl:pr-72' : ''}`}>
      {art ? <div className="absolute -right-4 bottom-0 w-[34vw] max-w-[9rem] max-xl:[&_[data-part=card]]:hidden xl:right-0 xl:w-60 xl:max-w-none">{art}</div> : null}
      {back ? (
        <Link href={back.href} className="inline-flex min-h-[3rem] items-center gap-2 rounded-ui font-semibold underline underline-offset-4">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex items-end justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4 lg:gap-6">
          {avatar}
          <h1 className="min-w-0 break-words font-display text-[2.5rem] font-extrabold leading-[1.15] lg:text-[4rem]">{children}</h1>
        </div>
        {stat ? (
          <p className="shrink-0 whitespace-nowrap text-base font-semibold lg:text-xl">
            <span className="tabular mr-2 font-num text-[2.5rem] font-extrabold leading-[1.15] lg:text-[4rem]">{stat.n}</span>
            {stat.label}
          </p>
        ) : null}
      </div>
      {sub ? <p className={`band-sub mt-2 max-w-[42rem] text-base lg:text-lg ${art ? 'pr-32 xl:pr-0' : ''}`}>{sub}</p> : null}
    </div>
  );
}

/**
 * Mô-đun chữ nhật viền hairline. `tab` (tùy chọn) là dải đầu chứa DỮ LIỆU THẬT của mô-đun
 * (trạng thái, loại việc...), không phải nhãn trang trí. `head`: khối đầu tự vẽ sát mép, dùng cho `ShiftSlab`.
 */
export function Card({ children, className = '', tab, head }: { children: ReactNode; className?: string; tab?: ReactNode; head?: ReactNode }) {
  if (tab || head) {
    return (
      <section className={`overflow-hidden rounded-ui border border-rule bg-white ${className}`}>
        {head ?? <div className="flex flex-wrap items-center gap-2 border-b border-rule bg-brand-tint px-4 py-2">{tab}</div>}
        <div className="p-4">{children}</div>
      </section>
    );
  }
  return <section className={`rounded-ui border border-rule bg-white p-4 ${className}`}>{children}</section>;
}

// 0, 1, 2 dòng chữ phụ (khớp `PageTitle`: h1 một dòng 2.875rem ở điện thoại, 4.6rem từ `lg`; mỗi dòng phụ 1.5rem (`lg` 1.75rem) + mt-2).
// 2 dòng chỉ ở điện thoại; từ `sm` coi như 1 dòng.
const SKELETON_TITLE = [
  'h-[2.875rem] lg:h-[4.6rem]', 'h-[4.875rem] lg:h-[6.85rem]', 'h-[6.375rem] sm:h-[4.875rem] lg:h-[6.85rem]',
  'h-[9.25rem] sm:h-[4.875rem] lg:h-[6.85rem]', // ở điện thoại tiêu đề và chữ phụ đều 2 dòng
  'h-[6.375rem] lg:h-[8.6rem]', // có `art`
  'h-[9.25rem] sm:h-[7rem] lg:h-[10.25rem]', // có `avatar`
] as const;

/**
 * Khung chờ cho `loading.tsx`. Mỗi khối có chiều cao xấp xỉ khối thật cùng vị trí (đo theo `PageTitle`, bộ lọc,
 * `ShiftCard`...) để khi dữ liệu về nội dung không nhảy (CLS); cả khung cao tối thiểu một màn hình nên chân trang
 * không chui vào tầm nhìn rồi bị đẩy xuống. Cấu hình theo trang thật, không có khối thừa "để dành".
 * - `gap`: `space-y-4` hay `space-y-6` của trang thật. `lead`: `back` = link quay lại trong dải tiêu đề, `refresh` = dòng LiveRefresh dưới dải.
 * - `sub`: dáng dải tiêu đề, theo thứ tự trong `SKELETON_TITLE`. `action`: nút chính to. `form`: ô lọc. `filter`: thanh "Bộ lọc" thu gọn, hàng chip ngày và (điện thoại) thanh Danh sách/Bản đồ của /shifts. `map`: bản đồ.
 * - `boxes`: chiều cao (lớp Tailwind) của từng mô-đun; `side`: mô-đun cột phải từ `lg` (xếp dưới cùng trên điện thoại).
 *   `equal`: từ `lg` hai cột bằng nhau thay vì cột phải rộng `20rem` (khớp `/shifts/[id]`); chiều cao riêng cho `lg` viết thêm `lg:h-...` vào lớp của khối.
 * Nhấp nháy từng khối chờ, không nhấp nháy dải màu; chỉ khi người dùng không chọn giảm chuyển động.
 */
export function PageSkeleton({ gap = 4, lead, sub = 1, action = false, form = false, filter = false, map = false, boxes = [], side, equal = false }: {
  gap?: 4 | 6; lead?: 'back' | 'refresh'; sub?: 0 | 1 | 2 | 3 | 4 | 5; action?: boolean; form?: boolean; filter?: boolean; map?: boolean; boxes?: string[]; side?: string; equal?: boolean;
}) {
  const box = (h: string, key: string | number) => (
    <div key={key} className={`${h} space-y-4 rounded-ui border border-rule bg-white p-4`}>
      <div className="h-6 w-2/3 rounded-ui bg-chalk" />
      <div className="h-4 w-1/2 rounded-ui bg-chalk" />
      <div className="h-4 w-1/3 rounded-ui bg-chalk" />
    </div>
  );
  const left = boxes.map((h, i) => box(h, i));
  const space = gap === 6 ? 'space-y-6' : 'space-y-4';
  return (
    <div role="status" aria-busy="true" className="min-h-dvh">
      <span className="sr-only">Đang tải…</span>
      <div aria-hidden="true" className={space}>
        <div className={BAND}>
          {lead === 'back' ? <div className="h-12" /> : null}
          <div className={`${SKELETON_TITLE[sub]} motion-safe:animate-pulse`}>
            <div className="h-10 w-2/3 rounded-ui bg-current opacity-20 lg:h-16" />
          </div>
        </div>
        {/* `!`: thắng hiệu ứng vào trang (`.title-band ~ *`), để khung chờ hiện ngay. */}
        <div className={`${space} motion-safe:!animate-pulse`}>
        {lead === 'refresh' ? <div className="h-12 rounded-ui bg-white" /> : null}
        {action ? <div className="h-[3.75rem] w-full rounded-ui bg-brand-tint sm:w-56" /> : null}
        {form ? <div className="h-[17rem] rounded-ui border border-rule bg-white lg:h-28" /> : null}
        {filter ? (
          <>
            <div className="h-14 rounded-ui border border-rule bg-white" />
            <div className="h-12 w-60 rounded-ui bg-white" />
            <div className="h-14 rounded-ui border-2 border-brand-tint bg-white lg:hidden" />
          </>
        ) : null}
        {map ? <div className="h-72 rounded-ui border border-rule bg-chalk lg:h-96" /> : null}
        {side ? (
          <div className={`grid gap-4 lg:items-start ${equal ? 'lg:grid-cols-2' : 'lg:grid-cols-[minmax(0,1fr)_20rem]'}`}>
            <div className="space-y-4">{left}</div>
            {box(side, 'side')}
          </div>
        ) : left}
        </div>
      </div>
    </div>
  );
}

export type Tone = 'green' | 'amber' | 'red' | 'gray' | 'blue';
const TONE: Record<Tone, string> = {
  green: 'bg-ok-tint text-ok',
  amber: 'bg-accent text-ink', // tô dạ quang: chữ mực trên nền dạ quang (13:1)
  red: 'bg-danger-tint text-danger',
  gray: 'border border-rule bg-chalk text-ink-soft',
  blue: 'bg-info-tint text-info',
};
export function Badge({ tone = 'gray', icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span className={`inline-flex min-h-[2rem] items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold ${TONE[tone]}`}>
      {icon}
      {children}
    </span>
  );
}

// Từ điển trạng thái ca: mỗi trạng thái một icon + chữ + màu (nhãn và màu lấy từ format.ts).
const STATE_ICON: Record<ShiftState, LucideIcon> = {
  open: DoorOpen,
  filled: DoorClosed,
  in_progress: CirclePlay,
  awaiting_confirm: Hourglass,
  expired: TriangleAlert,
  unfilled: CircleAlert,
  confirmed: CircleCheck,
  cancelled: Ban,
};
export function StateBadge({ state }: { state: ShiftState }) {
  const Icon = STATE_ICON[state];
  return (
    <Badge tone={SHIFT_STATE_TONE[state]} icon={<Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}>
      {SHIFT_STATE_LABEL[state]}
    </Badge>
  );
}

const ALERT: Record<Tone, { box: string; icon: string; Icon: LucideIcon }> = {
  green: { box: 'border-ok bg-ok-tint', icon: 'text-ok', Icon: CircleCheck },
  amber: { box: 'border-rule-strong bg-accent-tint', icon: 'text-ink', Icon: TriangleAlert },
  red: { box: 'border-danger bg-danger-tint', icon: 'text-danger', Icon: OctagonAlert },
  gray: { box: 'border-rule-strong bg-white', icon: 'text-ink-soft', Icon: Info },
  blue: { box: 'border-info bg-info-tint', icon: 'text-info', Icon: Info },
};
/** Thông báo: nền nhạt + viền 1px + icon + chữ. Lỗi (tông đỏ) là `role="alert"`, còn lại `role="status"`. */
export function Alert({ tone = 'blue', role, ref, className = '', children }: {
  tone?: Tone; role?: 'alert' | 'status'; ref?: Ref<HTMLDivElement>; className?: string; children: ReactNode;
}) {
  const { box, icon, Icon } = ALERT[tone];
  return (
    <div ref={ref} role={role ?? (tone === 'red' ? 'alert' : 'status')}
      className={`flex gap-2 rounded-ui border px-4 py-2 text-base text-ink ${box} ${className}`}>
      <Icon className={`h-6 w-6 shrink-0 ${icon}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Nhãn + ô nhập. Bọc input/select/textarea bên trong. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-base font-semibold text-ink">{label}</span>
      {children}
      {hint ? <span className="mt-2 block text-sm text-ink-soft">{hint}</span> : null}
    </label>
  );
}

/** Ô tick to, dễ bấm. Hàng được chọn đổi nền và viền, không chỉ dựa vào dấu tick. */
export function Check({ name, value, defaultChecked, required, children }: {
  name: string; value?: string; defaultChecked?: boolean; required?: boolean; children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-4 rounded-ui border-2 border-rule-strong bg-white p-4 text-base has-[:checked]:border-brand has-[:checked]:bg-brand-tint">
      <input type="checkbox" name={name} value={value ?? 'on'} defaultChecked={defaultChecked} required={required}
        className="h-6 w-6 shrink-0 accent-brand" />
      <span>{children}</span>
    </label>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-ui border-2 border-dashed border-rule-strong p-6 text-center text-base text-ink-soft">{children}</p>;
}

/**
 * Link gọi điện, bấm là gọi. Mặc định `inline`: nằm giữa dòng chữ, không đổi chiều cao dòng
 * (py-2 chỉ nới vùng chạm, không nới dòng). `block`: đứng riêng một hàng, cao tối thiểu 3rem.
 */
export function Tel({ phone, block = false }: { phone: string | null | undefined; block?: boolean }) {
  if (!phone) return <span className="text-ink-soft">(chưa có số)</span>;
  return block ? (
    <a href={`tel:${phone}`} className="inline-flex min-h-[3rem] items-center gap-2 font-semibold text-brand underline underline-offset-4">
      <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
      {phone}
    </a>
  ) : (
    <a href={`tel:${phone}`} className="py-2 font-semibold text-brand underline underline-offset-4">{phone}</a>
  );
}

/** Dòng nhắc cạnh SĐT của quán: hotline trong seed là số thật của quán, nhưng app chỉ là bản mô phỏng. */
export function DemoPhoneNote() {
  return <p className="text-sm text-ink-soft">{DEMO_PHONE_NOTE}</p>;
}

/** Phần mở rộng (<details>): chạy bằng bàn phím, mũi tên xoay khi mở. Dòng tóm tắt cao tối thiểu 3rem. */
export function Disclosure({ summary, defaultOpen, children }: { summary: ReactNode; defaultOpen?: boolean; children: ReactNode }) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="flex min-h-[3rem] cursor-pointer items-center justify-between gap-2 rounded-ui px-2 text-base font-semibold text-brand hover:bg-brand-tint">
        {summary}
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}

export function Stars({ value }: { value: number | null | undefined }) {
  if (value == null) return null;
  const n = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span role="img" aria-label={`${value} trên 5 sao`} className="inline-flex items-center">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden="true"
          className={`h-5 w-5 ${i <= n ? 'fill-accent stroke-brand-deep' : 'fill-none stroke-rule-strong'}`} />
      ))}
    </span>
  );
}

// Một ô ly. Đã có người: ô tô mực tím có dấu tick. Còn chỗ: ô trống. Dự phòng: ô nét đứt.
// Chỉ là hình minh họa (aria-hidden); chữ mô tả luôn hiện bên cạnh trong SlotStrip.
export function Slot({ taken, backup, className = '' }: { taken: boolean; backup?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`h-8 w-8 shrink-0 ${className}`} aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" rx="5"
        className={taken ? 'fill-brand stroke-brand' : 'fill-white stroke-rule-strong'}
        strokeWidth="2" strokeDasharray={backup && !taken ? '5 4' : undefined} />
      {taken ? <path d="M9 16.5l4.5 4.5L23 11.5" className="stroke-white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
}

/**
 * Dãy ô ly: mỗi người chính một ô (tick = đã có người, trống = còn chỗ); một ô dự phòng nét đứt tách bằng một vạch.
 * Luôn kèm câu chữ đọc được, không chỉ dựa vào hình và màu.
 */
export function SlotStrip({ headcount, primary, backup }: { headcount: number; primary: number; backup: number }) {
  const hasBackup = backup >= 1;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" aria-hidden="true">
        <div className="flex items-center gap-2">
          {Array.from({ length: headcount }, (_, i) => <Slot key={i} taken={i < primary} />)}
        </div>
        <div className="h-8 w-1 rounded-full bg-rule" />
        <Slot taken={hasBackup} backup />
        <span className="text-sm font-semibold text-ink-soft">Dự phòng</span>
      </div>
      <p className="mt-2 text-base text-ink">
        {primary}/{headcount} người chính · {hasBackup ? 'đã có dự phòng' : 'chưa có dự phòng'}
      </p>
    </div>
  );
}

/** Một đoạn trên thước giờ, tính bằng % của 24 giờ. */
const seg = (from: number, to: number) => ({ left: `${(from / 24) * 100}%`, width: `${((to - from) / 24) * 100}%` });

/**
 * Thước giờ 24 tiếng của một ca (hình đặc trưng của "Thời khóa biểu"): hai đoạn đêm (00–06, 22–24) tô xám,
 * khung 06:00–22:00 để trắng (khung giờ người dưới 18 được làm), ca là một khối mực tím.
 * Ca qua nửa đêm vẽ thành hai khối. Giờ lấy theo giờ Việt Nam (`vnHours`). Hình `aria-hidden`: giờ ca luôn có chữ ngay cạnh.
 */
export function DayRuler({ starts, ends, ticks = true, bar = 'bg-brand' }: { starts: string; ends: string; ticks?: boolean; bar?: string }) {
  const s = vnHours(starts);
  const e = vnHours(ends);
  const blocks = e > s ? [seg(s, e)] : [seg(s, 24), seg(0, e)];
  return (
    <div aria-hidden="true">
      <div className="relative h-4 overflow-hidden rounded-full border border-rule-strong bg-white">
        <div className="absolute inset-y-0 bg-rule" style={seg(0, 6)} />
        <div className="absolute inset-y-0 bg-rule" style={seg(22, 24)} />
        {[6, 12, 18].map((h) => <div key={h} className="absolute inset-y-0 w-px bg-rule-strong/40" style={{ left: `${(h / 24) * 100}%` }} />)}
        {blocks.map((b, i) => <div key={i} className={`absolute inset-y-0 ${bar}`} style={b} />)}
      </div>
      {ticks ? (
        <div className="tabular relative mt-1 h-5 font-num text-sm font-semibold text-ink-soft">
          {[0, 6, 12, 18, 24].map((h) => (
            <span key={h} className={`absolute top-0 ${h === 0 ? '' : h === 24 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: `${(h / 24) * 100}%` }}>{h}h</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export type SlabTone = ShiftState | 'urgent';
// Màu khối ca = trạng thái, cùng nghĩa với ghim bản đồ (tím: còn chỗ, đỏ: gấp). Vàng: chủ quán cần xác nhận. Đã qua: xám.
const SLAB: Record<SlabTone, string> = {
  open: 'bg-brand text-white',
  urgent: 'bg-danger text-white',
  filled: 'bg-brand-tint text-ink',
  in_progress: 'bg-ok text-white',
  awaiting_confirm: 'bg-accent text-ink',
  expired: 'bg-rule text-ink',
  unfilled: 'bg-rule text-ink',
  confirmed: 'bg-rule text-ink',
  cancelled: 'bg-rule text-ink',
};
/**
 * Khối đầu của một ca: nền theo trạng thái, giờ ca co theo bề rộng thẻ (`.slab-time`, luôn vừa một dòng), dưới là ngày và lương.
 * `top`: loại việc + huy hiệu. Màu không bao giờ là tín hiệu duy nhất: nơi dùng phải có huy hiệu hoặc chữ trạng thái.
 */
export function ShiftSlab({ tone, top, date, starts, ends, wage }: {
  tone: SlabTone; top?: ReactNode; date: ReactNode; starts: string; ends: string; wage?: number;
}) {
  return (
    <div className={`slab px-4 pb-4 pt-3 ${SLAB[tone]}`}>
      {top ? <div className="flex min-h-[2rem] flex-wrap items-center gap-2 text-lg font-bold">{top}</div> : null}
      <p className="slab-time tabular whitespace-nowrap font-num font-extrabold">{fmtTime(starts)}–{fmtTime(ends)}</p>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="text-base">{date}</p>
        {wage == null ? null : <p className="font-num text-2xl font-bold leading-tight">{fmtMoney(wage)}/giờ</p>}
      </div>
    </div>
  );
}

/** Thẻ tóm tắt một ca. `href` có thì cả thẻ là link. `extra` hiện dưới cùng (vd. nhãn "Bạn là người chính"). */
/** `now` (ms): Client Component phải nhận từ server để lần render đầu ở server và lúc hydrate cho cùng trạng thái ca. */
export function ShiftCard({ shift, href, extra, showState = false, now }: { shift: Shift; href?: string; extra?: ReactNode; showState?: boolean; now?: number }) {
  const state = shiftState(shift, now);
  const upcoming = state === 'open' || state === 'filled';
  const urgent = shift.urgent && upcoming;
  const body = (
    <article className={`overflow-hidden rounded-ui border border-rule bg-white transition-colors ${href ? 'hover:border-brand-deep' : ''}`}>
      <ShiftSlab
        tone={urgent ? 'urgent' : state}
        starts={shift.starts_at} ends={shift.ends_at} wage={shift.hourly_wage}
        date={<>{now == null ? fmtDate(shift.starts_at) : fmtDateRel(shift.starts_at, now)} · {hoursBetween(shift.starts_at, shift.ends_at)} giờ</>}
        top={
          <>
            <span>{JOB_LABEL[shift.job_type]}</span>
            {urgent ? <Badge tone="red">GẤP</Badge> : null}
            {shift.allow_minor ? <Badge tone="green">Hợp với người dưới 18</Badge> : null}
            {showState ? <StateBadge state={state} /> : null}
          </>
        }
      />
      <div className="space-y-2 p-4">
        <DayRuler starts={shift.starts_at} ends={shift.ends_at} />
        <p className="text-lg font-semibold text-ink">{shift.facility_name} <span className="font-normal text-ink-soft">· {AREA_LABEL[shift.area]}</span></p>
        {upcoming ? <SlotStrip headcount={shift.headcount} primary={shift.primary_count} backup={shift.backup_count} /> : null}
        {extra ? <div>{extra}</div> : null}
      </div>
    </article>
  );
  return href ? <Link href={href} className="block rounded-ui">{body}</Link> : body;
}

/**
 * Tờ đọc cho điều khoản và chính sách (chế độ Read): bề rộng đọc 40rem căn giữa, mục lục dính bên phải ở desktop
 * (link neo thuần, không cần JS), trên điện thoại mục lục nằm gọn trong <details>.
 */
export function Doc({ title, sub, toc, notice, children }: {
  title: string; sub: string; toc: { id: string; label: string }[]; notice: ReactNode; children: ReactNode;
}) {
  const links = (
    <ol className="space-y-2 text-base">
      {toc.map((t, i) => (
        <li key={t.id}>
          <a href={`#${t.id}`} className="flex min-h-[3rem] items-center rounded-ui px-2 text-ink-soft hover:bg-accent-tint hover:text-ink">{i + 1}. {t.label}</a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
    <PageTitle sub={sub}>{title}</PageTitle>
    <div className="mx-auto max-w-[62rem] lg:flex lg:justify-center lg:gap-8">
      <div className="w-full min-w-0 lg:max-w-[40rem]">
        <div className="mb-6">{notice}</div>
        <details className="mb-6 rounded-ui border border-rule bg-white lg:hidden">
          <summary className="flex min-h-[3rem] cursor-pointer items-center px-4 text-base font-semibold text-ink">Mục lục</summary>
          <nav aria-label="Mục lục" className="border-t border-rule p-2">{links}</nav>
        </details>
        <article className="rounded-ui border border-rule bg-white px-4 py-2 sm:px-8">{children}</article>
      </div>
      <aside className="hidden w-56 shrink-0 self-start lg:sticky lg:top-8 lg:block">
        <nav aria-label="Mục lục">
          <p className="mb-2 text-base font-bold text-ink">Mục lục</p>
          {links}
        </nav>
      </aside>
    </div>
    </>
  );
}

export function DocSection({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 border-t border-rule py-6 first:border-t-0">
      <h2 className="text-xl font-bold text-ink">{n}. {title}</h2>
      <div className="mt-2 space-y-2 text-base leading-relaxed text-ink">{children}</div>
    </section>
  );
}

export const DocList = ({ children }: { children: ReactNode }) => (
  <ul className="list-disc space-y-2 pl-6 marker:text-brand">{children}</ul>
);
