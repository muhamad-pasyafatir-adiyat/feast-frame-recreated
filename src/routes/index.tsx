import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake, MapPin, QrCode, Search, Wallet } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DiscountBadge, PackageCard } from "@/components/PackageCard";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AREAS, type FoodPackage } from "@/data/mockData";
import { formatNumber, formatRupiah } from "@/lib/format";
import { isPublicPackage, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Beli Paket Kejutan dari restoran dan bakery di Makassar dengan diskon 50–70%. Selamatkan makanan enak sebelum terbuang.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tadah — Makanan layak makan, harga separuh" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Tadah — Makanan layak makan, harga separuh" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((e) => e.isIntersecting)) return;
        started = true;
        const start = performance.now();
        const tick = (t: number) => {
          const progress = Math.min(1, (t - start) / 1400);
          setDisplay(value * (1 - Math.pow(1 - progress, 3)));
          if (progress < 1) raf = requestAnimationFrame(tick);
        };
        setDisplay(0);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  const text = decimals ? display.toFixed(decimals).replace(".", ",") : formatNumber(display);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

const STATS = [
  { value: 12480, suffix: "+", label: "Paket Kejutan terselamatkan" },
  { value: 8.6, decimals: 1, suffix: " ton", label: "makanan tidak terbuang" },
  { value: 412, prefix: "Rp ", suffix: " jt", label: "dihemat para pembeli" },
  { value: 120, suffix: "+", label: "mitra di Makassar" },
];

const STEPS = [
  {
    icon: MapPin,
    title: "Cari paket di sekitarmu",
    text: "Lihat Paket Kejutan dari restoran, kafe, dan bakery terdekat yang masih punya stok hari ini.",
  },
  {
    icon: Wallet,
    title: "Bayar lewat Tadah",
    text: "Amankan paketmu dengan QRIS, e-wallet, atau transfer. Harganya separuh, kadang lebih murah lagi.",
  },
  {
    icon: QrCode,
    title: "Ambil dengan kode pickup",
    text: "Datang di jam pengambilan, tunjukkan kode atau QR ke kasir, lalu bawa pulang kejutanmu.",
  },
];

const COLLAGE_POSITIONS = [
  "left-0 top-8 -rotate-6",
  "right-0 top-0 rotate-6",
  "left-1/2 bottom-0 z-10 -translate-x-1/2 -rotate-2",
];

function CollageCard({ pkg, className, first }: { pkg: FoodPackage; className: string; first: boolean }) {
  return (
    <Link
      to="/paket/$id"
      params={{ id: pkg.id }}
      className={cn(
        "absolute w-44 overflow-hidden rounded-2xl border bg-card shadow-lift transition-transform duration-300 hover:z-20 hover:scale-105 sm:w-56",
        className,
      )}
    >
      <div className="relative aspect-[4/3]">
        <img
          src={pkg.images[0]}
          alt={pkg.title}
          loading="eager"
          fetchPriority={first ? "high" : "auto"}
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-primary/70 to-transparent" />
        <DiscountBadge
          original={pkg.originalPrice}
          price={pkg.price}
          className="absolute -left-1 top-3 text-sm"
        />
      </div>
      <div className="p-3">
        <p className="truncate font-display text-sm font-bold sm:text-base">{pkg.title}</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="font-display font-bold text-primary">{formatRupiah(pkg.price)}</span>
          <span className="text-xs text-muted-foreground line-through">
            {formatRupiah(pkg.originalPrice)}
          </span>
        </p>
      </div>
    </Link>
  );
}

