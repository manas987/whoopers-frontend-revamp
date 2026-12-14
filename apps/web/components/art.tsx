import type { CSSProperties } from 'react';

// ponytail: stand-in crane mark. Swap for the real Whoopers logo SVG when we get it.
export function CraneMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M5 18.5c2.5-4.5 8-6.5 13-5 2.6.8 3.6 2.6 2.5 4.6-2 3.2-8.6 4.2-12.6 2.2Z" fill="currentColor" />
      <path d="M5 18.5 1 20.6l5.4-.4Z" fill="currentColor" />
      <path d="M19 14.5c2.2-3.4 2.8-6.8.8-10" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="20.2" cy="4" r="2.1" fill="currentColor" />
      <circle cx="19.6" cy="3.1" r="1" fill="var(--red)" />
      <path d="M22 4.2 29 5.6M11.5 21.5 10.4 31M15 21.6l1.2 9.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

// Three tiny birds that lift off the word "flock": once after the print lands, then on hover.
export function Birds({ delay = 0 }: { delay?: number }) {
  return (
    <span className="birds" aria-hidden style={{ '--d': `${delay}s` } as CSSProperties}>
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 16 8" style={{ '--i': i } as CSSProperties}>
          <path d="M1 6Q4.5 1 8 5Q11.5 1 15 6" />
        </svg>
      ))}
    </span>
  );
}
