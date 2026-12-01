const fs = require('fs');
const path = require('path');

// Phân tích CSS hiện tại trong dist/
const css = fs.readFileSync('d:/eTechbank final/dist/css/styles.css', 'utf8');
const html = fs.readFileSync('d:/eTechbank final/dist/index.html', 'utf8');

console.log('=== CSS Analysis ===');
console.log('Total CSS length:', css.length);
console.log('Has animation:', css.includes('@keyframes'));
console.log('Has transition:', css.includes('transition'));
console.log('Has backdrop-filter:', css.includes('backdrop-filter'));
console.log('Has hover:', css.includes(':hover'));
console.log('Has position:sticky in CSS:', css.includes('position: sticky') || css.includes('position:sticky'));

console.log('\n=== Inline <style> in index.html ===');
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
if (styleMatch) console.log(styleMatch[1]);

console.log('\n=== Fonts check ===');
console.log('Google Fonts link:', html.includes('fonts.googleapis.com'));
console.log('Be Vietnam Pro:', html.includes('Be Vietnam Pro'));

// Check for CSS selectors that disable transitions/animations
const disabling = [];
css.split('\n').forEach((l, i) => {
  if (l.includes('transition: none') || l.includes('animation: none') || l.includes('transition:none')) {
    disabling.push(`L${i+1}: ${l.trim()}`);
  }
});
console.log('\n=== CSS lines disabling animation ===');
console.log(disabling.length ? disabling : 'None found in styles.css');

// Check inline styles in index.html for disabling
html.split('\n').forEach((l, i) => {
  if (l.includes('transition: none') || l.includes('animation: none')) {
    console.log(`HTML L${i+1}: ${l.trim()}`);
  }
});
