const fs = require('fs');
let content = fs.readFileSync('src/build.mjs', 'utf8');

const buildLogo = `const logo = (kind) => {
  const alt = 'eTechBank - Right People - Right Technology';
  if (kind === 'hero') {
    return \`<span class="lg-img"><img src="assets/logo-hero.png" alt="\${alt}"></span>\`;
  }
  if (kind === 'foot') {
    return \`<span class="lg-img"><img src="assets/logo-footer.png" alt="\${alt}"></span>\`;
  }
  return \`<span class="lg-img"><img class="lt" src="assets/logo-header.png" alt="\${alt}"><img class="dk" src="assets/logo-hero.png" alt="" aria-hidden="true"></span>\`;
};`;

content = content.replace(/const logo = \(kind\) =>\s*\{[\s\S]*?\};\s*(?=\/\/ ─── Card)/, buildLogo + '\n\n');
fs.writeFileSync('src/build.mjs', content, 'utf8');
console.log('Successfully updated src/build.mjs');
