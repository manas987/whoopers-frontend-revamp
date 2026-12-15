'use client';
import { useEffect, useRef, useState } from 'react';

// How loud the forest gets at the top of the page (0 to 1). Meant to sit just under notice.
const LOUD = 0.1;

// Forest sound under the hero, fading out as you scroll away from it. Browsers only allow sound
// after a click or key press, so it starts on the first one anywhere, or on this button, which
// also mutes it. The volume goes through a gain node because iOS ignores audio.volume.
export function Ambience() {
  const [on, setOn] = useState(false);
  const toggle = useRef(() => {});

  useEffect(() => {
    let ctx: AudioContext | undefined;
    let gain: GainNode;
    let el: HTMLAudioElement;
    let muted = false;
    const hero = document.querySelector<HTMLElement>('.hero')!;

    const fade = () => {
      if (!ctx) return;
      const v = muted || document.hidden ? 0 : Math.max(0, 1 - scrollY / hero.offsetHeight);
      gain.gain.setTargetAtTime(v * LOUD, ctx.currentTime, 0.5);
    };
    const start = () => {
      if (ctx) return;
      el = new Audio('/sound/forest.mp3');
      el.loop = true;
      ctx = new AudioContext();
      gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
      el.play().catch(() => {});
      setOn(true);
      fade();
      gestures.forEach((g) => removeEventListener(g, onGesture));
    };
    // The button handles its own clicks, or the first one would start the sound and then mute it.
    const onGesture = (e: Event) => {
      if (!(e.target as Element).closest?.('.sound')) start();
    };
    toggle.current = () => {
      if (!ctx) return start();
      muted = !muted;
      setOn(!muted);
      fade();
    };

    const gestures = ['pointerdown', 'keydown', 'touchend'];
    gestures.forEach((g) => addEventListener(g, onGesture));
    addEventListener('scroll', fade, { passive: true });
    document.addEventListener('visibilitychange', fade);
    return () => {
      gestures.forEach((g) => removeEventListener(g, onGesture));
      removeEventListener('scroll', fade);
      document.removeEventListener('visibilitychange', fade);
      el?.pause();
      ctx?.close();
    };
  }, []);

  return (
    <button type="button" className="sound" aria-pressed={on} onClick={() => toggle.current()}>
      <i aria-hidden>
        <b />
        <b />
        <b />
      </i>
      Forest sounds
    </button>
  );
}
