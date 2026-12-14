import fs from "fs";

// Developer ID: Oultra29
const pdfPath = process.argv[2];
if (!pdfPath) {
  console.error("Gunakan: node inspect-pdf-lines.mjs \"D:\\path\\file.pdf\"");
  process.exit(1);
}
const raw = fs.readFileSync(pdfPath);
const data = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs").catch(() => import("pdfjs-dist"));
const doc = await pdfjsLib.getDocument({ data, useWorkerFetch: false, isEvalSupported: false }).promise;

for (let p = 1; p <= doc.numPages; p += 1) {
  const page = await doc.getPage(p);
  const tc = await page.getTextContent();
  const rowMap = new Map();
  for (const item of tc.items || []) {
    const str = String(item?.str || "").trim();
    if (!str) continue;
    const yKey = Math.round((Array.isArray(item?.transform) ? Number(item.transform[5] || 0) : 0) / 5) * 5;
    const x = Array.isArray(item?.transform) ? Number(item.transform[4] || 0) : 0;
    if (!rowMap.has(yKey)) rowMap.set(yKey, []);
    rowMap.get(yKey).push({ x, str });
  }
  const rows = [...rowMap.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([, items]) => items.sort((a, b) => a.x - b.x).map((i) => i.str).join(" ").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  console.log(`\n=== HALAMAN ${p} (${rows.length} baris) ===`);
  rows.forEach((r, idx) => {
    if (/Kegiatan|Sub Kegiatan|5\.1|5\.2|00008|00021|perencanaan|pengawasan|modal|\[\-\]|72\.574|48\.525|1\.489/i.test(r)) {
      console.log(`[${idx}] ${r}`);
    }
  });
}
