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
            if (file.endsWith('.tsx')) results.push(file);
        }
    });
    return results;
}

const dirPathApp = "C:/Users/jeyac/OneDrive/Desktop/Balashankar/Project/frontend/src/app";
const dirPathComp = "C:/Users/jeyac/OneDrive/Desktop/Balashankar/Project/frontend/src/components";
const files = [...walk(dirPathApp), ...walk(dirPathComp)];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    // Replace literal backslash followed by ${ with just ${
    content = content.split('\\${').join('${');
    // Replace literal backslash followed by ` with just `
    content = content.split('\\`').join('`');

    if (original !== content) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Fixed', file);
    }
});
