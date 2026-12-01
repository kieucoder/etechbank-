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

function encodePng(outData, width, height) {
  const compressed = zlib.deflateSync(outData);
  function crc32(buf) {
    let c;
    let crcTable = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
      crcTable[n] = c;
    }
    let crc = 0 ^ (-1);
    for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF];
    return (crc ^ (-1)) >>> 0;
  }
  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const toCrc = Buffer.concat([typeBuf, data]);
    crcBuf.writeUInt32BE(crc32(toCrc), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }
  const header = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([header, makeChunk('IHDR', ihdr), makeChunk('IDAT', compressed), makeChunk('IEND', Buffer.alloc(0))]);
}

// 1. Process header logo (remove white background)
function makeHeaderTransparent() {
  const img = decodePng('scratch/exact_header_logo.png');
  const rowBytes = 1 + img.width * 4;
  const outData = Buffer.alloc(img.height * rowBytes);

  for (let y = 0; y < img.height; y++) {
    outData[y * rowBytes] = 0;
    for (let x = 0; x < img.width; x++) {
      const inOff = y * rowBytes + 1 + x * 4;
      const outOff = y * rowBytes + 1 + x * 4;
      const r = img.data[inOff], g = img.data[inOff+1], b = img.data[inOff+2];
      
      // Calculate distance from white (255, 255, 255)
      const dist = Math.min(255 - r, 255 - g, 255 - b);
      // If close to white
      if (r > 245 && g > 245 && b > 245) {
        outData[outOff] = r;
        outData[outOff+1] = g;
        outData[outOff+2] = b;
        outData[outOff+3] = 0; // completely transparent
      } else if (r > 230 && g > 230 && b > 230) {
        // smooth anti-aliased edge
        const alpha = Math.round((255 - Math.min(r, g, b)) * 255 / 25);
        outData[outOff] = r;
        outData[outOff+1] = g;
        outData[outOff+2] = b;
        outData[outOff+3] = Math.min(255, alpha);
      } else {
        outData[outOff] = r;
        outData[outOff+1] = g;
        outData[outOff+2] = b;
        outData[outOff+3] = 255;
      }
    }
  }
  const png = encodePng(outData, img.width, img.height);
  fs.writeFileSync('scratch/transparent_header_logo.png', png);
  console.log('Saved scratch/transparent_header_logo.png (' + img.width + 'x' + img.height + ')');
}

// 2. Process hero logo (remove dark background)
function makeHeroTransparent() {
  const img = decodePng('scratch/exact_hero_logo.png');
  const rowBytes = 1 + img.width * 4;
  const outData = Buffer.alloc(img.height * rowBytes);

  for (let y = 0; y < img.height; y++) {
    outData[y * rowBytes] = 0;
    for (let x = 0; x < img.width; x++) {
      const inOff = y * rowBytes + 1 + x * 4;
      const outOff = y * rowBytes + 1 + x * 4;
      const r = img.data[inOff], g = img.data[inOff+1], b = img.data[inOff+2];

      // Dark background is navy blue: r around 10-25, g around 35-55, b around 65-90
      // Detect foreground: bright white (r,g,b > 180), bright teal (g,b > 120), bright orange (r > 160)
      const lum = 0.299*r + 0.587*g + 0.114*b;
      // Also distance from navy background estimation
      const isTeal = (g > 110 && b > 110 && g > r * 1.3);
      const isOrange = (r > 130 && r > b * 1.5);
      const isWhite = (r > 140 && g > 140 && b > 140);
      const isBright = (lum > 70);

      if (isWhite || isTeal || isOrange || isBright) {
        outData[outOff] = r;
        outData[outOff+1] = g;
        outData[outOff+2] = b;
        // Fade in alpha smoothly based on brightness above background
        const a = Math.min(255, Math.round(Math.max(0, lum - 35) * 255 / 45));
        outData[outOff+3] = a;
      } else {
        outData[outOff] = 0;
        outData[outOff+1] = 0;
        outData[outOff+2] = 0;
        outData[outOff+3] = 0;
      }
    }
  }
  const png = encodePng(outData, img.width, img.height);
  fs.writeFileSync('scratch/transparent_hero_logo.png', png);
  console.log('Saved scratch/transparent_hero_logo.png (' + img.width + 'x' + img.height + ')');
}

// 3. Process footer logo (remove dark background)
function makeFooterTransparent() {
  const img = decodePng('scratch/exact_footer_logo.png');
  const rowBytes = 1 + img.width * 4;
  const outData = Buffer.alloc(img.height * rowBytes);

  for (let y = 0; y < img.height; y++) {
    outData[y * rowBytes] = 0;
    for (let x = 0; x < img.width; x++) {
      const inOff = y * rowBytes + 1 + x * 4;
      const outOff = y * rowBytes + 1 + x * 4;
      const r = img.data[inOff], g = img.data[inOff+1], b = img.data[inOff+2];

      const lum = 0.299*r + 0.587*g + 0.114*b;
      const isTeal = (g > 100 && b > 100 && g > r * 1.2);
      const isOrange = (r > 120 && r > b * 1.4);
      const isWhite = (r > 130 && g > 130 && b > 130);
      const isBright = (lum > 65);

      if (isWhite || isTeal || isOrange || isBright) {
        outData[outOff] = r;
        outData[outOff+1] = g;
        outData[outOff+2] = b;
        const a = Math.min(255, Math.round(Math.max(0, lum - 40) * 255 / 40));
        outData[outOff+3] = a;
      } else {
        outData[outOff] = 0;
        outData[outOff+1] = 0;
        outData[outOff+2] = 0;
        outData[outOff+3] = 0;
      }
    }
  }
  const png = encodePng(outData, img.width, img.height);
  fs.writeFileSync('scratch/transparent_footer_logo.png', png);
  console.log('Saved scratch/transparent_footer_logo.png (' + img.width + 'x' + img.height + ')');
}

makeHeaderTransparent();
makeHeroTransparent();
makeFooterTransparent();
