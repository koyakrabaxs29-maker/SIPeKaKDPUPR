/**
 * Parser Khusus Dokumen PDF RKA / DPA (Berbasis Koordinat X/Y)
 * Mendukung mode Pergeseran (Sebelum vs Sesudah) dan Non-Pergeseran.
 * Mengekstrak detail item [-] untuk Perencanaan, Pengawasan, dan Belanja Modal (5.2...).
 * Developer ID: Oultra29
 */

const stripKodeRekening = (text) =>
  String(text || "")
    .replace(/\b\d+(?:\s*\.\s*\d+){2,}\b/g, " ")
    .replace(/\b\d+\.\d{4,}\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const parseCurrencyValue = (rawStr) => {
  if (typeof rawStr === "number") return Number.isFinite(rawStr) ? Math.round(rawStr) : 0;
  let s = String(rawStr || "").replace(/rp/gi, "").replace(/\s+/g, "").trim();
  if (!s) return 0;
  const isNegative = s.startsWith("-") || (s.startsWith("(") && s.endsWith(")"));
  s = s.replace(/[()]/g, "").replace(/^-/, "");
  if (!s) return 0;

  let num = 0;
  if (s.includes(",")) {
    const [intPart, decPart] = s.split(",");
    const cleanInt = (intPart || "").replace(/\./g, "").replace(/[^0-9]/g, "");
    const cleanDec = (decPart || "").replace(/[^0-9]/g, "");
    num = Number(cleanDec ? `${cleanInt}.${cleanDec}` : cleanInt);
  } else {
    const parts = s.split(".");
    if (parts.length > 1) {
      const last = parts[parts.length - 1];
      if (last.length === 2 && parts.length >= 3) {
        const cleanInt = parts.slice(0, -1).join("").replace(/[^0-9]/g, "");
        num = Number(`${cleanInt}.${last.replace(/[^0-9]/g, "")}`);
      } else {
        num = Number(parts.join("").replace(/[^0-9]/g, ""));
      }
    } else {
      num = Number(s.replace(/[^0-9]/g, ""));
    }
  }

  if (!Number.isFinite(num)) return 0;
  const rounded = Math.round(num);
  return isNegative ? -rounded : rounded;
};

const isCurrencyToken = (str) =>
  /^-?\d{1,3}(?:\.\d{3})+(?:[.,]\d{1,2})?$/.test(String(str || "").trim());

const extractPagesWithLayout = async (arrayBuffer) => {
  const bytes =
    arrayBuffer instanceof ArrayBuffer
      ? new Uint8Array(arrayBuffer)
      : ArrayBuffer.isView(arrayBuffer)
      ? new Uint8Array(arrayBuffer.buffer, arrayBuffer.byteOffset, arrayBuffer.byteLength)
      : null;

  if (!bytes || bytes.length === 0) return [];

  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs").catch(() => import("pdfjs-dist"));
  if (pdfjsLib.GlobalWorkerOptions) {
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
    } catch {}
  }

  const pdfDoc = await pdfjsLib.getDocument({
    data: bytes,
    useWorkerFetch: false,
    isEvalSupported: false,
  }).promise;

  const pages = [];
  let lastKnownSesudahBounds = null;

  for (let pageNo = 1; pageNo <= pdfDoc.numPages; pageNo += 1) {
    const page = await pdfDoc.getPage(pageNo);
    const content = await page.getTextContent();
    const tokens = [];

    for (const item of content.items || []) {
      const str = String(item?.str || "").trim();
      if (!str) continue;
      const tr = Array.isArray(item?.transform) ? item.transform : [0, 0, 0, 0, 0, 0];
      tokens.push({
        str,
        x: Number(tr[4] || 0),
        y: Number(tr[5] || 0),
      });
    }

    const sesudahHeader = tokens.find((t) => /^sesudah$/i.test(t.str));
    const selisihHeader = tokens.find((t) => /^bertambah/i.test(t.str) || /^\(berkurang\)/i.test(t.str));

    let hasSesudahCol = false;
    let sesudahMinX = null;
    let sesudahMaxX = null;

    if (sesudahHeader) {
      hasSesudahCol = true;
      sesudahMinX = sesudahHeader.x - 45;
      sesudahMaxX = selisihHeader ? selisihHeader.x - 10 : sesudahHeader.x + 280;
      lastKnownSesudahBounds = { sesudahMinX, sesudahMaxX };
    } else if (lastKnownSesudahBounds && tokens.some((t) => isCurrencyToken(t.str))) {
      const allX = tokens.filter((t) => isCurrencyToken(t.str)).map((t) => t.x);
      if (allX.length > 0 && Math.max(...allX) > lastKnownSesudahBounds.sesudahMinX) {
        hasSesudahCol = true;
        sesudahMinX = lastKnownSesudahBounds.sesudahMinX;
        sesudahMaxX = lastKnownSesudahBounds.sesudahMaxX;
      }
    }

    const rowMap = new Map();
    for (const tok of tokens) {
      const yKey = Math.round(tok.y / 4) * 4;
      if (!rowMap.has(yKey)) rowMap.set(yKey, []);
      rowMap.get(yKey).push(tok);
    }

    const sortedRows = [...rowMap.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([yKey, rowTokens]) => {
        const ordered = [...rowTokens].sort((a, b) => a.x - b.x);
        const text = ordered.map((t) => t.str).join(" ").replace(/\s+/g, " ").trim();
        const numTokens = ordered.filter((t) => isCurrencyToken(t.str));
        return {
          y: yKey,
          text,
          tokens: ordered,
          numTokens,
        };
      })
      .filter((r) => r.text.length > 0);

    pages.push({
      pageNo,
      hasSesudahCol,
      sesudahMinX,
      sesudahMaxX,
      rows: sortedRows,
    });
  }

  return pages;
};

