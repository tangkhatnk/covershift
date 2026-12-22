import Link from 'next/link';
import { Check as Tick, Circle, CircleCheck } from 'lucide-react';
import { regenerateConsent, setSharing, updateWorkerProfile } from '@/app/actions';
import { ActionForm, CopyButton, SubmitButton } from '@/components/client';
import { PixelAvatar } from '@/components/pixel';
import { Portfolio } from '@/components/portfolio';
import { Alert, Badge, Card, Check, Disclosure, Field, PageTitle, btn, inputCls, type Tone } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { APPROVAL_LABEL, AREA_LABEL, AVAILABILITY_LABEL, CONSENT_LABEL, SITE_URL, type Area } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { fmtDateTime, fmtPlainDate, hoursBetween, shiftState, vnDateInput } from '@/lib/format';
import type { MyShift, PublicProfile } from '@/lib/types';

export const metadata = { title: 'Hồ sơ' };

type WorkerRow = {
  date_of_birth: string;
  school: string;
  class_name: string | null;
  area: Area;
  availability: string[];
  approval: keyof typeof APPROVAL_LABEL;
  review_note: string | null;
  share_enabled: boolean;
  public_slug: string;
};
type ConsentRow = { token: string; status: keyof typeof CONSENT_LABEL; expires_at: string };

const linkCls = 'font-semibold text-brand underline underline-offset-4';
const APPROVAL_TONE: Record<WorkerRow['approval'], Tone> = { pending: 'amber', approved: 'green', rejected: 'red' };
const CONSENT_TONE: Record<ConsentRow['status'], Tone> = { pending: 'amber', submitted: 'blue', approved: 'green', rejected: 'red' };
// Ghép lại thành khóa của AVAILABILITY_LABEL (vd. ngay_thuong_sang).
const DAYS = [['ngay_thuong', 'Ngày thường'], ['cuoi_tuan', 'Cuối tuần']] as const;
const PARTS = [['sang', 'Sáng'], ['chieu', 'Chiều'], ['toi', 'Tối']] as const;
const urlBox = 'break-all text-base font-semibold text-ink';

/** Ngày YYYY-MM-DD cộng `n` ngày (chỉ số học trên ngày, không phụ thuộc múi giờ máy chủ). */
const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
/** Thứ Hai và Chủ nhật của tuần chứa `ymd` (tuần theo giờ Việt Nam, khớp `_claims_validate`). */
const weekOf = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number);
  const mon = addDays(ymd, -((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7));
  return [mon, addDays(mon, 6)] as const;
};

