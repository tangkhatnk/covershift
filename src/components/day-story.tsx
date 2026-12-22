'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShieldCheck } from 'lucide-react';
import { SlotStrip, StateBadge } from './ui';
import type { ShiftState } from '@/lib/format';

gsap.registerPlugin(ScrollTrigger);

// Khoảnh khắc chính của trang chủ: cuộn qua một ngày của một ca gấp. Mỗi chặng là một tấm đủ nền, đồng hồ, chữ, thước giờ;
// cuộn thì tấm sau "tô" đè lên tấm trước từ trái sang, mép tô chạy xuyên qua chữ số đồng hồ. Sân khấu dính bằng CSS `sticky`
// (không `pin`: thanh địa chỉ điện thoại co giãn không làm giật), không giữ cuộn; chữ của mọi chặng luôn có trong DOM.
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
const TITLE = 'Một ngày của một ca gấp';
const T0 = 6;
const T1 = 22;
const pct = (h: number) => ((h - T0) / (T1 - T0)) * 100;
const at = (h: number) => `${pct(h)}%`;
const clock = (h: number) => {
  const m = Math.round((h * 60) / 5) * 5;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export function DayStory() {
  const wrap = useRef<HTMLElement>(null);
  const stage = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = wrap.current;
    const box = stage.current;
    if (!root || !box) return;
    const pick = gsap.utils.selector(root);
    const panels = pick('.day-panel');
    const inner = (n: number) => gsap.utils.toArray<HTMLElement>('.day-in', panels[n]);
    const clocks = pick('.day-clock');
    const heads = pick('.day-head');
    const now = { h: STEPS[0].h };
    const draw = () => {
      const t = clock(now.h);
      for (const el of clocks) if (el.textContent !== t) el.textContent = t;
      // Vạch giờ nằm trong lớp rộng bằng thước, dời cả lớp bằng transform nên không phải tính lại bố cục.
      gsap.set(heads, { x: 0, xPercent: pct(now.h) });
    };
    const top = () => parseFloat(getComputedStyle(box).top) || 0;
    const range = { trigger: root, start: () => `top ${top()}px`, end: () => `bottom ${top() + box.offsetHeight}px`, invalidateOnRefresh: true };

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Một đơn vị thời gian = một chặng: đứng yên 0,4 rồi đồng hồ chạy tới giờ kế tiếp; chữ cũ mờ đi trước, tấm mới mới tô vào
      // (không để chữ hai chặng lẫn nhau), chữ mới lên sau cùng.
      const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: draw, scrollTrigger: { ...range, scrub: 0.5 } });
      STEPS.slice(1).forEach((s, i) => {
        tl.to(now, { h: s.h, duration: 0.6 }, i + 0.4)
          .to(inner(i), { y: -24, opacity: 0, duration: 0.2 }, i + 0.4)
          .fromTo(panels[i + 1], { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4 }, i + 0.6)
          .from(inner(i + 1), { y: 40, opacity: 0, duration: 0.25, stagger: 0.08, ease: 'power2.out' }, i + 0.75);
      });
      const slots = (n: number) => gsap.utils.toArray<SVGSVGElement>('[data-slots] svg', panels[n]);
      // 11:45 và 12:15: dấu tick được viết vào ô vừa có người.
      [slots(1)[0], slots(2)[1]].forEach((slot, i) => {
        const tick = slot.querySelector('path')!;
        const len = tick.getTotalLength();
        tl.fromTo(tick, { strokeDasharray: `${len} ${len + 10}`, strokeDashoffset: len + 2 }, { strokeDashoffset: 0, duration: 0.2 }, i + 1.1);
      });
      // 14:30: người dự phòng trượt sang thế chỗ người chính.
      const [main, backup] = slots(3);
      tl.from(main, { x: () => backup.getBoundingClientRect().left - main.parentElement!.getBoundingClientRect().left, duration: 0.25, ease: 'power2.inOut' }, 3.1);
      tl.set({}, {}, STEPS.length); // chặng cuối cũng đứng yên trọn một đơn vị
    });
    mm.add('(prefers-reduced-motion: reduce)', () => {
      let shown = -1;
      const show = (progress: number) => {
        const n = Math.min(Math.floor(progress * STEPS.length), STEPS.length - 1);
        if (n === shown) return;
        gsap.to(panels, { opacity: (i: number) => (i <= n ? 1 : 0), duration: shown < 0 ? 0 : 0.2, overwrite: true });
        shown = n;
        now.h = STEPS[n].h;
        draw();
      };
      gsap.set(panels, { clipPath: 'none' });
      const st = ScrollTrigger.create({ ...range, onUpdate: (self) => show(self.progress), onRefresh: (self) => show(self.progress) });
      show(st.progress);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={wrap} aria-labelledby="mot-ngay" className="day-story">
      <h2 id="mot-ngay" className="sr-only">{TITLE}</h2>
      {/* Các tấm chồng lên nhau, dùng chung hàng của lưới (`subgrid`) để đồng hồ và thước giờ ở đúng một chỗ trên mọi tấm. */}
      <ol ref={stage} className="day-stage sticky top-14 grid grid-cols-[minmax(0,1fr)] grid-rows-[repeat(4,auto)] content-between gap-y-4 overflow-hidden">
        {STEPS.map((s, n) => {
          const dark = s.bg.startsWith('surface-dark');
          return (
            <li key={s.h} className={`day-panel col-start-1 row-span-4 row-start-1 grid grid-rows-[subgrid] content-between px-[max(1rem,calc(50%_-_36rem_+_1rem))] py-6 lg:px-[max(2rem,calc(50%_-_36rem_+_2rem))] lg:py-8 ${n ? '[clip-path:inset(0_100%_0_0)]' : ''} ${s.bg}`}>
              <p aria-hidden="true" className="day-title font-display text-2xl font-bold leading-tight sm:text-3xl">{TITLE}</p>
              <p aria-hidden="true" className="day-clock tabular font-num font-extrabold">{clock(STEPS[0].h)}</p>
              <div className="day-body grid content-start gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
                <div className="day-in space-y-2">
                  <h3 className="font-display text-3xl font-bold leading-tight lg:text-5xl lg:leading-tight"><span className="sr-only">{clock(s.h)}: </span>{s.title}</h3>
                  <p className="max-w-[34rem] text-base lg:text-lg">{s.text}</p>
                </div>
                <div className="day-in rounded-ui border border-rule bg-white p-4 text-ink">
                  <p className="mb-2 flex flex-wrap items-center justify-between gap-2 text-base font-bold">Pha chế 17:00–21:00 <StateBadge state={s.state} /></p>
                  {s.state === 'confirmed'
                    ? <p className="flex min-h-[4.5rem] items-center gap-2 text-base"><ShieldCheck className="h-8 w-8 shrink-0 text-ok" aria-hidden="true" />4 giờ pha chế đã vào hồ sơ ca làm.</p>
                    : <div data-slots><SlotStrip headcount={1} primary={s.primary} backup={s.backup} /></div>}
                </div>
              </div>
              <div aria-hidden="true">
                <div className="relative h-6 rounded-full border border-rule-strong bg-white">
                  <div className="absolute inset-y-0 bg-rule" style={{ left: at(7), width: `${(4.5 / 16) * 100}%` }} />
                  <div className="absolute inset-y-0 bg-brand" style={{ left: at(17), width: `${(4 / 16) * 100}%` }} />
                  <div className="day-head absolute -inset-y-2 inset-x-0" style={{ transform: `translateX(${at(STEPS[0].h)})` }}>
                    <div className="h-full w-2 -translate-x-1/2 rounded-full border border-white bg-ink" />
                  </div>
                </div>
                <div className={`tabular relative mt-3 h-5 font-num text-sm font-semibold ${dark ? 'text-white' : 'text-ink'}`}>
                  {[6, 10, 14, 18, 22].map((h) => (
                    <span key={h} className={`absolute top-0 ${h === T0 ? '' : h === T1 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: at(h) }}>{h}h</span>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
