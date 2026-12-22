const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const git = (...args) => execFileSync('git', args, {cwd:root, encoding:'utf8'}).trim();
const files = ['app/Views/layouts/KhungVanHanh.php', 'app/Views/Components/MenuVanHanh.php', 'public/js/ReceptionShell.js', '.agents/skills/pawnest-fe/SKILL.md', '.agents/skills/pawnest-integration/SKILL.md'];
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const database = Object.fromEntries(fs.readdirSync(path.join(root,'database')).filter(f=>fs.statSync(path.join(root,'database',f)).isFile()).map(f=>['database/'+f,hash('database/'+f)]));
const baseline = {branch:git('branch','--show-current'),head:git('rev-parse','HEAD'),status:git('status','--short'),database,files:Object.fromEntries(files.map(f=>[f,hash(f)]))};
fs.writeFileSync(path.join(__dirname,'baseline.json'),JSON.stringify(baseline,null,2)+'\n');
for (const file of files) {
    const target = path.join(__dirname,'before',file);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(path.join(root,file),target);
}
console.log('Captured pre-task status, shared files and database hashes.');
