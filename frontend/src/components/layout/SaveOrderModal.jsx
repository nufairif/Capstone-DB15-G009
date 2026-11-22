import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, X, ArrowRight, ClipboardList, Home } from "lucide-react";
import { STATUS_PILL } from "../../constants";

const STATUS_LABELS = {
  New: "Baru",
  "Design/Preparation": "Desain",
  Production: "Bordir",
  Completed: "Selesai",
};

export default function SaveOrderModal({ modalData, onClose, onNavigate }) {
  useEffect(() => {
    if (!modalData) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalData, onClose]);

  if (!modalData?.order || typeof document === "undefined") return null;

  const { isUpdate, order } = modalData;
  const totalPcs = (order.items || []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/55 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-order-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-[28px] shadow-[0_24px_60px_rgba(15,23,42,0.28)] border border-slate-200/80 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3
                id="save-order-modal-title"
                className="text-base font-bold text-slate-900 tracking-tight"
              >
                {isUpdate
                  ? "Pesanan Berhasil Diperbarui"
                  : "Pesanan Berhasil Disimpan"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Data pesanan sudah masuk ke sistem Toko Firaza.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Details */}
        <div className="p-6 space-y-4">
          <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Kode Order</span>
              <span className="font-mono font-bold text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                {order.order_code || `#${order.id}`}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Pelanggan</span>
              <span className="font-bold text-slate-900 text-right">
                {order.customer_name || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Kategori & Status</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">
                  {order.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    STATUS_PILL[order.status] || STATUS_PILL.New
                  }`}
                >
                  {STATUS_LABELS[order.status] || order.status}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Total Item</span>
              <span className="font-semibold text-slate-800">
                {(order.items || []).length} item ({totalPcs} pcs)
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="flex-1 sm:flex-initial h-10 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="flex-1 sm:flex-initial h-10 px-3.5 rounded-xl bg-slate-200/70 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Daftar Pesanan</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-xl bg-slate-950 hover:bg-black text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-md shadow-black/10"
          >
            <span>Tetap di Sini</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
