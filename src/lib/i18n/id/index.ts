import { dateParts } from "$lib/editor/dates";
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

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const WEEKDAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const CURRENCY = "Rp";

const amountFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export const id: Locale = {
  code: "id-ID",
  weekStartsOn: 1,
  formatAmount: (amount) => amountFormat.format(amount),
  formatMoney: (amount) => `${CURRENCY}${amountFormat.format(amount)}`,
  formatDate: (isoDate) => {
    if (!isoDate) return "";
    const { year, month, day } = dateParts(isoDate);
    return `${day} ${MONTHS[month - 1] ?? ""} ${year}`;
  },
  formatShortDate: (isoDate) => {
    const { year, month, day } = dateParts(isoDate);
    return `${day} ${MONTHS_SHORT[month - 1] ?? ""} ${year}`;
  },
  formatMonth: (isoDate) => {
    const { year, month } = dateParts(isoDate);
    return `${MONTHS[month - 1] ?? ""} ${year}`;
  },
  formatDay: (isoDate) => String(dateParts(isoDate).day),
  weekdayShort: (isoDate) => {
    const { year, month, day } = dateParts(isoDate);
    return WEEKDAYS_SHORT[new Date(year, month - 1, day).getDay()] ?? "";
  },
  amountInWords,

  receipt: {
    defaultTitle: "KUITANSI",
    defaultCode: "KUI",
    numberPrefix: "No.",
    currency: CURRENCY,
    fromLabel: "Telah terima dari",
    amountLabel: "Uang sejumlah",
    amountInWordsLabel: "Terbilang",
    purposeLabel: "Untuk pembayaran",
    receiverRole: "Penerima,",
    signatureCaption: "Tanda tangan",
    stripCaption: "BUKTI PEMBAYARAN",
    fileName: "kuitansi",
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
    later: "Nanti",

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
    install: {
      hint: "Pasang Kuita agar bisa dibuka tanpa internet dan riwayat lebih awet.",
      iosHint: "Pasang Kuita di layar utama: Bagikan → Tambahkan ke Layar Utama.",
      install: "Pasang",
      ok: "Oke",
    },
    update: {
      available: "Versi baru Kuita tersedia.",
      reload: "Muat ulang",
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
    groups: { payment: "Pembayaran", receiver: "Penerima" },
    optional: "Opsional",
    charCount: (length, max) => `${length}/${max}`,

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
      placed: "Geser di pratinjau",
      draw: "Gambar",
      drawHint: "Pakai mouse atau jari",
      upload: "Upload",
      uploadHint: "PNG atau JPG",
      replace: "Ganti",
      replaceLabel: (kind) => `Ganti ${kind}`,
      removeLabel: (kind) => `Hapus ${kind}`,
      nouns: { signature: "tanda tangan", stamp: "stempel" },
      moveHint:
        "Geser tanda tangan atau stempel untuk memindahkan. Tarik bulatan di sudutnya untuk mengubah ukuran.",
      wrongFileType: "Pilih file PNG atau JPG.",
      unreadableImage: "Gambar tidak bisa dibuka. Coba file lain.",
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

    validation: { title: "Kuitansi belum lengkap", intro: "Kolom berikut belum diisi:" },
    unsaved: {
      title: "Perubahan belum disimpan",
      body: "Kuitansi ini punya perubahan yang belum masuk riwayat.",
      discard: "Buang perubahan",
      saveFirst: "Simpan dulu",
    },
    saved: "Kuitansi tersimpan",

    look: { templates: "Template", colors: "Warna", colorCount: (count) => `${count} warna` },

    history: {
      searchLabel: "Cari kuitansi",
      searchPlaceholder: "Cari nama, nomor, keterangan, jumlah",
      emptyTitle: "Belum ada kuitansi",
      emptyBody: "Kuitansi yang disimpan atau diunduh muncul di sini.",
      noMatchTitle: "Tidak ditemukan",
      noMatchBody: (query) => `Tidak ada kuitansi yang cocok dengan “${query}”.`,
      openNow: ", sedang dibuka",
      actionsLabel: (number) => `Aksi untuk ${number}`,
      deleteLabel: (number) => `Hapus ${number}`,
      delete: "Hapus",
      opened: (number) => `${number} dibuka`,
      toForm: "Ke form",
      deleteTitle: "Hapus kuitansi ini?",
      deleteBody: "Kuitansi dihapus dari riwayat dan tidak bisa dikembalikan.",
      deleteDiscards:
        "Kuitansi ini sedang dibuka di form. Perubahan yang belum disimpan ikut hilang.",
      deleted: "Kuitansi dihapus",
    },

    backup: {
      title: "Cadangan",
      buttonHint: "Cadangan: export dan import",
      nothingToExport: "Belum ada kuitansi untuk di-export.",
      count: (count) => `${count} kuitansi`,
      notExported: "belum di-export.",
      lastExport: (date) => `Export terakhir ${date}.`,
      neverExported: "Belum pernah di-export.",
      export: {
        label: "Export semua riwayat",
        hint: "Satu file .json, bisa dibuka di perangkat lain",
      },
      import: { label: "Import dari file", hint: "Ditambahkan tanpa menghapus riwayat yang ada" },
      exported: (count) => `${count} kuitansi di-export`,
      reminder: (count) => `${count} kuitansi baru sejak export terakhir.`,
      exportNow: "Export",
      importDone: "Import selesai",
      added: "ditambahkan",
      updated: "diperbarui",
      skipped: "dilewati",
      importNote:
        "Data lama tetap ada. Jika kuitansi yang sama punya isi berbeda, versi yang terakhir diubah yang dipakai.",
      numberClashes: (count) =>
        `${count} kuitansi memakai nomor yang juga dipakai kuitansi lain. Periksa di Riwayat.`,
      importFailed: "File tidak bisa di-import",
      importFailedBody: "File rusak atau bukan hasil export Kuita. Riwayat tidak berubah.",
    },

    downloadMenu: {
      title: "Unduh sebagai",
      png: { label: "PNG", hint: "Gambar, tanpa sisi putih" },
      pdf: { label: "PDF", hint: "Satu halaman, 210 × 103,3 mm" },
      asFormat: (format) => `Unduh ${format}`,
      rowLabel: (number) => `Unduh ${number}`,
      savedAndDone: (format) => `Kuitansi tersimpan. ${format} diunduh.`,
      done: (format) => `${format} diunduh`,
      failed: (format) => `${format} gagal dibuat. Coba lagi.`,
      savedButFailed: (format) => `Kuitansi tersimpan, tetapi ${format} gagal dibuat. Coba lagi.`,
    },
  },

  sample: {
    from: "Budi Santoso",
    purpose: "Sewa kamar kos nomor 4 bulan Desember 2026",
    city: "Yogyakarta",
    receiver: "Siti Rahmawati",
  },
};
