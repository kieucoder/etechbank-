const fs = require('fs');
const path = require('path');

// 1. Read the transparent PNGs
const headerBuf = fs.readFileSync('scratch/transparent_header_logo.png');
const headerBase64 = 'data:image/png;base64,' + headerBuf.toString('base64');

const heroBuf = fs.readFileSync('scratch/transparent_hero_logo.png');
const heroBase64 = 'data:image/png;base64,' + heroBuf.toString('base64');

const footerBuf = fs.readFileSync('scratch/transparent_footer_logo.png');
const footerBase64 = 'data:image/png;base64,' + footerBuf.toString('base64');

console.log('Header logo base64 size:', headerBase64.length);
console.log('Hero logo base64 size:', heroBase64.length);
console.log('Footer logo base64 size:', footerBase64.length);

// Also write clean files to workspace
fs.writeFileSync('logo-header.png', headerBuf);
fs.writeFileSync('logo-hero.png', heroBuf);
fs.writeFileSync('logo-footer.png', footerBuf);
fs.writeFileSync('logo-banner-footer.png', heroBuf);
fs.writeFileSync('logo-moi.png', heroBuf);
console.log('Saved logo files to disk');

// 2. Define clean logo() function
const cleanLogoFunction = `const logo = (kind) => {
      const alt = 'eTechBank - Right People - Right Technology';
      if (kind === 'hero') return \`<span class="lg-img"><img src="\${LOGO.hero || LOGO.heroD}" alt="\${alt}"></span>\`;
      if (kind === 'foot') return \`<span class="lg-img"><img src="\${LOGO.foot || LOGO.heroD}" alt="\${alt}"></span>\`;
      return \`<span class="lg-img"><img class="lt" src="\${LOGO.full}" alt="\${alt}"><img class="dk" src="\${LOGO.fullD || LOGO.heroD}" alt="" aria-hidden="true"></span>\`;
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
  logoObj.full = headerBase64;
  logoObj.hero = heroBase64;
  logoObj.heroD = heroBase64;
  logoObj.foot = footerBase64;
  logoObj.fullD = heroBase64;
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
    `.hero h1 .lg-img img {\n      width: min(560px, 88vw);\n      height: auto;\n      max-height: 110px;\n      object-fit: contain;\n    }`
  );

  content = content.replace(
    /footer \.lg-img img\s*\{[^}]*\}/g,
    `footer .lg-img img {\n      height: 52px;\n      max-height: 58px;\n      max-width: 100%;\n      width: auto;\n      object-fit: contain;\n    }`
  );

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Successfully updated ${filename}! Size: ${content.length}`);
}

updateFile('index.html');
updateFile('eTechbank final.backup.html');
updateFile('index_responsive.html');
console.log('All files updated successfully!');
