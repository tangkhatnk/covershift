'use client';

import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { SlotStrip, StateBadge } from './ui';
import type { ShiftState } from '@/lib/format';

// Khoảnh khắc chính của trang chủ: cuộn qua một ngày của một ca gấp. Sân khấu dính dưới thanh trên, đồng hồ chạy theo cuộn,
// cả màn đổi màu theo giờ. Không giữ cuộn; chữ của mọi chặng luôn có trong DOM nên trình đọc màn hình đọc được hết.
// 14:30 là hủy trước ca hơn 2 tiếng: đúng luật thì người dự phòng tự lên người chính (`_cancel_claim_internal`).
type Step = { h: number; title: string; text: string; state: ShiftState; primary: number; backup: number; bg: string };
const STEPS: Step[] = [
  { h: 9, title: 'Quán thiếu người tối nay', text: 'Quán đăng ca gấp, ghi rõ giờ làm, lương và cần mấy người. Muốn đăng, quán phải cam kết không thu phí, không đặt cọc, không giữ giấy tờ.', state: 'open', primary: 0, backup: 0, bg: 'bg-chalk text-ink' },
  { h: 11.75, title: 'Tan học, có người nhận', text: 'Ai nhận trước thì làm người chính của ca.', state: 'filled', primary: 1, backup: 0, bg: 'bg-accent text-ink' },
  { h: 12.25, title: 'Thêm một người dự phòng', text: 'Chỗ chính đã có người, bạn nhận sau đứng dự phòng.', state: 'filled', primary: 1, backup: 1, bg: 'bg-accent text-ink' },
  { h: 14.5, title: 'Người chính hủy, ca vẫn có người', text: 'Người dự phòng được đưa lên thay ngay, quán khỏi phải đăng lại ca.', state: 'filled', primary: 1, backup: 0, bg: 'surface-dark bg-danger text-white' },
  { h: 17, title: 'Vào ca', text: 'Đúng 5 giờ chiều, quán đủ người cho ca tối.', state: 'in_progress', primary: 1, backup: 0, bg: 'surface-dark bg-brand text-white' },
  { h: 21, title: 'Xong ca, hồ sơ dày thêm một chút', text: 'Chủ quán bấm link xác nhận, không cần đăng nhập. Ca này nằm trong hồ sơ của người làm, sau này đi xin việc thì đem ra dùng.', state: 'confirmed', primary: 1, backup: 0, bg: 'surface-dark bg-brand-deep text-white' },
];
const T0 = 6;
const T1 = 22;
const at = (h: number) => `${((h - T0) / (T1 - T0)) * 100}%`;
const clock = (h: number) => {
  const m = Math.round((h * 60) / 5) * 5;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export function DayStory() {
  const wrap = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLParagraphElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    const draw = () => {
      raf = 0;
      if (!wrap.current || !stage.current) return;
      const box = wrap.current.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage.current).top) || 0;
      const run = box.height - stage.current.offsetHeight;
      if (run <= 0) return;
      const f = Math.min(Math.max((top - box.top) / run, 0), 0.9999) * STEPS.length;
      const n = Math.floor(f);
      // Mỗi chặng đứng yên nửa đầu, nửa sau đồng hồ chạy tới giờ kế tiếp. Giảm chuyển động: nhảy thẳng theo chặng.
      const k = still.matches || n === STEPS.length - 1 ? 0 : Math.max((f - n - 0.5) / 0.5, 0);
      const h = STEPS[n].h + ((STEPS[n + 1]?.h ?? STEPS[n].h) - STEPS[n].h) * k;
      if (time.current) time.current.textContent = clock(h);
      if (head.current) head.current.style.left = at(h);
      setI(n);
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask); };
  }, []);

  const dark = STEPS[i].bg.startsWith('surface-dark');
  return (
    <section ref={wrap} aria-labelledby="mot-ngay" className="day-story">
      <div ref={stage} className={`day-stage sticky top-14 overflow-hidden transition-colors duration-500 ${STEPS[i].bg}`}>
        <div className="mx-auto flex h-full max-w-6xl flex-col justify-between gap-4 px-4 py-6 lg:px-8 lg:py-8">
          <h2 id="mot-ngay" className="font-display text-2xl font-bold leading-tight sm:text-3xl">Một ngày của một ca gấp</h2>
          <p ref={time} aria-hidden="true" className="day-clock tabular font-num font-extrabold">{clock(STEPS[0].h)}</p>
          <ol className="grid">
            {STEPS.map((s, n) => (
              <li key={s.h} className={`grid content-start gap-4 [grid-area:1/1] transition-opacity duration-200 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12 ${n === i ? '' : 'pointer-events-none opacity-0'}`}>
                <div className="space-y-2">
                  <h3 className="font-display text-3xl font-bold leading-tight lg:text-5xl lg:leading-tight"><span className="sr-only">{clock(s.h)}: </span>{s.title}</h3>
                  <p className="max-w-[34rem] text-base lg:text-lg">{s.text}</p>
                </div>
                <div className="rounded-ui border border-rule bg-white p-4 text-ink">
                  <p className="mb-2 flex flex-wrap items-center justify-between gap-2 text-base font-bold">Pha chế 17:00–21:00 <StateBadge state={s.state} /></p>
                  {s.state === 'confirmed'
                    ? <p className="flex min-h-[4.5rem] items-center gap-2 text-base"><ShieldCheck className="h-8 w-8 shrink-0 text-ok" aria-hidden="true" />4 giờ pha chế đã vào hồ sơ ca làm.</p>
                    : <SlotStrip headcount={1} primary={s.primary} backup={s.backup} />}
                </div>
              </li>
            ))}
          </ol>
          <div aria-hidden="true">
            <div className="relative h-6 rounded-full border border-rule-strong bg-white">
              <div className="absolute inset-y-0 bg-rule" style={{ left: at(7), width: `${(4.5 / 16) * 100}%` }} />
              <div className="absolute inset-y-0 bg-brand" style={{ left: at(17), width: `${(4 / 16) * 100}%` }} />
              <div ref={head} className="absolute -inset-y-2 w-2 -translate-x-1/2 rounded-full border border-white bg-ink" style={{ left: at(STEPS[0].h) }} />
            </div>
            <div className={`tabular relative mt-3 h-5 font-num text-sm font-semibold ${dark ? 'text-white' : 'text-ink'}`}>
              {[6, 10, 14, 18, 22].map((h) => (
                <span key={h} className={`absolute top-0 ${h === T0 ? '' : h === T1 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: at(h) }}>{h}h</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
