const fs = require('fs');
const path = require('path');

const directoryPath = 'c:/Users/Michel/Desktop/CrossWorld/CrossWorld Website/src/pages/admin';

const filesToProcess = [
  'Dashboard.jsx',
  'Articles.jsx',
  'AdminSettings.jsx',
  'Submissions.jsx',
  'Testimonials.jsx',
  'Login.jsx',
  'AdminLayout.jsx'
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Replacements mapping
  content = content.replace(/bg-white/g, 'bg-card text-card-foreground');
  content = content.replace(/text-\[\#1c1c1e\]\/60/g, 'text-card-foreground/60');
  content = content.replace(/text-\[\#1c1c1e\]/g, 'text-card-foreground');
  content = content.replace(/border-gray-100\/80/g, 'border-border');
  content = content.replace(/border-gray-50/g, 'border-border');
  content = content.replace(/border-gray-100/g, 'border-border');
  content = content.replace(/border-gray-200/g, 'border-border');
  content = content.replace(/bg-gray-50/g, 'bg-muted');
  content = content.replace(/bg-gray-100/g, 'bg-muted/80');
  content = content.replace(/text-gray-400/g, 'text-muted-foreground');
  content = content.replace(/text-gray-300/g, 'text-muted-foreground/80');
  content = content.replace(/text-gray-200/g, 'text-muted-foreground/60');
  content = content.replace(/text-gray-500/g, 'text-muted-foreground');
  content = content.replace(/text-gray-600/g, 'text-card-foreground');
  content = content.replace(/text-gray-700/g, 'text-card-foreground');
  
  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${path.basename(filePath)}`);
  }
}

filesToProcess.forEach(file => {
  const filePath = path.join(directoryPath, file);
  if (fs.existsSync(filePath)) {
    processFile(filePath);
  } else {
    console.log(`File not found: ${file}`);
  }
});
