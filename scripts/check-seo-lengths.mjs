import fs from 'fs';
import path from 'path';

function scanDir(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      files = files.concat(scanDir(full));
    } else if (item === 'index.html') {
      files.push(full);
    }
  }
  return files;
}

const files = scanDir('./dist');
console.log('Total HTML pages found:', files.length);

let tooLongTitles = [];
let tooLongDescs = [];
let tooShortDescs = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const titleMatch = content.match(/<title>([^<]*)<\/title>/i);
  const descMatch = content.match(/<meta\s+name="description"\s+content="([^"]*)"/i);

  const title = titleMatch ? titleMatch[1] : '';
  const desc = descMatch ? descMatch[1] : '';

  const relPath = path.relative('./dist', file).replace(/\\/g, '/');

  if (title.length > 60) {
    tooLongTitles.push({ relPath, len: title.length, title });
  }
  if (desc.length > 160) {
    tooLongDescs.push({ relPath, len: desc.length, desc });
  } else if (desc.length < 110 && desc.length > 0) {
    tooShortDescs.push({ relPath, len: desc.length, desc });
  }
}

console.log('Too long titles (>60):', tooLongTitles.length);
console.log('Too long descs (>160):', tooLongDescs.length);
console.log('Too short descs (<110):', tooShortDescs.length);

if (tooShortDescs.length > 0) {
  console.log('Too short descriptions:');
  tooShortDescs.forEach(d => console.log(`  ${d.relPath} (${d.len} chars): ${d.desc}`));
}
