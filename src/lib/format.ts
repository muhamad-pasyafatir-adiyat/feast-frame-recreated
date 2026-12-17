const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** 25000 -> "Rp 25.000" */
export function formatRupiah(value: number): string {
  const digits = Math.round(Math.abs(value))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${value < 0 ? "-" : ""}Rp ${digits}`;
}

/** 68450000 -> "Rp 68,5 jt" */
export function formatRupiahShort(value: number): string {
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  if (value >= 1_000) return `Rp ${Math.round(value / 1_000)} rb`;
  return formatRupiah(value);
}

export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function discountPercent(original: number, price: number): number {
  if (original <= 0) return 0;
  return Math.round((1 - price / original) * 100);
}

/** "2026-12-17" -> "17 Des 2026" */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  const month = MONTHS[Number(m) - 1] ?? "";
  return `${Number(d)} ${month} ${y ?? ""}`.trim();
}

/** Seconds until the next occurrence of HH:MM, counted from `now`. */
export function secondsUntil(time: string, now: number): number {
  const [h, m] = time.split(":");
  const target = new Date(now);
  target.setHours(Number(h), Number(m), 0, 0);
  if (target.getTime() <= now) target.setDate(target.getDate() + 1);
  return Math.floor((target.getTime() - now) / 1000);
}

export function formatDuration(totalSeconds: number): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
