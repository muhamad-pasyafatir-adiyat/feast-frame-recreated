import { createFileRoute } from "@tanstack/react-router";
import { SearchX, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PackageCard } from "@/components/PackageCard";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { CATEGORIES } from "@/data/mockData";
import { discountPercent, formatRupiah } from "@/lib/format";
import { isPublicPackage, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

interface JelajahiSearch {
  lokasi?: string;
  kategori?: string[];
  harga?: number;
  jarak?: number;
  jam?: string;
  urut?: string;
}

const MIN_PRICE = 15000;
const MAX_PRICE = 50000;
const MAX_DISTANCE = 10;
const JAM = [
  { id: "siang", label: "Siang", hint: "sebelum 15.00" },
  { id: "sore", label: "Sore", hint: "15.00–18.00" },
  { id: "malam", label: "Malam", hint: "setelah 18.00" },
];
const SORTS = [
  { id: "terdekat", label: "Terdekat" },
  { id: "termurah", label: "Harga terendah" },
  { id: "diskon", label: "Diskon terbesar" },
  { id: "segera", label: "Segera berakhir" },
];

function parseSearch(search: Record<string, unknown>): JelajahiSearch {
  const out: JelajahiSearch = {};
  const lokasi = search["lokasi"];
  if (typeof lokasi === "string" && lokasi.trim()) out.lokasi = lokasi.trim();
  const kategori = search["kategori"];
  if (Array.isArray(kategori)) {
    const valid = kategori.filter(
      (k): k is string => typeof k === "string" && (CATEGORIES as string[]).includes(k),
    );
    if (valid.length) out.kategori = valid;
  }
  const harga = Number(search["harga"]);
  if (Number.isFinite(harga) && harga >= MIN_PRICE && harga < MAX_PRICE) out.harga = harga;
  const jarak = Number(search["jarak"]);
  if (Number.isFinite(jarak) && jarak >= 1 && jarak < MAX_DISTANCE) out.jarak = jarak;
  const jam = search["jam"];
  if (typeof jam === "string" && JAM.some((j) => j.id === jam)) out.jam = jam;
  const urut = search["urut"];
  if (typeof urut === "string" && urut !== "terdekat" && SORTS.some((s) => s.id === urut)) {
    out.urut = urut;
  }
  return out;
}

const DESCRIPTION =
  "Jelajahi Paket Kejutan makanan surplus di Makassar. Saring berdasarkan kategori, harga, jarak, dan jam pengambilan.";

export const Route = createFileRoute("/jelajahi")({
  validateSearch: parseSearch,
  head: () => ({
    meta: [
      { title: "Jelajahi Paket Kejutan — Tadah" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Jelajahi Paket Kejutan — Tadah" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Jelajahi,
});

function timeSlot(pickupStart: string): string {
  const hour = Number(pickupStart.split(":")[0]);
  if (hour < 15) return "siang";
  if (hour < 18) return "sore";
  return "malam";
}

type Patch = (changes: Record<string, unknown>) => void;

function FilterPanel({ search, patch }: { search: JelajahiSearch; patch: Patch }) {
  const [priceDraft, setPriceDraft] = useState<number | null>(null);
  const [distanceDraft, setDistanceDraft] = useState<number | null>(null);
  const price = priceDraft ?? search.harga ?? MAX_PRICE;
  const distance = distanceDraft ?? search.jarak ?? MAX_DISTANCE;
  const selected = search.kategori ?? [];

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="font-display text-base font-bold">Kategori</legend>
        <div className="mt-3 space-y-3">
          {CATEGORIES.map((category) => (
            <div key={category} className="flex items-center gap-3">
              <Checkbox
                id={`kategori-${category}`}
                checked={selected.includes(category)}
                onCheckedChange={(checked) =>
                  patch({
                    kategori: checked
                      ? [...selected, category]
                      : selected.filter((c) => c !== category),
                  })
                }
              />
              <Label htmlFor={`kategori-${category}`} className="cursor-pointer text-sm font-medium">
                {category}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="flex items-baseline justify-between">
          <p className="font-display text-base font-bold">Harga maksimal</p>
          <p className="text-sm font-semibold text-primary">
            {price >= MAX_PRICE ? "Semua harga" : formatRupiah(price)}
          </p>
        </div>
        <Slider
          aria-label="Harga maksimal"
          className="mt-4"
          min={MIN_PRICE}
          max={MAX_PRICE}
          step={5000}
          value={[price]}
          onValueChange={(v) => setPriceDraft(v[0] ?? MAX_PRICE)}
          onValueCommit={(v) => {
            patch({ harga: v[0] });
            setPriceDraft(null);
          }}
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <p className="font-display text-base font-bold">Jarak maksimal</p>
          <p className="text-sm font-semibold text-primary">
            {distance >= MAX_DISTANCE ? "Semua jarak" : `${distance} km`}
          </p>
        </div>
        <Slider
          aria-label="Jarak maksimal"
          className="mt-4"
          min={1}
          max={MAX_DISTANCE}
          step={1}
          value={[distance]}
          onValueChange={(v) => setDistanceDraft(v[0] ?? MAX_DISTANCE)}
          onValueCommit={(v) => {
            patch({ jarak: v[0] });
            setDistanceDraft(null);
          }}
        />
      </div>

      <div>
        <p className="font-display text-base font-bold">Jam pickup</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {JAM.map((slot) => {
            const active = search.jam === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                aria-pressed={active}
                onClick={() => patch({ jam: active ? undefined : slot.id })}
                className={cn(
                  "rounded-xl border px-2 py-2 text-center transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card hover:border-primary",
                )}
              >
                <span className="block text-sm font-semibold">{slot.label}</span>
                <span className="block text-[11px] opacity-80">{slot.hint}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-7 w-1/3" />
      </div>
    </div>
  );
}

function Jelajahi() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { packages, merchants } = useAppState();
  const [lokasiDraft, setLokasiDraft] = useState(search.lokasi ?? "");
  const [sheetOpen, setSheetOpen] = useState(false);

  const patch: Patch = (changes) => {
    void navigate({
      to: ".",
      search: (prev) => parseSearch({ ...prev, ...changes }),
      replace: true,
      resetScroll: false,
    });
  };

  useEffect(() => {
    setLokasiDraft(search.lokasi ?? "");
  }, [search.lokasi]);

  // Jeda singkat agar kerangka pemuatan terlihat saat filter berubah.
  const key = JSON.stringify(search);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setLoadedKey(key), 450);
    return () => clearTimeout(timer);
  }, [key]);
  const loading = loadedKey !== key;

  const results = useMemo(() => {
    const lokasi = search.lokasi?.toLowerCase();
    const list = packages
      .filter((p) => isPublicPackage(p, merchants))
      .map((pkg) => ({ pkg, merchant: merchants.find((m) => m.id === pkg.merchantId) }))
      .filter(({ pkg, merchant }) => {
        if (!merchant) return false;
        if (
          lokasi &&
          !`${merchant.area} ${merchant.address} ${merchant.name}`.toLowerCase().includes(lokasi)
        ) {
          return false;
        }
        if (search.kategori && !search.kategori.includes(pkg.category)) return false;
        if (search.harga !== undefined && pkg.price > search.harga) return false;
        if (search.jarak !== undefined && merchant.distanceKm > search.jarak) return false;
        if (search.jam && timeSlot(pkg.pickupStart) !== search.jam) return false;
        return true;
      });
    const sort = search.urut ?? "terdekat";
    return list.sort((a, b) => {
      if (sort === "termurah") return a.pkg.price - b.pkg.price;
      if (sort === "diskon") {
        return (
          discountPercent(b.pkg.originalPrice, b.pkg.price) -
          discountPercent(a.pkg.originalPrice, a.pkg.price)
        );
      }
      if (sort === "segera") return a.pkg.pickupEnd.localeCompare(b.pkg.pickupEnd);
      return (a.merchant?.distanceKm ?? 0) - (b.merchant?.distanceKm ?? 0);
    });
  }, [packages, merchants, search]);

  const chips: { label: string; clear: Record<string, unknown> }[] = [];
  if (search.lokasi) chips.push({ label: `Lokasi: ${search.lokasi}`, clear: { lokasi: undefined } });
  for (const category of search.kategori ?? []) {
    chips.push({
      label: category,
      clear: { kategori: (search.kategori ?? []).filter((c) => c !== category) },
    });
  }
  if (search.harga !== undefined) {
    chips.push({ label: `Maks. ${formatRupiah(search.harga)}`, clear: { harga: undefined } });
  }
  if (search.jarak !== undefined) {
    chips.push({ label: `Maks. ${search.jarak} km`, clear: { jarak: undefined } });
  }
  if (search.jam) {
    chips.push({
      label: `Pickup ${JAM.find((j) => j.id === search.jam)?.label.toLowerCase() ?? ""}`,
      clear: { jam: undefined },
    });
  }

  const reset = () => {
    void navigate({
      to: ".",
      search: search.urut ? { urut: search.urut } : {},
      replace: true,
      resetScroll: false,
    });
    toast("Semua filter dihapus");
  };

  const submitLokasi = (e: FormEvent) => {
    e.preventDefault();
    patch({ lokasi: lokasiDraft });
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 lg:py-12">
        <h1 className="text-4xl text-primary sm:text-5xl">Jelajahi Paket Kejutan</h1>
        <p className="mt-2 text-muted-foreground">
          Stok surplus hari ini dari mitra Tadah di Makassar.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border bg-card p-6 shadow-soft">
              <FilterPanel search={search} patch={patch} />
            </div>
          </aside>

          <div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
              <form onSubmit={submitLokasi} className="flex gap-2">
                <Label htmlFor="cari-lokasi" className="sr-only">
                  Cari area atau nama mitra
                </Label>
                <Input
                  id="cari-lokasi"
                  value={lokasiDraft}
                  onChange={(e) => setLokasiDraft(e.target.value)}
                  placeholder="Cari area atau nama mitra"
                  className="bg-card"
                />
                <Button type="submit" variant="secondary">
                  Cari
                </Button>
              </form>
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal aria-hidden="true" />
                    Filter{chips.length ? ` (${chips.length})` : ""}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto bg-background">
                  <SheetTitle className="font-display text-xl">Filter</SheetTitle>
                  <div className="mt-6">
                    <FilterPanel search={search} patch={patch} />
                  </div>
                  <Button className="mt-8 w-full" onClick={() => setSheetOpen(false)}>
                    Tampilkan {results.length} paket
                  </Button>
                </SheetContent>
              </Sheet>
              <Select
                value={search.urut ?? "terdekat"}
                onValueChange={(value) => patch({ urut: value })}
              >
                <SelectTrigger className="h-10 w-full rounded-xl bg-card sm:w-48" aria-label="Urutkan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORTS.map((sort) => (
                    <SelectItem key={sort.id} value={sort.id}>
                      {sort.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {chips.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => patch(chip.clear)}
                    aria-label={`Hapus filter ${chip.label}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-85"
                  >
                    {chip.label}
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={reset}
                  className="text-sm font-semibold text-urgency-deep underline-offset-4 hover:underline"
                >
                  Hapus semua
                </button>
              </div>
            ) : null}

            <p className="mt-5 text-sm text-muted-foreground" aria-live="polite">
              {loading ? "Memuat paket…" : `${results.length} paket ditemukan`}
            </p>

            {loading ? (
              <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" data-testid="skeleton">
                {Array.from({ length: 6 }, (_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-secondary text-primary">
                  <SearchX className="size-8" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-2xl">Belum ada paket yang cocok</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                  Coba longgarkan filter harga atau jarak, atau cari area lain di Makassar.
                </p>
                <Button className="mt-6" onClick={reset}>
                  Hapus semua filter
                </Button>
              </div>
            ) : (
              <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {results.map(({ pkg, merchant }) => (
                  <PackageCard key={pkg.id} pkg={pkg} merchant={merchant} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
