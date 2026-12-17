import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { toast } from "sonner";

import { Countdown } from "@/components/Countdown";
import { DiscountBadge, PackageCard, StockBadge } from "@/components/PackageCard";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  merchants as baseMerchants,
  packages as basePackages,
  PAYMENT_METHODS,
  type Order,
  type PaymentMethod,
} from "@/data/mockData";
import { formatRupiah } from "@/lib/format";
import { isPublicPackage, placeOrder, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/paket/$id")({
  loader: ({ params }) => {
    const pkg = basePackages.find((p) => p.id === params.id);
    if (!pkg) throw notFound();
    const merchant = baseMerchants.find((m) => m.id === pkg.merchantId);
    return { pkg, merchantName: merchant?.name ?? "mitra Tadah" };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Paket tidak ditemukan — Tadah" }, { name: "robots", content: "noindex" }],
      };
    }
    const { pkg, merchantName } = loaderData;
    const title = `${pkg.title} dari ${merchantName} — Tadah`;
    const description = `${pkg.title} seharga ${formatRupiah(pkg.price)} (harga normal ${formatRupiah(pkg.originalPrice)}). Ambil di ${merchantName} pukul ${pkg.pickupStart}–${pkg.pickupEnd}.`;
    const image = pkg.images[0] ?? "";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: PaketDetail,
  notFoundComponent: PaketNotFound,
  errorComponent: PaketError,
});

function PaketNotFound() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-4xl text-primary">Paket tidak ditemukan</h1>
        <p className="mt-3 text-muted-foreground">
          Paket ini mungkin sudah habis atau tidak lagi tersedia.
        </p>
        <Button asChild className="mt-6">
          <Link to="/jelajahi">Jelajahi paket lain</Link>
        </Button>
      </div>
    </SiteLayout>
  );
}

function PaketError({ reset }: ErrorComponentProps) {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-4xl text-primary">Paket gagal dimuat</h1>
        <p className="mt-3 text-muted-foreground">Coba muat ulang halaman ini.</p>
        <Button className="mt-6" onClick={reset}>
          Coba lagi
        </Button>
      </div>
    </SiteLayout>
  );
}

