// [Oultra29] Helper koordinat GPS otomatis non-blocking untuk Log Access & Auth
let __oultraGeoCache = { coords: null, ts: 0 };

export async function getOultraGpsCoords(timeoutMs = 2500) {
  const now = Date.now();
  if (__oultraGeoCache.coords && now - __oultraGeoCache.ts < 60000) {
    return __oultraGeoCache.coords;
  }
  if (typeof window === "undefined" || !window.navigator || !window.navigator.geolocation) {
    return null;
  }
  const coords = await new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);

    try {
      window.navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve({
            lat: Number(pos.coords.latitude),
            lon: Number(pos.coords.longitude),
            acc: typeof pos.coords.accuracy === "number" ? Math.round(pos.coords.accuracy) : null,
          });
        },
        () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 }
      );
    } catch {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    }
  });

  if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lon)) {
    __oultraGeoCache = { coords, ts: now };
    return coords;
  }
  return null;
}