/** Giờ rảnh vẽ như thời khóa biểu: hai hàng (ngày thường, cuối tuần), ba buổi. */
function FreeTime({ value }: { value: string[] }) {
  return (
    <table className="mt-4 w-full table-fixed text-center text-base text-ink">
      <thead>
        <tr>
          <td className="w-28" />
          {PARTS.map(([k, label]) => <th key={k} scope="col" className="pb-2 font-semibold">{label}</th>)}
        </tr>
      </thead>
      <tbody>
        {DAYS.map(([d, label]) => (
          <tr key={d}>
            <th scope="row" className="whitespace-nowrap pr-2 text-left font-semibold">{label}</th>
            {PARTS.map(([k]) => {
              const free = value.includes(`${d}_${k}`);
              return (
                <td key={k} className={`h-12 border border-rule-strong ${free ? 'bg-brand text-white' : 'bg-white'}`}>
                  {free ? <Tick className="mx-auto h-6 w-6" aria-hidden="true" /> : null}
                  <span className="sr-only">{free ? 'Rảnh' : 'Bận'}</span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ moi?: string }> }) {
  const { supabase, profile, user } = await requireRole('worker');
  const sp = await searchParams;

  const [wpRes, phoneRes, consentRes, eventsRes, shiftsRes, cfgRes] = await Promise.all([
    supabase.from('worker_profiles')
      .select('date_of_birth, school, class_name, area, availability, approval, review_note, share_enabled, public_slug')
      .eq('user_id', user.id).maybeSingle(),
    supabase.from('private_contacts').select('phone').eq('user_id', user.id).maybeSingle(),
    supabase.from('parental_consents').select('token, status, expires_at').eq('worker_id', user.id).maybeSingle(),
    supabase.from('worker_events').select('kind').eq('worker_id', user.id),
    supabase.rpc('my_shifts'),
    supabase.from('app_config').select('value').eq('key', 'weekly_hours_cap').maybeSingle(),
  ]);

  const wp = wpRes.data as WorkerRow | null;
  if (!wp) {
    return <Alert tone="red">{wpRes.error ? friendlyError(wpRes.error) : 'Không tìm thấy hồ sơ người làm. Vui lòng liên hệ nhóm vận hành.'}</Alert>;
  }
  const statsRes = await supabase.rpc('get_public_profile', { p_slug: wp.public_slug });
  const stats = statsRes.data as PublicProfile;
  const phone = (phoneRes.data?.phone as string | undefined) ?? '';
  const consent = consentRes.data as ConsentRow | null;
  const events = (eventsRes.data ?? []) as { kind: string }[];
  const lateCancels = events.filter((e) => e.kind === 'late_cancel').length;
  const noShows = events.filter((e) => e.kind === 'no_show').length;

  // Giờ tuần này: cùng cách tính với database (suất còn hiệu lực, ca chưa hủy, tuần Thứ Hai đến Chủ nhật); database vẫn là nơi chặn.
  const cap = Number(cfgRes.data?.value) || 40;
  const [weekFrom, weekTo] = weekOf(vnDateInput());
  const myShifts = ((shiftsRes.data ?? []) as MyShift[]).filter((x) => x.claim_status === 'active');
  const pending = myShifts.filter((x) => x.claim_role === 'primary' && shiftState(x) === 'awaiting_confirm');
  const weekHours = shiftsRes.error ? null : Math.round(
    myShifts
      .filter((x) => x.status !== 'cancelled' && vnDateInput(x.starts_at) >= weekFrom && vnDateInput(x.starts_at) <= weekTo)
      .reduce((sum, x) => sum + hoursBetween(x.starts_at, x.ends_at), 0) * 10) / 10;

  const steps = [
    { done: phone.trim() !== '', label: 'Số điện thoại', ok: 'Đã có số điện thoại.', todo: 'Chưa có số điện thoại.' },
    { done: wp.school.trim() !== '', label: 'Trường đang học', ok: wp.school, todo: 'Chưa ghi trường đang học.' },
    { done: (wp.availability ?? []).length > 0, label: 'Giờ rảnh', ok: `Đã chọn ${(wp.availability ?? []).length} khung giờ.`, todo: 'Chưa chọn giờ rảnh.' },
  ];
  const approved = wp.approval === 'approved';
  const doneCount = steps.filter((x) => x.done).length + (approved ? 1 : 0);

  const consentUrl = consent ? `${SITE_URL}/consent/${consent.token}` : '';
  const consentExpired = consent ? new Date(consent.expires_at).getTime() < Date.now() : false;
  const publicUrl = `${SITE_URL}/p/${wp.public_slug}`;

  return (
    <div className="space-y-4">
      <PageTitle sub={[wp.school, wp.class_name, `Muốn làm ở: ${AREA_LABEL[wp.area]}`].filter(Boolean).join(' · ')}
        avatar={<PixelAvatar name={profile.full_name} className="h-20 w-20 border-2 border-white lg:h-32 lg:w-32" />}>
        {profile.full_name}
      </PageTitle>

      {sp.moi ? (
        <Alert tone="green">
          <b>Bạn đã đăng ký xong.</b>{' '}
          {consent?.status === 'pending'
            ? 'Giờ bạn gửi link bên dưới cho phụ huynh bấm đồng ý nhé.'
            : 'Nhóm vận hành sẽ duyệt hồ sơ của bạn. Trong lúc chờ, bạn cứ xem trước các ca.'}
        </Alert>
      ) : null}

      {doneCount < 4 ? (
        <Card tab={<><h2 className="text-lg font-bold text-ink">Hoàn thiện hồ sơ ({doneCount}/4)</h2><Badge tone={APPROVAL_TONE[wp.approval]}>{APPROVAL_LABEL[wp.approval]}</Badge></>}>
          <ul className="divide-y divide-rule">
            {steps.map((x) => (
              <li key={x.label} className="flex items-start gap-2 py-2">
                {x.done
                  ? <CircleCheck className="mt-1 h-5 w-5 shrink-0 text-ok" aria-hidden="true" />
                  : <Circle className="mt-1 h-5 w-5 shrink-0 text-rule-strong" aria-hidden="true" />}
                <p className="min-w-0 flex-1 break-words text-base text-ink">
                  <b>{x.label}.</b> {x.done ? x.ok : x.todo}
                  {x.done ? null : <>{' '}<a href="#thong-tin" className={linkCls}>Điền ở cuối trang</a></>}
                </p>
              </li>
            ))}
            <li className="flex items-start gap-2 py-2">
              {approved
                ? <CircleCheck className="mt-1 h-5 w-5 shrink-0 text-ok" aria-hidden="true" />
                : <Circle className="mt-1 h-5 w-5 shrink-0 text-rule-strong" aria-hidden="true" />}
              <p className="min-w-0 flex-1 break-words text-base text-ink">
                <b>Nhóm vận hành duyệt.</b>{' '}
                {approved ? 'Bạn nhận ca được rồi.' : null}
                {wp.approval === 'pending' ? 'Đang chờ duyệt. Duyệt xong bạn mới nhận ca được.' : null}
                {wp.approval === 'rejected' ? <span className="text-danger">{wp.review_note ? `Lý do: ${wp.review_note}` : 'Chưa được duyệt. Vui lòng liên hệ nhóm vận hành để biết lý do.'}</span> : null}
              </p>
            </li>
          </ul>
        </Card>
      ) : null}

      {consent && consent.status !== 'approved' ? (
        <Card tab={<><h2 className="text-lg font-bold text-ink">Phụ huynh đồng ý</h2><Badge tone={CONSENT_TONE[consent.status]}>{CONSENT_LABEL[consent.status]}</Badge></>}>
          {consent.status === 'pending' ? (
            <div className="space-y-4">
              <p className="text-base text-ink">Bạn chưa đủ 18 tuổi nên phải có phụ huynh đồng ý thì mới nhận ca được. Bạn làm thế này:</p>
              <ol className="list-decimal space-y-2 pl-6 text-base text-ink">
                <li>Bấm <b>Sao chép link</b> bên dưới.</li>
                <li>Gửi link cho ba, mẹ hoặc người giám hộ qua Zalo.</li>
                <li>Phụ huynh mở link, điền tên, số điện thoại rồi tick đồng ý.</li>
              </ol>
              {consentExpired ? (
                <Alert tone="red">Link này đã hết hạn. Bạn bấm &quot;Tạo link mới&quot; rồi gửi lại cho phụ huynh nhé.</Alert>
              ) : (
                <>
                  <p className={urlBox}>{consentUrl}</p>
                  <CopyButton text={consentUrl} variant="primary">Sao chép link</CopyButton>
                  <p className="text-base text-ink-soft">Link dùng được đến {fmtDateTime(consent.expires_at)}.</p>
                </>
              )}
            </div>
          ) : null}
          {consent.status === 'submitted' ? (
            <p className="text-base text-ink">Phụ huynh đã gửi phiếu. Nhóm vận hành sẽ xem lại, có thể gọi hỏi phụ huynh, rồi mới duyệt.</p>
          ) : null}
          {consent.status === 'rejected' ? (
            <p className="text-base text-ink">Phiếu đồng ý bị từ chối. Bạn tạo link mới rồi gửi lại cho phụ huynh nhé.</p>
          ) : null}

          {consent.status === 'pending' || consent.status === 'rejected' ? (
            <ActionForm action={regenerateConsent} className="mt-4 space-y-4">
              <SubmitButton variant="secondary" confirm="Tạo link mới? Link cũ sẽ không dùng được nữa.">Tạo link mới</SubmitButton>
            </ActionForm>
          ) : null}
        </Card>
      ) : null}

      <div className="grid gap-8 pt-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start xl:gap-12">
        <div className="min-w-0 space-y-8">
          {stats ? (
            <Portfolio stats={stats} pending={pending} empty={(
              <div className="rounded-ui border-2 border-dashed border-rule-strong p-6">
                <p className="text-xl font-bold text-ink">Chưa có ca nào được quán xác nhận</p>
                <p className="mt-2 text-base text-ink-soft">Quán xác nhận ca đầu tiên xong thì số giờ, điểm và lời nhận xét sẽ hiện ở đây.</p>
                {approved ? <Link href="/shifts" className={`${btn('primary', false)} mt-4`}>Tìm ca</Link> : null}
              </div>
            )} />
          ) : (
            <Alert tone="red">Chưa tải được các ca đã làm. Bạn tải lại trang sau ít phút nhé.</Alert>
          )}
          <section>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Giờ rảnh</h2>
            <FreeTime value={wp.availability ?? []} />
          </section>
        </div>
        <div className="min-w-0 space-y-4">
          <Card tab={<><h2 className="text-lg font-bold text-ink">Chia sẻ hồ sơ</h2><Badge tone={wp.share_enabled ? 'green' : 'gray'}>{wp.share_enabled ? 'Đang bật chia sẻ' : 'Đang tắt'}</Badge></>}>
            <p className="text-base text-ink">
              Các ca bạn đã làm và đánh giá của quán nằm hết ở đây, đi xin việc thì bạn gửi link này. Người xem{' '}
              <b>không thấy</b> số điện thoại, ngày sinh hay trường lớp của bạn.
            </p>
            {wp.share_enabled ? (
              <div className="mt-4 space-y-4">
                <p className={urlBox}>{publicUrl}</p>
                <CopyButton text={publicUrl}>Sao chép link hồ sơ</CopyButton>
                <Link href={`/p/${wp.public_slug}`} className={btn('secondary')}>Xem hồ sơ</Link>
              </div>
            ) : (
              <div className="mt-2">
                <Link href={`/p/${wp.public_slug}`} className={btn('secondary')}>Xem trước</Link>
                <p className="mt-2 text-base text-ink-soft">Đang tắt nên chỉ mình bạn xem được.</p>
              </div>
            )}
            <ActionForm action={setSharing} className="mt-4 space-y-4">
              <input type="hidden" name="enabled" value={wp.share_enabled ? 'false' : 'true'} />
              {wp.share_enabled ? (
                <SubmitButton variant="secondary" confirm="Tắt chia sẻ? Người có link sẽ không xem được hồ sơ nữa.">Tắt chia sẻ</SubmitButton>
              ) : (
                <SubmitButton variant={stats?.confirmed_shifts ? 'primary' : 'secondary'}>Bật chia sẻ</SubmitButton>
              )}
            </ActionForm>
          </Card>

          <Card>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Giờ làm tuần này</h2>
            {weekHours == null ? (
              <p className="mt-2 text-base text-ink-soft">Chưa tải được số giờ của tuần này. Bạn tải lại trang sau ít phút nhé.</p>
            ) : (
              <>
                <p className="mt-2 text-base text-ink">
                  <span className="tabular font-num text-5xl font-extrabold leading-tight">{weekHours}/{cap}</span> giờ
                </p>
                <div role="progressbar" aria-label="Giờ làm tuần này" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={Math.min(weekHours, cap)}
                  className="mt-2 h-6 overflow-hidden rounded-ui border border-rule-strong bg-chalk">
                  <div className="h-full bg-brand" style={{ width: `${Math.min(100, (weekHours / cap) * 100)}%` }} />
                </div>
                <p className="mt-2 text-base text-ink-soft">
                  Tuần {fmtPlainDate(weekFrom).slice(0, 5)} đến {fmtPlainDate(weekTo).slice(0, 5)}, tính cả ca bạn đang đứng dự phòng.
                  {weekHours >= cap ? ' Tuần này bạn đã đủ giờ.' : ` Bạn còn nhận thêm được ${Math.round((cap - weekHours) * 10) / 10} giờ.`}
                </p>
              </>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Lịch sử</h2>
            <dl className="mt-4 grid grid-cols-2 divide-x divide-rule text-center">
              <div className="flex flex-col-reverse px-2">
                <dt className="text-base text-ink-soft">lần hủy sát giờ</dt>
                <dd className={`tabular font-num text-5xl font-extrabold leading-tight ${lateCancels ? 'text-danger' : 'text-ink'}`}>{lateCancels}</dd>
              </div>
              <div className="flex flex-col-reverse px-2">
                <dt className="text-base text-ink-soft">lần không đến</dt>
                <dd className={`tabular font-num text-5xl font-extrabold leading-tight ${noShows ? 'text-danger' : 'text-ink'}`}>{noShows}</dd>
              </div>
            </dl>
            <p className="mt-4 text-base text-ink-soft">Còn dưới 2 tiếng là vào ca mà hủy thì tính là hủy sát giờ.</p>
          </Card>
        </div>
      </div>

      <section id="thong-tin" className="rounded-ui border border-rule bg-white p-2">
        <Disclosure summary="Sửa thông tin của tôi" defaultOpen={doneCount < 4}>
          <div className="p-2">
            <dl className="mt-2 space-y-2 text-base">
              <div className="flex gap-2"><dt className="text-ink-soft">Họ tên:</dt><dd className="font-semibold">{profile.full_name}</dd></div>
              <div className="flex gap-2"><dt className="text-ink-soft">Ngày sinh:</dt><dd className="font-semibold">{fmtPlainDate(wp.date_of_birth)}</dd></div>
              {consent?.status === 'approved' ? <div className="flex gap-2"><dt className="text-ink-soft">Phiếu phụ huynh đồng ý:</dt><dd className="font-semibold">{CONSENT_LABEL.approved}</dd></div> : null}
            </dl>
            <p className="mb-4 mt-2 text-base text-ink-soft">Muốn đổi họ tên hoặc ngày sinh thì bạn liên hệ nhóm vận hành.</p>
            <ActionForm action={updateWorkerProfile}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Trường đang học">
                  <input name="school" required minLength={2} maxLength={120} defaultValue={wp.school} className={inputCls} />
                </Field>
                <Field label="Lớp (không bắt buộc)">
                  <input name="class_name" maxLength={40} defaultValue={wp.class_name ?? ''} className={inputCls} />
                </Field>
                <Field label="Số điện thoại" hint="10 số, bắt đầu bằng 0.">
                  <input type="tel" inputMode="tel" name="phone" required autoComplete="tel" defaultValue={phone} className={inputCls} />
                </Field>
                <Field label="Khu vực bạn muốn làm">
                  <select name="area" required defaultValue={wp.area} className={inputCls}>
                    {Object.entries(AREA_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
              </div>
              <fieldset className="min-w-0 space-y-2">
                <legend className="mb-2 text-base font-semibold text-ink">Bạn rảnh lúc nào?</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(AVAILABILITY_LABEL).map(([k, v]) => (
                    <Check key={k} name="availability" value={k} defaultChecked={wp.availability?.includes(k)}>{v}</Check>
                  ))}
                </div>
              </fieldset>
              <SubmitButton>Lưu thay đổi</SubmitButton>
            </ActionForm>
          </div>
        </Disclosure>
      </section>

      <Link href="/account" className={btn('secondary')}>Tài khoản (đăng xuất, xóa tài khoản)</Link>
    </div>
  );
}
