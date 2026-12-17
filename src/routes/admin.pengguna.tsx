import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminHeader } from "@/components/admin/AdminHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { User } from "@/data/mockData";
import { downloadCsv } from "@/lib/csv";
import { formatDate } from "@/lib/format";
import { setUserStatus, useAppState } from "@/lib/store";

export const Route = createFileRoute("/admin/pengguna")({
  head: () => ({
    meta: [
      { title: "Pengguna — Admin Tadah" },
      { name: "description", content: "Kelola pengguna Tadah dan ekspor laporan." },
      { property: "og:title", content: "Pengguna — Admin Tadah" },
      { property: "og:description", content: "Kelola pengguna Tadah dan ekspor laporan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPengguna,
});

const REPORTS = [
  { id: "pengguna", label: "Pengguna" },
  { id: "pesanan", label: "Pesanan" },
  { id: "mitra", label: "Mitra" },
];
const PERIODS = [
  { id: "7", label: "7 hari terakhir" },
  { id: "30", label: "30 hari terakhir" },
  { id: "semua", label: "Semua waktu" },
];
const LATEST_DATE = "2026-12-17";

function withinPeriod(date: string, period: string): boolean {
  if (period === "semua") return true;
  const days = (Date.parse(LATEST_DATE) - Date.parse(date)) / 86_400_000;
  return days < Number(period);
}

function AdminPengguna() {
  const { users, orders, merchants, packages } = useAppState();
  const [target, setTarget] = useState<User | null>(null);
  const [report, setReport] = useState("pengguna");
  const [period, setPeriod] = useState("semua");

  const confirm = () => {
    if (!target) return;
    const suspend = target.status === "Aktif";
    setUserStatus(target.id, suspend ? "Ditangguhkan" : "Aktif");
    if (suspend) toast(`${target.name} ditangguhkan`);
    else toast.success(`${target.name} diaktifkan kembali`);
    setTarget(null);
  };

  const exportReport = () => {
    let rows: (string | number)[][];
    if (report === "pesanan") {
      rows = [
        ["ID", "Pembeli", "Paket", "Jumlah", "Total (Rp)", "Metode", "Tanggal", "Status"],
        ...orders
          .filter((o) => withinPeriod(o.date, period))
          .map((o) => [
            o.id,
            users.find((u) => u.id === o.userId)?.name ?? "",
            packages.find((p) => p.id === o.packageId)?.title ?? "",
            o.qty,
            o.total,
            o.payment,
            o.date,
            o.status,
          ]),
      ];
    } else if (report === "mitra") {
      rows = [
        ["Nama", "Kategori", "Area", "Pemilik", "Bergabung", "Status", "Paket terjual", "Penjualan (Rp)"],
        ...merchants
          .filter((m) => withinPeriod(m.joined, period))
          .map((m) => [m.name, m.category, m.area, m.owner, m.joined, m.status, m.packagesSold, m.totalSales]),
      ];
    } else {
      rows = [
        ["Nama", "Email", "Peran", "Area", "Bergabung", "Status", "Jumlah pesanan"],
        ...users
          .filter((u) => withinPeriod(u.joined, period))
          .map((u) => [u.name, u.email, u.role, u.area, u.joined, u.status, u.orderCount]),
      ];
    }
    downloadCsv(`tadah-laporan-${report}-${LATEST_DATE}.csv`, rows);
    toast.success("Laporan diunduh", { description: `${rows.length - 1} baris data ${report}.` });
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Pengguna" description="Pembeli dan mitra yang terdaftar di Tadah." />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pengguna</TableHead>
                <TableHead>Peran</TableHead>
                <TableHead>Bergabung</TableHead>
                <TableHead className="text-right">Pesanan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-display font-bold text-primary">
                        {u.name.charAt(0)}
                      </span>
                      <div>
                        <p className="whitespace-nowrap font-semibold">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{u.role}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(u.joined)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {orders.filter((o) => o.userId === u.id).length}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={u.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant={u.status === "Aktif" ? "outline" : "default"}
                      onClick={() => setTarget(u)}
                      aria-label={`${u.status === "Aktif" ? "Suspend" : "Aktifkan"} ${u.name}`}
                    >
                      {u.status === "Aktif" ? "Suspend" : "Aktifkan"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <section className="h-fit rounded-2xl bg-primary p-6 text-primary-foreground shadow-soft">
          <Download className="size-7 text-accent" aria-hidden="true" />
          <h2 className="mt-3 text-2xl">Ekspor laporan</h2>
          <p className="mt-1 text-sm opacity-80">Unduh data sebagai berkas CSV untuk Excel.</p>
          <div className="mt-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="jenis-laporan">Jenis laporan</Label>
              <Select value={report} onValueChange={setReport}>
                <SelectTrigger id="jenis-laporan" className="h-10 rounded-xl bg-card text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORTS.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="periode">Periode</Label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger id="periode" className="h-10 rounded-xl bg-card text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIODS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="accent" className="w-full" onClick={exportReport}>
              <Download aria-hidden="true" />
              Unduh CSV
            </Button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => !open && setTarget(null)}
        title={target?.status === "Aktif" ? "Suspend pengguna ini?" : "Aktifkan pengguna ini?"}
        description={
          target?.status === "Aktif"
            ? `${target.name} tidak akan bisa memesan sampai diaktifkan kembali.`
            : `${target?.name ?? ""} akan bisa memesan lagi.`
        }
        confirmLabel={target?.status === "Aktif" ? "Suspend" : "Aktifkan"}
        onConfirm={confirm}
        danger={target?.status === "Aktif"}
      />
    </div>
  );
}
