import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Circle, CircleCheck, LogOut } from 'lucide-react';
import { deleteAccount } from '@/app/actions';
import { ActionForm, CopyButton, SubmitButton } from '@/components/client';
import { IsoScene } from '@/components/iso';
import { PixelAvatar } from '@/components/pixel';
import { Alert, Badge, Card, Check, PageTitle, Stars, btn } from '@/components/ui';
import { getContext, homeFor } from '@/lib/auth';
import { AREA_LABEL, FACILITY_STATUS_LABEL, FACILITY_TYPE_LABEL, SITE_URL } from '@/lib/constants';
import type { PublicFacility, Role } from '@/lib/types';

export const metadata = { title: 'Tài khoản' };

const ROLE_LABEL: Record<Role, string> = { worker: 'Người làm', employer: 'Chủ quán / cơ sở', admin: 'Nhóm vận hành' };
type FacilityRow = { id: string; public_slug: string; lat: number | null; name: string; address: string; verified: boolean; status: keyof typeof FACILITY_STATUS_LABEL };

/**
 * Quán nhìn từ phía người làm: đúng những gì trang công khai `/f/[slug]` đang hiện. Chỉ có điểm và số lượt chấm:
 * nhận xét bằng chữ chỉ nhóm vận hành đọc (form đánh giá đã hứa với người làm như vậy).
 */
