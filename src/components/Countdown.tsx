import { Timer } from "lucide-react";

import { useNow } from "@/hooks/use-now";
import { formatDuration, secondsUntil } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Counts down to the next HH:MM. Shows a neutral placeholder until the browser has the time. */
export function Countdown({
  until,
  className,
  label,
}: {
  until: string;
  className?: string;
  label?: string;
}) {
  const now = useNow();
  const text = now === null ? "--:--:--" : formatDuration(secondsUntil(until, now));
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-display font-semibold tabular-nums",
        className,
      )}
    >
      <Timer className="size-4 shrink-0" aria-hidden="true" />
      {label ? <span className="font-sans font-medium">{label}</span> : null}
      <span>{text}</span>
    </span>
  );
}
