// Original Personal Color four-season iris emblem (180, 192, 512 PNG).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
}

function hex(s) {
  const n = parseInt(s.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const bgTop = hex('#FAF7F2');
const bgBot = hex('#EFE8DC');
const spring = hex('#F3A683'); // Warm peach coral
const summer = hex('#9BAFD9'); // Soft periwinkle blue
const autumn = hex('#C47A44'); // Rich terracotta camel
const winter = hex('#9E3B61'); // Berry jewel magenta
const ringInk = hex('#FFFFFF');
const centerWarm = hex('#E7C986'); // Champagne gold accent

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  const outerR = n * 0.36;
  const innerR = n * 0.145;
  const goldR = n * 0.088;
  const gap = 0.035; // slight radian separation for crisp petals

  for (let y = 0; y < n; y++) {
    const rowStart = y * (n * 3 + 1);
    data[rowStart] = 0;
    const bgCol = mix(bgTop, bgBot, y / Math.max(1, n - 1));
    for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const r = Math.hypot(dx, dy);
      let col = bgCol;

      // Subtle warm card border halo
      const normX = Math.abs(dx) / (n * 0.5);
      const normY = Math.abs(dy) / (n * 0.5);
      const cardEdge = Math.max(normX, normY);
      if (cardEdge > 0.94 && cardEdge < 0.965) {
        col = mix(bgCol, hex('#DDD3C3'), 0.45);
      }

      // Soft outer white ring
      if (r <= outerR + n * 0.025 && r >= innerR - n * 0.02) {
        const outerFeather = Math.min(1, Math.max(0, (outerR + n * 0.025 - r) / (n * 0.012)));
        const innerFeather = Math.min(1, Math.max(0, (r - (innerR - n * 0.02)) / (n * 0.012)));
        col = mix(col, ringInk, 0.9 * Math.min(outerFeather, innerFeather));
      }

      // Four seasonal quadrants (Spring TL, Summer TR, Autumn BL, Winter BR)
      if (r <= outerR && r >= innerR) {
        const angle = Math.atan2(dy, dx); // -PI..PI
        const distFromAxis = Math.min(Math.abs(Math.sin(angle)), Math.abs(Math.cos(angle))) * r;
        const axisSep = n * 0.016;
        if (distFromAxis > axisSep) {
          let pCol = spring;
          if (dx < 0 && dy < 0) pCol = spring;
          else if (dx >= 0 && dy < 0) pCol = summer;
          else if (dx < 0 && dy >= 0) pCol = autumn;
          else pCol = winter;

          // Subtle radial shading for silk-drape richness
          const radialT = (r - innerR) / (outerR - innerR);
          const shaded = mix(mix(pCol, ringInk, 0.16), pCol, Math.min(1, radialT * 1.15));
          const edgeAlpha = Math.min(
            1,
            (outerR - r) / (n * 0.012),
            (r - innerR) / (n * 0.012),
            (distFromAxis - axisSep) / (n * 0.01)
          );
          col = mix(col, shaded, Math.max(0, edgeAlpha));
        }
      }

      // Center champagne gold droplet dot
      if (r <= goldR + n * 0.012) {
        const dotAlpha = Math.min(1, Math.max(0, (goldR - r) / (n * 0.01) + 0.5));
        const highlight = Math.max(0, 1 - Math.hypot(dx + goldR * 0.25, dy + goldR * 0.25) / (goldR * 1.2));
        const gCol = mix(centerWarm, ringInk, highlight * 0.35);
        col = mix(col, gCol, dotAlpha);
      }

      const off = rowStart + 1 + x * 3;
      data[off] = col[0];
      data[off + 1] = col[1];
      data[off + 2] = col[2];
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-180.png, app-192.png, app-512.png');
