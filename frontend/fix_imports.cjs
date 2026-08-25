const fs = require('fs');
const path = require('path');

function getRelativePath(fromPath, toPath) {
  let relPath = path.relative(path.dirname(fromPath), toPath).replace(/\\/g, '/');
  if (!relPath.startsWith('.')) {
    relPath = './' + relPath;
  }
  
  if (relPath.endsWith('.js')) {
    relPath = relPath.slice(0, -3);
  }
  return relPath;
}

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(filePath));
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      results.push(filePath);
    }
  });
  return results;
}

const srcDir = path.join(__dirname, 'src');
const files = walk(srcDir);
const targetApiFile = path.join(srcDir, 'services', 'apiClient.js');

files.forEach((file) => {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  
  
  
  const apiImportRegex = /import\s+api\s+from\s+['"](.*?)['"];/g;
  content = content.replace(apiImportRegex, (match, p1) => {
    if (p1.endsWith('/api') || p1.endsWith('/apiClient')) {
      const rel = getRelativePath(file, targetApiFile);
      changed = true;
      return `import api from "${rel}";`;
    }
    return match;
  });

  // Also fix import { useAuth } from "./AuthContext" in SecurityContext.jsx
  if (file.endsWith('SecurityContext.jsx')) {
    if (content.includes('from "./AuthContext"')) {
      content = content.replace('from "./AuthContext"', 'from "../contexts/AuthContext"');
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
console.log('Done');
