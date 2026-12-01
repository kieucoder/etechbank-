const fs = require('fs');
const path = require('path');

const cleanFigmaCss = `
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
      display: block !important;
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
      display: block !important;
      width: min(696px, 90vw) !important;
      aspect-ratio: 696 / 137 !important;
      height: auto !important;
      flex-shrink: 0 !important;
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
      display: block !important;
      width: 100% !important;
      overflow: visible !important;
    }

    .lg-figma-footer {
      position: relative !important;
      display: block !important;
      width: 321.83px !important;
      max-width: 100% !important;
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
        width: 300px !important;
        max-width: 100% !important;
      }
    }

    @media (max-width: 768px) {
      .lg-figma-header {
        width: 196px !important;
      }
      .lg-figma-banner {
        width: min(360px, 86vw) !important;
      }
      .lg-figma-footer {
        width: min(280px, 86vw) !important;
        margin-inline: auto !important;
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
        width: min(250px, 84vw) !important;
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
        width: min(225px, 82vw) !important;
      }
    }
`;

function fixFile(filename) {
  const filePath = path.resolve(filename);
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Remove dead legacy .lg-combo blocks
  content = content.replace(/\/\*\s*Combo Logo:[\s\S]*?footer \.lg-text\s*\{[^}]*\}\s*/g, '');
  content = content.replace(/\/\*\s*Combo Logo trên Mobile[\s\S]*?footer \.lg-text\s*\{[^}]*\}\s*/g, '');

  // 2. Replace FIGMA EXACT LOGO LAYOUT block
  content = content.replace(/\/\*\s*=+\s*FIGMA EXACT LOGO LAYOUT[\s\S]*?(?=<\/style>)/g, cleanFigmaCss + '\n  ');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Fixed:', filename);
}

fixFile('index.html');
fixFile('index_responsive.html');
fixFile('eTechbank final.backup.html');
