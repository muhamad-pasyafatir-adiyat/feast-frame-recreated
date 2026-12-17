import { createFileRoute } from "@tanstack/react-router";
import { Check, MapPin, Phone, Star, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminHeader, FilterPills } from "@/components/admin/AdminHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { Merchant, MerchantStatus } from "@/data/mockData";
import { formatDate, formatNumber, formatRupiah } from "@/lib/format";
import { setMerchantStatus, useAppState } from "@/lib/store";

export const Route = createFileRoute("/admin/mitra")({
  head: () => ({
    meta: [
      { title: "Kelola Mitra — Admin Tadah" },
      { name: "description", content: "Tinjau, setujui, dan kelola mitra Tadah." },
      { property: "og:title", content: "Kelola Mitra — Admin Tadah" },
      { property: "og:description", content: "Tinjau, setujui, dan kelola mitra Tadah." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminMitra,
});

type Filter = "Semua" | MerchantStatus;
const FILTERS: Filter[] = ["Semua", "Aktif", "Menunggu", "Ditangguhkan", "Ditolak"];

interface PendingAction {
  merchant: Merchant;
  status: MerchantStatus;
}

const ACTION_COPY: Record<MerchantStatus, { title: string; confirm: string; toast: string }> = {
  Aktif: { title: "Setujui mitra ini?", confirm: "Setujui", toast: "disetujui dan kini aktif" },
  Ditolak: { title: "Tolak pendaftaran mitra?", confirm: "Tolak", toast: "ditolak" },
  Ditangguhkan: { title: "Tangguhkan mitra ini?", confirm: "Tangguhkan", toast: "ditangguhkan" },
  Menunggu: { title: "Kembalikan ke antrean?", confirm: "Kembalikan", toast: "dikembalikan ke antrean" },
};

function AdminMitra() {
  const { merchants, packages } = useAppState();
  const [filter, setFilter] = useState<Filter>("Semua");
  const [query, setQuery] = useState("");
  const [action, setAction] = useState<PendingAction | null>(null);
  const [reason, setReason] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);

  const rows = merchants.filter(
    (m) =>
      (filter === "Semua" || m.status === filter) &&
      `${m.name} ${m.area} ${m.owner}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const detail = merchants.find((m) => m.id === detailId);
  const detailPackages = packages.filter((p) => p.merchantId === detailId);
  const needsReason = action?.status === "Ditolak" || action?.status === "Ditangguhkan";

  const confirm = () => {
    if (!action) return;
    setMerchantStatus(action.merchant.id, action.status);
    const copy = ACTION_COPY[action.status];
    const message = `${action.merchant.name} ${copy.toast}`;
    if (action.status === "Aktif") toast.success(message);
    else toast(message, reason.trim() ? { description: `Alasan: ${reason.trim()}` } : {});
    setAction(null);
    setReason("");
  };

  const ask = (merchant: Merchant, status: MerchantStatus) => {
    setReason("");
    setAction({ merchant, status });
  };

  const actionsFor = (m: Merchant) => (
    <>
      {m.status === "Menunggu" ? (
        <>
          <Button size="sm" onClick={() => ask(m, "Aktif")}>
            <Check aria-hidden="true" />
            Setujui
          </Button>
          <Button size="sm" variant="urgency" onClick={() => ask(m, "Ditolak")}>
            <X aria-hidden="true" />
            Tolak
          </Button>
        </>
      ) : null}
      {m.status === "Aktif" ? (
        <Button size="sm" variant="outline" onClick={() => ask(m, "Ditangguhkan")}>
          Tangguhkan
        </Button>
      ) : null}
      {m.status === "Ditangguhkan" || m.status === "Ditolak" ? (
        <Button size="sm" variant="outline" onClick={() => ask(m, "Aktif")}>
          Aktifkan
        </Button>
      ) : null}
    </>
  );

  return (
    <div className="space-y-6">
      <AdminHeader title="Mitra" description="Tinjau pendaftaran baru dan kelola mitra yang berjualan.">
        <div className="w-full sm:w-64">
          <Label htmlFor="cari-mitra" className="sr-only">
            Cari mitra
          </Label>
          <Input
            id="cari-mitra"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, area, pemilik"
            className="bg-card"
          />
        </div>
      </AdminHeader>

      <FilterPills
        label="Filter status mitra"
        value={filter}
        onChange={setFilter}
        options={FILTERS.map((f) => ({
          id: f,
          label: f,
          count: f === "Semua" ? merchants.length : merchants.filter((m) => m.status === f).length,
        }))}
      />

      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mitra</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Pemilik</TableHead>
              <TableHead>Bergabung</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                  Tidak ada mitra yang cocok.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img src={m.photo} alt="" loading="lazy" className="size-10 shrink-0 rounded-lg object-cover" />
                      <div>
                        <p className="whitespace-nowrap font-semibold">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.area}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{m.category}</TableCell>
                  <TableCell className="whitespace-nowrap">{m.owner}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(m.joined)}</TableCell>
                  <TableCell>
                    <StatusBadge status={m.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {actionsFor(m)}
                      <Button size="sm" variant="ghost" onClick={() => setDetailId(m.id)}>
                        Detail
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={action !== null}
        onOpenChange={(open) => !open && setAction(null)}
        title={action ? ACTION_COPY[action.status].title : ""}
        description={
          action
            ? `${action.merchant.name} (${action.merchant.area}) akan berstatus “${action.status}”.`
            : ""
        }
        confirmLabel={action ? ACTION_COPY[action.status].confirm : ""}
        onConfirm={confirm}
        danger={needsReason}
      >
        {needsReason ? (
          <div className="space-y-2">
            <Label htmlFor="alasan">Alasan (opsional)</Label>
            <Textarea
              id="alasan"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Mis. dokumen izin usaha belum lengkap"
            />
          </div>
        ) : null}
      </ConfirmDialog>

      <Sheet open={detail !== undefined} onOpenChange={(open) => !open && setDetailId(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto bg-background p-0 sm:max-w-md">
          {detail ? (
            <>
              <img src={detail.photo} alt="" className="h-44 w-full object-cover" />
              <div className="space-y-6 p-6">
                <div>
                  <StatusBadge status={detail.status} />
                  <SheetTitle className="mt-3 font-display text-2xl">{detail.name}</SheetTitle>
                  <SheetDescription>
                    {detail.category} · bergabung {formatDate(detail.joined)}
                  </SheetDescription>
                </div>
                <dl className="grid grid-cols-3 gap-3 text-center">
                  {[
                    [formatNumber(detail.packagesSold), "paket terjual"],
                    [detail.rating ? detail.rating.toFixed(1).replace(".", ",") : "–", "rating"],
                    [String(detailPackages.length), "paket terdaftar"],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-xl bg-secondary p-3">
                      <dd className="font-display text-xl font-bold text-primary">{value}</dd>
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                    </div>
                  ))}
                </dl>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    {detail.address}
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    {detail.owner} · {detail.phone}
                  </li>
                  <li className="flex items-center gap-2">
                    <Star className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    Total penjualan {formatRupiah(detail.totalSales)}
                  </li>
                </ul>
                <div>
                  <p className="font-display text-lg font-bold">Paket</p>
                  {detailPackages.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">Belum ada paket.</p>
                  ) : (
                    <ul className="mt-2 divide-y rounded-xl border bg-card">
                      {detailPackages.map((p) => (
                        <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{p.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatRupiah(p.price)} · sisa {p.stock}
                            </p>
                          </div>
                          <StatusBadge status={p.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">{actionsFor(detail)}</div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
