const fs = require('fs');
const path = require('path');
const strip = require('strip-comments');

const rootDir = __dirname;
const excludeDirs = ['.git', 'node_modules', 'backups', '.husky', 'docker', 'docs', 'kubernetes', 'monitoring', 'nginx', 'performance', 'dist', 'build', '.next', 'coverage'];
const includeExts = ['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'];

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            if (!excludeDirs.includes(file)) {
                processDir(fullPath);
            }
        } else if (stat.isFile()) {
            const ext = path.extname(file);
            if (includeExts.includes(ext)) {
                try {
                    const content = fs.readFileSync(fullPath, 'utf8');
                    
                    const stripped = strip(content);
                    
                    if (content !== stripped) {
                        fs.writeFileSync(fullPath, stripped, 'utf8');
                        console.log(`Stripped comments from: ${fullPath}`);
                    }
                } catch(e) {
                    console.error(`Error processing ${fullPath}:`, e.message);
                }
            }
        }
    }
}

console.log('Starting to strip comments...');
processDir(rootDir);
console.log('Done.');
