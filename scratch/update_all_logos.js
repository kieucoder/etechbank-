const fs = require('fs');
const path = require('path');

// 1. Read the newly cropped logo
const logoBuf = fs.readFileSync('logo-moi.png');
const logoBase64 = 'data:image/png;base64,' + logoBuf.toString('base64');
console.log('New logo base64 length:', logoBase64.length);

// 2. Update index.html
function updateIndexHtml() {
  const filePath = path.resolve('index.html');
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace LOGO.heroD and LOGO.fullD
  const logoObjMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (!logoObjMatch) throw new Error('LOGO object not found in index.html');

  const logoObj = JSON.parse(logoObjMatch[1]);
  logoObj.heroD = logoBase64;
  logoObj.fullD = logoBase64;

  const newLogoJson = JSON.stringify(logoObj, null, 2);
  content = content.replace(logoObjMatch[0], `const LOGO = ${newLogoJson};`);

  // Ensure footer .lg-img img has responsive max-width
  content = content.replace(
    /footer \.lg-img img\s*\{\s*height:\s*56px\s*\}/g,
    `footer .lg-img img {\n      height: 52px;\n      max-width: 100%;\n      width: auto;\n      object-fit: contain;\n    }`
  );

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated index.html! New size:', content.length);
}

// 3. Update eTechbank final.backup.html
function updateBackupHtml() {
  const filePath = path.resolve('eTechbank final.backup.html');
  let content = fs.readFileSync(filePath, 'utf8');

  // In backup html, LOGO has full, fullD, cmp, cmpD
  const logoObjMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (!logoObjMatch) throw new Error('LOGO object not found in eTechbank final.backup.html');

  const logoObj = JSON.parse(logoObjMatch[1]);
  logoObj.fullD = logoBase64;
  logoObj.heroD = logoBase64;

  const newLogoJson = JSON.stringify(logoObj, null, 2);
  content = content.replace(logoObjMatch[0], `const LOGO = ${newLogoJson};`);

  // Update logo function to use LOGO.heroD or LOGO.fullD
  content = content.replace(
    /if \(kind === 'hero'\) return `<span class="lg-img"><img src="\$\{LOGO\.fullD\}" alt="\$\{alt\}"><\/span>`;/g,
    `if (kind === 'hero') return \`<span class="lg-img"><img src="\${LOGO.heroD || LOGO.fullD}" alt="\${alt}"></span>\`;`
  );
  content = content.replace(
    /if \(kind === 'foot'\) return `<span class="lg-img"><img src="\$\{LOGO\.fullD\}" alt="\$\{alt\}"><\/span>`;/g,
    `if (kind === 'foot') return \`<span class="lg-img"><img src="\${LOGO.heroD || LOGO.fullD}" alt="\${alt}"></span>\`;`
  );

  // Responsive footer img
  content = content.replace(
    /footer \.lg-img img\s*\{\s*height:\s*56px\s*\}/g,
    `footer .lg-img img {\n      height: 52px;\n      max-width: 100%;\n      width: auto;\n      object-fit: contain;\n    }`
  );

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated eTechbank final.backup.html! New size:', content.length);
}

// 4. Update index_responsive.html
function updateIndexResponsiveHtml() {
  const filePath = path.resolve('index_responsive.html');
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  const logoObjMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (logoObjMatch) {
    const logoObj = JSON.parse(logoObjMatch[1]);
    logoObj.heroD = logoBase64;
    logoObj.fullD = logoBase64;
    content = content.replace(logoObjMatch[0], `const LOGO = ${JSON.stringify(logoObj, null, 2)};`);
  }

  content = content.replace(
    /footer \.lg-img img\s*\{\s*height:\s*56px\s*\}/g,
    `footer .lg-img img {\n      height: 52px;\n      max-width: 100%;\n      width: auto;\n      object-fit: contain;\n    }`
  );

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated index_responsive.html! New size:', content.length);
}

updateIndexHtml();
updateBackupHtml();
updateIndexResponsiveHtml();
console.log('All files updated successfully!');
