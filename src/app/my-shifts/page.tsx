import Link from 'next/link';
import { createFacilityReview } from '@/app/actions';
import { Star } from 'lucide-react';
import { ActionForm, SubmitButton, ViewSwitch } from '@/components/client';
import { Alert, Badge, Card, Empty, PageTitle, ShiftCard, StateBadge, btn, inputCls } from '@/components/ui';
import { ItemView, SHIFT_HEADS, shiftItem } from '@/components/views';
import { requireRole } from '@/lib/auth';
import { SHIFT_VIEWS, type View } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { shiftState } from '@/lib/format';
import { getView } from '@/lib/view';
import type { MyShift } from '@/lib/types';

export const metadata = { title: 'Ca của tôi' };

function ClaimBadge({ s }: { s: MyShift }) {
  if (s.attended === false) return <Badge tone="red">Không đến</Badge>;
  if (s.claim_status === 'cancelled') {
    return s.cancel_kind === 'late_cancel' ? <Badge tone="red">Hủy sát giờ</Badge> : <Badge tone="amber">Bạn đã hủy</Badge>;
  }
  return s.claim_role === 'primary' ? <Badge tone="green">Người chính</Badge> : <Badge tone="amber">Dự phòng</Badge>;
}

const toItem = (s: MyShift, extra?: React.ReactNode, group?: string) =>
  shiftItem(s, { href: `/shifts/${s.id}`, group, badges: <><StateBadge state={shiftState(s)} /><ClaimBadge s={s} />{extra}</> });

const COLUMNS = [{ key: 'tra-loi', label: 'Cần bạn trả lời' }, { key: 'sap-toi', label: 'Sắp tới' }, { key: 'da-qua', label: 'Đã qua / đã hủy' }];
const unpaid = <Badge tone="amber">Chưa trả lời tiền công</Badge>;

