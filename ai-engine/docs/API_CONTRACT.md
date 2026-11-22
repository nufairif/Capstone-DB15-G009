# API Contract & Data Schema — AI-Assisted Custom Order Management (DB15-G009)

Dokumen ini merupakan kesepakatan (**API Contract**) antara layanan **Generative AI** dan **Backend FastAPI** untuk proyek **Toko Firaza (DB15-G009)**.

---

## 1. Kategori Pesanan & Kontrak Pydantic

Penentuan kategori pesanan tidak lagi menggunakan model klasifikasi 5 kategori terpisah, melainkan ditentukan langsung di dalam skema terstruktur **Pydantic** (`StructuredOrderSummary`) melalui wrapper **Instructor** (dan disaring cepat di tahap awal oleh **System 1 Decision Model**):
1. `Ready Stock` - Pembelian produk jadi tanpa kustomisasi nama/bordir.
2. `Custom Sajadah` - Pesanan sajadah dengan kustomisasi (nama, warna, font, layout).
3. `Custom Handuk` - Pesanan handuk personalisasi (bordir nama, ukuran, warna).
4. `Hampers` - Paket kado/hampers/souvenir (termasuk box & kartu ucapan).
5. `Other` - Pertanyaan umum di luar pemesanan langsung (ditangani cepat oleh System 1).

---

## 2. Endpoint Inference API

### `POST /api/v1/ai/analyze-order`
Alur terpadu:
1. **System 1 Decision Model** menyaring pesan non-pesanan secara instan (`< 2 ms`).
2. **LlamaIndex + ChromaDB** mengambil referensi katalog & SOP Toko Firaza.
3. **Instructor + Pydantic** memanggil endpoint **vLLM** (Google Colab + Ngrok) atau **Ollama** lokal untuk menghasilkan `StructuredOrderSummary` (termasuk `order_category`). Jika output LLM melanggar kontrak Pydantic setelah batas retry, endpoint menolak output dengan status **422 Unprocessable Entity**.

#### Request Body (`application/json`)
```json
{
  "raw_message": "Assalamualaikum kak, mau pesen hampers lebaran 3 paket ya. Isinya handuk custom warna navy bordir nama 'Keluarga Budi' font sambung. Sama sekalian kartu ucapannya buat acara tasyakuran pernikahan ya kak, pengirim dari Rina.",
  "generate_greeting_card": true
}
```

#### Response Body (`200 OK` - `application/json`)
```json
{
  "status": "success",
  "prediction": {
    "category": "Hampers",
    "confidence": 0.96,
    "all_probabilities": {
      "Ready Stock": 0.01,
      "Custom Sajadah": 0.01,
      "Custom Handuk": 0.01,
      "Hampers": 0.96,
      "Other": 0.01
    }
  },
  "extraction": {
    "order_category": "Hampers",
    "category_confidence": 0.96,
    "customer_name": "Rina",
    "customer_phone": null,
    "order_status": "New",
    "items": [
      {
        "product_type": "Hampers Handuk Custom",
        "quantity": 3,
        "color": "Navy",
        "size": null,
        "custom_text": "Keluarga Budi",
        "font_style": "Sambung (Script)",
        "layout_notes": "Bordir nama pada handuk dalam paket hampers"
      }
    ],
    "greeting_card": {
      "is_requested": true,
      "occasion": "Tasyakuran Pernikahan",
      "sender_name": "Rina",
      "recipient_name": "Keluarga Budi",
      "draft_message": "Selamat atas tasyakuran pernikahannya, Keluarga Budi..."
    },
    "additional_notes": "Paket hampers lebaran 3 paket"
  },
  "meta": {
    "extraction_engine": "instructor-pydantic",
    "llm_model": "Qwen/Qwen2.5-3B-Instruct",
    "rag_vector_db": "llamaindex-chromadb",
    "rag_retrieved_doc_ids": ["CAT-003"],
    "latency_ms": 842.5,
    "prompt_tokens": 520,
    "completion_tokens": 148,
    "estimated_cost_idr": 1.0445,
    "instructor_validated": true,
    "system1_short_circuit": false,
    "used_fallback": false,
    "proprietary_api_used": false
  }
}
```

---

### `POST /api/v1/ai/rag-catalog`
Endpoint RAG berbasis **LlamaIndex + ChromaDB** lengkap dengan filter metadata kategori opsional dan pelacakan **Langfuse**.

#### Request Body
```json
{
  "query": "Ukuran handuk custom dewasa berapa cm dan pilihan warnanya apa aja?",
  "top_k": 2,
  "category_filter": "Custom Handuk"
}
```

---

### `GET /api/v1/ai/telemetry`
Mengembalikan ringkasan metrik observabilitas (*avg latency*, *p95 latency*, total token, estimasi biaya IDR, *validation success rate*, dan jumlah pesan yang disaring *System 1*).
