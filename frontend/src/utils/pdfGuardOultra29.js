// [Oultra29] Guard ukuran file PDF & loader tunggal pdfjs-dist
export const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB

export function assertPdfSize(input) {
  const size = typeof input?.size === "number"
    ? input.size
    : (input?.byteLength ?? input?.length ?? 0);
  if (size > MAX_PDF_BYTES) {
    throw new Error("Ukuran file PDF melebihi batas maksimum 25 MB.");
  }
}

export async function loadPdfJsOultra29() {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs").catch(() =>
    import("pdfjs-dist")
  );
  if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();
  }
  return pdfjsLib;
}