const pickAmountFromNumTokens = (numTokens, pageLayout) => {
  if (!Array.isArray(numTokens) || numTokens.length === 0) return null;

  const parsed = numTokens
    .map((nt) => ({
      x: nt.x,
      val: parseCurrencyValue(nt.str),
    }))
    .filter((p) => p.val > 0);

  if (parsed.length === 0) return null;

  if (pageLayout && pageLayout.hasSesudahCol && pageLayout.sesudahMinX != null) {
    const inSesudah = parsed.filter(
      (p) =>
        p.x >= pageLayout.sesudahMinX - 18 &&
        (pageLayout.sesudahMaxX == null || p.x < pageLayout.sesudahMaxX + 18),
    );
    if (inSesudah.length > 0) {
      return inSesudah[inSesudah.length - 1].val;
    }
  }

  return Math.max(...parsed.map((p) => p.val));
};

const isKodeRekeningLine = (line) => /^5(?:\s*\.\s*\d+){1,5}\b/.test(line);
const isEndOfSubKegiatan = (line) => /^jumlah\s+anggaran\s+sub\s+kegiatan/i.test(line);
const isHeaderNoise = (line) =>
  /^(?:rincian\s+anggaran\s+belanja\s+sub\s+kegiatan|satuan\s+kerja\s+perangkat\s+daerah|kode\s+rekening|uraian|koefisien|satuan|rincian\s+perhitungan|harga\s*\(rp\)|ppn|jumlah\s*\(rp\)|bertambah\s*\/|sesudah|sebelum)\b/i.test(
    line,
  );

