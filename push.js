// Web Push (RFC 8291) + VAPID (RFC 8292) — WebCrypto ile, dış bağımlılık yok.

const te = new TextEncoder();

const PUSH_HOSTS = [
  'fcm.googleapis.com',
  'android.googleapis.com',
  'updates.push.services.mozilla.com',
  'push.services.mozilla.com',
  'web.push.apple.com',
];

function b64uToBytes(s) {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToB64u(bytes) {
  let bin = '';
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function isB64u(s, size) {
  if (typeof s !== 'string' || !/^[A-Za-z0-9_-]+=[A-Za-z0-9_-]*$|^[A-Za-z0-9_-]+$/.test(s)) return false;
  try {
    return b64uToBytes(s).length === size;
  } catch {
    return false;
  }
}

// Yalnız bilinen push servis adreslerine gönderim yapılır.
export function isValidSubscription(sub) {
  if (!sub || typeof sub !== 'object') return false;
  const endpoint = sub.endpoint;
  if (typeof endpoint !== 'string' || endpoint.length > 1024) return false;
  let u;
  try {
    u = new URL(endpoint);
  } catch {
    return false;
  }
  if (u.protocol !== 'https:') return false;
  const h = u.hostname.toLowerCase();
  // Chrome bazen jmt17.google.com gibi Google adresleri kullanır; yol /fcm/send/ olmalı.
  const googlePush = (h === 'google.com' || h.endsWith('.google.com')) && u.pathname.startsWith('/fcm/send/');
  const hostOk = googlePush
    || PUSH_HOSTS.some((d) => h === d || h.endsWith('.' + d))
    || h.endsWith('.notify.windows.com')
    || h.endsWith('.push.apple.com');
  if (!hostOk) return false;
  const keys = sub.keys || {};
  return isB64u(keys.p256dh, 65) && isB64u(keys.auth, 16);
}

// Sunucudaki gizli anahtardan (VAPID_KEY, JWK JSON) genel anahtarı üretir.
export function vapidKeys(env) {
  if (!env || !env.VAPID_KEY) return null;
  try {
    const jwk = JSON.parse(env.VAPID_KEY);
    if (!jwk || !jwk.d || !jwk.x || !jwk.y) return null;
    const pub = new Uint8Array(65);
    pub[0] = 4;
    pub.set(b64uToBytes(jwk.x), 1);
    pub.set(b64uToBytes(jwk.y), 33);
    return { jwk, publicKey: bytesToB64u(pub) };
  } catch {
    return null;
  }
}

async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, len * 8);
  return new Uint8Array(bits);
}

export async function vapidAuth(keys, endpoint) {
  const aud = new URL(endpoint).origin;
  const header = bytesToB64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claim = bytesToB64u(te.encode(JSON.stringify({
    aud,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: 'mailto:aile-listesi@freebuff.site',
  })));
  const data = te.encode(header + '.' + claim);
  const key = await crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', x: keys.jwk.x, y: keys.jwk.y, d: keys.jwk.d },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, data);
  return 'vapid t=' + header + '.' + claim + '.' + bytesToB64u(sig) + ', k=' + keys.publicKey;
}

export async function encryptPayload(uaPublicBytes, authSecret, payloadBytes) {
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublicBytes, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));

  const info = new Uint8Array(14 + uaPublicBytes.length + asPub.length);
  info.set(te.encode('WebPush: info\0'), 0);
  info.set(uaPublicBytes, 14);
  info.set(asPub, 14 + uaPublicBytes.length);
  const ikm = await hkdf(authSecret, ecdh, info, 32);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);

  const rs = 4096;
  const header = new Uint8Array(16 + 4 + 1 + 65);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, rs, false);
  header[20] = 65;
  header.set(asPub, 21);

  const plain = new Uint8Array(payloadBytes.length + 1);
  plain.set(payloadBytes, 0);
  plain[payloadBytes.length] = 2; // son kayıt işareti
  const ct = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce, additionalData: header, tagLength: 128 },
    aesKey,
    plain
  ));
  const body = new Uint8Array(header.length + ct.length);
  body.set(header, 0);
  body.set(ct, header.length);
  return body;
}

export async function sendPush(keys, sub, payload) {
  if (!isValidSubscription(sub)) return 0;
  const uaPub = b64uToBytes(sub.keys.p256dh);
  const auth = b64uToBytes(sub.keys.auth);
  const body = await encryptPayload(uaPub, auth, te.encode(JSON.stringify(payload)));
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '86400',
      Urgency: 'normal',
      Authorization: await vapidAuth(keys, sub.endpoint),
    },
    body,
  });
  return res.status;
}
