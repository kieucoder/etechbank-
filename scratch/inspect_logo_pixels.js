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

function check(name, path) {
  const img = decodePng(path);
  const rowBytes = 1 + img.width * 4;
  console.log('=== ' + name + ' (' + img.width + 'x' + img.height + ') ===');
  // Sample corners: (0,0), (width-1, 0), (0, height-1), (width-1, height-1)
  const c00 = [img.data[1], img.data[2], img.data[3], img.data[4]];
  const offTr = 1 + (img.width - 1) * 4;
  const cTr = [img.data[offTr], img.data[offTr+1], img.data[offTr+2], img.data[offTr+3]];
  const offBl = (img.height - 1) * rowBytes + 1;
  const cBl = [img.data[offBl], img.data[offBl+1], img.data[offBl+2], img.data[offBl+3]];
  console.log('Top-left RGBA:', c00);
  console.log('Top-right RGBA:', cTr);
  console.log('Bottom-left RGBA:', cBl);
}

check('exact_header_logo.png', 'scratch/exact_header_logo.png');
check('exact_footer_logo.png', 'scratch/exact_footer_logo.png');
check('exact_hero_logo.png', 'scratch/exact_hero_logo.png');
