'use client';
import { useEffect, useRef } from 'react';
import { LAYERS, print } from '@/lib/print';

// How far each depth layer travels with the mouse, far (top) to near (bottom), css px.
const DEPTH = [2, 7, 15, 26];

// `still` prints it flat, with no parallax (for the footer's beach).
type Props = { src: string; focus?: number; cuts?: number[]; label: string; className?: string; still?: boolean };

export function Print({ src, focus = 0.5, cuts, label, className, still }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement[]>([]);
  const printed = useRef(false);
  // The mouse across the window (-1 to 1), and where the layers have eased to.
  const st = useRef({ mx: 0, my: 0, px: 0, py: 0, raf: 0 });

  // Eases the layers towards the mouse every frame, until they settle.
  const tick = () => {
    const S = st.current;
    S.px += (S.mx - S.px) * 0.07;
    S.py += (S.my - S.py) * 0.07;
    // Layers move against the mouse, the near ones most, as if you leaned to look round them.
    cvs.current.forEach((el, l) => (el.style.translate = `${-S.px * DEPTH[l]}px ${-S.py * DEPTH[l] * 0.3}px`));
    const still = Math.abs(S.mx - S.px) < 0.001 && Math.abs(S.my - S.py) < 0.001;
    S.raf = still ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!st.current.raf) st.current.raf = requestAnimationFrame(tick);
  };

  // Parallax follows the mouse anywhere on the page, not only over the print.
  useEffect(() => {
    if (still || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      st.current.mx = (e.clientX / innerWidth) * 2 - 1;
      st.current.my = (e.clientY / innerHeight) * 2 - 1;
      wake();
    };
    addEventListener('pointermove', onMove);
    return () => {
      removeEventListener('pointermove', onMove);
      cancelAnimationFrame(st.current.raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const canvases = cvs.current;
    const img = new Image();
    img.src = src;
    // Each photo ships with a depth map beside it (white = near), which splits it into layers.
    const depth = new Image();
    depth.src = src.replace(/\.jpg$/, '-depth.png');
    let alive = true;
    const pitch = () => (root.current!.clientWidth < 640 ? 4.2 : 5);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Old plates lift off while the new image decodes, then the new one prints ink by ink.
    const out = printed.current && !reduce ? canvases.map((c) => c.animate([{ opacity: 0 }], { duration: 220, fill: 'forwards' }).finished) : [];
    Promise.all([img.decode(), depth.decode(), ...out])
      .then(() => {
        if (!alive) return;
        print(img, depth, canvases, focus, pitch(), cuts);
        printed.current = true;
        canvases.forEach((c, i) => {
          c.getAnimations().forEach((a) => a.cancel());
          if (reduce) return;
          // The scene assembles back to front: each layer rises into place after the one behind it.
          c.animate([{ opacity: 0, transform: `translateY(${10 + i * 3}px)` }, { opacity: 1, transform: 'none' }], {
            duration: 1000,
            delay: i * 90,
            easing: 'cubic-bezier(.2,.7,.2,1)',
            fill: 'backwards',
          });
        });
      })
      .catch(() => {}); // missing image: leave the paper blank rather than crash

    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (printed.current && img.naturalWidth && depth.naturalWidth) print(img, depth, canvases, focus, pitch(), cuts);
      });
    });
    ro.observe(root.current!);
    return () => {
      alive = false;
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, focus]); // `cuts` belongs to `src`

  return (
    <div ref={root} className={className} role="img" aria-label={label}>
      {Array.from({ length: LAYERS }, (_, l) => (
        <canvas
          key={l}
          ref={(el) => {
            if (el) cvs.current[l] = el;
          }}
        />
      ))}
    </div>
  );
}
