import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Edit3, Kanban, Gift, Package } from "lucide-react";
import { STATUS_PILL } from "../../constants";

const STATUS_LABELS = {
  New: "Baru",
  "Design/Preparation": "Desain",
  Production: "Bordir",
  Completed: "Selesai",
};

export default function OrderDetailModal({
  order,
  onClose,
  onEdit,
  onViewKanban,
  canEdit = true,
}) {
  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, onClose]);

  if (!order || typeof document === "undefined") return null;

  const items = order.items || [];
  const totalQty = items.reduce((s, i) => s + (Number(i.quantity) || 1), 0);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/55 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-[28px] shadow-[0_24px_60px_rgba(15,23,42,0.28)] border border-slate-200/80 flex flex-col max-h-[85vh] overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                {order.order_code}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  STATUS_PILL[order.status] || STATUS_PILL.New
                }`}
              >
                {STATUS_LABELS[order.status] || order.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                {order.category}
              </span>
            </div>
            <h3
              id="order-detail-modal-title"
              className="text-lg font-bold text-slate-900 tracking-tight truncate pt-0.5"
            >
              {order.customer_name || "Pelanggan"}
            </h3>
            <p className="text-xs text-slate-500">
              WhatsApp: <span className="font-medium text-slate-700">{order.customer_phone || "-"}</span> • Total{" "}
              <span className="font-semibold text-slate-800">{totalQty} Pcs</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pesanan"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="px-6 py-5 overflow-y-auto space-y-4">
          {/* Item List */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Package className="w-3.5 h-3.5 text-slate-500" />
              <span>Rincian Produk & Bordir ({items.length})</span>
            </div>
            <div className="space-y-2.5">
              {items.map((it, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3.5 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span>{it.product_type}</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-[11px]">
                      {it.quantity || 1} Pcs
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                    <span>
                      Warna: <strong className="text-slate-800">{it.color || "-"}</strong>
                    </span>
                    <span>
                      Ukuran: <strong className="text-slate-800">{it.size || "-"}</strong>
                    </span>
                    {it.custom_text && (
                      <span className="col-span-2">
                        Teks Bordir:{" "}
                        <strong className="text-slate-900">
                          &ldquo;{it.custom_text}&rdquo;
                        </strong>
                      </span>
                    )}
                    {it.font_style && (
                      <span>
                        Font: <strong className="text-slate-800">{it.font_style}</strong>
                      </span>
                    )}
                    {it.layout_notes && (
                      <span>
                        Posisi: <strong className="text-slate-800">{it.layout_notes}</strong>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Greeting Card */}
          {order.greeting_card_requested && (
            <div className="rounded-2xl bg-amber-50/90 border border-amber-200/90 p-4 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <Gift className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  Kartu Ucapan ({order.greeting_occasion || "Spesial"})
                </span>
              </div>
              {(order.greeting_sender || order.greeting_recipient) && (
                <p className="text-[11px] text-amber-800">
                  Dari: <strong>{order.greeting_sender || "-"}</strong> • Untuk:{" "}
                  <strong>{order.greeting_recipient || "-"}</strong>
                </p>
              )}
              {order.greeting_draft && (
                <p className="text-[11px] text-slate-700 bg-white rounded-xl p-3 border border-amber-200/70 leading-relaxed">
                  {order.greeting_draft}
                </p>
              )}
            </div>
          )}

          {/* Additional Notes */}
          {order.additional_notes && (
            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3.5 text-xs">
              <p className="text-[11px] font-bold text-slate-500 mb-1">
                Catatan Tambahan
              </p>
              <p className="text-slate-800 leading-relaxed">{order.additional_notes}</p>
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onViewKanban}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-200/70 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Lihat di Kanban</span>
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-black text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-black/10"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Pesanan</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
