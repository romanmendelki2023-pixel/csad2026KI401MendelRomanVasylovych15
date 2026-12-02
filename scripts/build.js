const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const sourceDir = path.join(rootDir, 'src');
const outputDir = path.join(rootDir, 'dist');

fs.mkdirSync(outputDir, { recursive: true });

for (const file of ['hello.js', 'add.js']) {
  fs.copyFileSync(path.join(sourceDir, file), path.join(outputDir, file));
}