function ShopFront({ shop, pinned, jobs }: { shop: PublicFacility; pinned: boolean; jobs: number }) {
  const path = `/f/${shop.slug}`;
  const stats = [
    { label: shop.review_count ? `${shop.review_count} lượt chấm` : 'Chưa ai chấm', value: shop.avg_stars != null ? `${shop.avg_stars}/5` : '—', extra: <Stars value={shop.avg_stars} /> },
    { label: 'Ca đã xong', value: String(shop.completed_shifts) },
    { label: 'Ca đang mở', value: String(shop.open_shifts.length) },
  ];
  const steps = [
    { ok: pinned, done: 'Đã ghim vị trí, người làm thấy quán trên bản đồ.', todo: 'Chưa ghim vị trí nên quán không hiện trên bản đồ.', href: '/employer', cta: 'Ghim vị trí' },
    { ok: shop.open_shifts.length > 0, done: `Đang có ${shop.open_shifts.length} ca mở cho người làm nhận.`, todo: 'Chưa có ca nào đang mở.', href: '/employer/new-shift', cta: 'Đăng ca' },
    { ok: jobs > 0, done: `Đang có ${jobs} tin tuyển dụng lâu dài.`, todo: 'Chưa có tin tuyển dụng lâu dài.', href: '/employer/jobs/new', cta: 'Đăng tin' },
    { ok: shop.review_count > 0, done: 'Đã có người làm chấm điểm quán.', todo: 'Chưa ai chấm điểm. Xác nhận ca xong thì người làm mới chấm được.', href: '/employer?loc=cho-xac-nhan', cta: 'Xem ca chờ xác nhận' },
  ];
  return (
    <section className="overflow-hidden rounded-ui border border-rule bg-white">
      <div className="flex flex-col gap-4 bg-accent p-4 pb-0 text-ink sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 sm:pb-4">
          <h2 className="break-words font-display text-4xl font-extrabold leading-tight">{shop.name}</h2>
          <p className="mt-2 text-base">{FACILITY_TYPE_LABEL[shop.type]} · {AREA_LABEL[shop.area]}</p>
          <p className="break-words text-base">{shop.address}</p>
          <p className="mt-2"><Badge tone="green">Đã xác minh</Badge></p>
        </div>
        <IsoScene role="employer" className="-mr-2 -mt-12 w-44 shrink-0 self-end sm:mr-0 sm:mt-0 sm:w-64" />
      </div>
      <div className="space-y-6 p-4">
        <div>
          <h3 className="text-lg font-bold text-ink">Người làm thấy gì về quán</h3>
          <dl className="mt-2 grid gap-px overflow-hidden rounded-ui border border-rule bg-rule sm:grid-cols-3">
            {stats.map((x) => (
              <div key={x.label} className="flex flex-col-reverse justify-end bg-white p-4">
                <dt className="text-base text-ink-soft">{x.label}</dt>
                <dd><span className="tabular block font-num text-5xl font-extrabold leading-tight text-ink">{x.value}</span>{x.extra}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-base text-ink-soft">Điểm do người đã làm ở quán chấm. Nhận xét bằng chữ chỉ nhóm vận hành đọc được.</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-ink">Để người làm dễ tìm đến quán</h3>
          <ul className="mt-2 divide-y divide-rule">
            {steps.map((x) => (
              <li key={x.cta} className="flex items-start gap-2 py-2 text-base text-ink">
                {x.ok ? <CircleCheck className="mt-1 h-5 w-5 shrink-0 text-ok" aria-hidden="true" /> : <Circle className="mt-1 h-5 w-5 shrink-0 text-rule-strong" aria-hidden="true" />}
                <p className="min-w-0">{x.ok ? x.done : <>{x.todo}{' '}<Link href={x.href} className="font-semibold text-brand underline underline-offset-4">{x.cta}</Link></>}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link href={path} className={btn('primary')}>Xem trang quán</Link>
          <CopyButton text={`${SITE_URL}${path}`}>Sao chép link quán</CopyButton>
        </div>
      </div>
    </section>
  );
}

// Không dùng requireRole: tài khoản bị khóa hoặc chưa đăng ký vẫn phải vào được để đăng xuất / xóa.
export default async function AccountPage() {
  const { supabase, user, profile } = await getContext();
  if (!user) redirect('/login');

  let facility: FacilityRow | null = null;
  let shop: PublicFacility | null = null;
  let jobs = 0;
  if (profile?.role === 'employer') {
    const { data } = await supabase.from('facilities').select('id, public_slug, lat, name, address, verified, status').eq('owner_id', user.id).maybeSingle();
    facility = data as FacilityRow | null;
    // Quán chưa xác minh hoặc đã gỡ thì chưa có trang công khai: giữ thẻ trạng thái bên dưới.
    if (facility?.verified && facility.status === 'active') {
      const [pub, posts] = await Promise.all([
        supabase.rpc('get_public_facility', { p_slug: facility.public_slug }),
        supabase.from('job_posts').select('id', { count: 'exact', head: true })
          .eq('facility_id', facility.id).eq('status', 'open').gt('expires_at', new Date().toISOString()),
      ]);
      shop = (pub.data ?? null) as PublicFacility | null;
      jobs = posts.count ?? 0;
    }
  }

  return (
    <div className="space-y-4">
      <PageTitle art={profile && !shop ? <IsoScene role={profile.role} /> : undefined}>Tài khoản</PageTitle>

      {profile?.status === 'locked' ? (
        <Alert tone="red"><b>Tài khoản đang bị khóa.</b> Vui lòng liên hệ nhóm vận hành.</Alert>
      ) : null}

      {shop ? <ShopFront shop={shop} pinned={facility?.lat != null} jobs={jobs} /> : null}

      <Card>
        {profile?.role === 'worker' ? <PixelAvatar name={profile.full_name} className="mb-4 h-24 w-24" /> : null}
        <dl className="space-y-4 text-lg">
          {profile ? (
            <div><dt className="text-base text-ink-soft">Họ tên</dt><dd className="font-semibold">{profile.full_name}</dd></div>
          ) : null}
          <div><dt className="text-base text-ink-soft">Email đăng nhập</dt><dd className="font-semibold [overflow-wrap:anywhere]">
            {/* Cho ngắt dòng ở trước "@" và "." để không lẻ một chữ cái mồ côi. */}
            {user.email ? user.email.split(/(?=[@.])/).map((part, i) => <span key={i}>{i > 0 ? <wbr /> : null}{part}</span>) : '(không có)'}
          </dd></div>
          {profile ? (
            <div><dt className="text-base text-ink-soft">Vai trò</dt><dd className="font-semibold">{ROLE_LABEL[profile.role]}</dd></div>
          ) : null}
        </dl>
        {profile && profile.status === 'active' ? (
          <p className="mt-2 text-base">
            <Link href={profile.role === 'worker' ? '/profile' : homeFor(profile.role)} className="inline-flex min-h-[3rem] items-center font-semibold text-brand underline underline-offset-4">
              {profile.role === 'worker' ? 'Xem và sửa hồ sơ' : 'Về trang chính'}
            </Link>
          </p>
        ) : null}
      </Card>

      {!profile ? (
        <Card>
          <p className="mb-4 text-base text-ink">Bạn đã đăng nhập nhưng chưa đăng ký xong.</p>
          <Link href="/register" className={btn('primary')}>Đăng ký tiếp</Link>
        </Card>
      ) : null}

      {facility && !shop ? (
        <Card>
          <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Cơ sở của tôi</h2>
          <p className="mt-2 text-lg font-semibold">{facility.name}</p>
          <p className="text-base text-ink">{facility.address}</p>
          <p className="mt-2 flex flex-wrap gap-2">
            <Badge tone={facility.status === 'active' ? 'green' : facility.status === 'removed' ? 'red' : 'amber'}>
              {FACILITY_STATUS_LABEL[facility.status]}
            </Badge>
            <Badge tone={facility.verified ? 'green' : 'gray'}>{facility.verified ? 'Đã xác minh' : 'Chưa xác minh'}</Badge>
          </p>
          {!facility.verified && facility.status === 'pending' ? (
            <p className="mt-2 text-base text-ink">Nhóm vận hành sẽ đến tận nơi xác minh. Xong là anh/chị đăng ca được.</p>
          ) : null}
          {facility.status === 'removed' ? (
            <p className="mt-2 text-base text-danger">Cơ sở đã bị gỡ nên không đăng ca được. Vui lòng liên hệ nhóm vận hành.</p>
          ) : null}
        </Card>
      ) : null}

      <form action="/auth/logout" method="post">
        <button className={btn('secondary')}>
          <LogOut className="h-5 w-5" aria-hidden="true" />
          Đăng xuất
        </button>
      </form>

      {profile && profile.role !== 'admin' ? (
        <Card className="!border-danger">
          <h2 className="font-display text-2xl font-extrabold leading-tight text-danger">Xóa tài khoản</h2>
          <ul className="mt-2 list-disc space-y-2 pl-6 text-base text-ink">
            <li>Xóa <b>vĩnh viễn</b> toàn bộ dữ liệu của bạn: hồ sơ, số điện thoại, lịch sử ca, đánh giá.</li>
            <li>Các ca sắp tới của bạn sẽ bị hủy.</li>
            <li>Không khôi phục lại được.</li>
          </ul>
          <ActionForm action={deleteAccount} className="mt-4 space-y-4">
            <Check name="confirm" required>Tôi hiểu và muốn xóa vĩnh viễn tài khoản của mình.</Check>
            <SubmitButton variant="danger" confirm="Xóa vĩnh viễn tài khoản và toàn bộ dữ liệu? Không khôi phục lại được.">
              Xóa tài khoản
            </SubmitButton>
          </ActionForm>
        </Card>
      ) : null}
    </div>
  );
}