function Group({ title, hint, items, extra, view }: {
  view: View; title: string; hint?: string; items: MyShift[]; extra?: (s: MyShift) => React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">{title} ({items.length})</h2>
        {hint ? <p className="text-base text-ink-soft">{hint}</p> : null}
      </div>
      {view !== 'khung' ? (
        <ItemView view={view} heads={SHIFT_HEADS} items={items.map((s) => toItem(s, extra?.(s)))} />
      ) : (
      <ul className="grid gap-4 lg:grid-cols-2">
        {items.map((s) => (
          <li key={s.id}>
            <ShiftCard
              shift={s}
              href={`/shifts/${s.id}`}
              showState
              extra={<div className="flex flex-wrap items-center gap-2"><ClaimBadge s={s} />{extra?.(s)}</div>}
            />
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}

// Chữ của mức đang chọn hiện bằng CSS (`:has`), nên trang vẫn là Server Component. Tên lớp viết nguyên văn cho Tailwind.
const STAR_WORD = [
  ['Tệ', 'group-has-[[value="1"]:checked]:inline'],
  ['Chưa ổn', 'group-has-[[value="2"]:checked]:inline'],
  ['Tạm được', 'group-has-[[value="3"]:checked]:inline'],
  ['Tốt', 'group-has-[[value="4"]:checked]:inline'],
  ['Rất tốt', 'group-has-[[value="5"]:checked]:inline'],
] as const;

// Ca đã xác nhận mình có mặt, chưa đánh giá quán: mỗi ca một lần, không sửa sau khi gửi (trigger ở database).
function ReviewForm({ s }: { s: MyShift }) {
  return (
    <Card>
      <p className="mb-4 text-base font-semibold text-ink">Làm ở {s.facility_name} thấy thế nào?</p>
      <ActionForm action={createFacilityReview}>
        <input type="hidden" name="shift_id" value={s.id} />
        <fieldset className="group">
          <legend className="mb-2 text-base font-semibold text-ink">Chấm sao</legend>
          <div className="star-pick flex max-w-sm">
            {STAR_WORD.map(([word], i) => (
              <label key={word} className="relative flex min-h-[3.5rem] flex-1 cursor-pointer items-center justify-center rounded-ui has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand">
                <input type="radio" name="stars" value={i + 1} required className="absolute inset-0 cursor-pointer opacity-0" />
                <Star aria-hidden="true" className="h-12 w-12 fill-white stroke-rule-strong stroke-[1.5]" />
                <span className="sr-only">{i + 1} sao, {word}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 min-h-[1.5rem] text-base text-ink" aria-hidden="true">
            <span className="text-ink-soft group-has-[:checked]:hidden">Chạm vào ngôi sao để chấm.</span>
            {STAR_WORD.map(([word, show], i) => <b key={word} className={`hidden ${show}`}>{i + 1}/5 · {word}</b>)}
          </p>
        </fieldset>
        <label className="block">
          <span className="mb-2 block text-base font-semibold text-ink">Nhận xét (không bắt buộc)</span>
          <textarea name="comment" rows={3} maxLength={500} className={inputCls} />
          <span className="mt-2 block text-sm text-ink-soft">Quán không đọc được nhận xét này. Gửi rồi thì không sửa lại được.</span>
        </label>
        <SubmitButton confirm="Gửi rồi thì không sửa lại được. Bạn gửi luôn nhé?">Gửi đánh giá</SubmitButton>
      </ActionForm>
    </Card>
  );
}

export default async function MyShiftsPage({ searchParams }: { searchParams: Promise<{ xem?: string | string[] }> }) {
  const { supabase } = await requireRole('worker');
  const view = await getView('/my-shifts', (await searchParams).xem, SHIFT_VIEWS);
  const [{ data, error }, { data: reviewed }] = await Promise.all([
    supabase.rpc('my_shifts'),
    supabase.from('facility_reviews').select('shift_id'), // RLS: chỉ đánh giá của chính mình
  ]);
  const all = (data ?? []) as MyShift[];
  const reviewedIds = new Set(((reviewed ?? []) as { shift_id: string }[]).map((r) => r.shift_id));
  const toReview = all
    .filter((s) => s.status === 'completed' && s.claim_status === 'active' && s.attended === true && !reviewedIds.has(s.id))
    .sort((a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime());
  const now = Date.now();
  const t = (iso: string) => new Date(iso).getTime();

  const upcoming: MyShift[] = [];
  const needAnswer: MyShift[] = [];
  const past: MyShift[] = [];
  for (const s of all) {
    const live = s.claim_status === 'active' && s.status !== 'cancelled';
    const ended = t(s.ends_at) <= now;
    if (live && !ended) upcoming.push(s);
    else if (live && ended && s.claim_role === 'primary' && s.attended !== false && s.my_payment == null) needAnswer.push(s);
    else past.push(s);
  }
  // Ca đã diễn ra xong, quán chưa xác nhận (còn trong hạn 72 giờ): cùng cách tính với StateBadge.
  const waiting = all.filter((s) => s.claim_status === 'active' && shiftState(s, now) === 'awaiting_confirm').length;
  upcoming.sort((a, b) => t(a.starts_at) - t(b.starts_at));
  needAnswer.sort((a, b) => t(b.starts_at) - t(a.starts_at));
  past.sort((a, b) => t(b.starts_at) - t(a.starts_at));

  return (
    <div className="space-y-6">
      <PageTitle sub="Ca sắp làm và ca đã làm.">Ca của tôi</PageTitle>
      {error ? <Alert tone="red">{friendlyError(error)}</Alert> : null}

      {!error && all.length > 0 ? (
        <Card>
          <h2 className="sr-only">Tóm tắt</h2>
          <dl className="grid grid-cols-3 divide-x divide-rule text-center">
            {([['Sắp tới', upcoming.length], ['Chờ quán xác nhận', waiting], ['Cần bạn trả lời', needAnswer.length]] as const).map(([label, n]) => (
              <div key={label} className="flex flex-col-reverse justify-end px-2">
                <dt className="text-base text-ink-soft">{label}</dt>
                <dd className="tabular font-num text-6xl font-extrabold leading-tight text-ink">{n}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ) : null}

      {!error && all.length === 0 ? (
        <div className="space-y-4">
          <Empty>Bạn chưa nhận ca nào.</Empty>
          <Link href="/shifts" className={`${btn('primary', false)} w-full sm:w-auto`}>Tìm ca</Link>
        </div>
      ) : null}

      {!error && all.length > 0 ? <ViewSwitch base="/my-shifts" view={view} options={SHIFT_VIEWS} /> : null}

      {view === 'cot' && all.length > 0 ? (
        <ItemView view={view} heads={SHIFT_HEADS} columns={COLUMNS} items={[
          ...needAnswer.map((s) => toItem(s, unpaid, 'tra-loi')),
          ...upcoming.map((s) => toItem(s, undefined, 'sap-toi')),
          ...past.map((s) => toItem(s, undefined, 'da-qua')),
        ]} />
      ) : null}

      {needAnswer.length && view !== 'cot' ? (
        <Group view={view}
          title="Cần bạn trả lời"
          hint="Bấm vào ca rồi cho biết quán đã trả đủ tiền công chưa."
          items={needAnswer}
          extra={() => unpaid}
        />
      ) : null}

      {toReview.length ? (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Đánh giá quán ({toReview.length})</h2>
            <p className="text-base text-ink-soft">Quán đã xác nhận bạn có đi làm. Mỗi ca bạn đánh giá được một lần.</p>
          </div>
          <ul className="stagger grid gap-4 lg:grid-cols-2">
            {toReview.map((s) => (
              <li key={s.id} className="space-y-4">
                <ShiftCard shift={s} />
                <ReviewForm s={s} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {all.length && view !== 'cot' ? (
        upcoming.length ? (
          <Group view={view} title="Sắp tới" items={upcoming} />
        ) : (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Sắp tới (0)</h2>
            <Empty>Bạn chưa có ca nào sắp tới.</Empty>
            <Link href="/shifts" className={`${btn('primary', false)} w-full sm:w-auto`}>Tìm ca</Link>
          </section>
        )
      ) : null}

      {past.length && view !== 'cot' ? <Group view={view} title="Đã qua / đã hủy" items={past} /> : null}
    </div>
  );
}
