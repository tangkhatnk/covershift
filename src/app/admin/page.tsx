import Link from 'next/link';
import { primaryBusy } from '@/app/actions';
import { ActionForm, CopyButton, Flash, SubmitButton, ViewSwitch } from '@/components/client';
import { PixelAvatar } from '@/components/pixel';
import { LiveRefresh, ShiftMap, type MapPoint } from '@/components/map';
import { Alert, Badge, Card, DemoPhoneNote, Disclosure, Empty, Field, PageTitle, ShiftSlab, StateBadge, Tel, inputCls } from '@/components/ui';
import { ItemView, SHIFT_HEADS, shiftItem } from '@/components/views';
import { requireRole } from '@/lib/auth';
import { JOB_LABEL, SHIFT_VIEWS, SITE_URL } from '@/lib/constants';
import { friendlyError } from '@/lib/errors';
import { fmtDate, fmtDateTime, fmtRange, fmtTime, shiftState } from '@/lib/format';
import { getView } from '@/lib/view';
import type { DispatchBoard, DispatchShift, PendingConfirmation } from '@/lib/types';

export const metadata = { title: 'Điều phối' };

const linkCls = 'inline-flex min-h-[3rem] items-center font-semibold text-brand underline underline-offset-4';

function reminderText(s: DispatchShift) {
  const maps =
    s.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.facility_name} ${s.address}`)}`;
  return [
    '[SafeShift] Nhắc ca',
    `Quán: ${s.facility_name}`,
    `Địa chỉ: ${s.address}`,
    `Giờ: ${fmtRange(s.starts_at, s.ends_at)}`,
    `Việc: ${JOB_LABEL[s.job_type]}`,
    `Bản đồ: ${maps}`,
    'Bạn nhớ đến sớm 10 phút. Nếu bận thì báo ngay cho nhóm vận hành nhé.',
  ].join('\n');
}

function ownerText(s: PendingConfirmation) {
  return (
    `[SafeShift] Anh/chị xác nhận giúp ca ${JOB_LABEL[s.job_type]} ${fmtRange(s.starts_at, s.ends_at)} tại ${s.facility_name} nhé. ` +
    `Bấm link là được, không cần đăng nhập. Hạn chót: ${fmtDateTime(s.confirm_expires_at)}.\n${SITE_URL}/confirm/${s.confirm_token}`
  );
}

