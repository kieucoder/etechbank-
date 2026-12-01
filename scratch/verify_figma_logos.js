const fs = require('fs');

for (const file of ['index.html', 'index_responsive.html', 'eTechbank final.backup.html']) {
  const html = fs.readFileSync(file, 'utf8');
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  let jsValid = false;
  try {
    new Function(scriptMatch[1]);
    jsValid = true;
  } catch (e) {
    console.error(file, 'JS error:', e.message);
  }
  const logoMatch = html.match(/const LOGO = ({[\s\S]*?});/);
  const obj = JSON.parse(logoMatch[1]);
  const sizes = {};
  for (const [k, v] of Object.entries(obj)) {
    const b = Buffer.from(v.replace(/^data:image\/png;base64,/, ''), 'base64');
    sizes[k] = `${b.readUInt32BE(16)}x${b.readUInt32BE(20)} (${b.length}B)`;
  }
  console.log(`=== ${file} ===`);
  console.log('  JS valid:', jsValid);
  console.log('  LOGO assets:', sizes);
  console.log('  Has lg-figma-header/banner/footer:', html.includes('lg-figma-header') && html.includes('lg-figma-banner') && html.includes('lg-figma-footer'));
  if (file === 'index.html') {
    console.log('  prefers-color-scheme count:', (html.match(/prefers-color-scheme/gi) || []).length);
    console.log('  color-scheme only light:', html.includes('content="only light"'));
    console.log('  demo-bar black:', html.includes('background-color: #000000 !important;'));
  }
}
