// UAE ILOE Unemployment Insurance emblem icon generator (180, 192, 512 PNG)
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

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n - 0.5;
      const ny = (y + 0.5) / n - 0.5;
      const adx = Math.abs(nx);
      // Shield outline in deep UAE teal (#0f766e) with ivory shield & emerald check
      const inShieldOuter = ny >= -0.34 && ny <= 0.36 && adx <= (ny <= 0.05 ? 0.31 : 0.31 * (1 - ((ny - 0.05) / 0.33) * 0.85));
      const inShieldInner = ny >= -0.28 && ny <= 0.29 && adx <= (ny <= 0.04 ? 0.25 : 0.25 * (1 - ((ny - 0.04) / 0.28) * 0.85));
      const check1 = nx >= -0.14 && nx <= -0.02 && Math.abs((ny - 0.04) - (nx + 0.08)) <= 0.032;
      const check2 = nx >= -0.04 && nx <= 0.16 && Math.abs((ny + 0.02) + (nx - 0.06)) <= 0.032;
      let color = 0x0f766e; // UAE deep teal background
      if (inShieldOuter && !inShieldInner) color = 0xf6f4ef; // warm ivory shield rim
      else if (check1 || check2) color = 0xfef3c7; // warm gold checkmark
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
