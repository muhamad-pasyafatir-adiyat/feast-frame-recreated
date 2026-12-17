import { Link } from "@tanstack/react-router";
import { Clock, MapPin } from "lucide-react";

import { Countdown } from "@/components/Countdown";
import type { FoodPackage, Merchant } from "@/data/mockData";
import { discountPercent, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StockBadge({ stock, className }: { stock: number; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-bold shadow-sm",
        stock === 0
          ? "bg-muted text-muted-foreground"
          : stock <= 3
            ? "bg-urgency text-urgency-foreground"
            : "bg-background text-foreground",
        className,
      )}
    >
      {stock === 0 ? "Habis" : `Sisa ${stock}`}
    </span>
  );
}

export function DiscountBadge({
  original,
  price,
  className,
}: {
  original: number;
  price: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "-rotate-6 rounded-xl bg-accent px-3 py-1 font-display text-base font-extrabold text-accent-foreground shadow-md",
        className,
      )}
    >
      -{discountPercent(original, price)}%
    </span>
  );
}

export function PackageCard({
  pkg,
  merchant,
  showCountdown = false,
  eager = false,
}: {
  pkg: FoodPackage;
  merchant: Merchant | undefined;
  showCountdown?: boolean;
  eager?: boolean;
}) {
  return (
    <Link
      to="/paket/$id"
      params={{ id: pkg.id }}
      className="group card-lift flex flex-col overflow-hidden rounded-2xl border bg-card focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={pkg.images[0]}
          alt={pkg.title}
          loading={eager ? "eager" : "lazy"}
          className={cn(
            "size-full object-cover transition-transform duration-500 group-hover:scale-105",
            pkg.stock === 0 && "grayscale",
          )}
        />
        <div className="absolute inset-0 bg-linear-to-t from-primary/90 via-primary/15 to-transparent" />
        <DiscountBadge
          original={pkg.originalPrice}
          price={pkg.price}
          className="absolute -left-1 top-4"
        />
        <StockBadge stock={pkg.stock} className="absolute right-3 top-3" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-primary-foreground">
          <p className="truncate text-sm font-semibold">{merchant?.name}</p>
          <p className="flex items-center gap-1 text-xs opacity-90">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {merchant?.area} · {merchant?.distanceKm.toString().replace(".", ",")} km
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-lg leading-snug">{pkg.title}</h3>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="size-4 shrink-0" aria-hidden="true" />
          Ambil {pkg.pickupStart}–{pkg.pickupEnd}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <p className="text-xs text-muted-foreground line-through">
              {formatRupiah(pkg.originalPrice)}
            </p>
            <p className="font-display text-xl font-bold text-primary">{formatRupiah(pkg.price)}</p>
          </div>
          {showCountdown ? (
            <Countdown
              until={pkg.pickupEnd}
              className="rounded-full bg-urgency/15 px-2.5 py-1 text-sm text-urgency-deep"
            />
          ) : null}
        </div>
      </div>
    </Link>
  );
}