// Bersihkan judul dari marker [-], nominal, label tabel, dan noise SIPD
// Developer ID: Oultra29 - Pembersihan judul pekerjaan agar rapi dan konsisten
// Developer ID: Oultra29 - Pembersihan judul pekerjaan dari noise SIPD, nominal, hibah, dan beban jasa
const cleanTitle = (raw) =>
  String(raw || "")
    .replace(/\[\s*\-\s*\]/g, " ")
    .replace(/\bsipd\s*-\s*ri\s*:.*$/i, " ")
    .replace(/\bdicetak\s+pada\s+\d{1,2}\s+[a-z]+\s+\d{4}.*$/i, " ")
    .replace(/\bpenetapan\s+apbd(?:\s+perubahan)?\b.*$/i, " ")
    .replace(/\bterkunci\b.*$/i, " ")
    .replace(/\bbertambah\s*\/\s*\(berkurang\)\s*\(rp\).*$/i, " ")
    .replace(/(?:^|\s)\d{1,3}(?:\.\d{3})+(?:[.,]\d{1,2})?(?=\s|$)/g, " ")
    .replace(/(?:^|\s)\d*[,.]\d{1,2}(?=\s|$)/g, " ")
    .replace(/\b(?:kode\s+rekening|uraian|koefisien|satuan|rincian\s+perhitungan|sesudah|sebelum|jumlah\s*\(rp\))\b/gi, " ")
    .replace(/\bkegiata\s+n\b/gi, "Kegiatan")
    .replace(/\b(?:penerima\s+hibah|bentuk\s+hibah|alamat)\s*:.*$/i, " ")
    .replace(/\s+\bbeban\s+jasa(?:\s+kantor)?\b.*$/i, " ")
    .replace(/\s+-\s*$/g, "")
    .replace(/^\s*-\s+/, "")
    .replace(/\s+/g, " ")
    .trim();

