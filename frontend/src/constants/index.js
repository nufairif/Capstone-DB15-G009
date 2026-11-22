export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE !== undefined
    ? process.env.NEXT_PUBLIC_API_BASE
    : "http://localhost:8000";

export const STATUS_FLOW = ["New", "Design/Preparation", "Production", "Completed"];

export const STATUS_PILL = {
  New: "bg-sky-500/10 text-sky-700 border border-sky-500/25 backdrop-blur-md",
  "Design/Preparation": "bg-amber-500/10 text-amber-700 border border-amber-500/25 backdrop-blur-md",
  Production: "bg-indigo-500/10 text-indigo-700 border border-indigo-500/25 backdrop-blur-md",
  Completed: "bg-emerald-500/10 text-emerald-700 border border-emerald-500/25 backdrop-blur-md",
};

export const CATEGORIES = [
  "Hampers",
  "Custom Sajadah",
  "Custom Handuk",
  "Ready Stock",
  "Other",
];

export const PRESET_CHATS = [
  {
    label: "Hampers Pernikahan + Kartu Ucapan",
    tag: "Hampers",
    text: "Assalamualaikum kak, saya Rina mau pesen hampers pernikahan 2 paket wrn navy. Isinya handuk custom uk 70x140 bdr nama 'Nabila & Dimas' pake font sambung di tengah bawah. Sekalian bikinin kartu ucapan selamat menikah dari Rina ya kak.",
  },
  {
    label: "Custom Sajadah Kaligrafi Arab",
    tag: "Custom Sajadah",
    text: "Halo min, mau order sjdh custom dewasa 3 pcs wrn hijau emerald. Bdr nama 'H. Ahmad Dahlan' pake font kaligrafi arab di pojok kanan bawah ya. Atas nama Farhan.",
  },
  {
    label: "Custom Handuk Mandi Bordir",
    tag: "Custom Handuk",
    text: "Pagi kak, pesen handuk mandi custom uk 70x140 wrn maroon 4 pcs. Bordir tulisan 'Budi Santoso' font kapital semua di bagian list bawah handuk. Atas nama Budi.",
  },
  {
    label: "Sajadah Travel Ready Stock Polos",
    tag: "Ready Stock",
    text: "Kak mau beli sajadah travel ready stock warna dusty pink 5 pcs polos aja ga usah bordir nama. Atas nama Siti.",
  },
];

export const DEMO_ACCOUNTS = [
  {
    username: "admin",
    email: "admin@firaza.id",
    password: "admin123",
    full_name: "Admin Firaza",
    greeting: "Admin",
    role: "Super Admin",
  },
  {
    username: "cs",
    email: "cs@firaza.id",
    password: "cs123",
    full_name: "Rina (Customer Service)",
    greeting: "Rina",
    role: "CS & Order Specialist",
  },
  {
    username: "produksi",
    email: "produksi@firaza.id",
    password: "firaza2026",
    full_name: "Farhan (Produksi)",
    greeting: "Farhan",
    role: "Production Lead",
  },
];

export const inputSoftClass =
  "w-full rounded-2xl border border-white/80 bg-white/60 backdrop-blur-md px-4 py-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-all shadow-sm";

export const PERMISSION_PAGES = [
  { id: "dashboard", label: "Dashboard Utama", description: "Ringkasan statistik & grafik pesanan" },
  { id: "create-order", label: "Ekstrak & Buat Order", description: "Input chat pelanggan & buat pesanan baru" },
  { id: "orders", label: "Kanban & Pesanan", description: "Daftar pesanan & pindah status produksi" },
  { id: "customers", label: "Data Pelanggan", description: "Direktori kontak & alamat pelanggan" },
  { id: "rag", label: "Tanya Katalog AI", description: "Pencarian katalog, harga, & panduan bordir" },
  { id: "datasets", label: "Dataset & Model AI", description: "Evaluasi model AI & statistik dataset" },
  { id: "users", label: "Manajemen Pengguna", description: "Tambah, ubah, dan hapus akun pengguna" },
  { id: "roles", label: "Role & Hak Akses", description: "Kelola role dan permission CRUD per halaman" },
];

const perm = (create = false, read = false, update = false, del = false) => ({
  create,
  read,
  update,
  delete: del,
});

export const DEFAULT_ROLE_PERMISSIONS = {
  "Super Admin": Object.fromEntries(
    PERMISSION_PAGES.map((p) => [p.id, perm(true, true, true, true)])
  ),
  "CS & Order Specialist": {
    dashboard: perm(false, true, false, false),
    "create-order": perm(true, true, true, false),
    orders: perm(true, true, true, false),
    customers: perm(true, true, true, false),
    rag: perm(false, true, false, false),
    datasets: perm(false, true, false, false),
    users: perm(),
    roles: perm(),
  },
  "Production Lead": {
    dashboard: perm(false, true, false, false),
    "create-order": perm(),
    orders: perm(false, true, true, false),
    customers: perm(),
    rag: perm(false, true, false, false),
    datasets: perm(),
    users: perm(),
    roles: perm(),
  },
};

export function createEmptyPermissions() {
  return Object.fromEntries(PERMISSION_PAGES.map((p) => [p.id, perm()]));
}

export function normalizePermissions(raw, roleName = "") {
  const fallback = DEFAULT_ROLE_PERMISSIONS[roleName] || {};
  const result = {};
  for (const page of PERMISSION_PAGES) {
    const src = (raw && raw[page.id]) || fallback[page.id] || {};
    result[page.id] = {
      create: Boolean(src.create),
      read: Boolean(src.read),
      update: Boolean(src.update),
      delete: Boolean(src.delete),
    };
  }
  return result;
}

