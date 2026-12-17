import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAppState } from "@/lib/store";

const NAV = [
  { to: "/", label: "Beranda" },
  { to: "/jelajahi", label: "Jelajahi" },
  { to: "/dashboard", label: "Pesanan Saya" },
] as const;

function Navbar() {
  const { session } = useAppState();
  const [open, setOpen] = useState(false);
  const initial = session?.name.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" aria-label="Tadah, ke beranda">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Utama">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true }}
              className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {session ? (
            <Link
              to="/dashboard"
              className="hidden items-center gap-2 rounded-full bg-secondary py-1 pl-1 pr-4 text-sm font-semibold text-primary md:inline-flex"
            >
              <span className="grid size-8 place-items-center rounded-full bg-primary font-display text-primary-foreground">
                {initial}
              </span>
              {session.name.split(" ")[0]}
            </Link>
          ) : (
            <Button asChild variant="ghost" className="hidden md:inline-flex">
              <Link to="/masuk">Masuk</Link>
            </Button>
          )}
          <Button asChild className="hidden rounded-full sm:inline-flex">
            <Link to="/jelajahi">
              <ShoppingBag aria-hidden="true" />
              Cari Paket
            </Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Buka menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background">
              <SheetTitle className="font-display text-xl">Menu</SheetTitle>
              <nav className="mt-6 flex flex-col gap-1" aria-label="Menu ponsel">
                {[...NAV, { to: "/masuk", label: session ? "Ganti akun" : "Masuk / Daftar" } as const].map(
                  (item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      activeOptions={{ exact: true }}
                      className="rounded-xl px-4 py-3 text-base font-semibold text-foreground hover:bg-secondary"
                      activeProps={{ className: "bg-secondary text-primary" }}
                    >
                      {item.label}
                    </Link>
                  ),
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm opacity-80">
            Marketplace makanan surplus di Makassar. Selamatkan makanan enak, hemat sampai 70%.
          </p>
        </div>
        <div>
          <p className="font-display text-lg font-bold">Jelajah</p>
          <ul className="mt-4 space-y-2 text-sm opacity-90">
            <li>
              <Link to="/jelajahi" className="hover:underline">
                Semua Paket Kejutan
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:underline">
                Pesanan Saya
              </Link>
            </li>
            <li>
              <Link to="/masuk" className="hover:underline">
                Masuk / Daftar
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-display text-lg font-bold">Untuk Mitra</p>
          <ul className="mt-4 space-y-2 text-sm opacity-90">
            <li>
              <Link to="/masuk" className="hover:underline">
                Daftar jadi Mitra
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:underline">
                Panel Admin
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-display text-lg font-bold">Kontak</p>
          <ul className="mt-4 space-y-2 text-sm opacity-90">
            <li>halo@tadah.id</li>
            <li>Makassar, Sulawesi Selatan</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs opacity-70">
          © 2026 Tadah. Makanan layak makan, harga separuh.
        </p>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
