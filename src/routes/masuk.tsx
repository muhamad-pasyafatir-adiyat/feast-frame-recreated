import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Leaf, ShoppingBasket, Store } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { UserRole } from "@/data/mockData";
import { setSession } from "@/lib/store";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Masuk atau daftar di Tadah sebagai Pembeli untuk berburu Paket Kejutan, atau sebagai Mitra untuk menjual stok surplus.";

export const Route = createFileRoute("/masuk")({
  head: () => ({
    meta: [
      { title: "Masuk atau Daftar — Tadah" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Masuk atau Daftar — Tadah" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Masuk,
});

const ROLES: { id: UserRole; icon: typeof Store; title: string; text: string }[] = [
  { id: "Pembeli", icon: ShoppingBasket, title: "Pembeli", text: "Berburu Paket Kejutan hemat" },
  { id: "Mitra", icon: Store, title: "Mitra", text: "Jual stok surplus tokomu" },
];

function Masuk() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [role, setRole] = useState<UserRole>("Pembeli");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "daftar" && name.trim().length < 2) {
      toast.error("Isi nama lengkapmu dulu");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Format email belum benar");
      return;
    }
    if (password.length < 6) {
      toast.error("Kata sandi minimal 6 karakter");
      return;
    }
    const displayName = mode === "daftar" ? name.trim() : "Andi Pratama";
    setSession({ name: displayName, role });
    toast.success(
      mode === "daftar"
        ? `Akun ${role} berhasil dibuat`
        : `Selamat datang kembali, ${displayName.split(" ")[0]}!`,
    );
    void navigate({ to: "/dashboard" });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Tadah, ke beranda">
            <Logo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Beranda
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-4xl text-primary">
            {mode === "masuk" ? "Senang melihatmu lagi" : "Gabung dengan Tadah"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {mode === "masuk"
              ? "Masuk untuk melihat pesanan dan kode pickup kamu."
              : "Buat akun gratis dan mulai selamatkan makanan hari ini."}
          </p>

          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v === "daftar" ? "daftar" : "masuk")}
            className="mt-8"
          >
            <TabsList className="grid h-12 w-full grid-cols-2 rounded-xl bg-muted p-1">
              <TabsTrigger value="masuk" className="h-full rounded-lg text-base font-semibold">
                Masuk
              </TabsTrigger>
              <TabsTrigger value="daftar" className="h-full rounded-lg text-base font-semibold">
                Daftar
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
            <fieldset>
              <legend className="text-sm font-semibold">Saya masuk sebagai</legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {ROLES.map((item) => {
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRole(item.id)}
                      className={cn(
                        "rounded-2xl border-2 p-4 text-left transition-all",
                        active
                          ? "border-primary bg-secondary shadow-soft"
                          : "border-border bg-card hover:border-primary/50",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 place-items-center rounded-xl",
                          active ? "bg-primary text-primary-foreground" : "bg-muted text-primary",
                        )}
                      >
                        <item.icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="mt-3 block font-display text-lg font-bold">{item.title}</span>
                      <span className="block text-xs text-muted-foreground">{item.text}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {mode === "daftar" ? (
              <div className="space-y-2">
                <Label htmlFor="nama">Nama lengkap</Label>
                <Input
                  id="nama"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama kamu"
                  autoComplete="name"
                  className="bg-card"
                />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                autoComplete="email"
                className="bg-card"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sandi">Kata sandi</Label>
              <Input
                id="sandi"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                autoComplete={mode === "daftar" ? "new-password" : "current-password"}
                className="bg-card"
              />
            </div>
            <Button type="submit" size="lg" className="w-full">
              {mode === "masuk" ? `Masuk sebagai ${role}` : `Daftar sebagai ${role}`}
            </Button>
          </form>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute -right-24 -top-24 size-96 rounded-full bg-primary-glow/40"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -left-20 size-96 rounded-full bg-accent/20"
          aria-hidden="true"
        />
        <Leaf className="relative size-10 text-accent" aria-hidden="true" />
        <div className="relative">
          <p className="font-display text-5xl font-extrabold leading-tight">
            Setiap paket yang kamu ambil, satu makanan enak batal terbuang.
          </p>
          <dl className="mt-10 grid grid-cols-3 gap-6">
            {[
              ["50–70%", "lebih hemat"],
              ["120+", "mitra di Makassar"],
              ["8,6 ton", "makanan terselamatkan"],
            ].map(([value, label]) => (
              <div key={label}>
                <dd className="font-display text-3xl font-extrabold text-accent">{value}</dd>
                <dt className="mt-1 text-sm opacity-80">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <p className="relative text-sm opacity-70">
          “Roti sisa sore sekarang habis sebelum toko tutup.” — Rahman, Roti Daeng Bakery
        </p>
      </div>
    </div>
  );
}
