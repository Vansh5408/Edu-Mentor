const fs = require('fs');
const path = require('path');

function checkImports(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      checkImports(full);
    } else if (full.endsWith('.js')) {
      const content = fs.readFileSync(full, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, i) => {
        if (line.includes('require(')) {
          const match = line.match(/require\(['"]([^'"]+)['"]\)/);
          if (match) {
            const reqPath = match[1];
            if (reqPath.startsWith('.')) {
              try {
                require.resolve(reqPath, { paths: [path.dirname(full)] });
              } catch (e) {
                console.log('Broken import in ' + full + ':' + (i+1) + ' -> ' + reqPath);
              }
            }
          }
        }
      });
    }
  }
}

checkImports(path.join(__dirname, 'controllers'));
checkImports(path.join(__dirname, 'services'));
checkImports(path.join(__dirname, 'routes'));
checkImports(path.join(__dirname, 'middlewares'));
console.log('Done checking imports.');
