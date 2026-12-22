import Link from 'next/link';
import { resolveReport } from '@/app/actions';
import { ActionForm, SubmitButton, ViewSwitch } from '@/components/client';
import { Alert, Badge, Card, DemoPhoneNote, Empty, Field, PageTitle, Tel, inputCls } from '@/components/ui';
import { ItemView, type Item } from '@/components/views';
import { requireRole } from '@/lib/auth';
import { friendlyError } from '@/lib/errors';
import { ADMIN_VIEWS, REPORT_KIND_LABEL } from '@/lib/constants';
import { fmtDateTime } from '@/lib/format';
import { getView } from '@/lib/view';
import type { AdminReport } from '@/lib/types';
import { Pager, pageOf } from '../pager';

export const metadata = { title: 'Hộp báo cáo' };

const PAGE_SIZE = 8; // thẻ đầy đủ
const PAGE_SIZE_COMPACT = 20;
const HEADS = ['Nội dung', 'Lúc', 'Quán', 'Người gửi', 'Trạng thái'];

function Kind({ r }: { r: AdminReport }) {
  const open = r.status === 'open';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="blue">{REPORT_KIND_LABEL[r.kind] ?? r.kind}</Badge>
      <Badge tone={open ? 'red' : 'green'}>{open ? 'Đang mở' : 'Đã xử lý'}</Badge>
    </div>
  );
}

function Body({ r }: { r: AdminReport }) {
  return (
    <div className="space-y-2">
      <p className="whitespace-pre-wrap break-words text-base text-ink">{r.body}</p>
      {r.admin_note ? (
        <p className="break-words text-base text-ink">
          <span className="font-bold">Ghi chú xử lý:</span> {r.admin_note}
        </p>
      ) : null}
    </div>
  );
}

function Related({ r }: { r: AdminReport }) {
  const shiftLabel = [r.facility_name, r.starts_at ? fmtDateTime(r.starts_at) : null].filter(Boolean).join(' · ');
  if (!r.shift_id && !r.reporter_name && !r.subject_name) return <p className="text-base text-ink-soft">Không có.</p>;
  return (
    <div className="space-y-1 text-base text-ink">
      {r.shift_id ? (
        <p>
          Ca liên quan:{' '}
          <Link href={`/employer/shifts/${r.shift_id}`} className="font-semibold text-brand underline underline-offset-4">
            {shiftLabel || 'Xem ca'}
          </Link>
        </p>
      ) : null}
      {r.reporter_name ? (
        <p>Người gửi: {r.reporter_name} · <Tel phone={r.reporter_phone} /></p>
      ) : null}
      {r.subject_name ? (
        <>
          <p>Người liên quan: {r.subject_name} · <Tel phone={r.subject_phone} /></p>
          <DemoPhoneNote />
        </>
      ) : null}
    </div>
  );
}

function Resolve({ r }: { r: AdminReport }) {
  return (
    <ActionForm action={resolveReport} className="space-y-4">
      <input type="hidden" name="report_id" value={r.id} />
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <Field label="Đã xử lý thế nào?">
          <input name="note" maxLength={500} className={inputCls} />
        </Field>
        <SubmitButton>Đánh dấu đã xử lý</SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ trang?: string | string[]; xem?: string | string[]; mo?: string | string[] }> }) {
  const { supabase } = await requireRole('admin');
  const sp = await searchParams;
  const view = await getView('/admin/reports', sp.xem, ADMIN_VIEWS);
  const size = view === 'khung' ? PAGE_SIZE : PAGE_SIZE_COMPACT;
  const { data, error } = await supabase.rpc('admin_list_reports');
  if (error) {
    return (
      <div className="space-y-4">
        <PageTitle>Hộp báo cáo</PageTitle>
        <Alert tone="red">{friendlyError(error)}</Alert>
      </div>
    );
  }
  const list = (data ?? []) as AdminReport[];
  const openCount = list.filter((r) => r.status === 'open').length;
  const { page, pages } = pageOf(sp.trang, list.length, size);
  const shown = list.slice((page - 1) * size, page * size);
  const body = (r: AdminReport) => (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-8">
        <Body r={r} />
        <Related r={r} />
      </div>
      {r.status === 'open' ? <Resolve r={r} /> : null}
    </div>
  );
  const items = (): Item[] => shown.map((r) => {
    const title = r.body.length > 90 ? `${r.body.slice(0, 90)}…` : r.body;
    return {
      id: r.id, open: sp.mo === r.id, detail: body(r), href: `/admin/reports?trang=${page}&xem=dong&mo=${r.id}#ca-${r.id}`,
      media: null, title, sub: [fmtDateTime(r.created_at), r.facility_name, r.reporter_name].filter(Boolean).join(' · '), badges: <Kind r={r} />,
      cells: [fmtDateTime(r.created_at), r.facility_name ?? '—', r.reporter_name ?? '—', <Kind key="k" r={r} />],
    };
  });
  return (
    <div className="space-y-6">
      <PageTitle sub="Hiện tối đa 300 báo cáo gần nhất.">Hộp báo cáo</PageTitle>
      <Alert tone={openCount > 0 ? 'red' : 'green'}>
        {openCount > 0 ? `${openCount} báo cáo đang mở cần xử lý.` : 'Không có báo cáo nào đang mở.'}
      </Alert>
      {list.length === 0 ? (
        <Empty>Chưa có báo cáo nào.</Empty>
      ) : (
        <>
          <ViewSwitch base="/admin/reports" view={view} options={ADMIN_VIEWS} />
          {/* Khung: một thẻ cho mỗi báo cáo; từ 1024px nội dung và người liên quan chia hai cột. */}
          {view === 'khung' ? (
            <div className="space-y-4">
              {shown.map((r) => (
                <Card key={r.id} tab={<><Kind r={r} /><span className="text-base text-ink-soft">{fmtDateTime(r.created_at)}</span></>}>{body(r)}</Card>
              ))}
            </div>
          ) : <ItemView view={view} items={items()} heads={HEADS} />}
          <Pager base="/admin/reports" page={page} pages={pages} />
        </>
      )}
    </div>
  );
}
