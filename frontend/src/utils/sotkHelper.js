// Developer ID: Oultra29 — Utilitas Pemetaan Identitas 6 SOTK DPUPR Kabupaten Karimun

export const SOTK_LIST = [
  {
    id: 1,
    code: "SEKRETARIAT",
    nama: "Sekretariat",
    singkatan: "Sekretariat",
    aliases: ["sekretariat", "sek", "umum dan kepegawaian", "keuangan dan aset"]
  },
  {
    id: 2,
    code: "BINA_MARGA",
    nama: "Bidang Bina Marga",
    singkatan: "Bina Marga",
    aliases: ["bina marga", "jalan dan jembatan", "bm"]
  },
  {
    id: 3,
    code: "BINA_KONSTRUKSI",
    nama: "Bidang Bina Konstruksi",
    singkatan: "Bina Konstruksi",
    aliases: ["bina konstruksi", "jasa konstruksi", "bk"]
  },
  {
    id: 4,
    code: "CIPTA_KARYA",
    nama: "Bidang Cipta Karya",
    singkatan: "Cipta Karya",
    aliases: ["cipta karya", "bangunan gedung", "ck"]
  },
  {
    id: 11,
    code: "SDA",
    nama: "Bidang Sumber Daya Air",
    singkatan: "Sumber Daya Air",
    aliases: ["sumber daya air", "sda", "irigasi", "sungai"]
  },
  {
    id: 6,
    code: "TATA_RUANG",
    nama: "Bidang Tata Ruang",
    singkatan: "Tata Ruang",
    aliases: ["tata ruang", "penataan ruang", "tr"]
  }
];

const SOTK_BY_ID = new Map(SOTK_LIST.map((item) => [item.id, item]));
SOTK_BY_ID.set(5, SOTK_LIST[4]); // Kompatibilitas fallback lama jika ada referensi id 5

const SOTK_BY_CODE = new Map(SOTK_LIST.map((item) => [item.code, item]));
SOTK_BY_CODE.set("SUMBER_DAYA_AIR", SOTK_LIST[4]);

export function resolveSotkItem(entity = {}) {
  if (!entity || typeof entity !== "object") {
    return SOTK_LIST[4]; // Fallback Oultra29: Bidang Sumber Daya Air (ID 11)
  }

  const rawCode = String(entity.sotk_kode || entity.kode_sotk || entity.sotk_code || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_");
  if (rawCode && SOTK_BY_CODE.has(rawCode)) {
    return SOTK_BY_CODE.get(rawCode);
  }

  const numericId = Number(entity.sotk_id ?? entity.sotkId ?? entity.sotk?.id);
  if (Number.isInteger(numericId) && SOTK_BY_ID.has(numericId)) {
    return SOTK_BY_ID.get(numericId);
  }

  const candidateText = String(
    entity.sotk_nama ||
      entity.nama_sotk ||
      entity.sotk?.nama ||
      entity.bidang ||
      entity.nama_bidang ||
      ""
  )
    .trim()
    .toLowerCase();

  if (candidateText) {
    const matched = SOTK_LIST.find(
      (item) =>
        item.nama.toLowerCase() === candidateText ||
        item.singkatan.toLowerCase() === candidateText ||
        item.aliases.some((alias) => candidateText.includes(alias))
    );
    if (matched) {
      return matched;
    }
  }

  return SOTK_LIST[4];
}

export function resolveSotkId(entity = {}) {
  const numericId = Number(entity?.sotk_id ?? entity?.sotkId ?? entity?.sotk?.id);
  if (Number.isInteger(numericId) && numericId > 0) {
    return numericId;
  }
  const item = resolveSotkItem(entity);
  return item?.id ?? 11;
}

export function resolveSotkLabel(entity = {}) {
  const item = resolveSotkItem(entity);
  return item ? item.nama : "Bidang Sumber Daya Air";
}

export function resolveSotkShortLabel(entity = {}) {
  const item = resolveSotkItem(entity);
  return item ? item.singkatan : "Sumber Daya Air";
}
