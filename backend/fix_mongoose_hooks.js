const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.js')) {
        results.push(file);
      }
    }
  });
  return results;
}

const directories = [path.join(__dirname, 'models'), path.join(__dirname, 'models', 'plugins')];
const files = [];
walk(path.join(__dirname, 'models')).forEach(f => files.push(f));

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  
  if (content.includes('function(next)') || content.includes('function (next)')) {
    content = content.replace(/function\s*\(\s*next\s*\)/g, 'function()');
    content = content.replace(/next\(\);?/g, '');
    changed = true;
  }
  
  if (content.includes('function (next, docs)') || content.includes('function(next, docs)')) {
     content = content.replace(/function\s*\(\s*next\s*,\s*docs\s*\)/g, 'function(docs)');
     content = content.replace(/next\(\);?/g, '');
     changed = true;
  }
  
  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Fixed hooks in:', file);
  }
});
console.log('done.');