/** Phần thân của ca sắp tới: dùng trong thẻ (Khung) và khi bung một dòng ở các kiểu xem gọn. */
function UpcomingBody({ s, now }: { s: DispatchShift; now: number }) {
  const primaries = s.claims.filter((c) => c.role === 'primary');
  const backups = s.claims.filter((c) => c.role === 'backup');
  const notEnded = new Date(s.ends_at).getTime() > now;
  return (
      <div className="space-y-4">
        <div>
          <p className="text-lg font-semibold text-ink">{s.facility_name}</p>
          <p className="text-base text-ink">{s.address}</p>
          <p className="text-base text-ink">
            Chủ quán: {s.owner_name} · <Tel phone={s.owner_phone} />
          </p>
          <DemoPhoneNote />
        </div>

        <div>
          <p className="text-base font-bold text-ink">
            Người chính ({primaries.length}/{s.headcount})
          </p>
          {primaries.length === 0 ? <p className="text-base text-ink-soft">Chưa có ai nhận.</p> : null}
          <ul className="mt-2 divide-y divide-rule border-y border-rule">
            {primaries.map((c) => (
              <li key={c.worker_id} className="py-2">
                <p className="flex flex-wrap items-center gap-2 text-base">
                  <PixelAvatar name={c.name} />
                  <span className="font-semibold">{c.name}</span>
                  <Tel phone={c.phone} block />
                  {c.minor ? <Badge tone="amber">dưới 18</Badge> : null}
                </p>
                {notEnded ? (
                  <Disclosure summary="Người chính báo bận">
                    <ActionForm action={primaryBusy} className="space-y-4 px-2 pb-2 pt-2">
                      <input type="hidden" name="shift_id" value={s.id} />
                      <input type="hidden" name="worker_id" value={c.worker_id} />
                      <Field label="Ghi chú">
                        <input name="note" className={inputCls} placeholder="Lý do, ai báo, lúc nào…" maxLength={300} />
                      </Field>
                      <SubmitButton variant="danger" confirm="Chuyển người dự phòng lên và ghi sự cố?">
                        {c.name} báo bận
                      </SubmitButton>
                    </ActionForm>
                  </Disclosure>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-base font-bold text-ink">Người dự phòng</p>
          {backups.length === 0 ? (
            <p className="mt-2"><Badge tone="amber">Chưa có dự phòng</Badge></p>
          ) : (
            <ul className="mt-2 space-y-2">
              {backups.map((c) => (
                <li key={c.worker_id} className="flex flex-wrap items-center gap-2 text-base">
                  <PixelAvatar name={c.name} />
                  <span className="font-semibold">{c.name}</span>
                  <Tel phone={c.phone} block />
                  {c.minor ? <Badge tone="amber">dưới 18</Badge> : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-2">
          <CopyButton text={reminderText(s)}>Sao chép tin nhắn nhắc ca</CopyButton>
          <Link href={`/employer/shifts/${s.id}`} className={linkCls}>Xem chi tiết ca</Link>
        </div>
      </div>
  );
}

const missingOf = (s: DispatchShift) => s.headcount - s.claims.filter((c) => c.role === 'primary').length;

function UpcomingBadges({ s, now }: { s: DispatchShift; now: number }) {
  const missing = missingOf(s);
  return (
    <>
      <StateBadge state={shiftState(s, now)} />
      {s.urgent ? <Badge tone="red">GẤP</Badge> : null}
      {missing > 0 ? <Badge tone="red">Thiếu {missing} người chính</Badge> : null}
    </>
  );
}

function UpcomingCard({ s, now }: { s: DispatchShift; now: number }) {
  return (
    <Card
      head={
        <ShiftSlab
          tone={missingOf(s) > 0 ? 'urgent' : shiftState(s, now)}
          starts={s.starts_at} ends={s.ends_at} date={fmtDate(s.starts_at)}
          top={<><span>{JOB_LABEL[s.job_type]}</span><UpcomingBadges s={s} now={now} /></>}
        />
      }
    >
      <UpcomingBody s={s} now={now} />
    </Card>
  );
}

function PendingBody({ s }: { s: PendingConfirmation }) {
  return (
      <div className="space-y-4">
        <div>
          <p className="text-lg font-semibold text-ink">{s.facility_name}</p>
          <p className="text-base text-ink">
            Chủ quán: {s.owner_name} · <Tel phone={s.owner_phone} />
          </p>
          <DemoPhoneNote />
          <p className="text-base text-ink">Hạn xác nhận: {fmtDateTime(s.confirm_expires_at)}</p>
        </div>
        <div className="space-y-2">
          {s.expired ? null : <CopyButton text={ownerText(s)}>Sao chép tin nhắn cho chủ quán</CopyButton>}
          <Link href={`/employer/shifts/${s.id}`} className={linkCls}>Xem chi tiết ca</Link>
        </div>
      </div>
  );
}

function PendingBadges({ s }: { s: PendingConfirmation }) {
  return (
    <>
      {s.expired ? <Badge tone="red">Quá hạn 72 giờ</Badge> : <Badge tone="amber">Chờ xác nhận</Badge>}
      {s.primary_count === 0 ? <Badge tone="gray">Không có người nhận</Badge> : null}
    </>
  );
}

function PendingCard({ s }: { s: PendingConfirmation }) {
  return (
    <Card
      head={
        <ShiftSlab
          tone={s.expired ? 'expired' : 'awaiting_confirm'}
          starts={s.starts_at} ends={s.ends_at} date={fmtDate(s.starts_at)}
          top={<><span>{JOB_LABEL[s.job_type]}</span><PendingBadges s={s} /></>}
        />
      }
    >
      <PendingBody s={s} />
    </Card>
  );
}

const COLUMNS = [
  { key: 'thieu', label: 'Thiếu người' },
  { key: 'du', label: 'Đủ người' },
  { key: 'dang-lam', label: 'Đang diễn ra' },
  { key: 'cho', label: 'Chờ xác nhận' },
];

export default async function DispatchPage({ searchParams }: { searchParams: Promise<{ 'bao-ban'?: string; xem?: string | string[]; mo?: string | string[] }> }) {
  const { supabase } = await requireRole('admin');
  const sp = await searchParams;
  const busyResult = sp['bao-ban'];
  const view = await getView('/admin', sp.xem, SHIFT_VIEWS);
  const { data, error } = await supabase.rpc('admin_dispatch_board');
  if (error) {
    return (
      <div className="space-y-4">
        <PageTitle>Bảng điều phối</PageTitle>
        <Alert tone="red">{friendlyError(error)}</Alert>
      </div>
    );
  }
  const board = data as DispatchBoard;
  const upcoming = board?.upcoming ?? [];
  const pending = board?.pending ?? [];
  const now = Date.now();
  const points: MapPoint[] = upcoming.flatMap((s) => s.lat == null || s.lng == null ? [] : [{
    id: s.id, lat: s.lat, lng: s.lng, text: fmtTime(s.starts_at),
    label: `${s.facility_name}, ${fmtRange(s.starts_at, s.ends_at)}`, href: `/employer/shifts/${s.id}`,
    tone: s.claims.filter((c) => c.role === 'primary').length >= s.headcount ? 'full' as const : s.urgent ? 'urgent' as const : 'open' as const,
  }]);
  const short = upcoming.filter((s) => missingOf(s) > 0).length;
  // Từ Bảng bấm một ca thì sang kiểu Dòng với đúng ca đó đang mở (`mo`), vì "báo bận" và tin nhắn nhắc chỉ có ở trang này.
  const openHref = (id: string) => `/admin?xem=dong&mo=${id}#ca-${id}`;
  const upcomingItems = upcoming.map((s) => shiftItem(s, {
    href: openHref(s.id), now, short: missingOf(s) > 0, open: sp.mo === s.id,
    group: missingOf(s) > 0 ? 'thieu' : shiftState(s, now) === 'in_progress' ? 'dang-lam' : 'du',
    badges: <UpcomingBadges s={s} now={now} />, detail: <UpcomingBody s={s} now={now} />,
  }));
  const pendingItems = pending.map((s) => shiftItem(s, {
    href: openHref(s.id), now, open: sp.mo === s.id, group: 'cho', badges: <PendingBadges s={s} />, detail: <PendingBody s={s} />,
  }));

  return (
    <div className="space-y-6">
      <PageTitle stat={{ n: short, label: 'ca thiếu' }} sub={`Cập nhật lúc ${fmtDateTime(new Date(now).toISOString())}.`}>
        Bảng điều phối
      </PageTitle>
      <LiveRefresh />

      {/* Kết quả "Người chính báo bận" (action primaryBusy chuyển hướng về đây); Flash tự xóa ?bao-ban khỏi URL. */}
      {busyResult === 'da-thay' ? (
        <Flash param="bao-ban" tone="green">
          Người dự phòng đã lên làm người chính, sự cố cũng đã ghi lại. Nhớ gọi báo cho người đó và chủ quán.
        </Flash>
      ) : busyResult === 'khong-du-phong' ? (
        <Flash param="bao-ban" tone="red">
          <b>Đã ghi sự cố nhưng ca này KHÔNG có người dự phòng.</b> Cần tìm người thay ngay.
        </Flash>
      ) : null}

      {points.length > 0 ? (
        <ShiftMap points={points} className="h-72 lg:h-96" caption="Ca trong 24 giờ tới. Chạm vào ghim để mở ca." />
      ) : null}

      <ViewSwitch base="/admin" view={view} options={SHIFT_VIEWS} />

      {view === 'cot' ? (
        <>
          {short > 0 ? <Alert tone="red">Có {short} ca đang thiếu người chính.</Alert> : null}
          <ItemView view={view} items={[...upcomingItems, ...pendingItems]} heads={SHIFT_HEADS} columns={COLUMNS} />
        </>
      ) : (
      // Khung: hai cột từ 1024px, ca sắp diễn ra (việc gấp) bên trái, ca chờ xác nhận bên phải. Kiểu gọn cần bề ngang nên xếp dọc.
      <div className={`grid gap-8 ${view === 'khung' ? 'lg:grid-cols-2 lg:items-start' : ''}`}>
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Ca trong 24 giờ tới ({upcoming.length})</h2>
          {short > 0 ? <Alert tone="red">Có {short} ca đang thiếu người chính.</Alert> : null}
          {upcoming.length === 0 ? (
            <Empty>Không có ca nào trong 24 giờ tới.</Empty>
          ) : view === 'khung' ? (
            upcoming.map((s) => <UpcomingCard key={s.id} s={s} now={now} />)
          ) : <ItemView view={view} items={upcomingItems} heads={SHIFT_HEADS} />}
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Ca chờ chủ quán xác nhận ({pending.length})</h2>
          {pending.length === 0 ? (
            <Empty>Không có ca nào đang chờ xác nhận.</Empty>
          ) : view === 'khung' ? (
            pending.map((s) => <PendingCard key={s.id} s={s} />)
          ) : <ItemView view={view} items={pendingItems} heads={SHIFT_HEADS} />}
        </section>
      </div>
      )}
    </div>
  );
}
