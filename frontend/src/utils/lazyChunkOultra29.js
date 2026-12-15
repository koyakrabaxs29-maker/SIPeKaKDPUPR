// [Oultra29] Helper dynamic import() untuk rute Vue Router & modul PDF
let cachedPdfjsOultra29 = null;

export function lazyViewOultra29(loaderFn) {
  return () => loaderFn();
}

export async function muatPdfEngineOultra29() {
  if (cachedPdfjsOultra29) {
    return cachedPdfjsOultra29;
  }

  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs").catch(() =>
    import("pdfjs-dist")
  );

  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();
  }

  cachedPdfjsOultra29 = pdfjsLib;
  return cachedPdfjsOultra29;
}

export async function bukaPratinjauPdfOultra29(fileUrl) {
  const pdfjsLib = await muatPdfEngineOultra29();
  return { pdfjsLib, fileUrl };
}
