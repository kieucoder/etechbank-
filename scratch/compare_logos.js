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

// Check exact_footer_logo text vs exact_hero_logo text
console.log('Comparing exact_footer_logo and exact_hero_logo:');
const f = decodePng('scratch/exact_footer_logo.png');
const h = decodePng('scratch/exact_hero_logo.png');

console.log('Footer crop w/h ratio:', f.width / f.height);
console.log('Hero crop w/h ratio:', h.width / h.height);
