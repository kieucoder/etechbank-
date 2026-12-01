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

function analyze(name, filePath) {
  console.log('=== ' + name + ' ===');
  const img = decodePng(filePath);
  console.log('Dimensions:', img.width, 'x', img.height);
  const rowBytes = 1 + img.width * 4;

  // Sample vertical stripes to see background colors and sections
  for (let y = 0; y < img.height; y += Math.floor(img.height / 15)) {
    let rSum = 0, gSum = 0, bSum = 0, count = 0;
    for (let x = 0; x < img.width; x += 10) {
      const off = y * rowBytes + 1 + x * 4;
      rSum += img.data[off];
      gSum += img.data[off+1];
      bSum += img.data[off+2];
      count++;
    }
    const rAvg = Math.round(rSum/count), gAvg = Math.round(gSum/count), bAvg = Math.round(bSum/count);
    console.log(`Y=${y}: avg RGB=(${rAvg}, ${gAvg}, ${bAvg})`);
  }
}

analyze('tc_top.png', 'scratch/tc_top.png');
analyze('tc_foot.png', 'scratch/tc_foot.png');
analyze('sub_top.png', 'scratch/sub_top.png');
analyze('sub_foot.png', 'scratch/sub_foot.png');
