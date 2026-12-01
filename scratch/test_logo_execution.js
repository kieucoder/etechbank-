const fs = require('fs');

function testLogoExecution(filename) {
  console.log('=== Testing ' + filename + ' ===');
  const content = fs.readFileSync(filename, 'utf8');

  // Verify JS syntax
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
  }

  // Extract LOGO and logo function and test calls
  const logoMatch = content.match(/const LOGO = ({[\s\S]*?});/);
  const logoFnMatch = content.match(/const logo = \(kind\) =>\s*\{[\s\S]*?\};/);

  if (logoMatch && logoFnMatch) {
    const fn = new Function(`
      const LOGO = ${logoMatch[1]};
      ${logoFnMatch[0]}
      return {
        hdr: logo(),
        hero: logo('hero'),
        foot: logo('foot')
      };
    `);
    const res = fn();
    console.log('Header logo output:');
    console.log(res.hdr.replace(/data:image\/png;base64,[^"]+/g, '[DATA_URI]'));
    console.log('Hero logo output:');
    console.log(res.hero.replace(/data:image\/png;base64,[^"]+/g, '[DATA_URI]'));
    console.log('Footer logo output:');
    console.log(res.foot.replace(/data:image\/png;base64,[^"]+/g, '[DATA_URI]'));
  } else {
    console.error('Could not extract LOGO or logo()');
  }
}

testLogoExecution('index.html');
testLogoExecution('eTechbank final.backup.html');
testLogoExecution('index_responsive.html');
