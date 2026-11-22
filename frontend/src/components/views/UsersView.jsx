import React, { useState } from "react";
import { Edit3, Trash2, Search, X, Eye, EyeOff, UserPlus, Shield, Lock } from "lucide-react";
import { inputSoftClass } from "../../constants";
import CustomSelect from "../ui/CustomSelect";

export default function UsersView({
  users = [],
  roles = [],
  userForm,
  setUserForm,
  handleSaveUser,
  handleDeleteUser,
  searchQuery = "",
  setSearchQuery,
  canCreate = true,
  canUpdate = true,
  canDelete = true,
  currentUsername = "",
}) {
  const [showPassword, setShowPassword] = useState(false);

  const q = (searchQuery || "").trim().toLowerCase();
  const filteredUsers = q
    ? users.filter((u) => {
        const name = (u.full_name || "").toLowerCase();
        const username = (u.username || "").toLowerCase();
        const email = (u.email || "").toLowerCase();
        const role = (u.role || "").toLowerCase();
        return (
          name.includes(q) ||
          username.includes(q) ||
          email.includes(q) ||
          role.includes(q)
        );
      })
    : users;

  const isEdit = Boolean(userForm.id);
  const canSubmit = isEdit ? canUpdate : canCreate;
  const isProtectedAdminAccount =
    isEdit && (userForm.username || "").trim().toLowerCase() === "admin";
  const isRoleLocked =
    isProtectedAdminAccount ||
    (isEdit &&
      (userForm.username || "").trim().toLowerCase() ===
        (currentUsername || "").trim().toLowerCase());

  const resetForm = () => {
    setUserForm({
      id: null,
      username: "",
      full_name: "",
      email: "",
      password: "",
      role: roles[0]?.name || "CS & Order Specialist",
    });
  };

  return (
    <div className="page-transition space-y-6">
      {searchQuery && (
        <div className="flex items-center justify-between px-5 py-3 rounded-2xl apple-glass-card border border-white/80 shadow-sm text-xs">
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Menampilkan pengguna untuk pencarian:{" "}
              <strong className="text-slate-900">&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <span className="px-2.5 py-0.5 rounded-full apple-glass-pill font-mono text-[10px] text-slate-700 font-bold border border-white/80">
              {filteredUsers.length} pengguna
            </span>
          </div>
          {setSearchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Pencarian</span>
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <form
          onSubmit={handleSaveUser}
          className="lg:col-span-4 apple-glass-card rounded-[32px] p-6 sm:p-7 space-y-4 relative overflow-visible"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-950 text-white flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                {isEdit ? "Edit Data Pengguna" : "Tambah Pengguna Baru"}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Buat akun baru dan tentukan role aksesnya
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              disabled={!canSubmit}
              value={userForm.full_name}
              onChange={(e) =>
                setUserForm({ ...userForm, full_name: e.target.value })
              }
              placeholder="Contoh: Siti Nurhaliza"
              className={`${inputSoftClass} disabled:opacity-60`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Username *
            </label>
            <input
              type="text"
              required
              disabled={!canSubmit || isProtectedAdminAccount}
              value={userForm.username}
              onChange={(e) =>
                setUserForm({ ...userForm, username: e.target.value })
              }
              placeholder="siti.cs"
              className={`${inputSoftClass} disabled:opacity-60 disabled:cursor-not-allowed`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email *
            </label>
            <input
              type="email"
              required
              disabled={!canSubmit}
              value={userForm.email}
              onChange={(e) =>
                setUserForm({ ...userForm, email: e.target.value })
              }
              placeholder="siti@firaza.id"
              className={`${inputSoftClass} disabled:opacity-60`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {isEdit ? "Password Baru (opsional)" : "Password *"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required={!isEdit}
                disabled={!canSubmit}
                value={userForm.password}
                onChange={(e) =>
                  setUserForm({ ...userForm, password: e.target.value })
                }
                placeholder={
                  isEdit ? "Kosongkan jika tidak mengubah password" : "Minimal 3 karakter"
                }
                className={`${inputSoftClass} pr-10 disabled:opacity-60`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Role Akses *
            </label>
            {isRoleLocked ? (
              <div className="w-full rounded-2xl border border-slate-200 bg-slate-100/90 px-4 py-3 text-xs font-semibold text-slate-600 flex items-center justify-between gap-2 cursor-not-allowed">
                <span>{userForm.role}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  <Lock className="w-3 h-3" />
                  Terkunci
                </span>
              </div>
            ) : (
              <CustomSelect
                disabled={!canSubmit}
                value={userForm.role}
                onChange={(val) => setUserForm({ ...userForm, role: val })}
                options={roles.map((r) => ({ value: r.name, label: r.name }))}
              />
            )}
            {isRoleLocked && (
              <p className="text-[11px] text-amber-700 mt-1">
                Role akun sendiri / admin utama tidak dapat diubah.
              </p>
            )}
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 py-3 px-4 rounded-2xl bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-lg shadow-black/10 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isEdit ? "Simpan Perubahan" : "Tambah Pengguna"}
            </button>
            {isEdit && (
              <button
                type="button"
                onClick={resetForm}
                className="py-3 px-4 rounded-2xl apple-glass-pill hover:bg-white text-slate-700 font-bold text-xs border border-white/80"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 apple-glass-card rounded-[32px] p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Daftar Akun Pengguna
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Total {filteredUsers.length} akun aktif terdaftar di sistem
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredUsers.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Belum ada data pengguna yang sesuai.
              </div>
            ) : (
              filteredUsers.map((u) => {
                const initials = (u.full_name || u.username || "U")
                  .replace(/[^a-zA-Z0-9\s]/g, "")
                  .trim()
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const isSelfOrAdmin =
                  u.username === "admin" || u.username === currentUsername;

                return (
                  <div
                    key={u.id}
                    className="apple-glass-pill p-4 rounded-2xl border border-white/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/95 transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {u.full_name}
                          </p>
                          <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            @{u.username}
                          </span>
                          {u.username === currentUsername && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                              Anda
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {u.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-700 border border-indigo-500/20">
                        <Shield className="w-3 h-3" />
                        <span>{u.role}</span>
                      </span>

                      <div className="flex items-center gap-1">
                        {canUpdate && (
                          <button
                            type="button"
                            onClick={() =>
                              setUserForm({
                                id: u.id,
                                username: u.username || "",
                                full_name: u.full_name || "",
                                email: u.email || "",
                                password: "",
                                role: u.role || roles[0]?.name || "Super Admin",
                              })
                            }
                            className="p-2 rounded-xl hover:bg-white text-slate-500 hover:text-slate-900 transition-colors"
                            title="Edit pengguna"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && !isSelfOrAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                            title="Hapus pengguna"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
