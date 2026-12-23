'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';

/**
 * Chuyển động của ba cảnh ở /login. Mỗi ô: màn vào (sàn trượt ra từ mép trái, đồ và người rơi xuống, laptop mở, thẻ ca bay ra
 * hoặc ghim rơi xuống bản đồ) rồi diễn một lượt và đứng yên; rê chuột vào ô nào thì ô đó diễn lại tới khi rời đi.
 * Không lặp mãi khi không ai chạm tới. Giảm chuyển động: không chạy gì, cảnh đứng ở tư thế cuối.
 */
export function LoginMotion({ children, className }: { children: ReactNode; className: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const offs: (() => void)[] = [];
      const enters = new Map<Element, gsap.core.Timeline>();

      for (const panel of box.children) {
        const svg = panel.querySelector('.iso-scene')!;
        const part = (...names: string[]) => names.flatMap((n) => gsap.utils.toArray<SVGGElement>(`[data-part="${n}"]`, svg));
        const cards = part('card');
        const pins = part('pin');
        const hands = part('hand');
        const lid = part('lid')[0];
        const mid = (el: SVGGElement) => { const b = el.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
        const home = mid(lid);
        // Thẻ bay vòng cung từ laptop: ngang giảm tốc, dọc vọt quá rồi rơi lại.
        const fly = (tl: gsap.core.Timeline, pos: string, first: boolean) => cards.forEach((c, i) => {
          const [x, y] = mid(c);
          const from = { transformOrigin: '50% 50%', immediateRender: first };
          tl.fromTo(c, { ...from, x: home[0] - x, scale: 0 }, { x: 0, scale: 1, duration: 0.7, ease: 'power3.out' }, `${pos}+=${i * 0.18}`)
            .fromTo(c, { y: home[1] - y, immediateRender: first }, { y: 0, duration: 0.7, ease: 'back.out(3)' }, '<');
        });

        const story = gsap.timeline({ paused: true, onComplete: () => { if (hover) story.restart(); } });
        story.to(hands[0], { y: -2, duration: 0.09, repeat: 13, yoyo: true, ease: 'steps(1)' }, 0)
          .to(hands[1], { y: -2, duration: 0.09, repeat: 13, yoyo: true, ease: 'steps(1)' }, 0.09)
          .to(part('head'), { y: 2, duration: 0.18, repeat: 5, yoyo: true, ease: 'steps(2)' }, 0)
          .to(part('steam'), { y: -8, opacity: 0, duration: 1.1, ease: 'steps(6)' }, 0)
          .set(part('steam'), { y: 0 }, 1.2)
          .to(part('steam'), { opacity: 1, duration: 0.4 }, 1.3)
          .to(cards, { x: (i) => home[0] - mid(cards[i])[0], y: (i) => home[1] - mid(cards[i])[1], scale: 0, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.1, ease: 'back.in(1.5)' }, 0.2)
          .to(pins, { y: -130, duration: 0.4, stagger: 0.1, ease: 'back.in(1.5)' }, 0.2)
          .addLabel('out', 1.1);
        fly(story, 'out', false);
        story.to(pins, { y: 0, duration: 0.75, stagger: 0.16, ease: 'bounce.out' }, 'out')
          .to(part('cup'), { y: -8, duration: 0.18, repeat: 1, yoyo: true, ease: 'power2.out' }, 'out')
          // Ngước nhìn khi thẻ bay ra, rồi nghỉ một nhịp trước lượt sau.
          .to(part('head'), { x: 2, y: -2, duration: 0.2, ease: 'steps(2)' }, 'out')
          .to(part('head'), { x: 0, y: 0, duration: 0.2, ease: 'steps(2)' }, 'out+=0.9')
          .to({}, { duration: 0.5 });

        const enter = gsap.timeline({ paused: true, onComplete: () => { story.play(0); } });
        enter.from(part('floor'), { x: -220, duration: 0.7, ease: 'expo.out' }, 0)
          .from(part('prop'), { y: -170, duration: 0.6, ease: 'bounce.out' }, 0.3)
          .from(part('body', 'head', 'hand'), { y: -190, duration: 0.65, ease: 'bounce.out' }, 0.5)
          .from(part('base', 'lid', 'cup'), { y: -190, duration: 0.55, stagger: { amount: 0.1 }, ease: 'bounce.out' }, 0.75)
          .from(lid, { scaleY: 0.1, transformOrigin: '50% 100%', duration: 0.35, ease: 'back.out(2)' }, 1.4)
          .from(part('steam'), { opacity: 0, duration: 0.3 }, 1.5)
          .addLabel('out', 1.55);
        fly(enter, 'out', true);
        enter.from(pins, { y: -170, duration: 0.75, stagger: 0.16, ease: 'bounce.out' }, 'out');
        gsap.set(svg, { animation: 'none' });
        enters.set(panel, enter);

        let hover = false;
        const again = () => { if (enter.progress() === 1 && !story.isActive()) story.restart(); };
        const over = (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse') { hover = true; again(); } };
        const leave = () => { hover = false; };
        panel.addEventListener('pointerenter', over);
        panel.addEventListener('pointerleave', leave);
        panel.addEventListener('focusin', again);
        offs.push(() => {
          panel.removeEventListener('pointerenter', over);
          panel.removeEventListener('pointerleave', leave);
          panel.removeEventListener('focusin', again);
        });
      }

      // Ô nào vào tầm nhìn thì mới chạy (điện thoại xếp dọc); cùng lúc thấy nhiều ô thì lần lượt trái sang phải.
      const seen = new IntersectionObserver((entries) => {
        entries.filter((e) => e.isIntersecting).forEach((e, i) => {
          seen.unobserve(e.target);
          enters.get(e.target)!.delay(i * 0.2).play();
        });
      }, { threshold: 0.4 });
      enters.forEach((_, panel) => seen.observe(panel));
      return () => { seen.disconnect(); offs.forEach((off) => off()); };
    });
    return () => mm.revert();
  }, []);

  return <div ref={root} className={className}>{children}</div>;
}
