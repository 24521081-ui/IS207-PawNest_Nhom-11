// Local, isolated visual review server. No application bootstrap or DB access.
const http = require('node:http');
const {createServer,html} = require('../vt02-calendar/local-server.cjs');
const fixture = require('./demo-data.cjs');
const fallback = createServer();
const script = `<script>
window.addEventListener('load',function(){
    ReceptionRoomMonitor.mount(document.getElementById('reception-rooms'),{
        snapshot:${JSON.stringify(fixture).replace(/</g,'\\u003c')},
        now:function(){return new Date('2026-12-20T11:05:00+07:00');}
    });
    window.updateReceptionClock=function(){
        const clock=document.getElementById('reception-clock');
        if(clock)clock.textContent='DEMO · 11:05 · 20/12/2026';
    };
    window.updateReceptionClock();
    document.title='DEMO — Phòng lưu trú | PawNest';
});
</script>`;
const demo = html('rooms').replace('</body>',script+'</body>');
const server = http.createServer((req,res)=>{
    const url=new URL(req.url,'http://127.0.0.1');
    if(url.pathname==='/'||url.pathname==='/rooms'||
        (url.pathname==='/index.php'&&url.searchParams.get('tab')==='rooms')){
        res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
        return res.end(demo);
    }
    fallback.emit('request',req,res);
});
server.listen(Number(process.argv[2])||0,'127.0.0.1',()=>{
    console.log(`ROOM_DEMO=http://127.0.0.1:${server.address().port}/`);
});
