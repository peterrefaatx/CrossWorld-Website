const fs = require('fs');

const path = require('path');

const dir = path.join(__dirname, 'src/pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace section class
  content = content.replace(
    /className="pt-40 pb-24 bg-primary relative overflow-hidden rounded-b-\[4rem\] shadow-2xl z-10"/g,
    'className="pt-40 pb-20 bg-primary relative overflow-hidden border-b-[6px] border-accent z-10"'
  );

  // Replace background elements
  content = content.replace(
    /<div className="absolute inset-0 bg-\[url\('\/grid-pattern-light\.svg'\)\] bg-\[length:32px_32px\] opacity-10" \/>\s*<div className="absolute top-0 right-0 w-\[600px\] h-\[600px\] bg-accent\/30 rounded-full blur-\[150px\] -translate-y-1\/2 translate-x-1\/4" \/>\s*<div className="absolute top-1\/4 right-\[10%\] w-96 h-96 bg-accent\/5 rounded-full blur-3xl" \/>\s*<div className="max-w-7xl mx-auto px-6 lg:px-12 relative">/g,
    `<div className="absolute inset-0 bg-[url('/grid-pattern-light.svg')] bg-[length:32px_32px] opacity-[0.03]" />\n        <div className="absolute inset-0 bg-gradient-to-l from-primary via-primary/95 to-primary/80 z-0" />\n        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">`
  );

  fs.writeFileSync(filePath, content);
  console.log(`Updated ${file}`);
});
