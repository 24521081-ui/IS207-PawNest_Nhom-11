// Local UI demo only. Serves the existing PHP fixture shell, never the application/database.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const fixture = require('./fixture.cjs');
const workspace = path.resolve(__dirname, '../..');
const shell = execFileSync('C:/xampp/php/php.exe', [path.join(__dirname, 'render-fixture.php')], {encoding:'utf8'});
const bootstrap = `<script>window.addEventListener('load',function(){
    ReceptionAssignment.mount(document.getElementById('reception-assignment'),{
        snapshot:${JSON.stringify(fixture).replace(/</g,'\\u003c')},
        now:function(){return new Date('2026-12-20T11:05:00+07:00');}
    });
    document.getElementById('reception-clock').textContent='Demo UI · 11:05 · 20/12/2026';
    document.getElementById('staff-menu-toggle').addEventListener('click',function(){
        var collapsed=document.querySelector('.staff-shell').classList.toggle('is-collapsed');
        this.setAttribute('aria-expanded',String(!collapsed));
    });
});</script>`;
const html = shell.replace('</body>', bootstrap + '</body>');
const mime = {'.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.svg':'image/svg+xml'};
const server = http.createServer((req,res) => {
    let relative;
    try { relative=decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
    catch { res.writeHead(400); return res.end(); }
    res.setHeader('Cache-Control','no-store');
    if(relative === '/') { res.setHeader('Content-Type','text/html; charset=utf-8'); return res.end(html); }
    if(!/^\/(tainguyen|js)\//.test(relative)) {
        res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});
        return res.end('<p>Bản demo chỉ dành cho giao diện Phân công. <a href="/">Quay lại demo</a></p>');
    }
    const file = path.resolve(workspace,'public','.'+relative);
    if(!file.startsWith(path.join(workspace,'public')+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404); return res.end();
    }
    res.setHeader('Content-Type',mime[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
});
server.listen(Number(process.argv[2]) || 0,'127.0.0.1',()=>console.log(`DEMO_URL=http://127.0.0.1:${server.address().port}/`));
