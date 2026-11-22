import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check, Edit3 } from "lucide-react";
import { inputSoftClass } from "../../constants";

export default function CustomSelect({
  value = "",
  onChange,
  options = [],
  placeholder = "Pilih...",
  variant = "input",
  align = "left",
  disabled = false,
  allowCustom = false,
  compact = false,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState("");
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 190, openUp: false });
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  const isPill = variant === "pill";

  const updateMenuPosition = useCallback(() => {
    if (!containerRef.current || typeof window === "undefined") return;
    const rect = containerRef.current.getBoundingClientRect();
    const width = isPill ? Math.max(195, rect.width) : rect.width;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 220 && rect.top > 240;

    let left = align === "right" ? rect.right - width : rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));

    setMenuPos({
      top: openUp ? rect.top - 8 : rect.bottom + 8,
      left,
      width,
      openUp,
    });
  }, [align, isPill]);

  useEffect(() => {
    if (!open) return;
    updateMenuPosition();

    const handleClickOutside = (e) => {
      if (
        containerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
      setFilterQuery("");
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setFilterQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [open, updateMenuPosition]);

  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );
  const selected = normalizedOptions.find(
    (opt) => (opt.value || "").toLowerCase() === (value || "").toLowerCase()
  );

  const visibleOptions =
    allowCustom && filterQuery.trim()
      ? normalizedOptions.filter((opt) =>
          opt.label.toLowerCase().includes(filterQuery.trim().toLowerCase())
        )
      : normalizedOptions;

  const padClass = compact ? "!py-2" : "";
  const triggerClass = isPill
    ? "inline-flex items-center justify-between gap-2 pl-4 pr-3.5 py-2 rounded-full apple-glass-pill text-xs font-bold text-slate-700 hover:text-slate-950 hover:bg-white border border-white/80 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 cursor-pointer transition-all"
    : `${inputSoftClass} ${padClass} flex items-center justify-between gap-2 text-left cursor-pointer`;

  const menuPortal =
    open && !disabled && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              transform: menuPos.openUp ? "translateY(-100%)" : "none",
            }}
            className="bg-white rounded-2xl shadow-[0_18px_48px_rgba(15,23,42,0.18)] border border-slate-200/90 p-1.5 z-[9999] space-y-0.5 max-h-60 overflow-y-auto"
          >
            {visibleOptions.map((opt) => {
              const isSelected =
                (opt.value || "").toLowerCase() === (value || "").toLowerCase();
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setFilterQuery("");
                    setOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? "bg-slate-950 text-white font-bold shadow-xs"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950 font-medium"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}

            {allowCustom && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setFilterQuery("");
                  setOpen(false);
                  setTimeout(() => inputRef.current?.focus(), 0);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-1.5 border-t border-slate-100 mt-1 pt-2 transition-colors"
              >
                <Edit3 className="w-3 h-3" />
                <span>Ketik manual lainnya...</span>
              </button>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <div
      ref={containerRef}
      className={`relative ${isPill ? "inline-block" : "w-full"} ${className}`}
    >
      {allowCustom ? (
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            disabled={disabled}
            value={value || ""}
            onFocus={() => {
              if (!disabled) {
                setFilterQuery("");
                setOpen(true);
              }
            }}
            onChange={(e) => {
              onChange(e.target.value);
              setFilterQuery(e.target.value);
              if (!open) setOpen(true);
            }}
            placeholder={placeholder}
            className={`${inputSoftClass} ${padClass} pr-9 disabled:opacity-60 disabled:cursor-not-allowed`}
          />
          <button
            type="button"
            disabled={disabled}
            aria-label="Buka pilihan dropdown"
            onClick={() => {
              if (disabled) return;
              setFilterQuery("");
              setOpen((prev) => !prev);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                open ? "rotate-180 text-slate-700" : ""
              }`}
            />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            if (!disabled) setOpen((prev) => !prev);
          }}
          className={`${triggerClass} disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          <span className="truncate">
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
              open ? "rotate-180 text-slate-700" : ""
            }`}
          />
        </button>
      )}

      {menuPortal}
    </div>
  );
}
