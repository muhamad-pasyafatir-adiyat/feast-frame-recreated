import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ArrowLeft, LayoutDashboard, Menu, Package, ReceiptText, Store, Users } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const { merchants, packages } = useAppState();
  const items = [
    { to: "/admin", label: "Ringkasan", icon: LayoutDashboard, badge: 0, exact: true },
    {
      to: "/admin/mitra",
      label: "Mitra",
      icon: Store,
      badge: merchants.filter((m) => m.status === "Menunggu").length,
      exact: false,
    },
    {
      to: "/admin/paket",
      label: "Paket",
      icon: Package,
      badge: packages.filter((p) => p.status === "Menunggu").length,
      exact: false,
    },
    { to: "/admin/pesanan", label: "Pesanan", icon: ReceiptText, badge: 0, exact: false },
    { to: "/admin/pengguna", label: "Pengguna", icon: Users, badge: 0, exact: false },
  ] as const;

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <Logo tone="light" />
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-sidebar-foreground/60">
          Panel Admin
        </p>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            {...(onNavigate ? { onClick: onNavigate } : {})}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{
              className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground",
            }}
          >
            <item.icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">{item.label}</span>
            {item.badge > 0 ? (
              <span className="rounded-full bg-urgency px-2 py-0.5 text-xs font-bold text-urgency-foreground">
                {item.badge}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
          Kembali ke situs
        </Link>
      </div>
    </div>
  );
}

function AdminLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-sidebar text-sidebar-foreground lg:block">
        <AdminNav />
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-sidebar px-4 text-sidebar-foreground lg:hidden">
        <Logo tone="light" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Buka menu admin"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
            <SheetTitle className="sr-only">Menu admin</SheetTitle>
            <AdminNav onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
