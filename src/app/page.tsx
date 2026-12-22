import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { ShiftMap, type MapPoint } from '@/components/map';
import { Alert, Card, ShiftCard, SlotStrip, btn } from '@/components/ui';
import { getContext, homeFor } from '@/lib/auth';
import { APP_NAME, JOB_LABEL, NO_FEE } from '@/lib/constants';
import { fmtTime, vnDateInput } from '@/lib/format';
import type { Shift } from '@/lib/types';

/** Ca minh họa (không phải ca thật), luôn là ngày mai; tọa độ và khu vực theo dữ liệu mẫu trong migration 0005. */
function demoShifts(now: number): Shift[] {
  const day = vnDateInput(now + 86_400_000);
  const base = {
    facility_id: '', headcount: 1, description: null, urgent: false, allow_minor: true, status: 'open', created_at: '',
    address: '', maps_url: null, primary_count: 0, backup_count: 0, my_role: null,
  } as const;
  const time = (from: string, to: string) => ({ starts_at: `${day}T${from}:00+07:00`, ends_at: `${day}T${to}:00+07:00` });
  return [
    { ...base, ...time('17:00', '21:00'), id: 'd1', job_type: 'pha_che', hourly_wage: 30000, urgent: true, facility_name: 'Phê La Vũng Tàu', facility_type: 'cafe', area: 'bai_truoc', lat: 10.3477, lng: 107.0743 },
    { ...base, ...time('08:00', '12:00'), id: 'd2', job_type: 'phuc_vu', hourly_wage: 28000, headcount: 2, primary_count: 1, facility_name: 'OASIS SEA Coffee & Tea', facility_type: 'cafe', area: 'khac', lat: 10.3553, lng: 107.0614 },
  ];
}

const STEPS: { title: string; text: string }[] = [
  { title: 'Xác minh quán tận nơi', text: 'Nhóm vận hành đến quán, kiểm tra địa chỉ và người liên hệ. Chưa xác minh thì chưa đăng được ca.' },
  { title: 'Quán đăng ca', text: 'Chọn loại việc, giờ làm, số người và mức lương. Quán tick cam kết không thu phí, không đặt cọc, không giữ giấy tờ.' },
  { title: 'Người làm nhận ca', text: 'Người nhận đầu tiên là người chính. Hết chỗ chính thì người nhận kế là người dự phòng.' },
  { title: 'Trước ca', text: 'Người chính hủy thì người dự phòng tự lên thay. Quán không phải đăng lại ca.' },
  { title: 'Sau ca', text: 'Chủ quán xác nhận bằng một link, không cần đăng nhập. Link dùng một lần, trong 72 giờ sau khi ca kết thúc.' },
  { title: 'Hồ sơ ca làm', text: 'Ca đã xác nhận vào hồ sơ ca làm của người làm. Hồ sơ chỉ chia sẻ khi người làm bật.' },
];

