import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminHeader, FilterPills } from "@/components/admin/AdminHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PackageStatus } from "@/data/mockData";
import { discountPercent, formatRupiah } from "@/lib/format";
import { removePackages, setPackageStatus, useAppState } from "@/lib/store";

export const Route = createFileRoute("/admin/paket")({
  head: () => ({
    meta: [
      { title: "Moderasi Paket — Admin Tadah" },
      { name: "description", content: "Moderasi Paket Kejutan yang diajukan mitra Tadah." },
      { property: "og:title", content: "Moderasi Paket — Admin Tadah" },
      { property: "og:description", content: "Moderasi Paket Kejutan yang diajukan mitra Tadah." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPaket,
});

type Filter = "Semua" | PackageStatus;
const FILTERS: Filter[] = ["Semua", "Tayang", "Menunggu", "Ditolak"];

function AdminPaket() {
  const { packages, merchants } = useAppState();
  const [filter, setFilter] = useState<Filter>("Semua");
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const rows = packages.filter((p) => filter === "Semua" || p.status === filter);
  const visibleSelected = selected.filter((id) => rows.some((p) => p.id === id));
  const allChecked = rows.length > 0 && visibleSelected.length === rows.length;

  const toggle = (id: string, checked: boolean) =>
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));

  const moderate = (ids: string[], status: PackageStatus) => {
    setPackageStatus(ids, status);
    const what = ids.length === 1 ? "1 paket" : `${ids.length} paket`;
    if (status === "Tayang") toast.success(`${what} disetujui dan tayang`);
    else toast(`${what} ditolak`);
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
  };

  const deleteSelected = () => {
    removePackages(visibleSelected);
    toast(`${visibleSelected.length} paket dihapus`);
    setSelected([]);
    setConfirmDelete(false);
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Paket" description="Moderasi Paket Kejutan sebelum tayang untuk pembeli." />

      <FilterPills
        label="Filter status paket"
        value={filter}
        onChange={(value) => {
          setFilter(value);
          setSelected([]);
        }}
        options={FILTERS.map((f) => ({
          id: f,
          label: f,
          count: f === "Semua" ? packages.length : packages.filter((p) => p.status === f).length,
        }))}
      />

      {visibleSelected.length > 0 ? (
        <div
          className="sticky top-16 z-20 flex flex-wrap items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-lift lg:top-4"
          role="region"
          aria-label="Aksi massal"
        >
          <p className="mr-auto text-sm font-semibold">{visibleSelected.length} paket dipilih</p>
          <Button size="sm" variant="accent" onClick={() => moderate(visibleSelected, "Tayang")}>
            <Check aria-hidden="true" />
            Setujui
          </Button>
          <Button size="sm" variant="secondary" onClick={() => moderate(visibleSelected, "Ditolak")}>
            <X aria-hidden="true" />
            Tolak
          </Button>
          <Button size="sm" variant="urgency" onClick={() => setConfirmDelete(true)}>
            <Trash2 aria-hidden="true" />
            Hapus
          </Button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  aria-label="Pilih semua paket"
                  checked={allChecked ? true : visibleSelected.length > 0 ? "indeterminate" : false}
                  onCheckedChange={(checked) => setSelected(checked === true ? rows.map((p) => p.id) : [])}
                />
              </TableHead>
              <TableHead>Paket</TableHead>
              <TableHead>Mitra</TableHead>
              <TableHead className="text-right">Harga</TableHead>
              <TableHead className="text-right">Stok</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                  Tidak ada paket dengan status ini.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((p) => {
                const merchant = merchants.find((m) => m.id === p.merchantId);
                return (
                  <TableRow key={p.id} data-state={selected.includes(p.id) ? "selected" : undefined}>
                    <TableCell>
                      <Checkbox
                        aria-label={`Pilih ${p.title}`}
                        checked={selected.includes(p.id)}
                        onCheckedChange={(checked) => toggle(p.id, checked === true)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt="" loading="lazy" className="size-10 shrink-0 rounded-lg object-cover" />
                        <div>
                          <Link
                            to="/paket/$id"
                            params={{ id: p.id }}
                            className="whitespace-nowrap font-semibold hover:text-primary hover:underline"
                          >
                            {p.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {p.category} · {p.pickupStart}–{p.pickupEnd}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{merchant?.name}</TableCell>
                    <TableCell className="whitespace-nowrap text-right">
                      <p className="font-semibold tabular-nums">{formatRupiah(p.price)}</p>
                      <p className="text-xs text-muted-foreground">
                        -{discountPercent(p.originalPrice, p.price)}%
                      </p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {p.stock}/{p.totalStock}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        {p.status !== "Tayang" ? (
                          <Button size="sm" onClick={() => moderate([p.id], "Tayang")}>
                            Setujui
                          </Button>
                        ) : null}
                        {p.status !== "Ditolak" ? (
                          <Button size="sm" variant="outline" onClick={() => moderate([p.id], "Ditolak")}>
                            Tolak
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Hapus ${visibleSelected.length} paket?`}
        description="Paket yang dihapus tidak lagi terlihat oleh pembeli maupun mitra."
        confirmLabel="Hapus"
        onConfirm={deleteSelected}
        danger
      />
    </div>
  );
}
