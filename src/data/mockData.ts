// Semua data contoh Tadah. Tidak ada backend: halaman membaca dari sini lewat src/lib/store.ts.

export type Category =
  | "Roti & Pastry"
  | "Makanan Berat"
  | "Kopi & Minuman"
  | "Kue & Dessert"
  | "Sembako & Buah";

export const CATEGORIES: Category[] = [
  "Roti & Pastry",
  "Makanan Berat",
  "Kopi & Minuman",
  "Kue & Dessert",
  "Sembako & Buah",
];

export type MerchantStatus = "Aktif" | "Menunggu" | "Ditangguhkan" | "Ditolak";
export type PackageStatus = "Tayang" | "Menunggu" | "Ditolak";
export type OrderStatus = "Menunggu Pickup" | "Selesai" | "Dibatalkan" | "Refund" | "Kedaluwarsa";
export type UserStatus = "Aktif" | "Ditangguhkan";
export type UserRole = "Pembeli" | "Mitra";
export type PaymentMethod = "QRIS" | "GoPay" | "OVO" | "Transfer Bank";

export const PAYMENT_METHODS: PaymentMethod[] = ["QRIS", "GoPay", "OVO", "Transfer Bank"];

export interface Merchant {
  id: string;
  name: string;
  category: Category;
  area: string;
  address: string;
  owner: string;
  phone: string;
  rating: number;
  reviews: number;
  distanceKm: number;
  photo: string;
  status: MerchantStatus;
  joined: string;
  packagesSold: number;
  totalSales: number;
}

export interface FoodPackage {
  id: string;
  merchantId: string;
  title: string;
  category: Category;
  originalPrice: number;
  price: number;
  stock: number;
  totalStock: number;
  pickupStart: string;
  pickupEnd: string;
  images: string[];
  description: string;
  items: string[];
  status: PackageStatus;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  joined: string;
  area: string;
  orderCount: number;
}

export interface Order {
  id: string;
  userId: string;
  packageId: string;
  merchantId: string;
  qty: number;
  total: number;
  status: OrderStatus;
  date: string;
  time: string;
  pickupCode: string;
  payment: PaymentMethod;
}

export const img = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

const P = {
  bread: "1509440159596-0249088772ff",
  breads: "1608198093002-ad4e005484ec",
  bakery: "1517433670267-08bbd4be890f",
  croissant: "1555507036-ab1f4038808a",
  cupcakes: "1486427944299-d1955d23e34d",
  chocCupcake: "1550617931-e17a7b70dce2",
  donuts: "1551024601-bec78aea704b",
  cakeSlice: "1565958011703-44f9829ba187",
  chocCake: "1578985545062-69928b1d9587",
  pie: "1519915028121-7d3463d20b13",
  tarts: "1464305795204-6f5bbfc7fb81",
  cookies: "1499636136210-6f4ee915583e",
  cookieBasket: "1558961363-fa8fdf82db35",
  sundae: "1563805042-7684c019e1cb",
  pancakes: "1567620905732-2d1ec7ab7445",
  frenchToast: "1484723091739-30a097e8f929",
  icedCoffee: "1461023058943-07fcbe16d735",
  lattes: "1495474472287-4d71bcdd2085",
  latte: "1509042239860-f550ce710b93",
  steak: "1432139555190-58524dae6a55",
  curry: "1455619452474-d2be8b1e70cd",
  platter: "1476224203421-9ac39bcb3327",
  rice: "1512058564366-18510be2db19",
  nasiGoreng: "1603133872878-684f208fb84b",
  mieGoreng: "1585032226651-759b368d7246",
  ramen: "1569718212165-3a8278d5f624",
  friedChicken: "1562967914-608f82629710",
  seafoodPasta: "1563379926898-05f4575a45d8",
  ribs: "1544025162-d76694265947",
  sushi: "1579584425555-c3ce17fd4351",
  bowl: "1546069901-ba9599a7e63c",
  spread: "1504674900247-0877df9cc836",
  veggieBowl: "1512621776951-a57141f2eefd",
  soup: "1547592180-85f173990554",
  market: "1488459716781-31db52582fe9",
  supermarket: "1542838132-92c53300491e",
  fruits: "1610832958506-aa56368176cf",
  strawberries: "1464965911861-746a04b4bca6",
  dining: "1414235077428-338989a2e8c0",
  bar: "1514933651103-005eec06c04b",
  resto: "1517248135467-4c7edcad34c4",
  hall: "1552566626-52f8b828add9",
  cafe: "1555396273-367ea4eb4db5",
  terrace: "1559339352-11d035aa65de",
} as const;

