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

const modelsDir = path.join(__dirname, 'models');
const files = walk(modelsDir);

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  
  
  const regex = /module\.exports\s*=\s*mongoose\.model\(['"]([^'"]+)['"]\s*,\s*([^)]+)\);/g;
  
  let changed = false;
  content = content.replace(regex, (match, modelName, schemaVar) => {
    
    
    
    changed = true;
    return `module.exports = mongoose.models.${modelName} || mongoose.model('${modelName}', ${schemaVar});`;
  });

  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Fixed:', file);
  }
});
console.log('Finished fixing models.');
