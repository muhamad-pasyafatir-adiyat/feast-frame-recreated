import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminHeader, FilterPills } from "@/components/admin/AdminHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Order, OrderStatus } from "@/data/mockData";
import { formatDate, formatRupiah } from "@/lib/format";
import { setOrderStatus, useAppState } from "@/lib/store";

export const Route = createFileRoute("/admin/pesanan")({
  head: () => ({
    meta: [
      { title: "Pesanan — Admin Tadah" },
      { name: "description", content: "Pantau pesanan Tadah dan proses refund." },
      { property: "og:title", content: "Pesanan — Admin Tadah" },
      { property: "og:description", content: "Pantau pesanan Tadah dan proses refund." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPesanan,
});

type Filter = "Semua" | OrderStatus;
const FILTERS: Filter[] = ["Semua", "Menunggu Pickup", "Selesai", "Dibatalkan", "Refund", "Kedaluwarsa"];
const REFUNDABLE: OrderStatus[] = ["Menunggu Pickup", "Selesai"];

function AdminPesanan() {
  const { orders, users, packages, merchants } = useAppState();
  const [filter, setFilter] = useState<Filter>("Semua");
  const [query, setQuery] = useState("");
  const [refund, setRefund] = useState<Order | null>(null);

  const q = query.trim().toLowerCase();
  const rows = orders
    .map((order) => ({
      order,
      buyer: users.find((u) => u.id === order.userId),
      pkg: packages.find((p) => p.id === order.packageId),
      merchant: merchants.find((m) => m.id === order.merchantId),
    }))
    .filter(
      ({ order, buyer, pkg }) =>
        (filter === "Semua" || order.status === filter) &&
        `${order.id} ${buyer?.name ?? ""} ${pkg?.title ?? ""}`.toLowerCase().includes(q),
    );

  const confirmRefund = () => {
    if (!refund) return;
    setOrderStatus([refund.id], "Refund");
    toast.success(`Refund ${formatRupiah(refund.total)} untuk ${refund.id} diproses`, {
      description: `Dana kembali lewat ${refund.payment} dalam 1–3 hari kerja.`,
    });
    setRefund(null);
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Pesanan" description="Semua transaksi pembeli beserta status pengambilannya.">
        <div className="w-full sm:w-64">
          <Label htmlFor="cari-pesanan" className="sr-only">
            Cari pesanan
          </Label>
          <Input
            id="cari-pesanan"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari ID, pembeli, paket"
            className="bg-card"
          />
        </div>
      </AdminHeader>

      <FilterPills
        label="Filter status pesanan"
        value={filter}
        onChange={setFilter}
        options={FILTERS.map((f) => ({
          id: f,
          label: f,
          count: f === "Semua" ? orders.length : orders.filter((o) => o.status === f).length,
        }))}
      />

      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Pembeli</TableHead>
              <TableHead>Paket</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Metode</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                  Tidak ada pesanan yang cocok.
                </TableCell>
              </TableRow>
            ) : (
              rows.map(({ order, buyer, pkg, merchant }) => (
                <TableRow key={order.id}>
                  <TableCell className="whitespace-nowrap font-display font-bold">{order.id}</TableCell>
                  <TableCell className="whitespace-nowrap">{buyer?.name}</TableCell>
                  <TableCell>
                    <p className="whitespace-nowrap font-semibold">
                      {pkg?.title ?? "Paket dihapus"} × {order.qty}
                    </p>
                    <p className="text-xs text-muted-foreground">{merchant?.name}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">
                    {formatRupiah(order.total)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{order.payment}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDate(order.date)}, {order.time}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!REFUNDABLE.includes(order.status)}
                      onClick={() => setRefund(order)}
                      aria-label={`Refund ${order.id}`}
                    >
                      <RotateCcw aria-hidden="true" />
                      Refund
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={refund !== null}
        onOpenChange={(open) => !open && setRefund(null)}
        title={`Refund pesanan ${refund?.id ?? ""}?`}
        description={`${formatRupiah(refund?.total ?? 0)} akan dikembalikan ke pembeli lewat ${refund?.payment ?? ""}. Tindakan ini tidak bisa dibatalkan.`}
        confirmLabel="Proses refund"
        onConfirm={confirmRefund}
        danger
      />
    </div>
  );
}
