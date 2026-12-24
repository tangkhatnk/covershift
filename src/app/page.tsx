import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { demoLogin } from '@/app/actions';
import { ActionForm, Flash, SubmitButton } from '@/components/client';
import { DayStory } from '@/components/day-story';
import { ShiftMap, type MapPoint } from '@/components/map';
import { ShiftCard, btn } from '@/components/ui';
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

// Chữ cỡ áp phích chỉ có ở trang chủ nên nằm ở đây, không thành token. Đầu trang: bốn khối ca của tiêu đề lần lượt được "tô"
// vào thước giờ (clip-path mở từ trái, 420ms, cách nhau 140ms). Giảm chuyển động: chỉ mờ dần.
// Màn thấp (điện thoại còn thanh địa chỉ, từ 640px): cảnh `DayStory` thu gọn để thước giờ không bị cắt ở đáy.
const HOME_CSS = `
@keyframes tt-write{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes tt-fade{from{opacity:0}}
.hero-word{font-size:clamp(3.25rem,18vw,8rem);line-height:1.36;font-variation-settings:'wdth' 75;letter-spacing:-0.02em;animation:tt-write 420ms cubic-bezier(0.23,1,0.32,1) backwards}
.poster-num{font-size:clamp(4rem,19vw,8rem);line-height:1;letter-spacing:-0.03em}
.poster-h{font-size:clamp(2.75rem,12vw,5.5rem);line-height:1.1}
.day-story{height:calc(520vh - 3.5rem);height:calc(100svh - 3.5rem + 420svh)}
.day-stage{height:calc(100vh - 3.5rem);height:calc(100svh - 3.5rem);min-height:32rem}
.day-clock{font-size:min(44vw,34vh,24rem);font-size:min(44vw,34svh,24rem);line-height:.85;letter-spacing:-0.04em}
@media (max-width:1023px) and (max-height:820px){.day-stage{row-gap:.5rem}.day-panel{padding-top:.5rem;padding-bottom:.5rem}.day-title{font-size:1.125rem}.day-clock{font-size:clamp(3rem,90vh - 27.2rem,36vw);font-size:clamp(3rem,90svh - 27.2rem,36vw)}.day-panel h3{font-size:1.5rem}.day-body{gap:.5rem}.day-in+.day-in{padding:.5rem 1rem}}
@media (min-width:1024px){.hero-word{font-size:min(11.2vw,8.6rem,21svh)}.poster-num{font-size:7.5rem}}
@media (prefers-reduced-motion:reduce){.hero-word{animation-name:tt-fade}}`;

