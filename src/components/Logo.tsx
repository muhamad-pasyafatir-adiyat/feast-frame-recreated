import { cn } from "@/lib/utils";

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden="true">
        <rect
          width="64"
          height="64"
          rx="16"
          className={tone === "dark" ? "fill-primary" : "fill-primary-foreground"}
        />
        <path
          d="M14 32h36a18 18 0 0 1-36 0Z"
          className={tone === "dark" ? "fill-primary-foreground" : "fill-primary"}
        />
        <circle cx="41" cy="20" r="6" className="fill-accent" />
        <path
          d="M22 24c0-5 5-5 5-10"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          className={tone === "dark" ? "stroke-primary-foreground" : "stroke-primary"}
        />
      </svg>
      <span
        className={cn(
          "font-display text-2xl font-extrabold tracking-tight",
          tone === "dark" ? "text-primary" : "text-primary-foreground",
        )}
      >
        tadah
      </span>
    </span>
  );
}
