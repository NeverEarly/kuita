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

  sample: {
    from: "Budi Santoso",
    purpose: "Sewa kamar kos nomor 4 bulan Desember 2026",
    city: "Yogyakarta",
    receiver: "Siti Rahmawati",
  },
};
