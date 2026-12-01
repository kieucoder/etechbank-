const fs = require('fs');
const path = require('path');

// 1. Load the 4 PRISTINE, UNTOUCHED original PNG assets
const bakContent = fs.readFileSync('index.html.bak', 'utf8');
const bakLogoMatch = bakContent.match(/const LOGO = ({[\s\S]*?});/);
if (!bakLogoMatch) throw new Error('Could not find LOGO in index.html.bak');
const bakLogoObj = JSON.parse(bakLogoMatch[1]);
const hdrTextBase64 = bakLogoObj.full; // 1024x149 pristine original transparent header wordmark

const hdrCircleBuf = fs.readFileSync('logo-tròn-header.png'); // 2001x2001 pristine original
const hdrCircleBase64 = 'data:image/png;base64,' + hdrCircleBuf.toString('base64');

const darkCircleBuf = fs.readFileSync('logo-tròn-footer-banner.png'); // 1279x1230 pristine original
const darkCircleBase64 = 'data:image/png;base64,' + darkCircleBuf.toString('base64');

const darkTextBuf = fs.readFileSync('logo-moi.original.png'); // 2170x725 pristine original
const darkTextBase64 = 'data:image/png;base64,' + darkTextBuf.toString('base64');

// Restore logo-moi.png to pristine original as well
fs.copyFileSync('logo-moi.original.png', 'logo-moi.png');

console.log('Loaded pristine PNG assets:');
console.log(' - hdrCircle (logo-tròn-header.png):', hdrCircleBuf.length, 'bytes');
console.log(' - hdrText (original LOGO.full):', Buffer.from(hdrTextBase64.replace(/^data:image\/png;base64,/, ''), 'base64').length, 'bytes');
console.log(' - darkCircle (logo-tròn-footer-banner.png):', darkCircleBuf.length, 'bytes');
console.log(' - darkText (logo-moi.original.png):', darkTextBuf.length, 'bytes');

const newLogoObj = {
  hdrCircle: hdrCircleBase64,
  hdrText: hdrTextBase64,
  darkCircle: darkCircleBase64,
  darkText: darkTextBase64
};

const newLogoFn = `const logo = (kind) => {
      const alt = 'eTechBank - Right People - Right Technology';
      if (kind === 'hero') {
        return \`<span class="lg-img lg-figma-banner"><img class="lg-hero-text" src="\${LOGO.darkText}" alt="\${alt}"><img class="lg-hero-circle" src="\${LOGO.darkCircle}" alt="" aria-hidden="true"></span>\`;
      }
      if (kind === 'foot') {
        return \`<span class="lg-img lg-figma-footer"><img class="lg-foot-circle" src="\${LOGO.darkCircle}" alt="" aria-hidden="true"><img class="lg-foot-text" src="\${LOGO.darkText}" alt="\${alt}"></span>\`;
      }
      return \`<span class="lg-img lg-figma-header"><img class="lg-hdr-circle" src="\${LOGO.hdrCircle}" alt="" aria-hidden="true"><img class="lg-hdr-text" src="\${LOGO.hdrText}" alt="\${alt}"></span>\`;
    };`;

