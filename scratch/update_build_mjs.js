const fs = require('fs');
let content = fs.readFileSync('src/build.mjs', 'utf8');

const newBuildLogo = `const logo = (kind) => {
  const alt = 'eTechBank - Right People - Right Technology';
  if (kind === 'hero' || kind === 'foot') {
    return \`<span class="lg-img lg-combo"><img class="lg-circle" src="assets/logo-tròn-footer-banner.png" alt="" aria-hidden="true"><img class="lg-text" src="assets/logo-dark.png" alt="\${alt}"></span>\`;
  }
  return \`<span class="lg-img lg-combo"><img class="lg-circle" src="assets/logo-tròn-header.png" alt="" aria-hidden="true"><img class="lg-text lt" src="assets/logo-light.png" alt="\${alt}"><img class="lg-text dk" src="assets/logo-dark.png" alt="" aria-hidden="true"></span>\`;
};`;

content = content.replace(/const logo = \(kind\) =>\s*\{[\s\S]*?\};\s*(?=\/\/ ─── Card)/, newBuildLogo + '\n\n');
fs.writeFileSync('src/build.mjs', content, 'utf8');
console.log('Successfully updated src/build.mjs');