type MerchantRow = [
  string,
  string,
  Category,
  string,
  string,
  string,
  string,
  number,
  number,
  number,
  string,
  MerchantStatus,
  string,
  number,
  number,
];

const merchantRows: MerchantRow[] = [
  ["m1", "Roti Daeng Bakery", "Roti & Pastry", "Panakkukang", "Jl. Boulevard No. 12, Panakkukang", "Rahman Daeng Sila", "0811-4102-221", 4.8, 312, 1.2, P.bakery, "Aktif", "2026-03-04", 842, 21480000],
  ["m2", "Dapur Losari", "Makanan Berat", "Ujung Pandang", "Jl. Penghibur No. 45, Losari", "Nurul Hikmah", "0812-4233-870", 4.7, 268, 2.8, P.dining, "Aktif", "2026-02-11", 731, 23150000],
  ["m3", "Kopi Tana Toraja", "Kopi & Minuman", "Rappocini", "Jl. A.P. Pettarani No. 88, Rappocini", "Yohanis Pongtiku", "0813-5510-034", 4.9, 190, 3.4, P.bar, "Aktif", "2026-04-19", 412, 9870000],
  ["m4", "Manis Manja Patisserie", "Kue & Dessert", "Mariso", "Jl. Metro Tanjung Bunga No. 7, Mariso", "Fitriani Syam", "0852-9911-405", 4.6, 154, 4.1, P.terrace, "Aktif", "2026-05-02", 528, 16240000],
  ["m5", "Segar Mart Tamalanrea", "Sembako & Buah", "Tamalanrea", "Jl. Perintis Kemerdekaan KM 10", "Hendra Wijaya", "0821-8876-120", 4.5, 98, 9.6, P.supermarket, "Aktif", "2026-06-15", 364, 8120000],
  ["m6", "Warung Coto Karebosi", "Makanan Berat", "Ujung Pandang", "Jl. Ahmad Yani No. 21, Karebosi", "Haji Baso Amir", "0811-4455-908", 4.8, 421, 2.1, P.cafe, "Aktif", "2026-01-23", 905, 19760000],
  ["m7", "Pallubasa Corner", "Makanan Berat", "Makassar", "Jl. Serigala No. 54, Makassar", "Andi Tenri Ola", "0813-4270-663", 4.7, 233, 3.0, P.hall, "Aktif", "2026-03-29", 610, 13420000],
  ["m8", "Croissant & Co.", "Roti & Pastry", "Panakkukang", "Jl. Pengayoman Blok F No. 3", "Clara Tanuwijaya", "0822-9300-417", 4.9, 276, 1.8, P.croissant, "Aktif", "2026-07-08", 488, 15930000],
  ["m9", "Mie Titi Nusantara", "Makanan Berat", "Bontoala", "Jl. Datu Museng No. 23, Bontoala", "Kevin Angkawijaya", "0811-4600-152", 4.6, 345, 5.2, P.resto, "Aktif", "2026-02-27", 577, 12690000],
  ["m10", "Kedai Senja Kopi", "Kopi & Minuman", "Tamalate", "Jl. Sultan Alauddin No. 102, Tamalate", "Reza Mahendra", "0857-3340-229", 4.2, 61, 6.7, P.latte, "Ditangguhkan", "2026-08-14", 96, 2180000],
  ["m11", "Dolce Makassar", "Kue & Dessert", "Manggala", "Jl. Antang Raya No. 15, Manggala", "Maya Salsabila", "0812-7781-560", 0, 0, 8.3, P.cakeSlice, "Menunggu", "2026-12-12", 0, 0],
  ["m12", "Pasar Buah Pa'baeng-baeng", "Sembako & Buah", "Tamalate", "Jl. Sultan Alauddin No. 9, Pa'baeng-baeng", "Syamsuddin Nur", "0853-4012-778", 0, 0, 5.9, P.market, "Menunggu", "2026-12-15", 0, 0],
];

