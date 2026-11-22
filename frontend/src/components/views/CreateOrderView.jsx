import React from "react";
import {
  Wand2,
  Plus,
  Gift,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { PRESET_CHATS, CATEGORIES, inputSoftClass } from "../../constants";
import CustomSelect from "../ui/CustomSelect";

const FONT_PRESETS = [
  "Kaligrafi Arab",
  "Sambung (Script)",
  "Huruf Balok",
  "Serif Klasik",
  "Monoline",
  "Kapital",
];

const LAYOUT_PRESETS = [
  "Pojok Kanan Bawah",
  "Pojok Kiri Bawah",
  "Tengah Bawah",
  "Tengah Atas",
  "Kubah Sajadah",
  "List Bawah Handuk",
];

export default function CreateOrderView({
  rawChat,
  setRawChat,
  aiAnalyzing,
  handleRunAIExtraction,
  aiResultMeta,
  llmStatus,
  onRefreshLlmStatus,
  handleSaveOrder,
  orderForm,
  setOrderForm,
  handleAddItemRow,
  handleRemoveItemRow,
  editingOrderId,
}) {
  const isLlmOffline = llmStatus?.running === false;

  return (
    <div className="page-transition grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Left Column: Raw Chat & Apple Dark Glass AI Card */}
      <div className="lg:col-span-5 space-y-6">
        <div className="apple-glass-card rounded-[32px] p-6 sm:p-7 space-y-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Input Chat Pelanggan (WA / Shopee)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Otomatis membaca & merapikan detail pesanan dari chat pelanggan
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Contoh Chat Cepat:
            </p>
            <div className="grid grid-cols-1 gap-2">
              {PRESET_CHATS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setRawChat(p.text)}
                  className={`text-left px-3.5 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-between transition-all border ${rawChat === p.text
                      ? "bg-slate-900 text-white border-slate-900 shadow-md scale-[1.01]"
                      : "apple-glass-pill hover:bg-white text-slate-700 border-white/80"
                    }`}
                >
                  <span className="truncate pr-2">{p.label}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 font-bold ${rawChat === p.text
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/60 text-slate-700"
                      }`}
                  >
                    {p.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={5}
            value={rawChat}
            onChange={(e) => setRawChat(e.target.value)}
            disabled={isLlmOffline}
            placeholder={
              isLlmOffline
                ? "Ekstrak otomatis sedang nonaktif karena asisten AI tidak terhubung..."
                : "Tempel chat WhatsApp pelanggan di sini..."
            }
            className={`${inputSoftClass} resize-none leading-relaxed rounded-2xl disabled:opacity-60 disabled:cursor-not-allowed`}
          />

          {isLlmOffline && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300/80 text-amber-900 text-xs space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-amber-950">
                    Layanan Asisten AI sedang tidak aktif — Hanya bisa input manual
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    Koneksi ke asisten AI otomatis sedang terputus. Silakan isi
                    formulir pesanan di sebelah kanan secara manual.
                  </p>
                </div>
              </div>
              {onRefreshLlmStatus && (
                <button
                  type="button"
                  onClick={onRefreshLlmStatus}
                  disabled={llmStatus?.checking}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200/80 text-amber-900 font-semibold text-[11px] transition-colors disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${llmStatus?.checking ? "animate-spin" : ""
                      }`}
                  />
                  <span>
                    {llmStatus?.checking ? "Mengecek..." : "Cek Ulang Koneksi AI"}
                  </span>
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleRunAIExtraction}
            disabled={aiAnalyzing || isLlmOffline}
            className="w-full py-3.5 px-6 rounded-2xl bg-slate-950 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-black/10 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {aiAnalyzing ? (
              <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>
              {aiAnalyzing
                ? "Sedang membaca & merapikan pesanan..."
                : isLlmOffline
                  ? "Ekstrak Otomatis Nonaktif (Isi Form Manual)"
                  : "Ekstrak Otomatis ke Form (AI)"}
            </span>
          </button>

          {aiAnalyzing && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-[11px] font-medium flex items-center gap-2.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>Asisten AI sedang menyusun detail pesanan ke formulir...</span>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Structured Order Summary Form */}
      <form
        onSubmit={handleSaveOrder}
        className="lg:col-span-7 apple-glass-card rounded-[32px] p-6 sm:p-7 space-y-6 relative overflow-visible"
      >
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Formulir Spesifikasi Pesanan Custom
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Terisi otomatis oleh AI — silakan tinjau sebelum disimpan
            </p>
          </div>
          <span className="px-3 py-1 rounded-full apple-glass-pill text-xs font-bold text-slate-800 border border-white/80">
            {orderForm.category}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Nama Pelanggan *
            </label>
            <input
              type="text"
              required
              value={orderForm.customer_name}
              onChange={(e) =>
                setOrderForm({
                  ...orderForm,
                  customer_name: e.target.value,
                })
              }
              className={inputSoftClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Nomor WhatsApp
            </label>
            <input
              type="text"
              value={orderForm.customer_phone}
              onChange={(e) =>
                setOrderForm({
                  ...orderForm,
                  customer_phone: e.target.value,
                })
              }
              placeholder="0812..."
              className={inputSoftClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Kategori Produk
            </label>
            <CustomSelect
              value={orderForm.category}
              onChange={(val) =>
                setOrderForm({
                  ...orderForm,
                  category: val,
                })
              }
              options={CATEGORIES}
            />
          </div>
        </div>

        {/* Dynamic Items */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              Item Produk & Spesifikasi Bordir ({orderForm.items.length})
            </span>
            <button
              type="button"
              onClick={handleAddItemRow}
              className="text-xs font-bold text-slate-800 hover:text-black apple-glass-pill hover:bg-white px-3.5 py-1.5 rounded-full flex items-center gap-1 transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Item
            </button>
          </div>

          {orderForm.items.map((item, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl apple-glass-pill border border-white/80 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Item #{idx + 1}
                </span>
                {orderForm.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItemRow(idx)}
                    className="text-xs font-bold text-rose-500 hover:text-rose-700 hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Jenis Produk
                  </label>
                  <input
                    type="text"
                    value={item.product_type}
                    onChange={(e) => {
                      const updated = [...orderForm.items];
                      updated[idx].product_type = e.target.value;
                      setOrderForm({ ...orderForm, items: updated });
                    }}
                    className={`${inputSoftClass} !py-2`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Jumlah (Qty)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => {
                      const updated = [...orderForm.items];
                      updated[idx].quantity = parseInt(
                        e.target.value || "1",
                        10
                      );
                      setOrderForm({ ...orderForm, items: updated });
                    }}
                    className={`${inputSoftClass} !py-2`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Warna
                  </label>
                  <input
                    type="text"
                    value={item.color || ""}
                    onChange={(e) => {
                      const updated = [...orderForm.items];
                      updated[idx].color = e.target.value;
                      setOrderForm({ ...orderForm, items: updated });
                    }}
                    className={`${inputSoftClass} !py-2`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Ukuran
                  </label>
                  <input
                    type="text"
                    value={item.size || ""}
                    onChange={(e) => {
                      const updated = [...orderForm.items];
                      updated[idx].size = e.target.value;
                      setOrderForm({ ...orderForm, items: updated });
                    }}
                    className={`${inputSoftClass} !py-2`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Teks Bordir Custom
                  </label>
                  <input
                    type="text"
                    value={item.custom_text || ""}
                    onChange={(e) => {
                      const updated = [...orderForm.items];
                      updated[idx].custom_text = e.target.value;
                      setOrderForm({ ...orderForm, items: updated });
                    }}
                    placeholder="Kosongkan jika polos"
                    className={`${inputSoftClass} !py-2`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Gaya Font
                  </label>
                  <CustomSelect
                    allowCustom
                    compact
                    value={item.font_style || ""}
                    onChange={(val) => {
                      const updated = [...orderForm.items];
                      updated[idx].font_style = val;
                      setOrderForm({ ...orderForm, items: updated });
                    }}
                    options={FONT_PRESETS}
                    placeholder="Pilih atau ketik font..."
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Posisi Layout Bordir
                  </label>
                  <CustomSelect
                    allowCustom
                    compact
                    value={item.layout_notes || ""}
                    onChange={(val) => {
                      const updated = [...orderForm.items];
                      updated[idx].layout_notes = val;
                      setOrderForm({ ...orderForm, items: updated });
                    }}
                    options={LAYOUT_PRESETS}
                    placeholder="Pilih atau ketik posisi layout bordir..."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Greeting Card Section */}
        <div className="p-4 sm:p-5 rounded-2xl apple-glass-pill border border-white/80 space-y-3.5">
          <label className="flex items-center gap-2.5 text-xs font-bold text-slate-900 cursor-pointer">
            <input
              type="checkbox"
              checked={orderForm.greeting_card_requested}
              onChange={(e) =>
                setOrderForm({
                  ...orderForm,
                  greeting_card_requested: e.target.checked,
                })
              }
              className="w-4 h-4 rounded accent-slate-900"
            />
            <Gift className="w-4 h-4 text-amber-500" />
            <span>Sertakan Kartu Ucapan (Generated by AI)</span>
          </label>

          {orderForm.greeting_card_requested && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Momen / Acara"
                  value={orderForm.greeting_occasion}
                  onChange={(e) =>
                    setOrderForm({
                      ...orderForm,
                      greeting_occasion: e.target.value,
                    })
                  }
                  className={`${inputSoftClass} !py-2`}
                />
                <input
                  type="text"
                  placeholder="Pengirim"
                  value={orderForm.greeting_sender}
                  onChange={(e) =>
                    setOrderForm({
                      ...orderForm,
                      greeting_sender: e.target.value,
                    })
                  }
                  className={`${inputSoftClass} !py-2`}
                />
                <input
                  type="text"
                  placeholder="Penerima"
                  value={orderForm.greeting_recipient}
                  onChange={(e) =>
                    setOrderForm({
                      ...orderForm,
                      greeting_recipient: e.target.value,
                    })
                  }
                  className={`${inputSoftClass} !py-2`}
                />
              </div>
              <textarea
                rows={3}
                value={orderForm.greeting_draft}
                onChange={(e) =>
                  setOrderForm({
                    ...orderForm,
                    greeting_draft: e.target.value,
                  })
                }
                className={`${inputSoftClass} italic resize-none`}
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            className="py-3.5 px-8 rounded-2xl bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-lg shadow-black/10 active:scale-[0.99] transition-all"
          >
            {editingOrderId
              ? "Simpan Perubahan Pesanan"
              : "Simpan Pesanan"}
          </button>
        </div>
      </form>
    </div>
  );
}

