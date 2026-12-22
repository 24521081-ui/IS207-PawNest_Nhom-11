'use strict';
function createCareWeek(root, request) {
    // Dùng ngày Việt Nam cho lịch, tính khoảng cách theo ngày UTC để tránh lệch múi giờ máy.
    const localTime = () => new Date(Date.now() + 7 * 3600000).toISOString();
    const today = () => localTime().slice(0, 10);
    const shift = (day, n) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
    const monday = day => shift(day, -((new Date(day).getUTCDay() + 6) % 7));
    const range = n => Array.from({length:n}, (_, i) => i);
    const short = day => day.slice(8) + '/' + day.slice(5,7);
    const names = ['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ nhật'];
    let chosen = today();
    let jobs = [], revision = 0;

    function jobAttrs(job) {
        const {Loai,Ten,Thu_Cung,Tu,Den,Trang_Thai,id} = job;
        const label = [Loai,Thu_Cung,Ten,P.serviceTime(Tu)+' – '+P.serviceTime(Den),Trang_Thai].join(' · ');
        return `data-service-id="${esc(id)}" aria-label="${esc(label)}"`;
    }

    function updateClock() {
        const now = localTime();
        const day = now.slice(0,10);
        root.querySelectorAll('[data-cw-day]').forEach(el=>{
            el.classList.toggle('cw-now',el.dataset.cwDay===day);
        });
        const line = root.querySelector('.cw-now .cw-line');
        if (line) line.style.top = (+now.slice(11,13)*60 + +now.slice(14,16))/1440*100+'%';
    }
    setInterval(updateClock, 30000);

    function dayColumn(day, timed) {
        const minutes = stamp => stamp.slice(0,10)<day ? 0 : stamp.slice(0,10)>day ? 1440 :
            Number(stamp.slice(11,13))*60 + Number(stamp.slice(14,16));
        const events = timed.map(job=>({job,from:minutes(job.Tu),to:minutes(job.Den)}))
            .filter(e=>e.from<e.to).sort((a,b)=>a.from-b.from || a.to-b.to);
        // Chỉ chia cột cho các việc thực sự trùng giờ.
        let lanes = [], group;
        for (const event of events) {
            if (lanes.every(end=>end<=event.from)) {
                lanes = [];
                group = {width:0};
            }
            const free = lanes.findIndex(end=>end<=event.from);
            event.lane = free<0 ? lanes.length : free;
            lanes[event.lane] = event.to;
            group.width = lanes.length;
            event.group = group;
        }
        const cards = events.map(({job,from,to,lane,group})=>{
            const {Tu,Den,Ten,Thu_Cung,Trang_Thai} = job;
            const hours = Tu.slice(11,16)+'–'+Den.slice(11,16);
            const tone = Trang_Thai==='Hoàn Thành' ? 'cw-done' : '';
            return `<button type="button" class="cw-job ${tone}" ${jobAttrs(job)}
                style="top:${from/1440*100}%;height:${(to-from)/1440*100}%;left:${100*lane/group.width}%;width:${100/group.width}%">
                <span><b>${esc(Thu_Cung)}</b> · ${esc(Ten)}</span>
                <span>${esc(hours)}</span><span>${esc(Trang_Thai)}</span></button>`;
        });
        return {
            width: Math.max(1,...events.map(e=>e.group.width))*112,
            html: `<div class="cw-column" data-cw-day="${day}">${cards.join('')}<i class="cw-line"></i></div>`
        };
    }

    function draw(quiet) {
        const grid = root.querySelector('.cw-scroll');
        const days = range(7).map(i=>shift(monday(chosen),i));
        const heading = days.map((day,i)=>`<div data-cw-day="${day}">${names[i]} <b>${short(day)}</b></div>`).join('');
        const hours = range(24).map(i=>`<span>${String(i).padStart(2,'0')}:00</span>`).join('');
        const timed = jobs.filter(j=>j.Loai!=='Lưu trú' || j.Tu.slice(0,10)===j.Den.slice(0,10));
        const columns = days.map(day=>dayColumn(day,timed));
        const tracks = columns.map(c=>`minmax(${c.width}px,1fr)`).join(' ');
        root.querySelector('.cw-total').textContent = timed.length ? '' : 'Tuần này chưa có công việc theo giờ';
        const top = grid.scrollTop, left = grid.scrollLeft;
        hideTip();
        grid.innerHTML = `<div class="cw-table" style="--days:${tracks};min-width:${60+columns.reduce((sum,c)=>sum+c.width,0)}px">
            <div class="cw-heading"><div>Giờ</div>${heading}</div>
            <div class="cw-body"><div class="cw-hours">${hours}</div>${columns.map(c=>c.html).join('')}</div></div>`;
        updateClock();
        const column = grid.querySelectorAll('.cw-column')[days.indexOf(chosen)];
        const first = timed.map(j=>j.Tu.slice(0,10)<days[0]?0:+j.Tu.slice(11,13));
        const hourHeight = grid.querySelector('.cw-hours span').offsetHeight;
        grid.scrollTop = quiet ? top : Math.min(7,...first)*hourHeight;
        grid.scrollLeft = quiet ? left : column.offsetLeft - grid.clientWidth/2 + column.offsetWidth/2;
    }

    async function load(quiet=false) {
        const current = ++revision;
        const start = monday(chosen), end = shift(start,6);
        if (!quiet || !root.querySelector('.cw-scroll')) {
            quiet = false;
            root.innerHTML = `<section class="cw" aria-label="Lịch công việc">
                <div class="cw-bar">
                    <button type="button" data-week="-1">Tuần trước</button>
                    <div class="cw-period">
                        <strong aria-live="polite">${short(start)}${start.slice(0,4)!==end.slice(0,4)?'/'+start.slice(0,4):''} – ${short(end)}/${end.slice(0,4)}</strong>
                        <button type="button" data-week="0">Về tuần này</button>
                    </div>
                    <button type="button" data-week="1">Tuần sau</button>
                </div>
                <div class="cw-total" role="status">Đang tải lịch…</div>
                <div class="cw-scroll" tabindex="0" role="region" aria-label="Lịch công việc tuần"></div>
            </section>`;
        }
        try {
            const rows = [];
            const until = shift(end,1);
            for (let page=1; ;page++) {
                const {data} = await request('danh-sach',{ngay:'dich-vu',tu_ngay:start,den_ngay:end,page,page_size:100});
                if (current!==revision) return;
                for (const row of data.items) {
                    for (const job of row.Cong_Viec) {
                        if (job.Trang_Thai==='Đã Hủy' || row.Trang_Thai==='Đã Hủy') continue;
                        if (job.Tu && job.Den && job.Tu < until && job.Den > start+' 00:00:00' && job.Den>job.Tu)
                            rows.push({...job,id:row.Ma_DL});
                    }
                }
                if (!(page < data.pagination.total_pages)) break;
            }
            jobs = rows;
            draw(quiet);
        } catch (error) {
            if (current!==revision) return;
            root.querySelector('.cw-scroll').replaceChildren();
            root.querySelector('.cw-total').innerHTML =
                `${esc(error.message)} <button type="button" data-reload>Thử lại</button>`;
        }
    }

    function hideTip() {
        root.querySelector('.cw-tip')?.remove();
    }
    function showTip(e) {
        const card = e.target.closest('.cw-job');
        if (!card || card.contains(e.relatedTarget)) return;
        hideTip();
        const tip = document.createElement('div');
        tip.className = 'cw-tip';
        tip.setAttribute('role','tooltip');
        tip.textContent = card.getAttribute('aria-label');
        root.append(tip);
        const rect = card.getBoundingClientRect();
        tip.style.left = Math.max(8,Math.min(rect.left,innerWidth-tip.offsetWidth-8))+'px';
        tip.style.top = (rect.top>tip.offsetHeight+12 ? rect.top-tip.offsetHeight-6 : Math.min(innerHeight-tip.offsetHeight-8,rect.bottom+6))+'px';
    }
    root.addEventListener('mouseover',showTip);
    root.addEventListener('focusin',showTip);
    root.addEventListener('mouseout',e=>{
        if (!e.target.closest('.cw-job')?.contains(e.relatedTarget)) hideTip();
    });
    root.addEventListener('focusout',hideTip);
    root.addEventListener('keydown',e=>{if(e.key==='Escape') hideTip();});
    document.addEventListener('scroll',()=>{
        const tip = root.querySelector('.cw-tip');
        if (!tip) return;
        const card = root.querySelector('.cw-job:hover') || root.querySelector('.cw-job:focus-visible');
        if (card) showTip({target:card});
        else hideTip();
    },true);

    root.addEventListener('click',e=>{
        const b = e.target.closest('.cw button');
        if (!b) return;
        hideTip();
        if (b.dataset.serviceId) return;
        const {week} = b.dataset;
        if (week) chosen = week==='0' ? today() : shift(chosen,7*Number(week));
        load();
        root.querySelector(`[data-week="${week||0}"]`).focus({preventScroll:true});
    });
    return load;
}
