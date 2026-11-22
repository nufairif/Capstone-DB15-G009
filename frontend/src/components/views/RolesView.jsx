import React from "react";
import { ShieldCheck, Plus, Trash2, Check, Save } from "lucide-react";
import {
  PERMISSION_PAGES,
  createEmptyPermissions,
  normalizePermissions,
  inputSoftClass,
} from "../../constants";

const CRUD_ACTIONS = [
  { key: "create", label: "Tambah (Create)" },
  { key: "read", label: "Lihat (Read)" },
  { key: "update", label: "Ubah (Update)" },
  { key: "delete", label: "Hapus (Delete)" },
];

export default function RolesView({
  roles = [],
  roleForm,
  setRoleForm,
  handleSaveRole,
  handleDeleteRole,
  canCreate = true,
  canUpdate = true,
  canDelete = true,
  currentUserRole = "",
}) {
  const isEdit = Boolean(roleForm.id);
  const roleKey = (roleForm.originalName || roleForm.name || "").trim().toLowerCase();
  const isSuperAdminRole = isEdit && roleKey === "super admin";
  const isOwnRole =
    isEdit && roleKey && roleKey === (currentUserRole || "").trim().toLowerCase();
  const isLockedRole = isSuperAdminRole || isOwnRole;
  const canSubmit = (isEdit ? canUpdate : canCreate) && !isLockedRole;

  const startCreateRole = () => {
    setRoleForm({
      id: null,
      originalName: "",
      name: "",
      description: "",
      is_system: false,
      permissions: createEmptyPermissions(),
    });
  };

  const selectRoleForEdit = (role) => {
    setRoleForm({
      id: role.id,
      originalName: role.name || "",
      name: role.name || "",
      description: role.description || "",
      is_system: Boolean(role.is_system),
      permissions: normalizePermissions(role.permissions, role.name),
    });
  };

  const togglePermission = (pageId, action) => {
    if (!canSubmit) return;
    const currentPage = roleForm.permissions?.[pageId] || {};
    setRoleForm({
      ...roleForm,
      permissions: {
        ...roleForm.permissions,
        [pageId]: {
          create: Boolean(currentPage.create),
          read: Boolean(currentPage.read),
          update: Boolean(currentPage.update),
          delete: Boolean(currentPage.delete),
          [action]: !currentPage[action],
        },
      },
    });
  };

  const toggleRowAll = (pageId) => {
    if (!canSubmit) return;
    const current = roleForm.permissions?.[pageId] || {};
    const allChecked = CRUD_ACTIONS.every((a) => Boolean(current[a.key]));
    const nextVal = !allChecked;
    setRoleForm({
      ...roleForm,
      permissions: {
        ...roleForm.permissions,
        [pageId]: {
          create: nextVal,
          read: nextVal,
          update: nextVal,
          delete: nextVal,
        },
      },
    });
  };

  const toggleColumnAll = (actionKey) => {
    if (!canSubmit) return;
    const allChecked = PERMISSION_PAGES.every((p) =>
      Boolean(roleForm.permissions?.[p.id]?.[actionKey])
    );
    const nextVal = !allChecked;
    const updated = { ...roleForm.permissions };
    for (const page of PERMISSION_PAGES) {
      updated[page.id] = {
        ...(updated[page.id] || {
          create: false,
          read: false,
          update: false,
          delete: false,
        }),
        [actionKey]: nextVal,
      };
    }
    setRoleForm({
      ...roleForm,
      permissions: updated,
    });
  };

  return (
    <div className="page-transition grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Left Column: Daftar Role */}
      <div className="lg:col-span-4 apple-glass-card rounded-[32px] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Daftar Role
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Pilih role untuk ubah hak akses
            </p>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={startCreateRole}
              className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Role Baru</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {roles.map((role) => {
            const isSelected = roleForm.id === role.id;
            return (
              <div
                key={role.id}
                onClick={() => selectRoleForEdit(role)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-1.5 ${
                  isSelected
                    ? "bg-slate-950 text-white border-slate-950 shadow-lg"
                    : "apple-glass-pill hover:bg-white/95 text-slate-800 border-white/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? "text-emerald-400" : "text-indigo-600"
                      }`}
                    />
                    <span className="text-xs font-bold truncate">
                      {role.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? "bg-white/15 text-white"
                          : "bg-slate-200/70 text-slate-700"
                      }`}
                    >
                      {role.user_count || 0} user
                    </span>
                    {canDelete &&
                      (role.name || "").trim().toLowerCase() !==
                        "super admin" && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRole(role.id);
                        }}
                        className={`p-1 rounded-lg transition-colors ${
                          isSelected
                            ? "hover:bg-white/15 text-rose-300"
                            : "hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                        }`}
                        title="Hapus role"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {role.description && (
                  <p
                    className={`text-[11px] leading-relaxed ${
                      isSelected ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {role.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Editor Role & Matriks Permission Checkbox CRUD */}
      <form
        onSubmit={handleSaveRole}
        className="lg:col-span-8 apple-glass-card rounded-[32px] p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {isEdit
                ? `Edit Permission Role: ${roleForm.name}`
                : "Buat Role & Permission Baru"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isSuperAdminRole
                ? "Role Super Admin memiliki akses penuh permanen dan tidak dapat diedit"
                : isOwnRole
                ? "Role yang sedang Anda gunakan tidak dapat diubah sendiri"
                : "Centang hak akses Tambah, Lihat, Ubah, dan Hapus untuk setiap halaman"}
            </p>
          </div>
          {isLockedRole && (
            <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-700 border border-indigo-500/20 text-[11px] font-bold">
              {isSuperAdminRole
                ? "Super Admin (Tidak Dapat Diedit)"
                : "Role Anda (Tidak Dapat Diedit)"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nama Role *
            </label>
            <input
              type="text"
              required
              disabled={!canSubmit}
              value={roleForm.name}
              onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              placeholder="Contoh: Supervisor Bordir"
              className={`${inputSoftClass} disabled:opacity-65 disabled:cursor-not-allowed`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Deskripsi Singkat
            </label>
            <input
              type="text"
              disabled={!canSubmit}
              value={roleForm.description}
              onChange={(e) =>
                setRoleForm({ ...roleForm, description: e.target.value })
              }
              placeholder="Contoh: Mengawasi pesanan & kualitas bordir"
              className={`${inputSoftClass} disabled:opacity-65 disabled:cursor-not-allowed`}
            />
          </div>
        </div>

        {/* Matriks Permission CRUD per Halaman */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/70">
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-100/70 text-[11px] font-bold text-slate-600">
                <th className="py-3 px-4">Halaman / Modul</th>
                {CRUD_ACTIONS.map((act) => (
                  <th key={act.key} className="py-3 px-3 text-center">
                    <button
                      type="button"
                      disabled={!canSubmit}
                      onClick={() => toggleColumnAll(act.key)}
                      className="hover:text-slate-950 transition-colors disabled:opacity-60"
                      title={`Centang / hapus semua ${act.label}`}
                    >
                      {act.label}
                    </button>
                  </th>
                ))}
                <th className="py-3 px-3 text-center">Semua</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 text-xs">
              {PERMISSION_PAGES.map((page) => {
                const pagePerms = roleForm.permissions?.[page.id] || {};
                const rowAll = CRUD_ACTIONS.every((a) =>
                  Boolean(pagePerms[a.key])
                );

                return (
                  <tr
                    key={page.id}
                    className="hover:bg-white/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{page.label}</p>
                      <p className="text-[11px] text-slate-400">
                        {page.description}
                      </p>
                    </td>
                    {CRUD_ACTIONS.map((act) => {
                      const checked = Boolean(pagePerms[act.key]);
                      return (
                        <td key={act.key} className="py-3 px-3 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={!canSubmit}
                              onChange={() => togglePermission(page.id, act.key)}
                              className="sr-only"
                            />
                            <span
                              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                                checked
                                  ? "bg-slate-950 border-slate-950 text-white shadow-sm"
                                  : "bg-white border-slate-300 hover:border-slate-500 text-transparent"
                              } ${!canSubmit ? "opacity-50 cursor-not-allowed" : ""}`}
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={3} />
                            </span>
                          </label>
                        </td>
                      );
                    })}
                    <td className="py-3 px-3 text-center">
                      <label className="inline-flex items-center justify-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rowAll}
                          disabled={!canSubmit}
                          onChange={() => toggleRowAll(page.id)}
                          className="sr-only"
                        />
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                            rowAll
                              ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                              : "bg-white border-slate-300 hover:border-slate-500 text-transparent"
                          } ${!canSubmit ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={3} />
                        </span>
                      </label>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          {isEdit && canCreate && (
            <button
              type="button"
              onClick={startCreateRole}
              className="py-3 px-4 rounded-2xl apple-glass-pill hover:bg-white text-slate-700 font-bold text-xs border border-white/80"
            >
              Buat Role Baru
            </button>
          )}
          <button
            type="submit"
            disabled={!canSubmit}
            className="py-3 px-6 rounded-2xl bg-slate-950 hover:bg-black text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-black/10 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>
              {isEdit ? "Simpan Permission Role" : "Buat & Simpan Role"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