// Tuần mẫu của một người làm 17 tuổi (dữ liệu mẫu): sáng đi học, ca nằm vào giờ trống. Giờ tính theo số thập phân (13.5 = 13:30).
// Mọi ca nằm trong 06:00–22:00 và dài tối đa 8 giờ, đúng rào cho người dưới 18; cộng lại 18 giờ, dưới giới hạn 40 giờ/tuần.
type Block = { from: number; to: number; kind: 'school' | 'shift'; label: string };
const WEEK: { day: string; long: string; blocks: Block[] }[] = [
  { day: 'T2', long: 'Thứ 2', blocks: [{ from: 7, to: 11.5, kind: 'school', label: 'Học' }] },
  { day: 'T3', long: 'Thứ 3', blocks: [{ from: 7, to: 11.5, kind: 'school', label: 'Học' }, { from: 14, to: 18, kind: 'shift', label: JOB_LABEL.phuc_vu }] },
  { day: 'T4', long: 'Thứ 4', blocks: [{ from: 7, to: 11.5, kind: 'school', label: 'Học' }] },
  { day: 'T5', long: 'Thứ 5', blocks: [{ from: 7, to: 11.5, kind: 'school', label: 'Học' }, { from: 17, to: 21, kind: 'shift', label: JOB_LABEL.thu_ngan }] },
  { day: 'T6', long: 'Thứ 6', blocks: [{ from: 7, to: 11.5, kind: 'school', label: 'Học' }] },
  { day: 'T7', long: 'Thứ 7', blocks: [{ from: 7, to: 11.5, kind: 'school', label: 'Học' }, { from: 13, to: 17, kind: 'shift', label: JOB_LABEL.pha_che }] },
  { day: 'CN', long: 'Chủ nhật', blocks: [{ from: 8, to: 14, kind: 'shift', label: JOB_LABEL.ho_tro_su_kien }] },
];
const T0 = 6; // thước của hero chỉ vẽ khung 06:00–22:00
const T1 = 22;
const hh = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
const short = (h: number) => (h % 1 ? `${Math.floor(h)}:30` : `${h}`);
const at = (h: number) => `${((h - T0) / (T1 - T0)) * 100}%`;

// Khoảnh khắc chuyển động duy nhất của trang: các ca lần lượt được "tô" vào thời khóa biểu như nét bút dạ quang
// (clip-path mở từ trái sang, 420ms, mỗi ca trễ thêm 160ms). Giảm chuyển động: chỉ mờ dần.
const WEEK_CSS = `
@keyframes tt-write{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes tt-fade{from{opacity:0}}
.tt-shift{animation:tt-write 420ms cubic-bezier(0.23,1,0.32,1) backwards}
@media (prefers-reduced-motion:reduce){.tt-shift{animation-name:tt-fade}}`;

