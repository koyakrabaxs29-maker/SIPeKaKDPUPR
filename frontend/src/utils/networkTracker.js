/**
 * Helper Pelacak IP Perangkat, IP Pengguna, & Info Perangkat - SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
let cachedLocalIp = '';
let cachedPublicIp = '';
let probeStarted = false;

const detectLocalWebRtcIp = () => {
  return new Promise((resolve) => {
    try {
      const RTCPeer = window.RTCPeerConnection || window.webkitRTCPeerConnection || window.mozRTCPeerConnection;
      if (!RTCPeer) return resolve('');
      const pc = new RTCPeer({ iceServers: [] });
      pc.createDataChannel('');
      let found = '';
      const timer = setTimeout(() => {
        try { pc.close(); } catch {}
        resolve(found);
      }, 1200);

      pc.onicecandidate = (ice) => {
        if (!ice || !ice.candidate || !ice.candidate.candidate) return;
        const match = ice.candidate.candidate.match(/([0-9]{1,3}(?:\.[0-9]{1,3}){3})/);
        if (match && match[1] && !match[1].startsWith('0.')) {
          found = match[1];
          clearTimeout(timer);
          try { pc.close(); } catch {}
          resolve(found);
        }
      };

      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .catch(() => {
          clearTimeout(timer);
          resolve('');
        });
    } catch {
      resolve('');
    }
  });
};

export const initNetworkProbe = () => {
  if (probeStarted || typeof window === 'undefined') return;
  probeStarted = true;

  detectLocalWebRtcIp().then((ip) => {
    if (ip) cachedLocalIp = ip;
  });

  fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout?.(2500) })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data?.ip) cachedPublicIp = data.ip;
    })
    .catch(() => {});
};

export const getClientNetworkHeaders = () => {
  initNetworkProbe();
  const conn = typeof navigator !== 'undefined' ? navigator.connection || navigator.mozConnection || navigator.webkitConnection : null;
  const netType = conn?.effectiveType ? ` (${String(conn.effectiveType).toUpperCase()})` : '';
  const platform = typeof navigator !== 'undefined' ? navigator.platform || '' : '';

  const headers = {};
  if (cachedLocalIp) headers['X-Device-IP'] = cachedLocalIp;
  if (cachedPublicIp) headers['X-Network-IP'] = `Publik: ${cachedPublicIp}${netType}`;
  else if (netType) headers['X-Network-IP'] = `Koneksi${netType}`;
  if (platform) headers['X-Device-Info'] = `${platform}${netType}`;
  return headers;
};
