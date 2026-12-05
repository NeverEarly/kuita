import type { Locale } from "../types";
import { amountInWords } from "./amount-in-words";

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const amountFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export const id: Locale = {
  code: "id-ID",
  weekStartsOn: 1,
  formatAmount: (amount) => amountFormat.format(amount),
  formatDate: (isoDate) => {
    if (!isoDate) return "";
    const [year = 0, month = 1, day = 1] = isoDate.split("-").map(Number);
    return `${day} ${MONTHS[month - 1] ?? ""} ${year}`;
  },
  amountInWords,

  receipt: {
    defaultTitle: "KUITANSI",
    defaultCode: "KUI",
    numberPrefix: "No.",
    currency: "Rp",
    fromLabel: "Telah terima dari",
    amountLabel: "Uang sejumlah",
    amountInWordsLabel: "Terbilang",
    purposeLabel: "Untuk pembayaran",
    receiverRole: "Penerima,",
    signatureCaption: "Tanda tangan",
    stripCaption: "BUKTI PEMBAYARAN",
  },

  templates: {
    classic: { name: "Klasik", colors: { blue: "Biru", brown: "Coklat" } },
  },

  ui: {
    appName: "Kuita",
    sectionsLabel: "Bagian",
    tabs: { form: "Isi form", look: "Tampilan", history: "Riwayat" },
    privacy: "Data tersimpan di perangkat ini, tidak dikirim ke server.",
    close: "Tutup",
    cancel: "Batal",

    toolbar: {
      newReceipt: "Buat baru",
      newReceiptHint: "Kosongkan nama, jumlah, dan keperluan, lalu siapkan nomor berikutnya",
      save: "Simpan",
      saveHint: "Simpan ke riwayat",
      download: "Unduh",
      preview: "Pratinjau",
    },
    status: {
      unsaved: "Belum disimpan",
      unsavedHint: "Draf aman di perangkat ini, tetapi belum masuk riwayat.",
      saved: "Tersimpan",
    },
    storage: {
      unavailable: "Penyimpanan perangkat tidak tersedia. Data hilang saat halaman ditutup.",
      writeFailed: "Gagal menyimpan ke perangkat. Ruang penyimpanan mungkin penuh.",
    },
    editing: (number) => `Mengedit ${number}`,

    fields: {
      title: "Judul",
      number: "Nomor kuitansi",
      from: "Telah terima dari",
      amount: "Jumlah uang",
      purpose: "Untuk pembayaran",
      city: "Kota",
      date: "Tanggal",
      receiver: "Nama penerima",
      signature: "Tanda tangan",
      stamp: "Stempel",
    },
    optional: "opsional",
    purposeCount: (length, max) => `${length}/${max}`,

    number: {
      auto: "otomatis",
      manual: "manual",
      useAuto: "Pakai otomatis",
      helpAuto: (code) => `Ganti kode ${code} untuk kuitansi berikutnya, atau ketik nomor sendiri.`,
      helpManual: "Nomor ini tidak berubah otomatis.",
      duplicate: "Nomor ini sudah dipakai kuitansi lain.",
      codeChanged: (code) => `Kode nomor diganti ke ${code} untuk kuitansi berikutnya.`,
      onlyThis: "Hanya untuk ini",
    },

    date: {
      choose: "Pilih tanggal",
      previousMonth: "Bulan sebelumnya",
      nextMonth: "Bulan berikutnya",
      today: "Hari ini",
    },

    artwork: {
      none: "Belum ada",
      draw: "Gambar",
      drawHint: "Pakai mouse atau jari",
      upload: "Upload",
      uploadHint: "PNG atau JPG",
      replace: "Ganti",
      remove: "Hapus",
      replaceLabel: (kind) => `Ganti ${kind}`,
      removeLabel: (kind) => `Hapus ${kind}`,
      nouns: { signature: "tanda tangan", stamp: "stempel" },
      moveHint:
        "Geser tanda tangan atau stempel untuk memindahkan. Tarik bulatan di sudutnya untuk mengubah ukuran.",
      wrongFileType: "Pilih file PNG atau JPG.",
    },

    drawPad: {
      title: "Gambar tanda tangan",
      undo: "Urungkan",
      clear: "Hapus",
      clearAll: "Hapus semua",
      guide: "Tanda tangan di atas garis",
      use: "Pakai",
    },

    backgroundRemoval: {
      title: "Hapus latar",
      intro: (noun) => `Geser kepekaan sampai latar hilang dan ${noun} tetap utuh.`,
      before: "Sebelum",
      after: "Sesudah",
      sensitivity: "Kepekaan",
      nothingLeft: (noun) => `Semua bagian ${noun} ikut terhapus. Turunkan kepekaan.`,
      use: "Pakai",
    },

    validation: { title: "Lengkapi isian dulu", intro: "Isian berikut masih kosong:" },
    unsaved: {
      title: "Perubahan belum disimpan",
      body: "Kuitansi ini punya perubahan yang belum masuk riwayat.",
      discard: "Buang perubahan",
      saveFirst: "Simpan dulu",
    },
    saved: "Kuitansi tersimpan",

    downloadMenu: {
      title: "Unduh sebagai",
      png: { label: "PNG", hint: "Gambar, tanpa sisi putih" },
      pdf: { label: "PDF", hint: "Satu halaman, 210 × 103,3 mm" },
    },
  },

  sample: {
    from: "Budi Santoso",
    purpose: "Sewa kamar kos nomor 4 bulan Desember 2026",
    city: "Yogyakarta",
    receiver: "Siti Rahmawati",
  },
};
