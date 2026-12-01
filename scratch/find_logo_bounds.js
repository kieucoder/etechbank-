const fs = require('fs');
const zlib = require('zlib');

function decodePng(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 8;
  const chunks = [];
  let width, height;
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.slice(pos + 4, pos + 8).toString('ascii');
    if (type === 'IHDR') {
      width = buf.readUInt32BE(pos + 8);
      height = buf.readUInt32BE(pos + 12);
    } else if (type === 'IDAT') chunks.push(buf.slice(pos + 8, pos + 8 + len));
    pos += 12 + len;
  }
  const decompressed = zlib.inflateSync(Buffer.concat(chunks));
  return { width, height, data: decompressed };
}

// 1. Locate header logo in sub_top.png (Y: 50 to 180, X: 0 to 800)
const subTop = decodePng('scratch/sub_top.png');
const rowBytes = 1 + subTop.width * 4;
let hMinX = subTop.width, hMaxX = 0, hMinY = subTop.height, hMaxY = 0;
for (let y = 60; y < 175; y++) {
  for (let x = 100; x < 700; x++) {
    const off = y * rowBytes + 1 + x * 4;
    const r = subTop.data[off], g = subTop.data[off+1], b = subTop.data[off+2];
    // Not white background (r < 240 or g < 240 or b < 240)
    if (r < 235 || g < 235 || b < 235) {
      if (x < hMinX) hMinX = x;
      if (x > hMaxX) hMaxX = x;
      if (y < hMinY) hMinY = y;
      if (y > hMaxY) hMaxY = y;
    }
  }
}
console.log('Header logo bounds in sub_top.png:', { hMinX, hMaxX, hMinY, hMaxY, w: hMaxX - hMinX + 1, h: hMaxY - hMinY + 1 });

// 2. Locate footer logo in sub_foot.png (Y: 20 to 180, X: 100 to 800)
const subFoot = decodePng('scratch/sub_foot.png');
const fRowBytes = 1 + subFoot.width * 4;
let fMinX = subFoot.width, fMaxX = 0, fMinY = subFoot.height, fMaxY = 0;
for (let y = 30; y < 160; y++) {
  for (let x = 100; x < 700; x++) {
    const off = y * fRowBytes + 1 + x * 4;
    const r = subFoot.data[off], g = subFoot.data[off+1], b = subFoot.data[off+2];
    // On dark background (b < 80), not dark background
    if (r > 60 || g > 70 || b > 80) {
      if (x < fMinX) fMinX = x;
      if (x > fMaxX) fMaxX = x;
      if (y < fMinY) fMinY = y;
      if (y > fMaxY) fMaxY = y;
    }
  }
}
console.log('Footer logo bounds in sub_foot.png:', { fMinX, fMaxX, fMinY, fMaxY, w: fMaxX - fMinX + 1, h: fMaxY - fMinY + 1 });

// 3. Locate hero banner logo in tc_top.png (Y: 100 to 250, X: 100 to 700)
const tcTop = decodePng('scratch/tc_top.png');
const tcRowBytes = 1 + tcTop.width * 4;
let bMinX = tcTop.width, bMaxX = 0, bMinY = tcTop.height, bMaxY = 0;
for (let y = 140; y < 240; y++) {
  for (let x = 150; x < 660; x++) {
    const off = y * tcRowBytes + 1 + x * 4;
    const r = tcTop.data[off], g = tcTop.data[off+1], b = tcTop.data[off+2];
    // On dark navy, bright pixels
    if (r > 40 || g > 70 || b > 100) {
      if (x < bMinX) bMinX = x;
      if (x > bMaxX) bMaxX = x;
      if (y < bMinY) bMinY = y;
      if (y > bMaxY) bMaxY = y;
    }
  }
}
console.log('Hero banner logo bounds in tc_top.png:', { bMinX, bMaxX, bMinY, bMaxY, w: bMaxX - bMinX + 1, h: bMaxY - bMinY + 1 });
