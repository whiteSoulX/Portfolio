// Packs a surprise (JSON + up to a few small photos) into the URL fragment.
// Layout before compression:
//   "SZ" 0x01 | u32 jsonLength | json utf-8 | u8 blobCount | (u32 len | bytes)*
// The fragment never reaches a server, so the message stays between the
// sender and whoever holds the link.

const MAGIC = [0x53, 0x5a, 0x01];
const te = new TextEncoder();
const td = new TextDecoder();

function u32(n) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
}

function pack(obj, blobs) {
  const json = te.encode(JSON.stringify(obj));
  let size = 3 + 4 + json.length + 1;
  for (const b of blobs) size += 4 + b.length;
  const out = new Uint8Array(size);
  let o = 0;
  out.set(MAGIC, o); o += 3;
  out.set(u32(json.length), o); o += 4;
  out.set(json, o); o += json.length;
  out[o++] = blobs.length;
  for (const b of blobs) {
    out.set(u32(b.length), o); o += 4;
    out.set(b, o); o += b.length;
  }
  return out;
}

function unpack(bytes) {
  if (bytes[0] !== MAGIC[0] || bytes[1] !== MAGIC[1] || bytes[2] !== MAGIC[2]) throw new Error('bad magic');
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let o = 3;
  const jl = dv.getUint32(o); o += 4;
  if (jl > bytes.length) throw new Error('bad length');
  const obj = JSON.parse(td.decode(bytes.subarray(o, o + jl))); o += jl;
  const n = bytes[o++] || 0;
  const blobs = [];
  for (let i = 0; i < n && i < 4; i++) {
    const l = dv.getUint32(o); o += 4;
    if (o + l > bytes.length) throw new Error('bad blob');
    blobs.push(bytes.slice(o, o + l)); o += l;
  }
  return { obj, blobs };
}

function b64url(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(str) {
  const b = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}

async function pipe(bytes, Stream) {
  const stream = new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

const canZip = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

// Replaces photo field values ({bytes, url}) with {$b: index} references.
function extractBlobs(payload) {
  const blobs = [];
  const walk = (v) => {
    if (v && typeof v === 'object') {
      if (v.bytes instanceof Uint8Array) {
        blobs.push(v.bytes);
        return { $b: blobs.length - 1, m: v.mime || 'image/jpeg' };
      }
      if (Array.isArray(v)) return v.map(walk);
      const o = {};
      for (const [k, x] of Object.entries(v)) o[k] = walk(x);
      return o;
    }
    return v;
  };
  return { obj: walk(payload), blobs };
}

export async function encode(payload) {
  const { obj, blobs } = extractBlobs(payload);
  const raw = pack(obj, blobs);
  if (canZip) return 'z' + b64url(await pipe(raw, CompressionStream));
  return 'r' + b64url(raw);
}

// Returns the payload with photo references turned into blob: URLs.
export async function decode(str) {
  const kind = str[0];
  let bytes = unb64url(str.slice(1));
  if (kind === 'z') bytes = await pipe(bytes, DecompressionStream);
  else if (kind !== 'r') throw new Error('unknown format');
  const { obj, blobs } = unpack(bytes);
  const urls = blobs.map((b) => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })));
  const walk = (v) => {
    if (v && typeof v === 'object') {
      if (typeof v.$b === 'number') return urls[v.$b] || null;
      if (Array.isArray(v)) return v.map(walk);
      const o = {};
      for (const [k, x] of Object.entries(v)) o[k] = walk(x);
      return o;
    }
    return v;
  };
  return walk(obj);
}