function Week() {
  const total = WEEK.flatMap((d) => d.blocks).filter((b) => b.kind === 'shift').reduce((a, b) => a + b.to - b.from, 0);
  return (
    <figure className="overflow-hidden rounded-ui border border-rule bg-white text-ink">
      <p className="border-b border-rule bg-brand-tint px-4 py-2 text-base font-bold">Một tuần của một bạn 17 tuổi</p>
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
                return (
                  <div key={b.from}
                    className={`absolute inset-y-0 flex items-center overflow-hidden px-2 ${shift ? 'bg-brand text-white' : 'bg-rule text-ink-soft'}`}
                    style={{ left: at(b.from), width: `calc(${at(b.to)} - ${at(b.from)})` }}>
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
          <span className="font-semibold"><span className="tabular font-num text-lg">{total}</span> giờ làm trong tuần, tối đa là 40</span>
        </p>
        <p className="text-ink-soft">Tuần minh họa, dữ liệu mẫu.</p>
      </figcaption>
      </div>
    </figure>
  );
}

const h2 = 'font-display poster-h font-bold text-ink';

// Tiêu đề trang nằm trên thước 16 giờ (6h–22h) như bốn ca làm; ở điện thoại mỗi khối một hàng, lệch trái phải.
const WORDS = [
  { text: 'Ca gấp', at: 'lg:col-[1/8] lg:row-start-1', tone: 'bg-danger text-white' },
  { text: 'có người.', at: 'justify-self-end lg:col-[8/17] lg:row-start-1', tone: 'bg-accent text-ink' },
  { text: 'Đi làm', at: 'lg:col-[2/8] lg:row-start-2', tone: 'bg-brand text-white' },
  { text: 'an toàn.', at: 'justify-self-end lg:col-[8/16] lg:row-start-2', tone: 'bg-white text-ink' },
];

const RULES: { num: string; title: string; text: string; tone: string }[] = [
  { num: '0đ', title: 'Người làm không mất đồng nào', text: 'Quán cũng không được bắt đặt cọc hay giữ giấy tờ.', tone: 'bg-accent' },
  { num: '22:00', title: 'Dưới 18 tuổi, trễ nhất làm tới giờ này', text: 'Bạn chỉ thấy ca trong khung 06:00–22:00, và phải có phụ huynh đồng ý.', tone: 'bg-white' },
  { num: '8 giờ', title: 'Ca dài nhất khi chưa đủ 18 tuổi', text: 'Ca dài hơn thì hệ thống không cho nhận.', tone: 'bg-white' },
  { num: '40 giờ', title: 'Làm nhiều nhất trong một tuần', text: 'Đủ 18 tuổi rồi cũng vậy. Hai ca trùng giờ thì chỉ nhận được một.', tone: 'bg-brand-tint' },
];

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
      <style>{HOME_CSS}</style>
      {/* Dải đầu cùng nền với thanh trên và rail của app (như PublicBand ở /f, /s). */}
      <section className="surface-dark flex min-h-[calc(100svh-3.5rem)] flex-col bg-brand-deep text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-8 px-4 pb-8 pt-4 lg:px-8 lg:pb-12">
          {sp['da-xoa'] ? <Flash param="da-xoa">Đã xóa tài khoản và toàn bộ dữ liệu của bạn.</Flash> : null}
          <div className="relative flex flex-1 flex-col pb-4 pt-10">
            <div aria-hidden="true" className="tabular absolute inset-0 font-num text-base font-semibold text-brand-tint">
              {[6, 8, 10, 12, 14, 16, 18, 20, 22].map((h) => (
                <div key={h} className={`absolute inset-y-0 border-l border-white/25 ${h % 4 === 2 ? '' : 'hidden sm:block'}`} style={{ left: at(h) }}>
                  <span className={`absolute top-0 ${h === T1 ? 'right-2' : 'left-2'}`}>{h}h</span>
                </div>
              ))}
            </div>
            <h1 className="relative grid flex-1 content-center gap-2 font-display font-extrabold lg:grid-cols-[repeat(16,minmax(0,1fr))] lg:gap-y-4">
              {WORDS.map((w, i) => (
                <span key={w.text} className={`hero-word w-fit whitespace-nowrap rounded-ui px-4 lg:w-full lg:justify-self-stretch lg:text-center ${w.at} ${w.tone}`}
                  style={{ animationDelay: `${150 + i * 140}ms` }}>{w.text} </span>
              ))}
            </h1>
          </div>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:gap-12">
            <div className="space-y-4">
              <p className="max-w-[40rem] text-lg lg:text-xl">Trên {APP_NAME}, quán ở Vũng Tàu thiếu người thì đăng ca, học sinh từ 15 tuổi và sinh viên rảnh giờ nào nhận ca giờ đó. Quán phải được xác minh tận nơi rồi mới đăng được.</p>
              <p className="flex items-center gap-2 text-lg font-bold">
                <ShieldCheck className="h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
                {NO_FEE}
              </p>
            </div>
            <Link href="/login" className={`${btn('primary')} !bg-accent !text-ink`}>Dùng thử bản mô phỏng</Link>
          </div>
        </div>
      </section>

      <DayStory />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-6xl space-y-8 px-4 lg:px-8">
          <div className="space-y-4">
            <h2 className={h2}>Tìm ca gần nhà</h2>
            <p className="max-w-[40rem] text-lg text-ink-soft">Nhìn thẻ là biết làm mấy giờ, lương bao nhiêu, ở quán nào và còn mấy chỗ. Hai ca dưới đây là ca mẫu.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
            <ul className="space-y-4">
              {shifts.map((x) => <li key={x.id}><ShiftCard shift={x} now={now} /></li>)}
            </ul>
            <div className="min-w-0">
              <ShiftMap points={pins} className="h-96 lg:h-[41rem]" caption="Bản đồ minh họa, dữ liệu mẫu" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-rule bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-6xl space-y-8 px-4 lg:px-8">
          <div className="space-y-4">
            <h2 className={h2}>Luật an toàn khi nhận ca</h2>
            <p className="max-w-[40rem] text-lg text-ink-soft">Quán nào muốn đăng ca cũng phải để nhóm vận hành đến tận nơi xem trước. Bar, pub, club, karaoke, mát xa thì chúng tôi không nhận.</p>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-ui border border-rule bg-rule md:grid-cols-2">
            {RULES.map((r) => (
              <div key={r.num} className={`flex flex-col gap-2 p-4 lg:p-8 ${r.tone}`}>
                <dt className="order-2 text-xl font-bold text-ink">{r.title}</dt>
                <dd className="poster-num tabular order-1 font-num font-extrabold text-ink">{r.num}</dd>
                <dd className="order-3 text-base text-ink">{r.text}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-8 pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12">
            <div className="space-y-4">
              <h3 className="font-display text-3xl font-bold leading-tight text-ink lg:text-5xl lg:leading-tight">Học xong rồi mới đi làm</h3>
              <p className="text-lg text-ink">Sáng đi học, chiều tối hoặc cuối tuần đi làm. Bốn ca trong tuần này đều đúng giới hạn cho người dưới 18 tuổi.</p>
            </div>
            <Week />
          </div>
        </div>
      </section>

      {/* Mỗi nửa rộng tối đa 32rem: nửa khung max-w-6xl trừ lề hai bên, để mép ngoài thẳng với các phần trên. */}
      <section aria-label="Bắt đầu" className="grid lg:grid-cols-2">
        <div className="surface-dark flex flex-col gap-6 bg-brand px-4 py-12 text-white lg:items-end lg:px-8 lg:py-24">
          <div className="flex w-full flex-1 flex-col gap-6 lg:max-w-[32rem]">
            <h2 className="poster-h font-display font-bold">Bạn muốn đi làm</h2>
            <p className="flex-1 text-lg">Có phục vụ, pha chế, thu ngân, dọn phòng, lễ tân, phụ bếp nhẹ và hỗ trợ sự kiện. Quán xác nhận ca nào thì ca đó vào hồ sơ của bạn. Hồ sơ để riêng, bạn bật chia sẻ thì người khác mới xem được.</p>
            <ActionForm action={demoLogin} className="space-y-4 sm:max-w-sm [&_button]:!bg-white [&_button]:!text-brand">
              <input type="hidden" name="who" value="worker" />
              <SubmitButton>Thử vai người làm</SubmitButton>
            </ActionForm>
          </div>
        </div>
        <div className="flex flex-col gap-6 bg-accent px-4 py-12 text-ink lg:px-8 lg:py-24">
          <div className="flex w-full flex-1 flex-col gap-6 lg:max-w-[32rem]">
            <h2 className="poster-h font-display font-bold">Quán cần người</h2>
            <p className="flex-1 text-lg">Anh/chị điền mấy ô là đăng được ca. Ai nhận ca cũng đã được nhóm vận hành duyệt trước. Xong ca, anh/chị có 72 giờ để bấm link xác nhận.</p>
            <ActionForm action={demoLogin} className="space-y-4 sm:max-w-sm [&_button]:!bg-ink [&_button]:!text-white">
              <input type="hidden" name="who" value="employer" />
              <SubmitButton>Thử vai chủ quán</SubmitButton>
            </ActionForm>
          </div>
        </div>
      </section>
      <p className="bg-chalk px-4 py-6 text-center text-lg font-semibold text-ink">SafeShift đang là bản mô phỏng, các ca trên này đều là dữ liệu mẫu.</p>
    </div>
  );
}
