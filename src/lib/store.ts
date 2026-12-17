import { useSyncExternalStore } from "react";

import {
  CURRENT_USER_ID,
  makePickupCode,
  merchants,
  orders,
  packages,
  users,
  type FoodPackage,
  type Merchant,
  type MerchantStatus,
  type Order,
  type OrderStatus,
  type PackageStatus,
  type PaymentMethod,
  type User,
  type UserRole,
  type UserStatus,
} from "@/data/mockData";

export interface Session {
  name: string;
  role: UserRole;
}

interface State {
  merchants: Merchant[];
  packages: FoodPackage[];
  users: User[];
  orders: Order[];
  session: Session | null;
}

const initial: State = { merchants, packages, users, orders, session: null };
let state = initial;
const listeners = new Set<() => void>();

function setState(update: (s: State) => State) {
  state = update(state);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Demo state kept in memory: it resets when the page is reloaded. */
export function useAppState(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  );
}

/** Packages buyers can see: approved, from an active merchant. */
export function isPublicPackage(pkg: FoodPackage, allMerchants: Merchant[]): boolean {
  const merchant = allMerchants.find((m) => m.id === pkg.merchantId);
  return pkg.status === "Tayang" && merchant?.status === "Aktif";
}

export function placeOrder(pkg: FoodPackage, qty: number, payment: PaymentMethod): Order {
  const seed = Date.now();
  const now = new Date(seed);
  const pad = (n: number) => n.toString().padStart(2, "0");
  const order: Order = {
    id: `TDH-${2331 + state.orders.length - orders.length}`,
    userId: CURRENT_USER_ID,
    packageId: pkg.id,
    merchantId: pkg.merchantId,
    qty,
    total: pkg.price * qty,
    status: "Menunggu Pickup",
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    pickupCode: makePickupCode(seed % 100000),
    payment,
  };
  setState((s) => ({
    ...s,
    orders: [order, ...s.orders],
    packages: s.packages.map((p) =>
      p.id === pkg.id ? { ...p, stock: Math.max(0, p.stock - qty) } : p,
    ),
  }));
  return order;
}

export function setOrderStatus(ids: string[], status: OrderStatus) {
  setState((s) => ({
    ...s,
    orders: s.orders.map((o) => (ids.includes(o.id) ? { ...o, status } : o)),
  }));
}

export function setMerchantStatus(id: string, status: MerchantStatus) {
  setState((s) => ({
    ...s,
    merchants: s.merchants.map((m) => (m.id === id ? { ...m, status } : m)),
  }));
}

export function setPackageStatus(ids: string[], status: PackageStatus) {
  setState((s) => ({
    ...s,
    packages: s.packages.map((p) => (ids.includes(p.id) ? { ...p, status } : p)),
  }));
}

export function removePackages(ids: string[]) {
  setState((s) => ({ ...s, packages: s.packages.filter((p) => !ids.includes(p.id)) }));
}

export function setUserStatus(id: string, status: UserStatus) {
  setState((s) => ({
    ...s,
    users: s.users.map((u) => (u.id === id ? { ...u, status } : u)),
  }));
}

export function setSession(session: Session | null) {
  setState((s) => ({ ...s, session }));
}
