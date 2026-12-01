const fs = require('fs');
const path = require('path');

// Read the exact bytes from logo-moi.original.png
const origBuf = fs.readFileSync('logo-moi.original.png');
const origBase64 = 'data:image/png;base64,' + origBuf.toString('base64');
console.log('logo-moi.original.png base64 length:', origBase64.length);

function updateFile(filename) {
  const filePath = path.resolve(filename);
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace LOGO.heroD and LOGO.fullD
  const logoMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (!logoMatch) {
    console.error('LOGO object not found in ' + filename);
    return;
  }

  const logoObj = JSON.parse(logoMatch[1]);
  logoObj.heroD = origBase64;
  logoObj.fullD = origBase64;

  content = content.replace(logoMatch[0], `const LOGO = ${JSON.stringify(logoObj, null, 2)};`);

  // Ensure footer image styling accommodates logo-moi.original.png nicely
  content = content.replace(
    /footer \.lg-img img\s*\{[^}]*\}/g,
    `footer .lg-img img {\n      height: 64px;\n      max-height: 72px;\n      max-width: 100%;\n      width: auto;\n      object-fit: contain;\n    }`
  );

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${filename}! Size: ${content.length}`);
}

updateFile('index.html');
updateFile('eTechbank final.backup.html');
updateFile('index_responsive.html');
console.log('Done updating all files!');
