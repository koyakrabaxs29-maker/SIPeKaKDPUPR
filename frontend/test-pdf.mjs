import fs from "fs";
import { extractMatrixFromPdfBuffer } from "./src/utils/kegiatanExcelParser.js";

// Developer ID: Oultra29
const pdfPath = process.argv[2];
if (!pdfPath) {
  console.error("Pakai: node test-pdf.mjs \"path/ke/file.pdf\"");
  process.exit(1);
}
const buf = fs.readFileSync(pdfPath);
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const matrix = await extractMatrixFromPdfBuffer(ab);
console.log("[Oultra29] Hasil matrix:", JSON.stringify(matrix, null, 2));