function PaketDetail() {
  const { pkg: basePkg } = Route.useLoaderData();
  const { packages, merchants } = useAppState();
  const pkg = packages.find((p) => p.id === basePkg.id) ?? basePkg;
  const merchant = merchants.find((m) => m.id === pkg.merchantId);

  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [payment, setPayment] = useState<PaymentMethod>("QRIS");
  const [order, setOrder] = useState<Order | null>(null);

  const isPublic = isPublicPackage(pkg, merchants);
  const canOrder = isPublic && pkg.stock > 0;
  const safeQty = Math.min(qty, Math.max(1, pkg.stock));
  const total = pkg.price * safeQty;
  const others = packages
    .filter((p) => p.merchantId === pkg.merchantId && p.id !== pkg.id && isPublicPackage(p, merchants))
    .slice(0, 3);

  const submit = () => {
    if (!canOrder) return;
    const created = placeOrder(pkg, safeQty, payment);
    setOrder(created);
    setQty(1);
    toast.success("Pesanan berhasil dibuat", {
      description: `Kode pickup kamu: ${created.pickupCode}`,
    });
  };

  const orderButtonLabel = !isPublic ? "Belum tersedia" : pkg.stock === 0 ? "Stok habis" : "Pesan Sekarang";

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 pb-32 pt-6 lg:pb-12 lg:pt-10">
        <nav aria-label="Jejak halaman" className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Beranda
          </Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <Link to="/jelajahi" className="hover:text-primary">
            Jelajahi
          </Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span className="truncate font-medium text-foreground">{pkg.title}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <div className="relative overflow-hidden rounded-2xl shadow-soft">
              <img
                src={pkg.images[activeImage] ?? pkg.images[0]}
                alt={pkg.title}
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-primary/50 to-transparent" />
              <DiscountBadge
                original={pkg.originalPrice}
                price={pkg.price}
                className="absolute -left-1 top-5 text-xl"
              />
              <StockBadge stock={pkg.stock} className="absolute right-4 top-4 text-sm" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {pkg.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`Lihat foto ${i + 1}`}
                  aria-pressed={activeImage === i}
                  className={cn(
                    "overflow-hidden rounded-xl border-2 transition-all",
                    activeImage === i ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                  )}
                >
                  <img src={src} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </button>
              ))}
            </div>

            <section className="mt-8">
              <h2 className="text-2xl">Yang mungkin kamu dapat</h2>
              <p className="mt-2 text-muted-foreground">{pkg.description}</p>
              <ul className="mt-4 space-y-2">
                {pkg.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-urgency-deep">
                {pkg.category}
              </p>
              <h1 className="mt-2 text-4xl text-primary">{pkg.title}</h1>
              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-4xl font-extrabold text-primary">
                  {formatRupiah(pkg.price)}
                </span>
                <span className="text-lg text-muted-foreground line-through">
                  {formatRupiah(pkg.originalPrice)}
                </span>
              </div>
              {canOrder ? (
                <Countdown
                  until={pkg.pickupEnd}
                  label="Berakhir dalam"
                  className="mt-4 rounded-full bg-urgency/15 px-3 py-1.5 text-sm text-urgency-deep"
                />
              ) : null}
            </div>

            {!isPublic ? (
              <p className="flex items-start gap-2 rounded-2xl bg-accent/25 p-4 text-sm">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Paket ini belum tayang untuk pembeli, jadi belum bisa dipesan.
              </p>
            ) : null}

            {merchant ? (
              <section className="rounded-2xl border bg-card p-5 shadow-soft" aria-label="Info mitra">
                <div className="flex items-center gap-4">
                  <img
                    src={merchant.photo}
                    alt=""
                    loading="lazy"
                    className="size-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-bold">{merchant.name}</p>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
                      {merchant.rating.toFixed(1).replace(".", ",")} · {merchant.reviews} ulasan
                    </p>
                  </div>
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <dd>
                      {merchant.address} · {merchant.distanceKm.toString().replace(".", ",")} km dari
                      kamu
                    </dd>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <dd>
                      Ambil hari ini pukul {pkg.pickupStart}–{pkg.pickupEnd}
                    </dd>
                  </div>
                </dl>
              </section>
            ) : null}

            <section className="rounded-2xl border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-lg font-bold">Jumlah</p>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Kurangi jumlah"
                    disabled={!canOrder || safeQty <= 1}
                    onClick={() => setQty(safeQty - 1)}
                  >
                    <Minus />
                  </Button>
                  <span
                    className="w-8 text-center font-display text-xl font-bold tabular-nums"
                    aria-live="polite"
                    data-testid="qty"
                  >
                    {safeQty}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Tambah jumlah"
                    disabled={!canOrder || safeQty >= pkg.stock}
                    onClick={() => setQty(safeQty + 1)}
                  >
                    <Plus />
                  </Button>
                </div>
              </div>

              <fieldset className="mt-6">
                <legend className="font-display text-lg font-bold">Metode bayar</legend>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors",
                        payment === method
                          ? "border-primary bg-secondary text-primary"
                          : "bg-background hover:border-primary",
                      )}
                    >
                      <input
                        type="radio"
                        name="metode-bayar"
                        value={method}
                        checked={payment === method}
                        onChange={() => setPayment(method)}
                        className="accent-primary"
                      />
                      {method}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-6 flex items-center justify-between border-t pt-4">
                <span className="text-sm text-muted-foreground">Total bayar</span>
                <span className="font-display text-2xl font-extrabold text-primary" data-testid="total">
                  {formatRupiah(total)}
                </span>
              </div>
              <Button
                size="lg"
                className="mt-4 hidden w-full lg:inline-flex"
                disabled={!canOrder}
                onClick={submit}
              >
                <ShoppingBag aria-hidden="true" />
                {orderButtonLabel}
              </Button>
            </section>
          </div>
        </div>

        {others.length > 0 ? (
          <section className="mt-14">
            <h2 className="text-2xl text-primary">Paket lain dari {merchant?.name}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <PackageCard key={other.id} pkg={other} merchant={merchant} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Total · {safeQty} paket</p>
            <p className="truncate font-display text-xl font-extrabold text-primary">
              {formatRupiah(total)}
            </p>
          </div>
          <Button size="lg" disabled={!canOrder} onClick={submit}>
            {orderButtonLabel}
          </Button>
        </div>
      </div>

      <Dialog open={order !== null} onOpenChange={(open) => !open && setOrder(null)}>
        <DialogContent className="max-w-sm rounded-2xl text-center">
          <DialogHeader className="items-center text-center sm:text-center">
            <span className="grid size-14 place-items-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="size-8" aria-hidden="true" />
            </span>
            <DialogTitle className="font-display text-2xl">Pesanan berhasil!</DialogTitle>
            <DialogDescription>
              Tunjukkan kode ini ke kasir {merchant?.name} pukul {pkg.pickupStart}–{pkg.pickupEnd}.
            </DialogDescription>
          </DialogHeader>
          {order ? (
            <div className="rounded-2xl bg-secondary p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Kode pickup
              </p>
              <p
                className="mt-1 font-display text-4xl font-extrabold tracking-[0.15em] text-primary"
                data-testid="pickup-code"
              >
                {order.pickupCode}
              </p>
              <div className="mx-auto mt-4 w-fit rounded-xl bg-card p-3 text-primary">
                <QRCodeSVG
                  value={`TADAH:${order.id}:${order.pickupCode}`}
                  size={148}
                  bgColor="transparent"
                  fgColor="currentColor"
                  title="QR kode pickup"
                />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {order.id} · {order.qty} paket · {formatRupiah(order.total)} · {order.payment}
              </p>
            </div>
          ) : null}
          <div className="grid gap-2 sm:grid-cols-2">
            <Button variant="outline" onClick={() => setOrder(null)}>
              Tutup
            </Button>
            <Button asChild>
              <Link to="/dashboard">Lihat Pesanan</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
