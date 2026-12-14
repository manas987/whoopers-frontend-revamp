'use client';
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Minus, Plus, X } from "lucide-react";
import { RangeCalendar } from "./RangeCalendar";
import { Popover, PopoverAnchor, PopoverContent } from "./ui/popover";
import { DESTS } from "@/lib/destinations";
import { formatNights } from "@/lib/dateRange";

// Ported from RetroMobi's SearchCapsule: the travelling pill, the morphing
// panel and the range calendar. Cities became hostels; times are gone.

const BLURB: Record<string, string> = {
  kasol: "Riverside cafés on the Parvati",
  tosh: "Last village up the valley",
  jibhi: "Wooden houses, waterfall pools",
  manali: "Orchards under the big peaks",
  bir: "Where the paragliders take off",
  palolem: "Palms, sand and slow evenings",
};

type Field = "where" | "when" | "who";

// ponytail: age bands are a guess at hostel policy, confirm with Whoopers.
const GUESTS = [
  { key: "adults", label: "Adults", note: "Ages 18 or above" },
  { key: "children", label: "Children", note: "Ages 2–17, with an adult" },
] as const;
type Guests = Record<(typeof GUESTS)[number]["key"], number>;

export function SearchCapsule({ dest, onDest }: { dest: string; onDest: (id: string) => void }) {
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [guests, setGuests] = useState<Guests>({ adults: 0, children: 0 });
  const people = guests.adults + guests.children;
  const [msg, setMsg] = useState("");
  const [active, setActive] = useState<Field | null>(null);
  const isDesktop = useMediaQuery("(min-width: 900px)");
  const place = DESTS.find((d) => d.id === dest)!;

  // The panel stays mounted while it fades out, so it has to keep rendering
  // the field that was open rather than falling back to the other one.
  const lastField = useRef<Field>("where");
  if (active) lastField.current = active;
  const shown = active ?? lastField.current;

  // The first field still missing, in bar order.
  const missing = (f = from, t = to): Field | null => (!f || !t ? "when" : !guests.adults ? "who" : null);

  function runSearch(f = from, t = to) {
    const gap = missing(f, t);
    if (gap) return setActive(gap);
    setActive(null);
    // ponytail: no booking backend yet, so the search just confirms the pick.
    setMsg(`${guestLabel(people)} in ${place.name}, ${dayLabel(f!)} → ${dayLabel(t!)}. Booking isn't wired up yet.`);
  }

  function changeDest(id: string) {
    onDest(id);
    setMsg("");
    // Hop to the field that is actually missing rather than closing half-filled.
    setActive(missing());
  }

  // --- the travelling pill -------------------------------------------------
  // A single element that moves between segments rather than a background on
  // each one, because only one element can animate from one place to another.
  const formRef = useRef<HTMLFormElement>(null);
  const whereRef = useRef<HTMLDivElement>(null);
  const whenRef = useRef<HTMLDivElement>(null);
  const whoRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    function measure() {
      // Parked on Where when nothing is open, so the first click doesn't slide
      // the pill in from the form's left edge.
      const el = (active === "when" ? whenRef : active === "who" ? whoRef : whereRef).current;
      if (!el || !formRef.current) return;
      const box = formRef.current.getBoundingClientRect();
      const seg = el.getBoundingClientRect();
      setPill({ left: seg.left - box.left, width: seg.width });
    }
    measure();
    const ro = new ResizeObserver(measure);
    for (const el of [whereRef.current, whenRef.current, whoRef.current]) if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  const whenValue = from && to ? `${dayLabel(from)} – ${dayLabel(to)}` : null;

  const calendar = (months: number) => (
    <RangeCalendar
      months={months}
      from={from}
      to={to}
      onDatesChange={(f, t) => {
        setFrom(f);
        setTo(t);
        if (missing(f, t)) setActive(missing(f, t));
        else runSearch(f, t);
      }}
      onEnter={() => runSearch()}
    />
  );

  const guestList = (
    <div className="px-2 py-1 min-[900px]:px-8 min-[900px]:py-4 w-full min-[900px]:w-[26rem]">
      {GUESTS.map((g) => (
        <div key={g.key} className="flex items-center justify-between gap-6 py-5 border-b border-line last:border-0">
          <span className="flex flex-col gap-0.5">
            <span className="text-[16px] font-medium text-ink">{g.label}</span>
            <span className="text-sm text-ink-3">{g.note}</span>
          </span>
          <span className="flex items-center gap-3">
            <Step label={`Fewer ${g.label.toLowerCase()}`} disabled={!guests[g.key]} onClick={() => setGuests({ ...guests, [g.key]: guests[g.key] - 1 })}>
              <Minus className="h-3.5 w-3.5" />
            </Step>
            <span className="w-6 text-center text-[16px] tabular-nums text-ink" aria-live="polite">
              {guests[g.key]}
            </span>
            {/* ponytail: 10 per booking is an arbitrary cap; bigger groups can Enquire. */}
            <Step label={`More ${g.label.toLowerCase()}`} disabled={people >= 10} onClick={() => setGuests({ ...guests, [g.key]: guests[g.key] + 1 })}>
              <Plus className="h-3.5 w-3.5" />
            </Step>
          </span>
        </div>
      ))}
    </div>
  );

  const bar = (
    <form
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault();
        runSearch();
      }}
      className={`group relative w-full border border-line p-2 flex flex-col gap-1 rounded-panel transition-colors shadow-[0_26px_50px_-30px_rgba(22,20,17,0.5)] min-[900px]:p-0 min-[900px]:flex-row min-[900px]:items-stretch min-[900px]:gap-0 min-[900px]:rounded-full min-[900px]:max-w-[800px] min-[900px]:mx-auto ${
        // The bar recedes so the open field is the only white thing on it.
        active ? "bg-surface min-[900px]:bg-line" : "bg-surface"
      }`}
    >
      <div
        aria-hidden="true"
        className="hidden min-[900px]:block absolute inset-y-0 rounded-full bg-surface shadow-[0_3px_14px_rgba(18,22,26,0.13)] transition-[left,width,opacity] duration-250 ease-out"
        style={{ left: pill.left, width: pill.width, opacity: active ? 1 : 0 }}
      />

      <Segment ref={whereRef} active={active === "where"} grow="flex-1 min-[900px]:min-w-[200px]">
        <button type="button" onClick={() => setActive("where")} className={`w-full h-full flex flex-col justify-center gap-1.5 text-left outline-none ${PAD}`}>
          <span className="text-[13px] font-semibold text-ink leading-none">Where</span>
          <span className="text-[15px] truncate font-medium text-ink">
            {place.name}, {place.region}
          </span>
        </button>
      </Segment>

      {/* Dividers drop as soon as anything is hovered or open. */}
      <Divider open={!!active} />

      <Segment ref={whenRef} active={active === "when"} grow="min-[900px]:flex-none min-[900px]:w-max min-[900px]:min-w-[200px]">
        <button type="button" onClick={() => setActive("when")} className={`w-full h-full flex flex-col justify-center gap-1.5 text-left outline-none ${PAD}`}>
          <span className="flex items-center gap-2 text-[13px] font-semibold text-ink leading-none">
            When
            {from && to && (
              <span className="font-normal text-[11px] px-1.5 py-px rounded-full bg-surface-3 text-ink-3">{formatNights(from, to)}</span>
            )}
          </span>
          <span className={`max-w-full text-[15px] truncate ${whenValue ? "font-medium text-ink" : "text-ink-3"}`}>{whenValue ?? "Add dates"}</span>
        </button>
      </Segment>

      <Divider open={!!active} />

      {/* Wide right padding keeps the text clear of the overlaid Search button. */}
      <Segment ref={whoRef} active={active === "who"} grow="min-[900px]:flex-none min-[900px]:w-max">
        <button type="button" onClick={() => setActive("who")} className={`w-full h-full flex flex-col justify-center gap-1.5 text-left outline-none ${PAD} min-[900px]:pr-[150px]`}>
          <span className="text-[13px] font-semibold text-ink leading-none">Who</span>
          <span className={`text-[15px] truncate ${people ? "font-medium text-ink" : "text-ink-3"}`}>{people ? guestLabel(people) : "Add guests"}</span>
        </button>
      </Segment>

      {/* Overlaid rather than in the flow, so it never reflows the fields as it
          grows, and the pill is never measured against a width about to change. */}
      <button
        type="submit"
        aria-label="Search"
        data-search-submit=""
        className={`relative z-10 shrink-0 flex items-center justify-center gap-2 glass-yellow text-on-amber font-semibold text-sm transition-all w-full py-3 rounded-row min-[900px]:absolute min-[900px]:right-3 min-[900px]:top-1/2 min-[900px]:-translate-y-1/2 min-[900px]:h-12 min-[900px]:py-0 min-[900px]:rounded-full ${
          active ? "min-[900px]:w-auto min-[900px]:px-6" : "min-[900px]:w-12"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className={active ? "" : "min-[900px]:hidden"}>Search</span>
      </button>
    </form>
  );

  const result = (
    <output className="mt-4 rounded-md bg-ink px-3 py-1.5 font-mono text-[12px] text-surface empty:hidden" aria-live="polite">
      {msg}
    </output>
  );

  // A floating panel has nowhere good to put a two-month calendar on a phone,
  // so below the width the bar itself stacks at, both fields open as a modal.
  if (!isDesktop) {
    return (
      <div className="flex flex-col items-center w-full max-w-[520px] mt-8">
        {bar}
        {result}
        <Dialog.Root open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[1100] bg-ink/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <Dialog.Content
              data-lenis-prevent
              aria-describedby={undefined}
              className="fixed left-1/2 top-1/2 z-[1101] w-[calc(100%-2rem)] max-w-md max-h-[85vh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-panel bg-surface px-3 py-5 shadow-[0_24px_48px_rgba(18,22,26,0.18)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
              <div className="mb-2 px-2 flex items-center justify-between">
                <Dialog.Title className="text-base font-semibold text-ink">{shown === "where" ? "Where" : shown === "when" ? "Dates" : "Who"}</Dialog.Title>
                <Dialog.Close aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-3">
                  <X className="h-4 w-4" />
                </Dialog.Close>
              </div>
              {shown === "where" ? <DestList current={dest} onPick={changeDest} /> : shown === "when" ? calendar(1) : guestList}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full mt-9">
      <Popover open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        <PopoverAnchor asChild>{bar}</PopoverAnchor>
        <MorphPanel active={active} shown={shown} barRef={formRef}>
          {shown === "where" ? <DestList current={dest} onPick={changeDest} /> : shown === "when" ? calendar(2) : guestList}
        </MorphPanel>
      </Popover>
      {result}
    </div>
  );
}

const PAD = "px-7 py-3 min-[900px]:py-4";
const guestLabel = (n: number) => `${n} guest${n === 1 ? "" : "s"}`;

function Divider({ open }: { open: boolean }) {
  return (
    <div
      className={`hidden min-[900px]:block w-px h-8 shrink-0 self-center bg-line transition-opacity group-has-[[data-seg]:hover]:opacity-0 ${open ? "opacity-0" : ""}`}
    />
  );
}

function Step({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="size-8 flex items-center justify-center rounded-full border border-line-strong text-ink-2 transition-colors hover:border-ink hover:text-ink disabled:opacity-35 disabled:pointer-events-none"
    >
      {children}
    </button>
  );
}
const dayLabel = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/**
 * One panel for both fields, which resizes between them instead of closing and
 * reopening: the left edge stays pinned and the right one grows while the old
 * content fades out under the new. Width and height have to be explicit numbers
 * to animate, so an inner `w-max` box is measured and the outer box is told.
 */
function MorphPanel({ active, shown, barRef, children }: { active: Field | null; shown: Field; barRef: React.RefObject<HTMLFormElement | null>; children: React.ReactNode }) {
  // `f` is the field that was measured, so the slide and the resize share one update.
  const [size, setSize] = useState<{ w: number; h: number; f: Field } | null>(null);
  // Only a field-to-field switch animates; opening from closed just fades.
  const [morphing, setMorphing] = useState(false);
  const prev = useRef<Field | null>(null);

  useLayoutEffect(() => {
    setMorphing(prev.current !== null && active !== null && prev.current !== active);
    prev.current = active;
  }, [active]);

  // A callback ref: this box mounts and unmounts with the popover, which is
  // exactly when the observer should move.
  const ro = useRef<ResizeObserver>(undefined);
  const inner = useRef<HTMLDivElement | null>(null);
  const measureRef = useCallback((el: HTMLDivElement | null) => {
    ro.current?.disconnect();
    inner.current = el;
    if (!el) return;
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight, f: el.dataset.field as Field });
    measure();
    ro.current = new ResizeObserver(measure);
    ro.current.observe(el);
  }, []);

  // Each panel sits under its own field, as Airbnb's do: Where from the bar's
  // left edge, the wide calendar centred, Who from the right edge.
  const barW = barRef.current?.offsetWidth ?? 0;
  const gap = size ? Math.max(0, barW - size.w) : 0;
  // Placed from the measured field, not `shown`: `shown` flips a render before the
  // new panel is measured, and sliding on the old width made it land twice.
  const x = size?.f === "when" ? gap / 2 : size?.f === "who" ? gap : 0;

  // The content holds still where it ends up while the box slides and resizes
  // around it: it starts offset by the slide and eases back in step with the box.
  // Riding along with the box, the calendar travelled ~360px coming from Who.
  const lastX = useRef(0);
  useLayoutEffect(() => {
    const from = lastX.current;
    lastX.current = x;
    if (morphing && from !== x)
      inner.current?.animate([{ translate: `${x - from}px 0` }, { translate: "0 0" }], { duration: 250, easing: "ease-out" });
  }, [x, morphing]);

  return (
    <PopoverContent
      // Radix only pins the panel to the bar's left edge and always below it; the
      // sideways move is ours (see `x`), so it runs in the same transition as the
      // resize. Left to Radix, it re-placed the panel every frame of the resize
      // and the slide trailed behind, landing with a rebound.
      align="start"
      side="bottom"
      avoidCollisions={false}
      sideOffset={12}
      // Clicking the other segment must not take the dismiss path, or the close
      // races the open and the switch only lands sometimes.
      onInteractOutside={(e) => {
        if ((e.target as HTMLElement | null)?.closest("form")) e.preventDefault();
      }}
      onOpenAutoFocus={(e) => e.preventDefault()}
      // The calendar focuses a day as it mounts. Mid-morph that day can still be
      // below the clipped edge, so the browser scrolls this box to show it, and the
      // content then slid down as the box grew. Nothing here should ever scroll.
      onScroll={(e) => {
        e.currentTarget.scrollTop = 0;
      }}
      className="overflow-hidden p-0"
      style={
        size
          ? {
              width: size.w,
              height: size.h,
              translate: `${x}px 0`,
              transition: morphing ? `${["width", "height", "translate"].map((p) => `${p} 250ms ease-out`).join(", ")}` : "none",
            }
          : undefined
      }
    >
      <div ref={measureRef} key={shown} data-field={shown} className="w-max animate-in fade-in-0 duration-200">
        {children}
      </div>
    </PopoverContent>
  );
}

function DestList({ current, onPick }: { current: string; onPick: (id: string) => void }) {
  return (
    <div className="p-2 w-[min(26rem,calc(100vw-1.5rem))]">
      {DESTS.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => onPick(d.id)}
          aria-current={d.id === current || undefined}
          className="w-full flex items-center gap-4 px-3 py-2.5 rounded-[12px] text-left outline-none hover:bg-surface-3 focus-visible:bg-surface-3 aria-[current]:bg-surface-3 transition-colors"
        >
          {/* The photo stands in for RetroMobi's tinted glyph tiles. */}
          <span
            className="size-13 shrink-0 rounded-[10px] bg-surface-3 bg-cover"
            style={{ backgroundImage: `url(${d.img})`, backgroundPosition: `50% ${d.focus * 100}%` }}
          />
          <span className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[15px] font-medium text-ink">
              {d.name}, {d.region}
            </span>
            <span className="text-sm text-ink-3">{BLURB[d.id]}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Segment({ ref, active, grow, children }: { ref: React.Ref<HTMLDivElement>; active: boolean; grow: string; children: React.ReactNode }) {
  return (
    <div
      ref={ref}
      data-seg=""
      // z-10 keeps the text above the travelling pill. The open field skips the
      // hover grey; it already has the pill.
      className={`relative z-10 ${grow} min-w-0 rounded-panel transition-colors min-[900px]:rounded-full ${
        active ? "" : "hover:bg-ink/10 group-has-[[data-search-submit]:hover]:bg-transparent"
      }`}
    >
      {children}
    </div>
  );
}

/** True once the viewport matches `query`. Starts `false` (mobile-first). */
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useLayoutEffect(() => {
    const mql = matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}
