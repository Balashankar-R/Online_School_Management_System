const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = dir + '/' + file;
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.tsx')) results.push(file);
        }
    });
    return results;
}

const dirPath = "C:/Users/jeyac/OneDrive/Desktop/Balashankar/Project/frontend/src/app/(dashboard)";
const files = walk(dirPath);

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    // Replace {\` with {`
    content = content.replace(/\\{\\\`/g, '{`');
    // Replace \`} with `}
    content = content.replace(/\\`\\}/g, '`}');
    // Replace \${ with ${
    content = content.replace(/\\\$\\{/g, '${');
    // Replace \` with ` generally
    content = content.replace(/\\`/g, '`');

    if (original !== content) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Fixed', file);
    }
});
