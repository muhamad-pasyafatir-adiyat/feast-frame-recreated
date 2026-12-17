import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  Aktif: "bg-success/15 text-success",
  Tayang: "bg-success/15 text-success",
  Selesai: "bg-success/15 text-success",
  Menunggu: "bg-accent/30 text-accent-foreground",
  "Menunggu Pickup": "bg-accent/30 text-accent-foreground",
  Ditolak: "bg-urgency/15 text-urgency-deep",
  Dibatalkan: "bg-urgency/15 text-urgency-deep",
  Ditangguhkan: "bg-urgency/15 text-urgency-deep",
  Refund: "bg-primary/10 text-primary",
  Kedaluwarsa: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        TONES[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}
