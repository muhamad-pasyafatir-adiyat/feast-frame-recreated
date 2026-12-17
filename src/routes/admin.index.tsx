import { createFileRoute } from "@tanstack/react-router";
import { Star, TrendingDown, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { AdminHeader } from "@/components/admin/AdminHeader";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { categoryStats, dailyStats } from "@/data/mockData";
import { formatNumber, formatRupiah, formatRupiahShort } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Ringkasan Admin — Tadah" },
      { name: "description", content: "Ringkasan kinerja Tadah: GMV, pesanan, dan mitra teratas." },
      { property: "og:title", content: "Ringkasan Admin — Tadah" },
      { property: "og:description", content: "Ringkasan kinerja Tadah: GMV, pesanan, dan mitra teratas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminOverview,
});

const revenueConfig = {
  pendapatan: { label: "Pendapatan", color: "var(--chart-1)" },
} satisfies ChartConfig;
const categoryConfig = {
  terjual: { label: "Paket terjual", color: "var(--chart-2)" },
} satisfies ChartConfig;

function AdminOverview() {
  const { merchants } = useAppState();
  const totalOrders = dailyStats.reduce((sum, d) => sum + d.pesanan, 0);
  const totalRevenue = dailyStats.reduce((sum, d) => sum + d.pendapatan, 0);
  const kpis = [
    { label: "GMV 30 hari", value: formatRupiahShort(totalRevenue), trend: 12.4 },
    { label: "Total pesanan", value: formatNumber(totalOrders), trend: 8.1 },
    { label: "Makanan terselamatkan", value: `${formatNumber(totalOrders * 1.2)} kg`, trend: 15.2 },
    { label: "Rata-rata nilai pesanan", value: formatRupiah(totalRevenue / totalOrders), trend: -2.3 },
  ];
  const topMerchants = [...merchants]
    .filter((m) => m.totalSales > 0)
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <AdminHeader title="Ringkasan" description="Kinerja Tadah 30 hari terakhir, 18 Nov – 17 Des 2026." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const up = kpi.trend >= 0;
          const Icon = up ? TrendingUp : TrendingDown;
          return (
            <div key={kpi.label} className="rounded-2xl border bg-card p-5 shadow-soft" data-testid="kpi">
              <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-primary">{kpi.value}</p>
              <p
                className={cn(
                  "mt-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
                  up ? "bg-success/15 text-success" : "bg-urgency/15 text-urgency-deep",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {up ? "+" : ""}
                {kpi.trend.toFixed(1).replace(".", ",")}%
                <span className="font-medium opacity-80">vs bulan lalu</span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="text-xl">Pendapatan harian</h2>
          <p className="text-sm text-muted-foreground">30 hari terakhir</p>
          <ChartContainer config={revenueConfig} className="mt-4 aspect-auto h-72 w-full">
            <LineChart data={dailyStats} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} interval={4} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={52}
                tickFormatter={(v: number) => `${(v / 1_000_000).toFixed(1).replace(".", ",")} jt`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => (
                      <span className="font-semibold">{formatRupiah(Number(value))}</span>
                    )}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="pendapatan"
                stroke="var(--color-pendapatan)"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ChartContainer>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="text-xl">Paket terjual per kategori</h2>
          <p className="text-sm text-muted-foreground">30 hari terakhir</p>
          <ChartContainer config={categoryConfig} className="mt-4 aspect-auto h-72 w-full">
            <BarChart data={categoryStats} layout="vertical" margin={{ left: 4, right: 12 }}>
              <CartesianGrid horizontal={false} strokeDasharray="4 4" />
              <XAxis type="number" tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="kategori"
                tickLine={false}
                axisLine={false}
                width={104}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => <span className="font-semibold">{String(value)} paket</span>}
                  />
                }
              />
              <Bar dataKey="terjual" fill="var(--color-terjual)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ChartContainer>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="p-5">
          <h2 className="text-xl">Mitra teratas</h2>
          <p className="text-sm text-muted-foreground">Berdasarkan total penjualan</p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Mitra</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="text-right">Paket terjual</TableHead>
              <TableHead className="text-right">Penjualan</TableHead>
              <TableHead className="text-right">Rating</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topMerchants.map((m, i) => (
              <TableRow key={m.id}>
                <TableCell className="font-display font-bold text-muted-foreground">{i + 1}</TableCell>
                <TableCell>
                  <p className="whitespace-nowrap font-semibold">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.area}</p>
                </TableCell>
                <TableCell className="whitespace-nowrap">{m.category}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(m.packagesSold)}</TableCell>
                <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">
                  {formatRupiah(m.totalSales)}
                </TableCell>
                <TableCell className="text-right">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
                    {m.rating.toFixed(1).replace(".", ",")}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
