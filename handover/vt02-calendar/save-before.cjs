const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
for (const mode of ['calendar','overview']) {
    const html = execFileSync('C:/xampp/php/php.exe',[path.join(__dirname,'render-fixture.php'),mode],{encoding:'utf8'});
    fs.writeFileSync(path.join(__dirname,`before-${mode}.html`),html);
}
console.log('Saved actual pre-change PHP shell HTML for Calendar and Overview (QA environment).');
