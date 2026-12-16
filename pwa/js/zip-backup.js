(function (root) {
  'use strict';

  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    return Uint8Array.from(Buffer.from(str, 'utf8'));
  }

  function decodeUtf8(bytes) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8').decode(bytes);
    return Buffer.from(bytes).toString('utf8');
  }

  function toDosDateTime(tsMs) {
    const d = new Date(tsMs || Date.now());
    const year = Math.max(1980, d.getFullYear()) - 1980;
    const dosDate = ((year & 0x7f) << 9) | (((d.getMonth() + 1) & 0x0f) << 5) | (d.getDate() & 0x1f);
    const dosTime = ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((d.getSeconds() >> 1) & 0x1f);
    return { dosDate, dosTime };
  }

  function buildZip(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const { dosDate, dosTime } = toDosDateTime(Date.now());

    for (const entry of entries) {
      const nameBytes = encodeUtf8(String(entry.name).replace(/^\/+/, ''));
      let payload;
      if (entry.data instanceof Uint8Array) {
        payload = entry.data;
      } else if (entry.data instanceof ArrayBuffer) {
        payload = new Uint8Array(entry.data);
      } else if (typeof entry.data === 'string') {
        payload = encodeUtf8(entry.data);
      } else {
        payload = encodeUtf8(JSON.stringify(entry.data));
      }

      const crc = crc32(payload);
      const size = payload.length;

      // Local File Header (30 + nameBytes.length)
      const lfh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lfh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true); // version needed 2.0
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true); // STORE (0)
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lfh.set(nameBytes, 30);

      localParts.push(lfh, payload);

      // Central Directory Header (46 + nameBytes.length)
      const cdh = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cdh.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      cdh.set(nameBytes, 46);

      centralParts.push(cdh);
      offset += lfh.length + size;
    }

    const centralOffset = offset;
    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, centralOffset, true);
    ev.setUint16(20, 0, true);

    const totalSize = offset + centralSize + eocd.length;
    const out = new Uint8Array(totalSize);
    let pos = 0;
    for (const p of localParts) { out.set(p, pos); pos += p.length; }
    for (const p of centralParts) { out.set(p, pos); pos += p.length; }
    out.set(eocd, pos);
    return out;
  }

  async function inflateRawBytes(compressed) {
    if (typeof DecompressionStream !== 'undefined') {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(compressed);
      writer.close();
      const reader = ds.readable.getReader();
      const chunks = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      const res = new Uint8Array(total);
      let off = 0;
      for (const ch of chunks) { res.set(ch, off); off += ch.length; }
      return res;
    }
    if (typeof require === 'function') {
      const zlib = require('zlib');
      return Uint8Array.from(zlib.inflateRawSync(Buffer.from(compressed)));
    }
    throw new Error('Deflate decompression unsupported in this environment');
  }

  async function parseZip(input) {
    const bytes = input instanceof Uint8Array
      ? input
      : input instanceof ArrayBuffer
        ? new Uint8Array(input)
        : new Uint8Array(input.buffer || input);

    if (bytes.length < 22) throw new Error('Archive is empty or truncated');
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

    // Find End of Central Directory (0x06054b50) searching backwards
    let eocdPos = -1;
    const minSearch = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minSearch; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdPos = i;
        break;
      }
    }
    if (eocdPos < 0) throw new Error('Invalid ZIP archive: missing directory footer');

    const totalEntries = view.getUint16(eocdPos + 10, true);
    const cdOffset = view.getUint32(eocdPos + 16, true);
    const entries = new Map();
    let ptr = cdOffset;

    for (let idx = 0; idx < totalEntries; idx++) {
      if (ptr + 46 > bytes.length || view.getUint32(ptr, true) !== 0x02014b50) {
        throw new Error('Corrupted ZIP central directory');
      }
      const method = view.getUint16(ptr + 10, true);
      const expectedCrc = view.getUint32(ptr + 16, true);
      const compSize = view.getUint32(ptr + 20, true);
      const uncompSize = view.getUint32(ptr + 24, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localOffset = view.getUint32(ptr + 42, true);

      const rawName = bytes.subarray(ptr + 46, ptr + 46 + nameLen);
      const name = decodeUtf8(rawName);
      ptr += 46 + nameLen + extraLen + commentLen;

      if (!name || name.endsWith('/')) continue;

      if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 0x04034b50) {
        throw new Error(`Corrupted local header for ${name}`);
      }
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const dataEnd = dataStart + compSize;
      if (dataEnd > bytes.length) throw new Error(`Truncated payload for ${name}`);

      const compSlice = bytes.subarray(dataStart, dataEnd);
      let outBytes;
      if (method === 0) {
        outBytes = new Uint8Array(compSlice);
      } else if (method === 8) {
        outBytes = await inflateRawBytes(compSlice);
      } else {
        throw new Error(`Unsupported ZIP compression method ${method} for ${name}`);
      }

      if (outBytes.length !== uncompSize) {
        throw new Error(`Size mismatch for ${name}`);
      }
      if (expectedCrc !== 0 && crc32(outBytes) !== expectedCrc) {
        throw new Error(`CRC checksum mismatch for ${name}`);
      }
      entries.set(name, outBytes);
    }
    return entries;
  }

  const api = { buildZip, parseZip, crc32, encodeUtf8, decodeUtf8 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.VarzinZip = api;
})(typeof window !== 'undefined' ? window : globalThis);
