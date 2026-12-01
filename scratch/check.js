const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

console.log('prefers-color-scheme count:', (content.match(/prefers-color-scheme/gi) || []).length);
console.log('themeBtn count:', (content.match(/themeBtn/gi) || []).length);
console.log('has meta color-scheme:', content.includes('content="only light"'));
console.log('has logo-moi banner/footer:', content.includes('heroD') && content.includes("logo('hero')") && content.includes("logo('foot')"));