// Exact Figma specs converted to responsive percentages inside exact aspect-ratio containers
const figmaLogoCss = `
    /* ==========================================================================
       FIGMA EXACT LOGO LAYOUT (HEADER, BANNER, FOOTER — ALL PAGES)
       - logo-header: 237px x 35px
           circle: 35x35 @ (0, 0)         | text: 196x29 @ (41, 6)
       - logo-footer: 321.83px x 72px
           circle: 62x60 @ (0, 12)        | text: 291x97.22 @ (31, -7)
       - logo-banner: 696px x 137px
           circle: 122.73x118.03 @ (13.68, 18.93) | text: 693.57x231.85 @ (75.11, -38.54)
       ========================================================================== */
    .logo {
      max-width: none !important;
      overflow: visible !important;
    }

    /* 1. LOGO HEADER (237 x 35) */
    .lg-figma-header {
      position: relative !important;
      display: inline-block !important;
      width: 237px !important;
      aspect-ratio: 237 / 35 !important;
      height: auto !important;
      flex-shrink: 0 !important;
      overflow: visible !important;
    }

    .lg-figma-header .lg-hdr-circle {
      position: absolute !important;
      left: 0% !important;
      top: 0% !important;
      width: 14.7679% !important;    /* 35 / 237 */
      height: 100% !important;       /* 35 / 35 */
      max-width: none !important;
      max-height: none !important;
      object-fit: contain !important;
      display: block !important;
      z-index: 2;
      pointer-events: none;
    }

    .lg-figma-header .lg-hdr-text {
      position: absolute !important;
      left: 17.2996% !important;     /* 41 / 237 */
      top: 17.1429% !important;      /* 6 / 35 */
      width: 82.7004% !important;    /* 196 / 237 */
      height: 82.8571% !important;   /* 29 / 35 */
      max-width: none !important;
      max-height: none !important;
      object-fit: contain !important;
      display: block !important;
      z-index: 1;
      pointer-events: none;
    }

    /* 2. LOGO BANNER (696 x 137) */
    .hero {
      overflow: hidden !important;
    }

    .hero h1 {
      overflow: visible !important;
    }

    .lg-figma-banner {
      position: relative !important;
      display: inline-block !important;
      width: min(696px, 90vw) !important;
      aspect-ratio: 696 / 137 !important;
      height: auto !important;
      overflow: visible !important;
    }

    .lg-figma-banner .lg-hero-circle {
      position: absolute !important;
      left: 1.9655% !important;      /* 13.68 / 696 */
      top: 13.8175% !important;      /* 18.93 / 137 */
      width: 17.6336% !important;    /* 122.73 / 696 */
      height: 86.1533% !important;   /* 118.03 / 137 */
      max-width: none !important;
      max-height: none !important;
      object-fit: contain !important;
      display: block !important;
      z-index: 2;
      pointer-events: none;
    }

    .lg-figma-banner .lg-hero-text {
      position: absolute !important;
      left: 10.7917% !important;     /* 75.11 / 696 */
      top: -28.1314% !important;     /* -38.54 / 137 */
      width: 99.6509% !important;    /* 693.57 / 696 */
      height: 169.2336% !important;  /* 231.85 / 137 */
      max-width: none !important;
      max-height: none !important;
      object-fit: contain !important;
      display: block !important;
      z-index: 1;
      pointer-events: none;
    }

    /* 3. LOGO FOOTER (321.83 x 72) */
    footer {
      overflow: hidden !important;
    }

    #ftLogo {
      display: inline-flex;
      align-items: center;
      overflow: visible;
    }

    .lg-figma-footer {
      position: relative !important;
      display: inline-block !important;
      width: min(321.83px, 100%) !important;
      aspect-ratio: 321.83 / 72 !important;
      height: auto !important;
      overflow: visible !important;
    }

    .lg-figma-footer .lg-foot-circle {
      position: absolute !important;
      left: 0% !important;
      top: 16.6667% !important;      /* 12 / 72 */
      width: 19.2648% !important;    /* 62 / 321.83 */
      height: 83.3333% !important;   /* 60 / 72 */
      max-width: none !important;
      max-height: none !important;
      object-fit: contain !important;
      display: block !important;
      z-index: 2;
      pointer-events: none;
    }

    .lg-figma-footer .lg-foot-text {
      position: absolute !important;
      left: 9.6324% !important;      /* 31 / 321.83 */
      top: -9.7222% !important;      /* -7 / 72 */
      width: 90.4204% !important;    /* 291 / 321.83 */
      height: 135.0278% !important;  /* 97.22 / 72 */
      max-width: none !important;
      max-height: none !important;
      object-fit: contain !important;
      display: block !important;
      z-index: 1;
      pointer-events: none;
    }

    /* Responsive scaling preserving exact Figma ratios */
    @media (max-width: 1024px) {
      .lg-figma-header {
        width: 220px !important;
      }
      .lg-figma-banner {
        width: min(620px, 88vw) !important;
      }
      .lg-figma-footer {
        width: min(300px, 100%) !important;
      }
    }

    @media (max-width: 768px) {
      .lg-figma-header {
        width: 196px !important;
      }
      .lg-figma-banner {
        width: min(360px, 86vw) !important;
      }
      #ftLogo {
        display: flex !important;
        justify-content: center !important;
      }
      .lg-figma-footer {
        width: min(275px, 84vw) !important;
      }
    }

    @media (max-width: 480px) {
      .lg-figma-header {
        width: 168px !important;
      }
      .lg-figma-banner {
        width: min(320px, 86vw) !important;
      }
      .lg-figma-footer {
        width: min(245px, 82vw) !important;
      }
    }

    @media (max-width: 360px) {
      .lg-figma-header {
        width: 148px !important;
      }
      .lg-figma-banner {
        width: min(275px, 84vw) !important;
      }
      .lg-figma-footer {
        width: min(220px, 80vw) !important;
      }
    }
`;

function updateHtmlFile(filename) {
  const filePath = path.resolve(filename);
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Replace LOGO object
  const logoMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (!logoMatch) throw new Error('LOGO object not found in ' + filename);
  content = content.replace(logoMatch[0], `const LOGO = ${JSON.stringify(newLogoObj)};`);

  // 2. Replace logo() function
  const fnMatch = content.match(/const logo = \(kind\) =>\s*\{[\s\S]*?\};/);
  if (!fnMatch) throw new Error('logo() function not found in ' + filename);
  content = content.replace(fnMatch[0], newLogoFn);

  // 3. Remove any previous FIGMA EXACT LOGO LAYOUT block if re-running
  content = content.replace(/\/\*\s*=+\s*FIGMA EXACT LOGO LAYOUT[\s\S]*?(?=<\/style>)/g, '');

  // 4. Inject figmaLogoCss right before the LAST </style> in <head> (or the main </style>)
  const lastStyleClose = content.lastIndexOf('</style>');
  if (lastStyleClose === -1) throw new Error('</style> not found in ' + filename);
  content = content.slice(0, lastStyleClose) + '\n' + figmaLogoCss + '\n  ' + content.slice(lastStyleClose);

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${filename} -> ${(content.length / 1024).toFixed(1)} KB`);
}

updateHtmlFile('index.html');
updateHtmlFile('index_responsive.html');
updateHtmlFile('eTechbank final.backup.html');
console.log('All HTML files updated with exact Figma logo specs!');