function Index() {
  const { packages, merchants } = useAppState();
  const navigate = useNavigate();
  const [lokasi, setLokasi] = useState("");

  const available = useMemo(
    () => packages.filter((p) => isPublicPackage(p, merchants) && p.stock > 0),
    [packages, merchants],
  );
  const endingToday = useMemo(
    () => [...available].sort((a, b) => a.pickupEnd.localeCompare(b.pickupEnd)).slice(0, 8),
    [available],
  );
  const collage = ["p18", "p4", "p9"]
    .map((id) => packages.find((p) => p.id === id))
    .filter((p): p is FoodPackage => Boolean(p));

  const search = (value: string) => {
    const trimmed = value.trim();
    void navigate({ to: "/jelajahi", search: trimmed ? { lokasi: trimmed } : {} });
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    search(lokasi);
  };

  return (
    <SiteLayout>
      <section className="bg-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 lg:grid-cols-2 lg:pb-24 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-semibold text-primary">
              <span className="size-2 rounded-full bg-urgency" aria-hidden="true" />
              {available.length} Paket Kejutan tersedia hari ini di Makassar
            </p>
            <h1 className="mt-5 text-5xl leading-[1.05] text-primary sm:text-6xl lg:text-7xl">
              Makanan layak makan, <span className="text-urgency-deep">harga separuh.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Restoran dan bakery favoritmu menjual stok berlebih sebagai Paket Kejutan dengan diskon
              50–70%. Kamu hemat, makanan enak tidak terbuang.
            </p>
            <form
              onSubmit={onSubmit}
              className="mt-8 flex max-w-lg items-center gap-2 rounded-2xl border bg-card p-2 shadow-soft"
            >
              <label htmlFor="lokasi" className="sr-only">
                Cari lokasi
              </label>
              <MapPin className="ml-2 size-5 shrink-0 text-urgency" aria-hidden="true" />
              <Input
                id="lokasi"
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Cari area, mis. Panakkukang"
                className="h-11 border-0 bg-transparent px-1 text-base shadow-none focus-visible:ring-0"
              />
              <Button type="submit" size="lg" className="shrink-0 px-5" aria-label="Cari Paket">
                <Search aria-hidden="true" />
                <span className="hidden sm:inline">Cari Paket</span>
              </Button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Populer:</span>
              {AREAS.slice(0, 4).map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => search(area)}
                  className="rounded-full border bg-card px-3 py-1 font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {area}
                </button>
              ))}
            </div>
          </div>
          <div className="relative mx-auto h-[24rem] w-full max-w-sm sm:h-[31rem] sm:max-w-md">
            <div
              className="absolute inset-6 rounded-full bg-accent/25 blur-3xl"
              aria-hidden="true"
            />
            {collage.map((pkg, i) => (
              <CollageCard
                key={pkg.id}
                pkg={pkg}
                first={i === 0}
                className={COLLAGE_POSITIONS[i] ?? ""}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground" aria-label="Dampak Tadah">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dd className="font-display text-3xl font-extrabold text-accent sm:text-4xl">
                <AnimatedNumber
                  value={stat.value}
                  decimals={stat.decimals ?? 0}
                  prefix={stat.prefix ?? ""}
                  suffix={stat.suffix}
                />
              </dd>
              <dt className="mt-1 text-sm opacity-85">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
        <p className="text-sm font-bold uppercase tracking-widest text-urgency-deep">Cara Kerja</p>
        <h2 className="mt-2 max-w-xl text-3xl text-primary sm:text-4xl">
          Tiga langkah menuju makan enak yang lebih hemat
        </h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative rounded-2xl border bg-card p-6 shadow-soft">
              <span
                className="absolute right-5 top-3 font-display text-6xl font-extrabold text-secondary"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="relative grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
                <step.icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="relative mt-5 text-xl">{step.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-urgency-deep">
              Jangan sampai kehabisan
            </p>
            <h2 className="mt-2 text-3xl text-primary sm:text-4xl">Berakhir Hari Ini</h2>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/jelajahi">
              Lihat semua paket
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {endingToday.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              merchant={merchants.find((m) => m.id === pkg.merchantId)}
              showCountdown
            />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-4">
        <div className="relative overflow-hidden rounded-3xl bg-accent p-8 text-accent-foreground shadow-soft sm:p-12">
          <div
            className="absolute -right-16 -top-16 size-64 rounded-full bg-urgency/40"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 right-24 size-56 rounded-full bg-background/30"
            aria-hidden="true"
          />
          <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <HeartHandshake className="size-10" aria-hidden="true" />
              <h2 className="mt-4 max-w-xl text-3xl sm:text-4xl">
                Belum lapar? Donasikan satu paket untuk yang membutuhkan.
              </h2>
              <p className="mt-3 max-w-xl text-base opacity-90">
                Mulai Rp 15.000, Tadah menyalurkan Paket Kejutan ke panti asuhan dan dapur umum di
                Makassar setiap malam.
              </p>
            </div>
            <Button
              size="lg"
              className="rounded-full"
              onClick={() =>
                toast.success("Terima kasih!", {
                  description: "Donasi Rp 15.000 kamu akan disalurkan malam ini.",
                })
              }
            >
              Donasi Sekarang
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