export const merchants: Merchant[] = merchantRows.map(
  ([id, name, category, area, address, owner, phone, rating, reviews, distanceKm, photo, status, joined, packagesSold, totalSales]) => ({
    id, name, category, area, address, owner, phone, rating, reviews, distanceKm,
    photo: img(photo, 900), status, joined, packagesSold, totalSales,
  }),
);

type PackageRow = [
  string,
  string,
  string,
  Category,
  number,
  number,
  number,
  number,
  string,
  string,
  [string, string, string],
  string[],
  PackageStatus,
];

const packageRows: PackageRow[] = [
  ["p1", "m1", "Paket Kejutan Roti Pagi", "Roti & Pastry", 60000, 25000, 3, 8, "16:00", "18:00", [P.bread, P.breads, P.bakery], ["3–4 roti manis aneka isi", "1 roti tawar gandum", "Bonus donat bila tersedia"], "Tayang"],
  ["p2", "m1", "Paket Sourdough & Baguette", "Roti & Pastry", 85000, 30000, 2, 5, "19:00", "21:00", [P.breads, P.bread, P.bakery], ["1 loaf sourdough", "1–2 baguette", "Roti artisan pilihan baker"], "Tayang"],
  ["p3", "m1", "Paket Donat Campur", "Kue & Dessert", 48000, 19000, 6, 10, "17:00", "19:00", [P.donuts, P.bakery, P.bread], ["6 donat aneka topping", "Rasa bervariasi tiap hari"], "Tayang"],
  ["p4", "m2", "Paket Nasi Campur Losari", "Makanan Berat", 70000, 32000, 4, 10, "20:00", "21:30", [P.nasiGoreng, P.rice, P.dining], ["2 porsi nasi dengan lauk hari ini", "Sambal dan lalapan", "Kerupuk"], "Tayang"],
  ["p5", "m2", "Paket Seafood Pantai", "Makanan Berat", 120000, 48000, 1, 4, "20:30", "22:00", [P.seafoodPasta, P.platter, P.dining], ["Olahan udang atau cumi", "1 porsi karbo pendamping", "Cukup untuk 2 orang"], "Tayang"],
  ["p6", "m2", "Paket Ayam Goreng Rempah", "Makanan Berat", 65000, 30000, 5, 8, "14:00", "15:30", [P.friedChicken, P.spread, P.dining], ["4 potong ayam goreng rempah", "Nasi putih 2 porsi", "Sambal terasi"], "Tayang"],
  ["p7", "m3", "Paket Kopi & Kue Sore", "Kopi & Minuman", 55000, 22000, 7, 12, "17:00", "19:00", [P.lattes, P.latte, P.bar], ["2 gelas kopi susu", "2 potong kue pendamping"], "Tayang"],
  ["p8", "m3", "Paket Es Kopi Toraja 1 Liter", "Kopi & Minuman", 75000, 25000, 2, 6, "20:00", "21:00", [P.icedCoffee, P.latte, P.bar], ["1 botol es kopi susu 1 liter", "Tahan 2 hari di kulkas"], "Tayang"],
  ["p9", "m4", "Paket Slice Cake Kejutan", "Kue & Dessert", 90000, 35000, 3, 6, "19:00", "20:30", [P.cakeSlice, P.chocCake, P.pie], ["3 slice cake aneka rasa", "Dikemas dalam box"], "Tayang"],
  ["p10", "m4", "Paket Cupcake Pelangi", "Kue & Dessert", 72000, 25000, 8, 12, "15:00", "17:00", [P.cupcakes, P.chocCupcake, P.cakeSlice], ["6 cupcake aneka frosting", "Cocok untuk berbagi"], "Tayang"],
  ["p11", "m4", "Paket Pie & Tart", "Kue & Dessert", 110000, 40000, 1, 5, "20:00", "21:30", [P.tarts, P.pie, P.cakeSlice], ["1 pie ukuran sedang", "2 tart buah"], "Tayang"],
  ["p12", "m5", "Paket Buah Segar Campur", "Sembako & Buah", 80000, 38000, 9, 15, "16:00", "20:00", [P.fruits, P.strawberries, P.supermarket], ["±2 kg buah campur", "Bentuk kurang sempurna, rasa tetap manis"], "Tayang"],
  ["p13", "m5", "Paket Sayur Hari Ini", "Sembako & Buah", 50000, 18000, 12, 20, "17:00", "20:00", [P.market, P.supermarket, P.fruits], ["±1,5 kg sayur campur", "Dipanen 1–2 hari lalu"], "Tayang"],
  ["p14", "m6", "Paket Coto + Ketupat", "Makanan Berat", 45000, 20000, 5, 10, "13:00", "15:00", [P.curry, P.soup, P.cafe], ["2 porsi coto", "4 ketupat", "Sambal tauco"], "Tayang"],
  ["p15", "m6", "Paket Konro Bakar Hemat", "Makanan Berat", 130000, 45000, 2, 4, "20:00", "22:00", [P.ribs, P.steak, P.cafe], ["Konro bakar 2 porsi", "Kuah dan nasi"], "Tayang"],
  ["p16", "m7", "Paket Pallubasa Kejutan", "Makanan Berat", 50000, 22000, 0, 8, "14:00", "16:00", [P.soup, P.spread, P.hall], ["2 porsi pallubasa", "Nasi putih"], "Tayang"],
  ["p17", "m7", "Paket Rice Bowl Sehat", "Makanan Berat", 68000, 21000, 6, 10, "18:00", "20:00", [P.bowl, P.veggieBowl, P.hall], ["2 rice bowl pilihan dapur", "Sayur segar dan protein"], "Tayang"],
  ["p18", "m8", "Paket Croissant Mentega", "Roti & Pastry", 95000, 45000, 4, 8, "18:30", "20:00", [P.croissant, P.bakery, P.breads], ["4 croissant mentega", "1 pain au chocolat bila tersedia"], "Tayang"],
  ["p19", "m8", "Paket Pastry & Cookies", "Roti & Pastry", 78000, 29000, 3, 10, "19:30", "21:00", [P.cookieBasket, P.cookies, P.croissant], ["3 pastry campur", "1 kantong cookies"], "Tayang"],
  ["p20", "m8", "Paket Sarapan Besok", "Roti & Pastry", 66000, 26000, 5, 6, "20:00", "21:30", [P.frenchToast, P.pancakes, P.croissant], ["Roti dan pastry untuk 2 orang", "Selai rumahan"], "Menunggu"],
  ["p21", "m9", "Paket Mie Titi Kering", "Makanan Berat", 56000, 24000, 4, 9, "21:00", "22:30", [P.mieGoreng, P.ramen, P.resto], ["2 porsi mie kering", "Kuah kental terpisah"], "Tayang"],
  ["p22", "m9", "Paket Ramen & Gyoza", "Makanan Berat", 98000, 39000, 2, 5, "21:00", "22:30", [P.ramen, P.sushi, P.resto], ["1 ramen", "5 gyoza"], "Ditolak"],
  ["p23", "m10", "Paket Kopi Senja", "Kopi & Minuman", 60000, 24000, 5, 8, "18:00", "20:00", [P.latte, P.lattes, P.icedCoffee], ["2 kopi susu gula aren", "1 camilan"], "Menunggu"],
  ["p24", "m11", "Paket Dessert Dolce", "Kue & Dessert", 100000, 35000, 6, 8, "19:00", "21:00", [P.sundae, P.chocCake, P.cakeSlice], ["2 dessert cup", "1 slice cake"], "Menunggu"],
];

