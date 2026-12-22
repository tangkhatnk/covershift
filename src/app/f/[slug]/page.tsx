import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Alert, Empty, PageTitle, Stars, btn } from '@/components/ui';
import { ShiftMap } from '@/components/map';
import { PublicShiftBox } from '../shift-box';
import { PublicBand, PublicBody } from '../public-parts';
import { APP_NAME, AREA_LABEL, FACILITY_TYPE_LABEL } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import type { PublicFacility } from '@/lib/types';

// Dùng chung cho generateMetadata và trang: một lượt gọi RPC mỗi request.
const loadFacility = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_public_facility', { p_slug: slug });
  // Mã sai, quán chưa xác minh, chờ duyệt hay đã gỡ đều trả cùng một lỗi nghiệp vụ P0001.
  if (error) return { facility: null, failed: error.code !== 'P0001' };
  return { facility: data as PublicFacility, failed: false };
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { facility: f } = await loadFacility((await params).slug);
  const base = { robots: { index: false, follow: false } };
  if (!f) return { title: 'Trang quán', ...base };
  const title = f.name;
  const description = `${FACILITY_TYPE_LABEL[f.type]} · ${AREA_LABEL[f.area]} · ${f.open_shifts.length} ca đang mở. Ca làm ngắn hạn trên ${APP_NAME}.`;
  return { title, description, ...base, openGraph: { title, description, type: 'website', siteName: APP_NAME, locale: 'vi_VN' } };
}

function Stat({ label, value, extra }: { label: string; value: string; extra?: React.ReactNode }) {
  return (
    <div className="flex flex-col-reverse justify-end rounded-ui border border-rule bg-white p-4 text-center">
      <dt className="mt-2 text-base font-semibold text-ink-soft">{label}</dt>
      <dd>
        <span className="tabular font-num block text-6xl font-extrabold leading-tight text-ink">{value}</span>
        {extra ? <span className="block" aria-hidden="true">{extra}</span> : null}
      </dd>
    </div>
  );
}

export default async function PublicFacilityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { facility: f, failed } = await loadFacility((await params).slug);
  if (failed) {
    return (
      <PublicBody>
        <PageTitle>Trang quán</PageTitle>
        <Alert tone="red">Chưa tải được trang. Vui lòng thử lại sau ít phút.</Alert>
      </PublicBody>
    );
  }
  if (!f) notFound();
  const hasPin = f.lat != null && f.lng != null;
  const mapsHref = f.maps_url && /^https:\/\//i.test(f.maps_url)
    ? f.maps_url
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${f.name} ${f.address}`)}`;

  return (
    <>
      <PublicBand title={f.name} sub={`${FACILITY_TYPE_LABEL[f.type]} · ${AREA_LABEL[f.area]}`} />
      <PublicBody>
        <dl className="grid grid-cols-2 gap-4">
          <Stat label="Ca đã hoàn thành" value={String(f.completed_shifts)} />
          <Stat
            label={f.review_count > 0 ? `${f.review_count} lượt đánh giá` : 'Đánh giá'}
            value={f.avg_stars != null ? `${f.avg_stars}/5` : '—'}
            extra={<Stars value={f.avg_stars} />}
          />
        </dl>

        <section className="space-y-2 rounded-ui border border-rule bg-white p-4">
          <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Địa chỉ</h2>
          <p className="break-words text-lg text-ink">{f.address}</p>
          <a href={mapsHref} target="_blank" rel="noopener noreferrer" className={btn('secondary', false)}>Xem bản đồ</a>
          {hasPin ? (
            <div className="border-t border-rule pt-4">
              <ShiftMap
                className="h-64"
                points={[{ id: f.slug, lat: f.lat!, lng: f.lng!, text: f.name, label: `${f.name}, ${f.address}`, tone: 'open' }]}
              />
            </div>
          ) : null}
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Ca đang mở ({f.open_shifts.length})</h2>
          {f.open_shifts.length ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {f.open_shifts.map((s) => (
                <li key={s.id}><PublicShiftBox shift={s} href={`/s/${s.id}`} /></li>
              ))}
            </ul>
          ) : (
            <Empty>Quán chưa có ca nào đang mở.</Empty>
          )}
        </section>
      </PublicBody>
    </>
  );
}
