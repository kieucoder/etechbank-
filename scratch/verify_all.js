const fs = require('fs');

function verifyFile(filePath) {
  console.log('=== Verifying ' + filePath + ' ===');
  const content = fs.readFileSync(filePath, 'utf8');

  // Check script syntax
  const scriptMatches = content.match(/<script>([\s\S]*?)<\/script>/g);
  if (scriptMatches) {
    scriptMatches.forEach((sm, i) => {
      const code = sm.replace(/<\/?script>/g, '');
      try {
        new Function(code);
        console.log(`Script ${i + 1} syntax: VALID`);
      } catch (err) {
        console.error(`Script ${i + 1} syntax ERROR:`, err.message);
      }
    });
  } else {
    console.error('No script tags found');
  }

  // Check LOGO keys and lengths
  const logoMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  if (logoMatch) {
    const obj = JSON.parse(logoMatch[1]);
    console.log('LOGO keys:', Object.keys(obj));
    console.log('heroD length:', obj.heroD ? obj.heroD.length : 'none');
    console.log('fullD length:', obj.fullD ? obj.fullD.length : 'none');
  } else {
    console.error('LOGO object not found');
  }

  // Check calls
  console.log('Has logo(hero):', content.includes("logo('hero')"));
  console.log('Has logo(foot):', content.includes("logo('foot')"));
}

verifyFile('index.html');
verifyFile('eTechbank final.backup.html');
verifyFile('index_responsive.html');