const merchantName = (id: string) => merchants.find((m) => m.id === id)?.name ?? "mitra";

export const packages: FoodPackage[] = packageRows.map(
  ([id, merchantId, title, category, originalPrice, price, stock, totalStock, pickupStart, pickupEnd, images, items, status]) => ({
    id, merchantId, title, category, originalPrice, price, stock, totalStock, pickupStart, pickupEnd,
    images: images.map((i) => img(i, 900)),
    description: `Isi Paket Kejutan bervariasi mengikuti stok ${merchantName(merchantId)} hari ini. Semuanya dibuat hari ini, masih layak makan, dan sayang kalau terbuang.`,
    items,
    status,
  }),
);

export const users: User[] = [
  { id: "u1", name: "Andi Pratama", email: "andi.pratama@email.com", role: "Pembeli", status: "Aktif", joined: "2026-04-02", area: "Panakkukang", orderCount: 5 },
  { id: "u2", name: "Sitti Nurhaliza", email: "sitti.nur@email.com", role: "Pembeli", status: "Aktif", joined: "2026-05-18", area: "Rappocini", orderCount: 5 },
  { id: "u3", name: "Muh. Fajar Ramadhan", email: "fajar.ramadhan@email.com", role: "Pembeli", status: "Aktif", joined: "2026-06-09", area: "Tamalanrea", orderCount: 5 },
  { id: "u4", name: "Dewi Anggraini", email: "dewi.anggraini@email.com", role: "Pembeli", status: "Aktif", joined: "2026-07-21", area: "Mariso", orderCount: 5 },
  { id: "u5", name: "Rahman Daeng Sila", email: "rahman@rotidaeng.id", role: "Mitra", status: "Aktif", joined: "2026-03-04", area: "Panakkukang", orderCount: 0 },
  { id: "u6", name: "Nurul Hikmah", email: "nurul@dapurlosari.id", role: "Mitra", status: "Aktif", joined: "2026-02-11", area: "Ujung Pandang", orderCount: 0 },
  { id: "u7", name: "Irfan Tandiawan", email: "irfan.tandiawan@email.com", role: "Pembeli", status: "Ditangguhkan", joined: "2026-08-30", area: "Bontoala", orderCount: 5 },
  { id: "u8", name: "Aulia Putri Bahar", email: "aulia.bahar@email.com", role: "Pembeli", status: "Aktif", joined: "2026-10-05", area: "Tamalate", orderCount: 5 },
];