const normalizeWorkTitle = (rawTitle) => {
  let judul = cleanTitle(rawTitle)
    .replace(/\(\s*tunda\s+bayar(?:\s+(20\d{2}))?\s*\)?/gi, (_, yr) =>
      `(Tunda Bayar ${yr || "2024"})`
    )
    .replace(/\(\s*tunda\s+bayar\s*$/i, "(Tunda Bayar 2024)")
    .replace(/\s+dan$/i, "")
    .replace(/\s+/g, " ")
    .trim();

  // Hindari duplikasi frasa persis jika tergabung dua kali
  const halfLen = Math.floor(judul.length / 2);
  if (judul.length > 20) {
    const firstHalf = judul.slice(0, halfLen).trim();
    const secondHalf = judul.slice(halfLen).trim();
    if (firstHalf && firstHalf === secondHalf) {
      judul = firstHalf;
    }
  }

  return judul;
};

const isDetailSubLine = (text) =>
  /^(?:rehabilitasi\s+seawal|rehabilitasi|pekerjaan\s+dinding|beban\s+jasa|spesifikasi|sumber\s+dana|kegiatan\s+n|m1|m2|buah|paket|unit|ls|orang)\b/i.test(
    text,
  ) ||
  /^\d+(?:[.,]\d+)?\s*(?:m1|m2|buah|paket|unit|ls|kegiatan|orang)\b/i.test(text) ||
  /^[,.\-\d\s]+$/.test(text);

// Developer ID: Oultra29 - Ekstraksi seluruh item ber-marker [-] dengan judul utuh & bebas nominal/SIPD
const extractDashItemsInBlock = (flatRows, startIdx, endIdx, meta) => {
  const results = [];

  const isSipdOrCurrencyNoise = (txt) => {
    const t = String(txt || "").trim();
    if (!t) return true;
    if (
      /^(?:sipd\s*-\s*ri|dicetak\s+pada|penetapan\s+apbd|terkunci|bertambah\s*\/|\(berkurang\)|spesifikasi|sumber\s+dana|koefisien|satuan|harga|jumlah|ppn|penerima\s+hibah|bentuk\s+hibah|alamat|rehabilitasi\s+seawal|rehabilitasi\s+seawall|pekerjaan\s+dinding|beban\s+jasa)/i.test(
        t,
      )
    ) {
      return true;
    }
    if (
      /(?:desain\s+arsitektural|pengawas\s+pekerjaan\s+konstruksi|bangunan\s+gedung\s+negara|kegiata\s*n?|orang\s*\/?\s*bulan|orang\s*\/?\s*hari)/i.test(
        t,
      )
    ) {
      return true;
    }
    if (/\b(?:m1|m2|buah|paket|unit|ls|lembar|rim|kotak|dos|pcs|roll|pp)\b/i.test(t)) {
      return true;
    }
    if (/\d{1,3}(?:\.\d{3})+(?:[.,]\d{1,2})?/.test(t)) {
      return true;
    }
    const strippedNums = t.replace(/[-+()0-9.,\s]/g, "");
    if (strippedNums.length === 0) return true;
    return false;
  };

  for (let i = startIdx; i < endIdx; i += 1) {
    const row = flatRows[i];
    if (!/\[\s*\-\s*\]/.test(row.text)) continue;

    const titleParts = [];
    const firstClean = cleanTitle(row.text);
    if (firstClean) titleParts.push(firstClean);

    let itemPagu = 0;
    let canAppendTitle = true;

    for (let j = i; j < endIdx; j += 1) {
      const probe = flatRows[j];
      if (
        j > i &&
        (/\[\s*\-\s*\]/.test(probe.text) ||
          isKodeRekeningLine(probe.text) ||
          isEndOfSubKegiatan(probe.text))
      ) {
        break;
      }
      if (isHeaderNoise(probe.text)) {
        canAppendTitle = false;
        continue;
      }

      const picked = pickAmountFromNumTokens(probe.numTokens, probe.pageLayout);
      if (picked !== null && picked > itemPagu) {
        itemPagu = picked;
      }

      if (j > i && canAppendTitle) {
        const trimmedProbe = String(probe.text || "").trim();
        const currentTitle = titleParts.join(" ");

        // Lengkapi tahun jika baris sebelumnya terpotong tepat di "(Tunda Bayar"
        if (/\(tunda\s+bayar$/i.test(currentTitle) && /^20\d{2}\)?$/i.test(trimmedProbe)) {
          const yr = trimmedProbe.replace(/[()]/g, "");
          titleParts.push(`${yr})`);
          continue;
        }

        // Lengkapi kelanjutan judul sub-kegiatan yang terpotong setelah "dan" atau "Seawall dan"
        const isContinuationOfSeawall =
          /\bseawall\s+dan$/i.test(currentTitle) &&
          /^bangunan\s+pengaman\s+pantai\s+lainnya$/i.test(trimmedProbe);

        if (!isContinuationOfSeawall && isSipdOrCurrencyNoise(trimmedProbe)) {
          canAppendTitle = false;
          continue;
        }

        const frag = cleanTitle(trimmedProbe);
        if (frag && frag.length > 1 && !titleParts.includes(frag)) {
          titleParts.push(frag);
        } else {
          canAppendTitle = false;
        }
      }
    }

    const judul = normalizeWorkTitle(titleParts.join(" "));

    if (judul && judul.length > 3 && itemPagu > 0) {
      results.push({
        ...meta,
        judul_pekerjaan: judul,
        pagu_anggaran: itemPagu,
        nilai_kontrak: 0,
      });
    }
  }

  return results;
};

export const parseRkaPdfBuffer = async (arrayBuffer) => {
  const pages = await extractPagesWithLayout(arrayBuffer);
  if (!pages.length) return [];

  const flatRows = [];
  for (const pg of pages) {
    for (const r of pg.rows) {
      flatRows.push({
        ...r,
        pageLayout: pg,
      });
    }
  }
  if (!flatRows.length) return [];

  let tahunAnggaran = "2026";
  let noRekKegiatan = "";
  let judulKegiatan = "";
  let noRekSubKegiatan = "";
  let judulSubKegiatan = "";

  for (let i = 0; i < flatRows.length; i += 1) {
    const line = flatRows[i].text;
    const mTahun = line.match(/Tahun\s+Anggaran\s+(20\d{2})/i);
    if (mTahun) tahunAnggaran = mTahun[1];

    if (!noRekKegiatan) {
      const mKeg = line.match(/^(?:Kegiatan\s*[:|]\s*)?(\d+\.\d+\.\d+\.\d+\.\d+)\s+(.+)$/i);
      if (mKeg) {
        noRekKegiatan = mKeg[1].trim();
        let nama = mKeg[2].trim();
        if (
          flatRows[i + 1] &&
          /^\(Satu\)\s+Daerah\s+Kabupaten\/Kota/i.test(flatRows[i + 1].text) &&
          !nama.includes("(Satu)")
        ) {
          nama = `${nama} ${flatRows[i + 1].text.trim()}`;
        }
        judulKegiatan = nama.replace(/\s+/g, " ").trim();
      }
    }

    if (!noRekSubKegiatan) {
      const mSub = line.match(/^(?:Sub\s*Kegiatan\s*[:|]\s*)?(\d+\.\d+\.\d+\.\d+\.\d+\.\d+)\s+(.+)$/i);
      if (mSub) {
        noRekSubKegiatan = mSub[1].trim();
        judulSubKegiatan = mSub[2].replace(/\s+/g, " ").trim();
      }
    }
  }

  const headerMeta = {
    tahun_anggaran: tahunAnggaran,
    sumber_dana: "APBD",
    no_rek_kegiatan: noRekKegiatan,
    judul_kegiatan: judulKegiatan || judulSubKegiatan || "Kegiatan RKA",
    no_rek_sub_kegiatan: noRekSubKegiatan,
    judul_sub_kegiatan: judulSubKegiatan || judulKegiatan || "Sub Kegiatan RKA",
  };

  const findBlockEnd = (startIndex) => {
    for (let k = startIndex + 1; k < flatRows.length; k += 1) {
      if (isKodeRekeningLine(flatRows[k].text) || isEndOfSubKegiatan(flatRows[k].text)) {
        return k;
      }
    }
    return flatRows.length;
  };

  const readRekeningTotal = (startIndex, endIndex) => {
    let best = 0;
    for (let k = startIndex; k < endIndex; k += 1) {
      const row = flatRows[k];
      if (isHeaderNoise(row.text)) continue;
      const picked = pickAmountFromNumTokens(row.numTokens, row.pageLayout);
      if (picked && picked > best) best = picked;
    }
    return best;
  };

  const extractedItems = [];

  for (let i = 0; i < flatRows.length; i += 1) {
    const line = flatRows[i].text;
    if (isEndOfSubKegiatan(line)) break;

    if (/5\s*\.\s*1\s*\.\s*02\s*\.\s*02\s*\.\s*008\s*\.\s*00008/.test(line)) {
      const endIdx = findBlockEnd(i);
      const metaPerencanaan = {
        no_rek_belanja: "5.1.02.02.008.00008",
        no_rek_pekerjaan: "5.1.02.02.008.00008",
        jenis_belanja: "Belanja Jasa",
        jenis_pekerjaan_label: "Perencanaan",
        kategori: "perencanaan",
      };
      const detailItems = extractDashItemsInBlock(flatRows, i + 1, endIdx, metaPerencanaan);
      if (detailItems.length > 0) {
        extractedItems.push(...detailItems);
      } else {
        const total = readRekeningTotal(i, endIdx);
        if (total > 0) {
          extractedItems.push({
            ...metaPerencanaan,
            judul_pekerjaan: `Perencanaan - ${headerMeta.judul_sub_kegiatan}`,
            pagu_anggaran: total,
            nilai_kontrak: 0,
          });
        }
      }
      i = endIdx - 1;
      continue;
    }

    if (/5\s*\.\s*1\s*\.\s*02\s*\.\s*02\s*\.\s*008\s*\.\s*00021/.test(line)) {
      const endIdx = findBlockEnd(i);
      const metaPengawasan = {
        no_rek_belanja: "5.1.02.02.008.00021",
        no_rek_pekerjaan: "5.1.02.02.008.00021",
        jenis_belanja: "Belanja Jasa",
        jenis_pekerjaan_label: "Pengawasan",
        kategori: "pengawasan",
      };
      const detailItems = extractDashItemsInBlock(flatRows, i + 1, endIdx, metaPengawasan);
      if (detailItems.length > 0) {
        extractedItems.push(...detailItems);
      } else {
        const total = readRekeningTotal(i, endIdx);
        if (total > 0) {
          extractedItems.push({
            ...metaPengawasan,
            judul_pekerjaan: `Pengawasan - ${headerMeta.judul_sub_kegiatan}`,
            pagu_anggaran: total,
            nilai_kontrak: 0,
          });
        }
      }
      i = endIdx - 1;
      continue;
    }

    // Developer ID: Oultra29 - Ekstraksi daftar pekerjaan pada Belanja Hibah (5.1.05...)
    if (/^5\s*\.\s*1\s*\.\s*05(?:\s*\.\s*\d+){1,3}\b/.test(line)) {
      const endHibahIdx = findBlockEnd(i);
      const mHibah = line.match(/^(5(?:\s*\.\s*\d+){1,5})\s*(.*)$/);
      const kodeHibah = mHibah ? mHibah[1].replace(/\s+/g, "") : "5.1.05";
      const namaRekHibah = mHibah ? cleanTitle(stripKodeRekening(mHibah[2])) : "";
      const metaHibah = {
        no_rek_belanja: kodeHibah,
        no_rek_pekerjaan: kodeHibah,
        jenis_belanja: "Belanja Hibah",
        jenis_pekerjaan_label: "Hibah",
        kategori: "hibah",
      };
      const hibahDashItems = extractDashItemsInBlock(flatRows, i + 1, endHibahIdx, metaHibah);
      if (hibahDashItems.length > 0) {
        extractedItems.push(...hibahDashItems);
      } else {
        const totalHibah = readRekeningTotal(i, endHibahIdx);
        if (totalHibah > 0) {
          extractedItems.push({
            ...metaHibah,
            judul_pekerjaan:
              namaRekHibah && namaRekHibah.length > 4
                ? namaRekHibah
                : `Belanja Hibah - ${headerMeta.judul_sub_kegiatan}`,
            pagu_anggaran: totalHibah,
            nilai_kontrak: 0,
          });
        }
      }
      i = endHibahIdx - 1;
      continue;
    }

    if (/^5\s*\.\s*2(?:\s*\.\s*\d+){1,5}\b/.test(line)) {
      const mKode = line.match(/^(5(?:\s*\.\s*\d+){1,5})\s*(.*)$/);
      const kodeModal = mKode ? mKode[1].replace(/\s+/g, "") : "5.2.04.02.004.00005";
      const namaRekModal = mKode ? cleanTitle(stripKodeRekening(mKode[2])) : "";

      let endModalIdx = flatRows.length;
      for (let k = i + 1; k < flatRows.length; k += 1) {
        if (isEndOfSubKegiatan(flatRows[k].text)) {
          endModalIdx = k;
          break;
        }
      }

      const metaModal = {
        no_rek_belanja: kodeModal,
        no_rek_pekerjaan: kodeModal,
        jenis_belanja: "Belanja Modal",
        jenis_pekerjaan_label: "Konstruksi",
        kategori: "konstruksi",
      };

      const modalDashItems = extractDashItemsInBlock(flatRows, i + 1, endModalIdx, metaModal);
      if (modalDashItems.length > 0) {
        extractedItems.push(...modalDashItems);
      } else {
        const totalModal = readRekeningTotal(i, findBlockEnd(i));
        if (totalModal > 0) {
          extractedItems.push({
            ...metaModal,
            judul_pekerjaan:
              namaRekModal && namaRekModal.length > 4
                ? namaRekModal
                : `Pekerjaan Konstruksi - ${headerMeta.judul_sub_kegiatan}`,
            pagu_anggaran: totalModal,
            nilai_kontrak: 0,
          });
        }
      }

      i = endModalIdx - 1;
      continue;
    }
  }

  if (extractedItems.length === 0) {
    for (const row of flatRows) {
      const m = row.text.match(
        /^(\d+(?:\s+\d+){2,4})\s+(.+?)\s+(?:ASLI\s+DAERAH|PENDAPATAN|TRANSFER|DAK|DBH|DAU)\b/i,
      );
      if (m) {
        const picked = pickAmountFromNumTokens(row.numTokens, row.pageLayout);
        if (picked && picked > 0) {
          const kodeSub = m[1].trim().replace(/\s+/g, ".");
          const namaSub = cleanTitle(m[2]);
          extractedItems.push({
            no_rek_belanja: "5.2",
            no_rek_pekerjaan: kodeSub,
            judul_pekerjaan: namaSub,
            jenis_belanja: "Belanja Modal",
            jenis_pekerjaan_label: "Konstruksi",
            kategori: "konstruksi",
            pagu_anggaran: picked,
            nilai_kontrak: 0,
          });
        }
      }
    }
  }

  return extractedItems.map((item, idx) => ({
    no_urut: idx + 1,
    ...headerMeta,
    ...item,
    isExcluded: false,
    issues: [],
  }));
};
