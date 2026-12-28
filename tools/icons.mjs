// Minimal geometric UAE salary-split & shield emblem (forest green #345747 on warm paper #f5f3ec).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function insideRoundedRect(x, y, left, top, right, bottom, r) {
  if (x < left || x > right || y < top || y > bottom) return false;
  const cx = Math.min(Math.max(x, left + r), right - r);
  const cy = Math.min(Math.max(y, top + r), bottom - r);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      // Outer architectural frame + three proportional salary split bars (Basic 50%, Housing 35%, Transport 15%)
      const frame = insideRoundedRect(u, v, 0.14, 0.16, 0.86, 0.84, 0.12) &&
        !insideRoundedRect(u, v, 0.21, 0.23, 0.79, 0.77, 0.07);
      const bar1 = insideRoundedRect(u, v, 0.28, 0.32, 0.72, 0.41, 0.03); // Basic bar
      const bar2 = insideRoundedRect(u, v, 0.28, 0.46, 0.58, 0.55, 0.03); // Housing bar
      const bar3 = insideRoundedRect(u, v, 0.28, 0.60, 0.44, 0.69, 0.03); // Transport bar
      const dot = (u - 0.66) * (u - 0.66) + (v - 0.645) * (v - 0.645) <= 0.048 * 0.048; // ILOE dot
      const ink = frame || bar1 || bar2 || bar3 || dot;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