function Week() {
  let n = 0;
  const total = WEEK.flatMap((d) => d.blocks).filter((b) => b.kind === 'shift').reduce((a, b) => a + b.to - b.from, 0);
  return (
    <figure className="overflow-hidden rounded-ui border border-rule bg-white text-ink">
      <style>{WEEK_CSS}</style>
      <p className="border-b border-rule bg-brand-tint px-4 py-2 text-base font-bold">Một tuần của người làm 17 tuổi</p>
      <div className="p-4">
      <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2" aria-hidden="true">
        <span />
        <div className="tabular relative h-6 font-num text-sm font-semibold text-ink-soft">
          {[6, 10, 14, 18, 22].map((h) => (
            <span key={h} className={`absolute top-0 ${h === T0 ? '' : h === T1 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: at(h) }}>{h}h</span>
          ))}
        </div>
      </div>
      <ul className="space-y-2">
        {WEEK.map((d) => (
          <li key={d.day} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-2">
            <span className="font-display text-base font-bold text-ink"><span aria-hidden="true">{d.day}</span><span className="sr-only">{d.long}</span></span>
            <div className="relative h-10 overflow-hidden rounded-ui border border-rule-strong bg-white">
              {[10, 14, 18].map((h) => <div key={h} aria-hidden="true" className="absolute inset-y-0 w-px bg-rule-strong/40" style={{ left: at(h) }} />)}
              {d.blocks.map((b) => {
                const shift = b.kind === 'shift';
                const delay = shift ? 300 + n++ * 160 : 0;
                return (
                  <div key={b.from}
                    className={`absolute inset-y-0 flex items-center overflow-hidden px-2 ${shift ? 'tt-shift bg-brand text-white' : 'bg-rule text-ink-soft'}`}
                    style={{ left: at(b.from), width: `calc(${at(b.to)} - ${at(b.from)})`, animationDelay: shift ? `${delay}ms` : undefined }}>
                    <span className="sr-only">{shift ? `Ca ${b.label.toLowerCase()}` : 'Giờ học'}, {hh(b.from)}–{hh(b.to)}</span>
                    <span aria-hidden="true" className="tabular whitespace-nowrap font-num text-base font-semibold">
                      {shift ? null : <span className="font-sans text-sm sm:hidden">Học</span>}
                      <span className={shift ? '' : 'hidden sm:inline'}><span className="hidden xl:inline">{b.label} </span>{short(b.from)}–{short(b.to)}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 space-y-2 border-t border-rule pt-4 text-base text-ink">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-4 w-6 rounded-ui bg-rule" />Giờ học</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-4 w-6 rounded-ui bg-brand" />Ca làm</span>
          <span className="font-semibold"><span className="tabular font-num text-lg">{total}</span> giờ ca trong tuần, giới hạn 40 giờ</span>
        </p>
        <p>Người dưới 18 tuổi chỉ nhận được ca trong khung 06:00–22:00, dài tối đa 8 giờ.</p>
        <p className="text-ink-soft">Tuần minh họa, dữ liệu mẫu.</p>
      </figcaption>
      </div>
    </figure>
  );
}

const h2 = 'font-display text-2xl font-bold leading-tight text-ink sm:text-3xl'; // cùng cỡ với PageTitle của các trang trong app

function Point({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 p-4 lg:grid-cols-[16rem_1fr] lg:gap-8">
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="text-base text-ink">{children}</p>
    </div>
  );
}

const tab = (text: string) => <h3 className="text-base font-bold text-ink">{text}</h3>;

export default async function HomePage({ searchParams }: { searchParams: Promise<{ 'da-xoa'?: string }> }) {
  const { user, profile } = await getContext();
  if (user && profile) redirect(profile.status === 'locked' ? '/account' : homeFor(profile.role));
  if (user) redirect('/register');
  const sp = await searchParams;
  const now = Date.now();
  const shifts = demoShifts(now);
  const pins = shifts.map((x): MapPoint => ({
    id: x.id, lat: x.lat!, lng: x.lng!, text: fmtTime(x.starts_at), label: `${JOB_LABEL[x.job_type]}, ${x.facility_name}`, tone: x.urgent ? 'urgent' : 'open',
  }));
  return (
    <div>
      {/* Dải đầu cùng nền với thanh trên và rail của app (như PublicBand ở /f, /s). */}
      <section className="surface-dark bg-brand-deep text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-8 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-12 lg:px-8 lg:pb-12 lg:pt-8">
          <div className="space-y-6">
            {sp['da-xoa'] ? <Alert tone="green">Tài khoản và toàn bộ dữ liệu của bạn đã được xóa.</Alert> : null}
            <h1 className="font-display text-4xl font-bold leading-tight lg:text-5xl lg:leading-tight">Ca gấp có người.<br />Đi làm an toàn.</h1>
            <div className="max-w-[34rem] space-y-2 text-lg">
              <p>{APP_NAME} kết nối quán đã xác minh tận nơi ở Vũng Tàu với học sinh từ 15 tuổi và sinh viên.</p>
              <p className="text-brand-tint">Ca nằm vào giờ trống sau giờ học. Mỗi ca xong là một dòng kinh nghiệm thật.</p>
            </div>
            <p className="flex items-center gap-2 text-lg font-bold">
              <ShieldCheck className="h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
              {NO_FEE}
            </p>
            <div className="sm:max-w-xs">
              <Link href="/login" className={`${btn('primary')} !bg-accent !text-ink`}>Dùng thử bản mô phỏng</Link>
            </div>
          </div>
          <Week />
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 lg:px-8 lg:py-12">
        <section className="space-y-4">
          <h2 className={h2}>Tìm ca gần nhà</h2>
          <p className="text-base text-ink-soft">Mỗi thẻ là một ca: giờ làm, lương, quán và số chỗ còn lại. Hai ca dưới đây là dữ liệu mẫu.</p>
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
            <ul className="space-y-4">
              {shifts.map((x) => <li key={x.id}><ShiftCard shift={x} now={now} /></li>)}
            </ul>
            <ShiftMap points={pins} className="h-96 lg:h-[36rem]" caption="Bản đồ minh họa, dữ liệu mẫu" />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className={h2}>Cách hoạt động</h2>
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((x, i) => (
              <li key={x.title} className="flex">
                <Card className="w-full" tab={tab(`${i + 1}. ${x.title}`)}><p className="text-base text-ink">{x.text}</p></Card>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className={h2}>Người chính hủy, ca vẫn có người</h2>
          <p className="text-base text-ink-soft">Ví dụ một ca cần 2 người, từ lúc nhận đến lúc có người hủy.</p>
          <div className="grid gap-4 md:grid-cols-3">
            <Card tab={tab('Ca còn chỗ')}><SlotStrip headcount={2} primary={1} backup={0} /></Card>
            <Card tab={tab('Đủ người, có dự phòng')}><SlotStrip headcount={2} primary={2} backup={1} /></Card>
            <Card tab={tab('Dự phòng lên thay')}><SlotStrip headcount={2} primary={2} backup={0} /></Card>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className={h2}>Những gì giữ cho ca làm an toàn</h2>
          <div className="divide-y divide-rule rounded-ui border border-rule bg-white">
            <Point title="Chỉ quán đã xác minh mới đăng ca">
              Nhóm vận hành đến tận nơi kiểm tra địa chỉ và người liên hệ trước khi quán được đăng ca. Chỉ nhận quán cà phê,
              nhà hàng, homestay và khách sạn nhỏ; cơ sở có tên bar, pub, club, karaoke hay mát xa bị chặn.
            </Point>
            <Point title="Rào an toàn cho người dưới 18 tuổi">
              Người dưới 18 tuổi chỉ thấy và nhận được ca trong khoảng 06:00–22:00, dài tối đa 8 giờ, do quán cho phép nhận
              người dưới 18 tuổi. Người làm cần phụ huynh đồng ý và nhóm vận hành duyệt. Các giới hạn này được chặn ngay trong
              cơ sở dữ liệu, không chỉ trên màn hình.
            </Point>
            <Point title="Giới hạn cho mọi người làm">
              Không nhận quá 40 giờ mỗi tuần và không nhận hai ca trùng giờ. Ca có mức lương thấp hơn mức tối thiểu bị từ chối
              ngay khi quán đăng.
            </Point>
            <Point title="Không thu phí, không đặt cọc">
              Mỗi ca đăng đều kèm cam kết của quán: không thu phí, không đặt cọc, không giữ giấy tờ của người làm.
            </Point>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <Card tab={<h2 className="text-lg font-bold text-ink">Dành cho người làm</h2>}>
            <ul className="list-disc space-y-2 pl-6 text-base text-ink marker:text-brand">
              <li>Không đặt cọc, không giữ giấy tờ.</li>
              <li>Chỉ có việc phù hợp: phục vụ, pha chế, thu ngân, dọn phòng, lễ tân, phụ bếp nhẹ, hỗ trợ sự kiện.</li>
              <li>Dưới 18 tuổi: chỉ ca kết thúc trước 22:00, tối đa 8 giờ, có phụ huynh đồng ý.</li>
              <li>Mỗi ca xong được ghi vào hồ sơ ca làm để bạn đi xin việc sau này.</li>
            </ul>
          </Card>
          <Card tab={<h2 className="text-lg font-bold text-ink">Dành cho chủ quán</h2>}>
            <ul className="list-disc space-y-2 pl-6 text-base text-ink marker:text-brand">
              <li>Đăng ca bằng một biểu mẫu ngắn. Mỗi ca có người chính và người dự phòng.</li>
              <li>Người làm đã được nhóm vận hành duyệt.</li>
              <li>Sau ca chỉ cần bấm link xác nhận, không cần đăng nhập.</li>
            </ul>
          </Card>
        </section>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-semibold text-ink">Đây là bản mô phỏng, chỉ có dữ liệu mẫu.</p>
          <div className="sm:w-80">
            <Link href="/login" className={btn('primary')}>Dùng thử bản mô phỏng</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
