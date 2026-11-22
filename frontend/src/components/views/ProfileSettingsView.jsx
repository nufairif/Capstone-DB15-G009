import React, { useState, useEffect } from "react";
import {
  UserCircle,
  KeyRound,
  Shield,
  Lock,
  Eye,
  EyeOff,
  Save,
} from "lucide-react";
import { inputSoftClass } from "../../constants";

export default function ProfileSettingsView({
  authUser,
  onSaveProfile,
}) {
  const [form, setForm] = useState({
    full_name: authUser?.full_name || "",
    username: authUser?.username || "",
    email: authUser?.email || "",
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [saving, setSaving] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      full_name: authUser?.full_name || "",
      username: authUser?.username || "",
      email: authUser?.email || "",
    }));
  }, [authUser?.id, authUser?.full_name, authUser?.username, authUser?.email]);

  const initials = (form.full_name || form.username || "U")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isMainAdmin = (authUser?.username || "").toLowerCase() === "admin";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ok = await onSaveProfile(form);
      if (ok) {
        setForm((prev) => ({
          ...prev,
          current_password: "",
          new_password: "",
          confirm_password: "",
        }));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-transition grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Left Column: Account Summary */}
      <div className="lg:col-span-4 apple-glass-card rounded-[32px] p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-950 text-white font-extrabold text-base flex items-center justify-center shadow-lg shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">
              {authUser?.full_name || authUser?.username}
            </h2>
            <p className="font-mono text-[11px] text-slate-500 truncate">
              @{authUser?.username}
            </p>
            <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-700 border border-indigo-500/20">
              <Shield className="w-3 h-3" />
              <span>{authUser?.role || "Pengguna"}</span>
            </span>
          </div>
        </div>
        {authUser?.email && (
          <p className="text-xs text-slate-500 pt-3 border-t border-slate-200/60 truncate">
            Email: <span className="font-semibold text-slate-800">{authUser.email}</span>
          </p>
        )}
      </div>

      {/* Right Column: Profile & Password Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 apple-glass-card rounded-[32px] p-6 sm:p-7 space-y-6"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-200/60 pb-3">
            <UserCircle className="w-4 h-4 text-slate-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Informasi Profil Akun
              </h3>
              <p className="text-[11px] text-slate-400">
                Ubah nama tampilan, username, dan email pribadi Anda
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
                className={inputSoftClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Username *
              </label>
              <input
                type="text"
                required
                disabled={isMainAdmin}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className={`${inputSoftClass} disabled:opacity-60 disabled:cursor-not-allowed`}
              />
              {isMainAdmin && (
                <p className="text-[10px] text-slate-400 mt-1">
                  Username akun admin utama terkunci.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputSoftClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Role Akses
              </label>
              <div className="w-full rounded-2xl border border-slate-200 bg-slate-100/80 px-4 py-3 text-xs font-semibold text-slate-600 flex items-center justify-between gap-2 cursor-not-allowed">
                <span>{authUser?.role || "-"}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <Lock className="w-3 h-3" />
                  Terkunci
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-slate-200/60">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4 text-slate-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ubah Password (Opsional)
              </h3>
              <p className="text-[11px] text-slate-400">
                Kosongkan bagian ini jika tidak ingin mengganti password
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password Saat Ini
              </label>
              <div className="relative">
                <input
                  type={showCurrentPw ? "text" : "password"}
                  value={form.current_password}
                  onChange={(e) =>
                    setForm({ ...form, current_password: e.target.value })
                  }
                  placeholder="••••••••"
                  className={`${inputSoftClass} pr-9`}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showCurrentPw ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showNewPw ? "text" : "password"}
                  value={form.new_password}
                  onChange={(e) =>
                    setForm({ ...form, new_password: e.target.value })
                  }
                  placeholder="Minimal 3 karakter"
                  className={`${inputSoftClass} pr-9`}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showNewPw ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Ulangi Password Baru
              </label>
              <input
                type={showNewPw ? "text" : "password"}
                value={form.confirm_password}
                onChange={(e) =>
                  setForm({ ...form, confirm_password: e.target.value })
                }
                placeholder="Samakan password baru"
                className={inputSoftClass}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="py-3 px-6 rounded-2xl bg-slate-950 hover:bg-black text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-black/10 active:scale-[0.99] transition-all disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>
              {saving ? "Menyimpan..." : "Simpan Pengaturan Akun"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
