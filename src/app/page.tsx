import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { ShiftMap, type MapPoint } from '@/components/map';
import { Alert, SlotStrip, btn } from '@/components/ui';
import { getContext, homeFor } from '@/lib/auth';
import { APP_NAME, JOB_LABEL, NO_FEE } from '@/lib/constants';

/** Ghim minh họa: tọa độ ba quán đã xác minh trong supabase/seed.sql (gần đúng, không phải ca thật), trải rộng theo kinh độ để không chồng nhau ở 360px. */
const DEMO_PINS: MapPoint[] = [
  { id: 'd1', lat: 10.3477, lng: 107.0743, text: '1', label: 'Phê La Vũng Tàu, quán cà phê', tone: 'open' },
  { id: 'd2', lat: 10.3553, lng: 107.0614, text: '2', label: 'OASIS SEA Coffee & Tea, quán cà phê', tone: 'open' },
  { id: 'd3', lat: 10.3531, lng: 107.0871, text: '3', label: 'Texas Chicken, nhà hàng', tone: 'open' },
];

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
    <figure className="rounded-ui border border-rule bg-white p-4 sm:p-6">
      <style>{WEEK_CSS}</style>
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
            <div className="relative h-12 rounded-ui border border-rule bg-chalk">
              {[10, 14, 18].map((h) => <div key={h} aria-hidden="true" className="absolute inset-y-0 w-px bg-rule" style={{ left: at(h) }} />)}
              {d.blocks.map((b) => {
                const shift = b.kind === 'shift';
                const delay = shift ? 300 + n++ * 160 : 0;
                return (
                  <div key={b.from}
                    className={`absolute inset-y-1 flex items-center overflow-hidden rounded-[6px] px-2 ${shift ? 'tt-shift bg-brand text-white' : 'border border-dashed border-rule-strong bg-white text-ink-soft'}`}
                    style={{ left: at(b.from), width: `calc(${at(b.to)} - ${at(b.from)})`, animationDelay: shift ? `${delay}ms` : undefined }}>
                    <span className="sr-only">{shift ? `Ca ${b.label.toLowerCase()}` : 'Giờ học'}, {hh(b.from)}–{hh(b.to)}</span>
                    <span aria-hidden="true" className="tabular whitespace-nowrap font-num text-base font-semibold">
                      {shift ? null : <span className="font-sans text-sm sm:hidden">Học</span>}
                      <span className={shift ? '' : 'hidden sm:inline'}><span className="hidden lg:inline">{b.label} </span>{short(b.from)}–{short(b.to)}</span>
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
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-4 w-6 rounded-[4px] border border-dashed border-rule-strong bg-white" />Giờ học</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-4 w-6 rounded-[4px] bg-brand" />Ca làm</span>
          <span className="font-semibold"><span className="tabular font-num text-lg">{total}</span> giờ ca trong tuần, giới hạn 40 giờ</span>
        </p>
        <p>Người dưới 18 tuổi chỉ nhận được ca trong khung 06:00–22:00, dài tối đa 8 giờ.</p>
        <p className="text-ink-soft">Tuần minh họa của người làm 17 tuổi, dữ liệu mẫu.</p>
      </figcaption>
    </figure>
  );
}

function Point({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-t border-rule py-6 lg:grid-cols-[16rem_1fr] lg:gap-8">
      <h3 className="text-xl font-bold text-ink">{title}</h3>
      <div className="space-y-4 text-base text-ink">{children}</div>
    </div>
  );
}

function Demo({ caption, headcount, primary, backup }: { caption: string; headcount: number; primary: number; backup: number }) {
  return (
    <div className="space-y-2 rounded-ui border border-rule bg-white p-4">
      <p className="text-base font-semibold text-ink">{caption}</p>
      <SlotStrip headcount={headcount} primary={primary} backup={backup} />
    </div>
  );
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ 'da-xoa'?: string }> }) {
  const { user, profile } = await getContext();
  if (user && profile) redirect(profile.status === 'locked' ? '/account' : homeFor(profile.role));
  if (user) redirect('/register');
  const sp = await searchParams;
  return (
    <div>
      <section className="border-b border-rule">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-12 lg:px-8 lg:py-16">
          <div className="space-y-6">
            {sp['da-xoa'] ? <Alert tone="green">Tài khoản và toàn bộ dữ liệu của bạn đã được xóa.</Alert> : null}
            <h1 className="font-display text-5xl font-extrabold leading-[1.05] text-ink lg:text-6xl">Ca gấp có người. Đi làm an toàn.</h1>
            <div className="max-w-[34rem] space-y-2 text-lg text-ink">
              <p>{APP_NAME} kết nối quán đã xác minh tận nơi ở Vũng Tàu với học sinh từ 15 tuổi và sinh viên.</p>
              <p className="text-ink-soft">Ca nằm vào giờ trống sau giờ học. Mỗi ca xong là một dòng kinh nghiệm thật.</p>
            </div>
            <p className="flex items-center gap-2 text-lg font-bold text-ink">
              <ShieldCheck className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
              {NO_FEE}
            </p>
            <div className="sm:max-w-xs">
              <Link href="/login" className={`${btn('primary')} !min-h-[3.75rem]`}>Dùng thử bản mô phỏng</Link>
            </div>
          </div>
          <Week />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-16">
        <h2 className="mb-6 font-display text-4xl font-bold text-ink">Cách hoạt động</h2>
        <ol className="grid gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t border-rule pt-4">
              <span className="tabular font-num text-5xl font-bold leading-none text-brand" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-2 text-xl font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-base text-ink">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 space-y-4">
          <p className="text-lg font-semibold text-ink">Một ca cần 2 người, từ lúc nhận đến lúc có người hủy</p>
          <div className="grid gap-4 md:grid-cols-3">
            <Demo caption="Ca còn chỗ" headcount={2} primary={1} backup={0} />
            <Demo caption="Đủ người chính, đã có dự phòng" headcount={2} primary={2} backup={1} />
            <Demo caption="Người chính hủy, dự phòng lên thay" headcount={2} primary={2} backup={0} />
          </div>
          <p className="text-base text-ink-soft">Ví dụ minh họa.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-4 px-4 pb-8 lg:px-8 lg:pb-16">
        <h2 className="font-display text-4xl font-bold text-ink">Ca nằm ở đâu trên bản đồ</h2>
        <p className="text-base text-ink">Người làm xem quán nào gần nhà trước khi nhận ca. Chủ quán tự ghim vị trí quán.</p>
        <ShiftMap points={DEMO_PINS} className="h-96 lg:h-[28rem]" caption="Bản đồ minh họa, dữ liệu mẫu" />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8 lg:px-8 lg:pb-16">
        <h2 className="mb-6 font-display text-4xl font-bold text-ink">Những gì giữ cho ca làm an toàn</h2>
        <Point title="Chỉ quán đã xác minh mới đăng ca">
          <p>
            Nhóm vận hành đến tận nơi kiểm tra địa chỉ và người liên hệ trước khi quán được đăng ca. Chỉ nhận quán cà phê,
            nhà hàng, homestay và khách sạn nhỏ; cơ sở có tên bar, pub, club, karaoke hay mát xa bị chặn.
          </p>
        </Point>
        <Point title="Rào an toàn cho người dưới 18 tuổi">
          <p>
            Người dưới 18 tuổi chỉ thấy và nhận được ca trong khoảng 06:00–22:00, dài tối đa 8 giờ, do quán cho phép nhận
            người dưới 18 tuổi. Người làm cần phụ huynh đồng ý và nhóm vận hành duyệt. Các giới hạn này được chặn ngay trong
            cơ sở dữ liệu, không chỉ trên màn hình.
          </p>
        </Point>
        <Point title="Giới hạn cho mọi người làm">
          <p>
            Không nhận quá 40 giờ mỗi tuần và không nhận hai ca trùng giờ. Ca có mức lương thấp hơn mức tối thiểu bị từ chối
            ngay khi quán đăng.
          </p>
        </Point>
        <Point title="Không thu phí, không đặt cọc">
          <p>Mỗi ca đăng đều kèm cam kết của quán: không thu phí, không đặt cọc, không giữ giấy tờ của người làm.</p>
        </Point>
      </section>

      <section className="border-t border-rule bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-16">
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-bold text-ink">Dành cho người làm</h2>
            <ul className="list-disc space-y-2 pl-6 text-base text-ink marker:text-brand">
              <li>Không đặt cọc, không giữ giấy tờ.</li>
              <li>Chỉ có việc phù hợp: phục vụ, pha chế, thu ngân, dọn phòng, lễ tân, phụ bếp nhẹ, hỗ trợ sự kiện.</li>
              <li>Dưới 18 tuổi: chỉ ca kết thúc trước 22:00, tối đa 8 giờ, có phụ huynh đồng ý.</li>
              <li>Mỗi ca xong được ghi vào hồ sơ ca làm để bạn đi xin việc sau này.</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-bold text-ink">Dành cho chủ quán</h2>
            <ul className="list-disc space-y-2 pl-6 text-base text-ink marker:text-brand">
              <li>Đăng ca bằng một biểu mẫu ngắn. Mỗi ca có người chính và người dự phòng.</li>
              <li>Người làm đã được nhóm vận hành duyệt.</li>
              <li>Sau ca chỉ cần bấm link xác nhận, không cần đăng nhập.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-accent">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="text-lg font-semibold text-ink">Đây là bản mô phỏng, chỉ có dữ liệu mẫu.</p>
          <div className="sm:w-80">
            <Link href="/login" className={btn('primary')}>Dùng thử bản mô phỏng</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
