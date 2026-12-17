import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, CloudOff, MapPin, PiggyBank, QrCode, Scale } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Countdown } from "@/components/Countdown";
import { SiteLayout } from "@/components/SiteLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CURRENT_USER_ID, type Order } from "@/data/mockData";
import { formatDate, formatRupiah } from "@/lib/format";
import { setOrderStatus, useAppState } from "@/lib/store";

const DESCRIPTION =
  "Lihat pesanan aktif, kode pickup, riwayat, dan dampak makanan yang sudah kamu selamatkan bersama Tadah.";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Pesanan Saya — Tadah" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Pesanan Saya — Tadah" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const KG_PER_PACKAGE = 1.2;
const CO2_PER_KG = 2.5;

function Dashboard() {
  const { orders, packages, merchants, users, session } = useAppState();
  const [qrOrder, setQrOrder] = useState<Order | null>(null);
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);

  const user = users.find((u) => u.id === CURRENT_USER_ID);
  const firstName = (session?.name ?? user?.name ?? "Teman").split(" ")[0];
  const mine = orders.filter((o) => o.userId === CURRENT_USER_ID);
  const active = mine.filter((o) => o.status === "Menunggu Pickup");
  const history = mine.filter((o) => o.status !== "Menunggu Pickup");
  const done = mine.filter((o) => o.status === "Selesai");

  const pkgOf = (order: Order) => packages.find((p) => p.id === order.packageId);
  const merchantOf = (order: Order) => merchants.find((m) => m.id === order.merchantId);

  const kg = done.reduce((sum, o) => sum + o.qty * KG_PER_PACKAGE, 0);
  const saved = done.reduce((sum, o) => {
    const pkg = pkgOf(o);
    return sum + (pkg ? (pkg.originalPrice - pkg.price) * o.qty : 0);
  }, 0);
  const impact = [
    { icon: Scale, value: `${kg.toFixed(1).replace(".", ",")} kg`, label: "makanan terselamatkan" },
    { icon: PiggyBank, value: formatRupiah(saved), label: "berhasil kamu hemat" },
    {
      icon: CloudOff,
      value: `${(kg * CO2_PER_KG).toFixed(1).replace(".", ",")} kg`,
      label: "emisi CO₂ dicegah",
    },
  ];

  const confirmCancel = () => {
    if (!cancelOrder) return;
    setOrderStatus([cancelOrder.id], "Dibatalkan");
    toast.success(`Pesanan ${cancelOrder.id} dibatalkan`, {
      description: "Dana dikembalikan ke metode bayar kamu.",
    });
    setCancelOrder(null);
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 lg:py-12">
        <p className="text-sm font-bold uppercase tracking-widest text-urgency-deep">Dashboard</p>
        <h1 className="mt-2 text-4xl text-primary sm:text-5xl">Halo, {firstName}!</h1>
        <p className="mt-2 text-muted-foreground">
          {active.length > 0
            ? `Ada ${active.length} paket yang menunggu kamu ambil hari ini.`
            : "Belum ada paket yang menunggu diambil. Yuk berburu lagi."}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {impact.map((item, i) => (
            <div
              key={item.label}
              className={
                i === 0
                  ? "rounded-2xl bg-primary p-6 text-primary-foreground shadow-soft"
                  : "rounded-2xl border bg-card p-6 shadow-soft"
              }
            >
              <item.icon className={i === 0 ? "size-7 text-accent" : "size-7 text-urgency"} aria-hidden="true" />
              <p className="mt-4 font-display text-3xl font-extrabold">{item.value}</p>
              <p className="mt-1 text-sm opacity-80">{item.label}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue="aktif" className="mt-10">
          <TabsList className="h-12 rounded-xl bg-muted p-1">
            <TabsTrigger value="aktif" className="h-full rounded-lg px-5 text-base font-semibold">
              Pesanan Aktif ({active.length})
            </TabsTrigger>
            <TabsTrigger value="riwayat" className="h-full rounded-lg px-5 text-base font-semibold">
              Riwayat ({history.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="aktif" className="mt-6">
            {active.length === 0 ? (
              <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
                <h2 className="text-2xl">Belum ada pesanan aktif</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Paket Kejutan hari ini masih menunggu untuk diselamatkan.
                </p>
                <Button asChild className="mt-5">
                  <Link to="/jelajahi">Cari Paket</Link>
                </Button>
              </div>
            ) : (
              <ul className="grid gap-5 lg:grid-cols-2">
                {active.map((order) => {
                  const pkg = pkgOf(order);
                  const merchant = merchantOf(order);
                  return (
                    <li
                      key={order.id}
                      className="overflow-hidden rounded-2xl border bg-card shadow-soft"
                      data-testid="active-order"
                    >
                      <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 p-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
                        <img
                          src={pkg?.images[0]}
                          alt=""
                          loading="lazy"
                          className="aspect-square w-full rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={order.status} />
                            <span className="text-xs text-muted-foreground">{order.id}</span>
                          </div>
                          <h3 className="mt-2 truncate text-lg">{pkg?.title ?? "Paket Kejutan"}</h3>
                          <p className="truncate text-sm text-muted-foreground">
                            {order.qty} paket · {formatRupiah(order.total)}
                          </p>
                          <p className="mt-2 flex items-start gap-1.5 text-sm">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                            <span className="min-w-0">
                              {merchant?.name}, {merchant?.address}
                            </span>
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-sm">
                            <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" />
                            Ambil {pkg?.pickupStart}–{pkg?.pickupEnd}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-secondary px-4 py-4">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                            Kode pickup
                          </p>
                          <p className="font-display text-3xl font-extrabold tracking-[0.12em] text-primary sm:text-4xl">
                            {order.pickupCode}
                          </p>
                        </div>
                        {pkg ? (
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Tutup dalam</p>
                            <Countdown until={pkg.pickupEnd} className="text-lg text-urgency-deep" />
                          </div>
                        ) : null}
                      </div>
                      <div className="grid grid-cols-2 gap-2 p-4">
                        <Button onClick={() => setQrOrder(order)}>
                          <QrCode aria-hidden="true" />
                          Tunjukkan QR
                        </Button>
                        <Button variant="outline" onClick={() => setCancelOrder(order)}>
                          Batalkan
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="riwayat" className="mt-6">
            {history.length === 0 ? (
              <p className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center text-muted-foreground">
                Riwayat pesananmu akan muncul di sini.
              </p>
            ) : (
              <ul className="space-y-3">
                {history.map((order) => {
                  const pkg = pkgOf(order);
                  return (
                    <li
                      key={order.id}
                      className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4 rounded-2xl border bg-card p-3 shadow-soft sm:grid-cols-[4rem_minmax(0,1fr)_auto_auto]"
                    >
                      <img
                        src={pkg?.images[0]}
                        alt=""
                        loading="lazy"
                        className="aspect-square w-full rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-bold">
                          {pkg?.title ?? "Paket Kejutan"}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {merchantOf(order)?.name} · {formatDate(order.date)} ·{" "}
                          {formatRupiah(order.total)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} className="col-start-2 w-fit sm:col-start-auto" />
                      {pkg ? (
                        <Button asChild variant="outline" size="sm" className="col-start-2 w-fit sm:col-start-auto">
                          <Link to="/paket/$id" params={{ id: pkg.id }}>
                            Pesan lagi
                          </Link>
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={qrOrder !== null} onOpenChange={(open) => !open && setQrOrder(null)}>
        <DialogContent className="max-w-sm rounded-2xl text-center">
          <DialogHeader className="items-center text-center sm:text-center">
            <DialogTitle className="font-display text-2xl">Tunjukkan ke kasir</DialogTitle>
            <DialogDescription>
              {qrOrder ? `${qrOrder.id} · ${merchantOf(qrOrder)?.name ?? ""}` : ""}
            </DialogDescription>
          </DialogHeader>
          {qrOrder ? (
            <div className="rounded-2xl bg-secondary p-5">
              <p className="font-display text-4xl font-extrabold tracking-[0.15em] text-primary">
                {qrOrder.pickupCode}
              </p>
              <div className="mx-auto mt-4 w-fit rounded-xl bg-card p-3 text-primary">
                <QRCodeSVG
                  value={`TADAH:${qrOrder.id}:${qrOrder.pickupCode}`}
                  size={160}
                  bgColor="transparent"
                  fgColor="currentColor"
                  title="QR kode pickup"
                />
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={cancelOrder !== null}
        onOpenChange={(open) => !open && setCancelOrder(null)}
        title="Batalkan pesanan ini?"
        description={`Pesanan ${cancelOrder?.id ?? ""} akan dibatalkan dan paketnya kembali tersedia untuk orang lain.`}
        confirmLabel="Ya, batalkan"
        onConfirm={confirmCancel}
        danger
      />
    </SiteLayout>
  );
}
