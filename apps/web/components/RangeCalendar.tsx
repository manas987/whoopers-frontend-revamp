import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "./ui/calendar";
import { nextSelection, today } from "@/lib/dateRange";

/**
 * The dual-month check-in → check-out calendar. Ported from RetroMobi's
 * RangeCalendar, without the time inputs (hostels check in at a fixed hour).
 * Both hosts unmount this on close, so mounting *is* opening.
 */
export function RangeCalendar({
  from,
  to,
  onDatesChange,
  onEnter,
  months = 2,
}: {
  from: Date | null;
  to: Date | null;
  onDatesChange: (from: Date, to: Date) => void;
  onEnter?: () => void;
  months?: number;
}) {
  const minDay = today();
  const [pendingFrom, setPendingFrom] = useState<Date | null>(null);
  const [hovered, setHovered] = useState<Date | null>(null);

  const range: DateRange | undefined = pendingFrom
    ? { from: pendingFrom, to: undefined }
    : from && to
      ? { from, to }
      : undefined;

  function handleSelect(next: DateRange | undefined) {
    const result = nextSelection(pendingFrom, next);
    setPendingFrom(result.pending);
    if (result.commit) {
      setHovered(null);
      onDatesChange(result.commit.from, result.commit.to);
    }
  }

  // Live band from the pending check-in to whatever the cursor is over.
  const previewTo = pendingFrom && hovered && hovered > pendingFrom ? hovered : null;

  return (
    // A container's leave doesn't fire for movement between its own
    // descendants, so only actually leaving the calendar clears the preview.
    <div
      onMouseLeave={() => setHovered(null)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || !onEnter || pendingFrom || !from || !to) return;
        e.preventDefault();
        onEnter();
      }}
    >
      <Calendar
        className="calendar-black-glass"
        mode="range"
        numberOfMonths={months}
        selected={range}
        onSelect={handleSelect}
        disabled={(d) => d < minDay}
        // With a complete range showing, the next click starts a fresh
        // check-in rather than stretching the old range — Airbnb's rule.
        resetOnSelect
        onDayMouseEnter={(day) => setHovered(day)}
        modifiers={
          previewTo && pendingFrom
            ? {
                preview_start: pendingFrom,
                preview_middle: { after: pendingFrom, before: previewTo },
                preview_end: previewTo,
              }
            : undefined
        }
        modifiersClassNames={{
          preview_start: "bg-surface-3 rounded-l-full!",
          preview_middle: "bg-surface-3",
          preview_end: "calendar-preview-end bg-surface-3 rounded-r-full! [&>button]:bg-ink [&>button]:text-surface [&>button]:hover:bg-ink",
        }}
        autoFocus
      />
    </div>
  );
}
