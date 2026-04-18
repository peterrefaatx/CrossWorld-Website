const fs = require('fs');
const content = fs.readFileSync('index.bundle.js', 'utf8');

const urls = content.match(/https?:\/\/[^\s\'\"\`\\]+/g) || [];
console.log("URLs found:");
console.log(Array.from(new Set(urls)).filter(u => !u.includes('w3.org') && !u.includes('reactjs.org')));

const apis = content.match(/\/?api\/[^\s\'\"\`\\]+/g) || [];
console.log("\nAPI Paths found:");
console.log(Array.from(new Set(apis)));
