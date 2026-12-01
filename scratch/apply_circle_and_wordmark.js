const fs = require('fs');
const path = require('path');

// 1. Read circle logo files
const headerCircleBuf = fs.readFileSync('logo-tròn-header.png');
const headerCircleBase64 = 'data:image/png;base64,' + headerCircleBuf.toString('base64');

const footerBannerCircleBuf = fs.readFileSync('logo-tròn-footer-banner.png');
const footerBannerCircleBase64 = 'data:image/png;base64,' + footerBannerCircleBuf.toString('base64');

console.log('header circle base64 length:', headerCircleBase64.length);
console.log('footer/banner circle base64 length:', footerBannerCircleBase64.length);

// 2. Define the new logo() JS function
const newLogoFunction = `const logo = (kind) => {
      const alt = 'eTechBank - Right People - Right Technology';
      const cLight = LOGO.circleLight || 'logo-tròn-header.png';
      const cDark = LOGO.circleDark || 'logo-tròn-footer-banner.png';
      if (kind === 'hero') {
        return \`<span class="lg-img lg-combo"><img class="lg-circle" src="\${cDark}" alt="" aria-hidden="true"><img class="lg-text" src="\${LOGO.heroD || LOGO.fullD}" alt="\${alt}"></span>\`;
      }
      if (kind === 'foot') {
        return \`<span class="lg-img lg-combo"><img class="lg-circle" src="\${cDark}" alt="" aria-hidden="true"><img class="lg-text" src="\${LOGO.heroD || LOGO.fullD}" alt="\${alt}"></span>\`;
      }
      return \`<span class="lg-img lg-combo"><img class="lg-circle" src="\${cLight}" alt="" aria-hidden="true"><img class="lg-text lt" src="\${LOGO.full}" alt="\${alt}"><img class="lg-text dk" src="\${LOGO.fullD}" alt="" aria-hidden="true"></span>\`;
    };`;

// 3. Define the CSS rules for .lg-combo, .lg-circle, .lg-text
const comboLogoCss = `
    /* Combo Logo: [Logo Tròn] -> [Logo Dòng Chữ] */
    .lg-combo {
      display: inline-flex;
      align-items: center;
      flex-wrap: nowrap;
      text-decoration: none;
    }

    .lg-combo .lg-circle {
      display: block;
      object-fit: contain;
      flex-shrink: 0;
    }

    .lg-combo .lg-text {
      display: block;
      object-fit: contain;
      height: auto;
    }

    /* Header Logo */
    .logo .lg-combo {
      gap: 10px;
    }

    .logo .lg-circle {
      height: 38px;
      width: 38px;
    }

    .logo .lg-text {
      height: 34px;
      width: auto;
    }

    /* Hero Banner Logo */
    .hero h1 .lg-combo {
      justify-content: center;
      gap: clamp(14px, 2.8vw, 24px);
      max-width: 100%;
    }

    .hero h1 .lg-circle {
      height: clamp(52px, 9vw, 92px);
      width: clamp(52px, 9vw, 92px);
    }

    .hero h1 .lg-text {
      height: clamp(48px, 8.5vw, 86px);
      width: auto;
      max-width: min(560px, 72vw);
    }

    /* Footer Logo */
    footer .lg-combo {
      gap: 12px;
      max-width: 100%;
    }

    footer .lg-circle {
      height: 48px;
      width: 48px;
    }

    footer .lg-text {
      height: 44px;
      width: auto;
      max-width: min(320px, 75vw);
    }
`;

const comboLogoMobileCss = `
      /* Combo Logo trên Mobile (<= 768px) */
      .logo {
        max-width: 220px !important;
      }

      .logo .lg-combo {
        gap: 8px !important;
      }

      .logo .lg-circle {
        height: 32px !important;
        width: 32px !important;
      }

      .logo .lg-text {
        height: 28px !important;
      }

      .hero h1 .lg-combo {
        gap: 10px !important;
      }

      .hero h1 .lg-circle {
        height: clamp(38px, 10vw, 56px) !important;
        width: clamp(38px, 10vw, 56px) !important;
      }

      .hero h1 .lg-text {
        height: clamp(34px, 9vw, 50px) !important;
        max-width: 70vw !important;
      }

      footer .lg-combo {
        justify-content: center !important;
        gap: 10px !important;
      }

      footer .lg-circle {
        height: 40px !important;
        width: 40px !important;
      }

      footer .lg-text {
        height: 38px !important;
        max-width: min(250px, 68vw) !important;
      }
`;

const comboLogoSmallMobileCss = `
      .logo {
        max-width: 180px !important;
      }

      .logo .lg-circle {
        height: 26px !important;
        width: 26px !important;
      }

      .logo .lg-text {
        height: 23px !important;
      }
`;

function processFile(filename) {
  const filePath = path.resolve(filename);
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Update LOGO object
  const logoMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (!logoMatch) {
    console.error('LOGO object not found in ' + filename);
    return;
  }
  const logoObj = JSON.parse(logoMatch[1]);
  logoObj.circleLight = headerCircleBase64;
  logoObj.circleDark = footerBannerCircleBase64;

  content = content.replace(logoMatch[0], `const LOGO = ${JSON.stringify(logoObj, null, 2)};`);

  // 2. Update logo() function
  content = content.replace(
    /const logo = \(kind\) =>\s*\{[\s\S]*?\};\s*(?=const P =|const MENU =|\/\*)/,
    newLogoFunction + '\n    '
  );

  // 3. Inject combo logo CSS before </style> or in appropriate places
  if (!content.includes('.lg-combo')) {
    // Add comboLogoCss before the first closing of media query or near .lg-img
    content = content.replace(
      /\.lg-img\s*\{[\s\S]*?\}/,
      `$& \n${comboLogoCss}`
    );

    // Add mobile overrides inside @media (max-width: 768px)
    if (content.includes('@media (max-width: 768px)')) {
      content = content.replace(
        /@media\s*\(max-width:\s*768px\)\s*\{/,
        `@media (max-width: 768px) {\n${comboLogoMobileCss}`
      );
    }

    // Add small mobile overrides inside @media (max-width: 480px)
    if (content.includes('@media (max-width: 480px)')) {
      content = content.replace(
        /@media\s*\(max-width:\s*480px\)\s*\{/,
        `@media (max-width: 480px) {\n${comboLogoSmallMobileCss}`
      );
    }
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Successfully updated ${filename}! Size: ${content.length}`);
}

processFile('index.html');
processFile('eTechbank final.backup.html');
processFile('index_responsive.html');
console.log('All files processed!');
