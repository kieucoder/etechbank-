const fs = require('fs');
const path = require('path');

// 1. Read the composite logos
const darkLogoBuf = fs.readFileSync('scratch/composite_dark_logo.png');
const darkLogoBase64 = 'data:image/png;base64,' + darkLogoBuf.toString('base64');

const lightLogoBuf = fs.readFileSync('scratch/composite_light_logo.png');
const lightLogoBase64 = 'data:image/png;base64,' + lightLogoBuf.toString('base64');

// Also save to disk files
fs.writeFileSync('logo-banner-footer.png', darkLogoBuf);
fs.writeFileSync('logo-moi.png', darkLogoBuf);
fs.writeFileSync('logo-header.png', lightLogoBuf);
console.log('Saved logo-banner-footer.png, logo-moi.png, logo-header.png');

// 2. Clean logo() function
const cleanLogoFunction = `const logo = (kind) => {
      const alt = 'eTechBank - Right People - Right Technology';
      if (kind === 'hero') return \`<span class="lg-img"><img src="\${LOGO.heroD}" alt="\${alt}"></span>\`;
      if (kind === 'foot') return \`<span class="lg-img"><img src="\${LOGO.heroD}" alt="\${alt}"></span>\`;
      return \`<span class="lg-img"><img class="lt" src="\${LOGO.full}" alt="\${alt}"><img class="dk" src="\${LOGO.fullD}" alt="" aria-hidden="true"></span>\`;
    };`;

function updateFile(filename) {
  const filePath = path.resolve(filename);
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace LOGO object
  const logoMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (!logoMatch) {
    console.error('LOGO object not found in ' + filename);
    return;
  }
  const logoObj = JSON.parse(logoMatch[1]);
  logoObj.full = lightLogoBase64;
  logoObj.heroD = darkLogoBase64;
  logoObj.fullD = darkLogoBase64;
  delete logoObj.circleLight;
  delete logoObj.circleDark;

  content = content.replace(logoMatch[0], `const LOGO = ${JSON.stringify(logoObj, null, 2)};`);

  // Replace logo() function
  content = content.replace(
    /const logo = \(kind\) =>\s*\{[\s\S]*?\};\s*(?=const P =|const MENU =|\/\*)/,
    cleanLogoFunction + '\n    '
  );

  // Update CSS for .hero h1 .lg-img img and footer .lg-img img
  content = content.replace(
    /\.hero h1 \.lg-img img\s*\{[^}]*\}/g,
    `.hero h1 .lg-img img {\n      width: min(650px, 88vw);\n      height: auto;\n      max-height: 96px;\n      object-fit: contain;\n    }`
  );

  content = content.replace(
    /footer \.lg-img img\s*\{[^}]*\}/g,
    `footer .lg-img img {\n      height: 48px;\n      max-height: 54px;\n      max-width: 100%;\n      width: auto;\n      object-fit: contain;\n    }`
  );

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Successfully updated ${filename}! Size: ${content.length}`);
}

updateFile('index.html');
updateFile('eTechbank final.backup.html');
updateFile('index_responsive.html');
console.log('All files updated successfully!');
