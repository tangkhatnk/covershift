import Link from 'next/link';
import { SlidersHorizontal } from 'lucide-react';
import { Alert, Disclosure, Empty, Field, PageTitle, btn, inputCls } from '@/components/ui';
import { LiveRefresh, ShiftExplorer } from '@/components/map';
import { ViewSwitch } from '@/components/client';
import { requireRole } from '@/lib/auth';
import { AREA_LABEL, JOB_LABEL } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { ageOn, vnDateInput } from '@/lib/format';
import { getView } from '@/lib/view';
import type { Shift } from '@/lib/types';

export const metadata = { title: 'Tìm ca' };

// Trang này luôn có bản đồ bên cạnh nên chỉ mời các kiểu vừa nửa màn hình.
const OPTIONS = ['khung', 'dong', 'gio'] as const;

const linkCls = 'font-semibold text-brand underline underline-offset-4';
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
/** Ngày YYYY-MM-DD có thật (loại 2026-13-45, 2026-02-30). */
const isYmd = (v: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return v >= '2000-01-01' && !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

export default async function FeedPage({ searchParams }: {
  searchParams: Promise<{ ngay?: string | string[]; khu?: string | string[]; viec?: string | string[]; xem?: string | string[] }>;
}) {
  const { supabase, profile, user } = await requireRole('worker', 'admin');
  const sp = await searchParams;
  // Chỉ nhận giá trị hợp lệ; giá trị lạ coi như không lọc.
  const ngay = isYmd(one(sp.ngay)) ? one(sp.ngay) : '';
  // Object.hasOwn thay cho `in`: `in` coi cả "constructor", "toString"… là hợp lệ.
  const khu = Object.hasOwn(AREA_LABEL, one(sp.khu)) ? one(sp.khu) : '';
  const viec = Object.hasOwn(JOB_LABEL, one(sp.viec)) ? one(sp.viec) : '';
  const view = await getView('/shifts', sp.xem, OPTIONS);
  const active = [ngay, khu, viec].filter(Boolean).length;
  const filtering = active > 0;

  const isWorker = profile.role === 'worker';
  // Ba truy vấn độc lập: chạy song song để không cộng dồn độ trễ.
  const [wp, pc, { data, error }] = await Promise.all([
    isWorker ? supabase.from('worker_profiles').select('approval, review_note, date_of_birth').eq('user_id', user.id).maybeSingle() : null,
    isWorker ? supabase.from('parental_consents').select('status').eq('worker_id', user.id).maybeSingle() : null,
    supabase.rpc('feed_shifts', { p_date: ngay || null, p_area: khu || null, p_job: viec || null }),
  ]);
  const approval = (wp?.data?.approval as string | undefined) ?? null;
  const reviewNote = (wp?.data?.review_note as string | null | undefined) ?? null;
  const consentStatus = (pc?.data?.status as string | undefined) ?? null;
  const dob = (wp?.data?.date_of_birth as string | undefined) ?? null;
  const today = vnDateInput();
  // Chỉ để giải thích vì sao ít ca; database (feed_shifts, _minor_safe) mới là nơi lọc.
  const minor = dob != null && ageOn(dob, today) < 18;
  const chipHref = (day: string) => {
    const q = new URLSearchParams();
    if (ngay !== day) q.set('ngay', day);
    if (khu) q.set('khu', khu);
    if (viec) q.set('viec', viec);
    const qs = q.toString();
    return qs ? `/shifts?${qs}` : '/shifts';
  };
  const tomorrow = vnDateInput(Date.now() + 86_400_000);
  const shifts = (data ?? []) as Shift[];

  return (
    <div className="space-y-4">
      <PageTitle stat={error ? undefined : { n: shifts.length, label: 'ca' }}>Tìm ca</PageTitle>
      <LiveRefresh />

      {profile.role === 'worker' && approval !== 'approved' ? (
        approval === 'rejected' ? (
          <Alert tone="red">
            Hồ sơ của bạn chưa được duyệt nên chưa nhận ca được.{reviewNote ? ` Lý do: ${reviewNote}` : ''}{' '}
            <Link href="/profile" className={linkCls}>Xem hồ sơ</Link>
          </Alert>
        ) : (
          <Alert tone="amber">
            <p>
              <b>Hồ sơ của bạn đang chờ duyệt.</b> Trong lúc chờ, bạn cứ xem ca trước. Nhóm vận hành duyệt xong là bạn nhận ca được.
            </p>
            {consentStatus === 'pending' ? (
              <p className="mt-2">
                Bạn chưa đủ 18 tuổi nên cần phụ huynh đồng ý.{' '}
                <Link href="/profile" className={linkCls}>Lấy link ở trang Hồ sơ</Link> rồi gửi cho phụ huynh nhé.
              </p>
            ) : null}
            {consentStatus === 'rejected' ? (
              <p className="mt-2">
                Phiếu đồng ý của phụ huynh bị từ chối. <Link href="/profile" className={linkCls}>Tạo link mới ở trang Hồ sơ</Link>
              </p>
            ) : null}
          </Alert>
        )
      ) : null}

      {minor ? (
        <Alert tone="blue">Bạn chưa đủ 18 tuổi nên ở đây chỉ hiện ca có nhận người dưới 18, nằm trong khung 06:00–22:00 và dài tối đa 8 giờ.</Alert>
      ) : null}

      <div className="rounded-ui border border-rule bg-white">
        <Disclosure summary={<span className="inline-flex items-center gap-2"><SlidersHorizontal className="h-5 w-5" aria-hidden="true" />Bộ lọc ({active})</span>}>
          <form method="get" className="grid grid-cols-2 gap-4 border-t border-rule p-4 lg:grid-cols-[2fr_2fr_2fr_auto] lg:items-end">
            <div className="col-span-2 lg:col-span-1">
              <Field label="Ngày">
                <input type="date" name="ngay" defaultValue={ngay} min={vnDateInput()} className={inputCls} />
              </Field>
            </div>
            <Field label="Khu vực">
              <select name="khu" defaultValue={khu} className={inputCls}>
                <option value="">Tất cả</option>
                {Object.entries(AREA_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Loại việc">
              <select name="viec" defaultValue={viec} className={inputCls}>
                <option value="">Tất cả</option>
                {Object.entries(JOB_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <div className="col-span-2 flex items-center gap-4 lg:col-span-1">
              <button type="submit" className={`${btn('primary')} lg:px-8`}>Lọc</button>
              {filtering ? <Link href="/shifts" className={`${btn('ghost', false)} whitespace-nowrap`}>Bỏ lọc</Link> : null}
            </div>
          </form>
        </Disclosure>
      </div>

      <div className="flex flex-wrap gap-2">
        {([['Hôm nay', today], ['Ngày mai', tomorrow]] as const).map(([label, day]) => (
          <Link key={day} href={chipHref(day)} aria-current={ngay === day ? 'date' : undefined}
            className={`inline-flex min-h-[3rem] items-center rounded-ui border-2 px-6 text-lg font-bold ${ngay === day ? 'border-brand bg-brand text-white' : 'border-brand bg-white text-brand'}`}>
            {label}
          </Link>
        ))}
      </div>

      {error ? (
        <Alert tone="red">{friendlyError(error)}</Alert>
      ) : shifts.length === 0 ? (
        <div className="space-y-4">
          <Empty>
            {filtering ? 'Lọc như vậy thì chưa có ca nào. Bạn bỏ lọc để xem hết các ca đang tìm người nhé.' : 'Hiện chưa có ca nào đang tìm người. Bạn quay lại sau nhé.'}
          </Empty>
          {filtering ? <Link href="/shifts" className={`${btn('primary', false)} w-full sm:w-auto`}>Bỏ lọc</Link> : null}
        </div>
      ) : (
        <>
          <ViewSwitch base="/shifts" view={view} options={OPTIONS} params={{ ngay, khu, viec }} />
          <ShiftExplorer shifts={shifts} now={Date.now()} view={view} />
        </>
      )}
    </div>
  );
}