export const CURRENT_USER_ID = "u1";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function makePickupCode(seed: number): string {
  const c = (k: number) => CODE_CHARS.charAt((seed * 13 + k * 7 + 5) % CODE_CHARS.length);
  return `${c(0)}${c(1)}${c(2)}-${c(3)}${c(4)}${c(5)}`;
}

const BUYERS = ["u1", "u2", "u3", "u4", "u7", "u8"];
const ORDER_PACKAGES = ["p1", "p4", "p7", "p9", "p12", "p14", "p18", "p21", "p3", "p10", "p17", "p19"];
const PAST_STATUSES: OrderStatus[] = ["Selesai", "Selesai", "Selesai", "Dibatalkan", "Selesai", "Refund", "Selesai", "Kedaluwarsa"];

export const orders: Order[] = Array.from({ length: 30 }, (_, i) => {
  const pkg = packages.find((p) => p.id === ORDER_PACKAGES[i % ORDER_PACKAGES.length]) ?? packages[0]!;
  const qty = i % 3 === 0 ? 2 : 1;
  const active = i < 8;
  const day = active ? 17 : 16 - Math.floor((i - 8) / 2);
  return {
    id: `TDH-${2301 + i}`,
    userId: BUYERS[i % BUYERS.length] ?? "u1",
    packageId: pkg.id,
    merchantId: pkg.merchantId,
    qty,
    total: pkg.price * qty,
    status: active ? "Menunggu Pickup" : (PAST_STATUSES[(i - 8) % PAST_STATUSES.length] ?? "Selesai"),
    date: `2026-12-${day.toString().padStart(2, "0")}`,
    time: `${(10 + (i % 10)).toString().padStart(2, "0")}:${i % 2 ? "30" : "05"}`,
    pickupCode: makePickupCode(i + 1),
    payment: PAYMENT_METHODS[i % PAYMENT_METHODS.length] ?? "QRIS",
  };
});

// 30 hari terakhir (18 Nov – 17 Des 2026) untuk grafik admin.
export const dailyStats = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 10, 18 + i));
  const pesanan = Math.round(60 + i * 2.2 + 18 * Math.sin(i / 2.3) + (i % 7 >= 5 ? 25 : 0));
  return {
    label: `${date.getUTCDate()}/${date.getUTCMonth() + 1}`,
    pesanan,
    pendapatan: pesanan * 27500,
  };
});

export const categoryStats: { kategori: string; terjual: number }[] = [
  { kategori: "Makanan Berat", terjual: 538 },
  { kategori: "Roti & Pastry", terjual: 412 },
  { kategori: "Kue & Dessert", terjual: 305 },
  { kategori: "Kopi & Minuman", terjual: 221 },
  { kategori: "Sembako & Buah", terjual: 164 },
];

export const AREAS = ["Panakkukang", "Losari", "Rappocini", "Tamalanrea", "Mariso"];
