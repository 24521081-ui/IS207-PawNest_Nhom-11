'use strict';

// Read-only projections of the existing VT02 demo. No business API or writes.
const ReceptionDashboard = {
    icon(kind) {
        const paths = {
            receive:'M3 3V21M21 12H7M12 7L7 12L12 17',
            handover:'M3 3V21M7 12H21M16 7L21 12L16 17',
            calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
            payment:'M3 5h18v14H3zM3 10h18M7 15h3'
        };
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[kind] || paths.calendar}"/></svg>`;
    },
    petIds(item) {
        return [...new Set([item.petId, ...(Array.isArray(item.petIds) ? item.petIds : [])].filter(Boolean))];
    },
    petCount(items) {
        return new Set(items.flatMap(item => this.petIds(item))).size;
    },
    canReceive(item) {
        return item.date === StaffDemo.today() && item.status === 'Đã Xác Nhận'
            && item.receptionStatus === 'Chưa tiếp nhận' && !approvalError(item);
    },
    canHandover(item) {
        if (!StaffDemo.complete(item)) return false;
        const quote = leTanServiceQuote(item);
        return quote.valid && !quote.pending && !item.billingDraft
            && (item.invoice?.remaining ?? quote.due) === 0;
    },
    timestamp(value) {
        if (!value) return '';
        const text = String(value);
        if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(text)) return text.replace('T', ' ').slice(0, 16);
        // approvedAt in the existing demo is stored with vi-VN toLocaleString.
        const match = text.match(/(?:(\d{1,2}):(\d{2})(?::\d{2})?[, ]+)?(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[, ]+(\d{1,2}):(\d{2})(?::\d{2})?)?/);
        if (!match || (!match[1] && !match[6])) return '';
        return `${match[5]}-${match[4].padStart(2,'0')}-${match[3].padStart(2,'0')} ${(match[1] || match[6]).padStart(2,'0')}:${match[2] || match[7]}`;
    },
    receipts(appointments) {
        const bills = [...appointments.flatMap(x => [x.invoice, x.billingDraft]), ...leTanState.posReceipts].filter(Boolean);
        return [...new Map(bills.filter(b => b.branchCode === leTanBranch && b.id).map(b => [b.id,b])).values()];
    },
    activity(appointments, receipts) {
        const events = [];
        for (const item of appointments) {
            for (const [field, label] of [['approvedAt','Duyệt lịch'], ['rejectedAt','Từ chối lịch'], ['checkedInAt','Tiếp nhận'], ['handedOverAt','Bàn giao']]) {
                const date = this.timestamp(item[field]);
                if (date) events.push({date, label, id:item.id, name:leTanCustomer(item.customerId)?.name || item.id,
                    icon:field==='checkedInAt'?'receive':field==='handedOverAt'?'handover':'calendar',
                    detail:`${item.kind} · ${leTanBookingPets(item).map(p=>p.name).join(', ')}`,
                    danger:field==='rejectedAt', url:leTanLink('le-tan-chi-tiet-lich-dat',{id:item.id})});
            }
        }
        for (const bill of receipts) for (const tx of bill.transactions || []) {
            const date = this.timestamp(tx.date);
            if (date && tx.status === 'Thành Công') events.push({date, label:'Ghi nhận thu mô phỏng', icon:'payment', name:bill.customerName || bill.id, detail:bill.id, id:bill.id,
                url:leTanLink('le-tan-tong-quan',{tab:'history'})});
        }
        return events.filter(e => e.date <= StaffDemo.now()).sort((a,b) => b.date.localeCompare(a.date)).slice(0,6);
    },
    roomRing(rooms) {
        const states=[['free','Sẵn sàng','#365B7D'],['stay','Đang sử dụng','#7895AF'],['clean','Cần vệ sinh','#E0E8EF'],['closed','Đóng / bảo trì','#C8D5E0']];
        const circumference=2*Math.PI*51.5;
        let offset=0;
        const segments=states.map(([state,,color])=>{
            const length=rooms.length ? rooms.filter(r=>r.state===state).length/rooms.length*circumference : 0;
            const circle=length ? `<circle cx="60" cy="60" r="51.5" fill="none" stroke="${color}" stroke-width="16.6" stroke-dasharray="${Math.max(0,length-2)} ${circumference}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>` : '';
            offset+=length;
            return circle;
        }).join('');
        return `<div class="reception-room-summary"><a class="reception-room-ring" href="${leTanLink('le-tan-lich-dat',{tab:'rooms'})}" aria-label="Xem sơ đồ ${rooms.length} phòng"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="51.5" fill="none" stroke="#EDF0F2" stroke-width="16.6"/>${segments}<text x="60" y="63" text-anchor="middle" class="reception-ring-total">${rooms.length}</text><text x="60" y="80" text-anchor="middle" class="reception-ring-unit">phòng</text></svg></a><dl>${states.filter(([state])=>state!=='closed'||rooms.some(r=>r.state===state)).map(([state,label])=>`<div><dt><i class="reception-dot is-${state}" aria-hidden="true"></i>${label}</dt><dd>${rooms.filter(r=>r.state===state).length}</dd></div>`).join('')}</dl></div>`;
    },
    schedule(appointments, {count=4, minutes=120, leadMinutes=0}={}) {
        const now = StaffDemo.now().slice(0,16);
        // Treat local operational timestamps as comparable clock values, without host timezone conversion.
        const epoch = Date.parse(now.replace(' ', 'T') + ':00+07:00') + leadMinutes*60000;
        return Array.from({length:count}, (_,i) => {
            const from = new Date(epoch+i*minutes*60000).toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).slice(0,16);
            const to = new Date(epoch+(i+1)*minutes*60000).toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).slice(0,16);
            const arrivals = appointments.filter(x => x.status === 'Đã Xác Nhận' && x.receptionStatus === 'Chưa tiếp nhận'
                && x.date+' '+x.time >= from && x.date+' '+x.time < to);
            const departures = appointments.filter(x => x.status === 'Đang Thực Hiện' && x.receptionStatus === 'Đã tiếp nhận'
                && x.end >= from && x.end < to);
            return {from,to,receive:this.petCount(arrivals),handover:this.petCount(departures)};
        });
    },
    render() {
        const appointments = leTanAppointments();
        const receive = this.petCount(appointments.filter(x => this.canReceive(x)));
        const handover = this.petCount(appointments.filter(x => this.canHandover(x)));
        const serving = appointments.filter(x => x.receptionStatus === 'Đã tiếp nhận' && x.status === 'Đang Thực Hiện');
        const groups = ['Grooming','Lưu trú','Kết hợp'].map(kind=>({kind,count:this.petCount(serving.filter(x=>x.kind===kind))}));
        const servingTotal = this.petCount(serving);
        const groupTotal = groups.reduce((sum,group)=>sum+group.count,0);
        const receipts = this.receipts(appointments);
        const transactions = receipts.flatMap(b => b.transactions || []).filter(t => t.status === 'Thành Công'
            && this.timestamp(t.date).slice(0,10) === StaffDemo.today() && Number.isSafeInteger(t.amount) && t.amount > 0);
        const revenue = transactions.reduce((sum,t) => sum+t.amount,0);
        const activity = this.activity(appointments,receipts);
        const schedule = this.schedule(appointments,document.querySelector('#staff-app')?.chartWindow);
        const max = Math.max(1,...schedule.flatMap(x => [x.receive,x.handover]));
        const chartTop = Math.max(6,Math.ceil(max/3)*3);
        const root = document.querySelector('#staff-app');
        const catalog = root?.roomCatalog;
        const roomSnapshot = window.leTanStorageWarning ? {} : StaffDemo.parse(leTanSavedSnapshot);
        const rooms = catalog ? ReceptionRooms.project(catalog,appointments,roomSnapshot,StaffDemo.now(),leTanBranch) : null;
        const task = (label,value,params,hint,kind) => `<a class="reception-task" data-interaction="${kind}" href="${leTanLink('le-tan-lich-dat',params)}" title="${esc(hint)}"><span class="reception-task-label">${this.icon(kind)}${label}</span><div><strong>${value}</strong><small>thú cưng</small></div></a>`;
        return `<div class="reception-dashboard">
            <span class="reception-source reception-sr-only">Dữ liệu mô phỏng · Chưa kết nối dữ liệu vận hành và doanh thu thực tế.</span>
            <div class="reception-priority">
                <section class="reception-work" aria-labelledby="reception-work-title"><h2 id="reception-work-title">Công việc trong ngày</h2>
                    <div class="reception-tasks">
                        ${task('Chờ tiếp nhận',receive,{queue:'receive'},'Lịch trong ngày đủ điều kiện tiếp nhận','receive')}
                        ${task('Chờ bàn giao',handover,{queue:'handover',tab:'services'},'Đủ điều kiện dịch vụ, phụ thu và số dư theo quy trình hiện có','handover')}
                    </div>
                </section>
                <section class="reception-revenue" aria-labelledby="reception-revenue-title"><h2 id="reception-revenue-title">Doanh thu hôm nay</h2>
                    <div title="Số tiền thu mô phỏng · ${transactions.length} giao dịch, chưa có API doanh thu thực tế"><strong>${leTanMoney(revenue,false)}</strong> <span>₫</span></div>
                    <small class="reception-sr-only">Số tiền thu mô phỏng · Chưa có API doanh thu thực tế.</small>
                </section>
            </div>
            <div class="reception-operations">
                <section class="reception-serving" aria-labelledby="reception-serving-title"><h2 id="reception-serving-title">Đang phục vụ</h2>
                    <div class="reception-serving-total"><strong>${servingTotal}</strong><span>thú cưng</span></div>
                    ${groupTotal===servingTotal ? `<div class="reception-stacked-bar" aria-hidden="true">${groups.filter(g=>g.count>0).map((g)=>`<i class="reception-series-${groups.indexOf(g)}" style="width:${g.count/groupTotal*100}%" title="${g.kind}: ${g.count}"></i>`).join('')}</div>` : '<p class="reception-empty">Phân nhóm dịch vụ chưa khớp tổng số thú cưng.</p>'}
                    ${servingTotal===0 ? '<p class="reception-empty">Chưa có thú cưng đang phục vụ.</p>' : ''}
                    <dl class="reception-serving-legend">${groups.map((g,i)=>`<div><dt><i class="reception-dot reception-series-${i}" aria-hidden="true"></i>${g.kind}</dt><dd>${g.count}</dd></div>`).join('')}</dl>
                </section>
                <section class="reception-rooms" aria-labelledby="reception-room-title"><h2 id="reception-room-title">Phòng lưu trú</h2>
                    ${rooms ? this.roomRing(rooms) : '<p role="status">Chưa tải được danh mục phòng.</p>'}
                </section>
                <section class="reception-activity" aria-labelledby="reception-activity-title"><h2 id="reception-activity-title">Hoạt động gần đây</h2>
                    ${activity.length ? `<ol>${activity.map(e=>`<li><a href="${e.url}" data-interaction="activity" title="${esc(leTanDateTime(e.date))}">${this.icon(e.icon)}<span class="reception-event"><strong>${esc(e.label)}</strong><span class="reception-customer">${esc(e.name || e.id)}</span><small>${esc(e.detail)}</small></span><time datetime="${e.date.replace(' ','T')}:00+07:00">${e.date.slice(11)}</time></a></li>`).join('')}</ol>` : '<p class="reception-empty">Chưa có hoạt động được ghi nhận.</p>'}
                </section>
                <section class="reception-schedule" aria-labelledby="reception-schedule-title"><div class="reception-section-heading"><h2 id="reception-schedule-title">Lịch trình sắp tới</h2><a href="${leTanLink('le-tan-lich-dat')}">Xem lịch hẹn</a></div>
                    <div class="reception-legend"><span><i class="is-receive"></i>Tiếp nhận</span><span><i class="is-handover"></i>Bàn giao</span></div>
                    <div class="reception-chart-area" aria-hidden="true"><div class="reception-chart-axis">${[chartTop,chartTop*2/3,chartTop/3,0].map(n=>`<span>${Number(n.toFixed(1))}</span>`).join('')}</div><div class="reception-chart">${schedule.map(s=>`<div class="reception-chart-group"><div class="reception-bars"><div style="height:${s.receive/chartTop*100}%"><span>${s.receive || ''}</span><i class="is-receive"></i></div><div style="height:${s.handover/chartTop*100}%"><span>${s.handover || ''}</span><i class="is-handover"></i></div></div><small>${s.from.slice(11)}</small></div>`).join('')}</div></div>
                    ${schedule.every(s=>!s.receive&&!s.handover) ? '<p class="reception-empty">Chưa có lịch tiếp nhận hoặc kết thúc dịch vụ trong 8 giờ tới.</p>' : ''}
                    <div class="reception-schedule-data reception-sr-only"><table><caption>Số thú cưng theo giờ dự kiến, chưa xác nhận điều kiện bàn giao</caption><thead><tr><th scope="col">Khung giờ</th><th scope="col">Tiếp nhận</th><th scope="col">Bàn giao</th></tr></thead><tbody>${schedule.map(s=>`<tr><th scope="row">${leTanDateTime(s.from)} – ${leTanDateTime(s.to)}</th><td>${s.receive}</td><td>${s.handover}</td></tr>`).join('')}</tbody></table></div>
                    <p class="reception-schedule-note reception-sr-only">Theo giờ bắt đầu và kết thúc lịch; đơn vị thú cưng, bàn giao dự kiến.</p>
                </section>
            </div>
        </div>`;
    }
};

function updateReceptionClock() {
    const clock = document.querySelector('#reception-clock');
    if (!clock) return;
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = `${now.toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'})} · ${now.toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric'})}`;
}
updateReceptionClock();
if (location.hash === '#staff-profile') document.querySelector('.reception-profile[data-staff-profile]')?.click();
setInterval(() => {
    updateReceptionClock();
    if (document.querySelector('#staff-app[data-view="dashboard"]') && !document.querySelector('.modal-box')) renderLeTan();
}, 60000);
document.addEventListener('click',event=>{
    if (!event.target.closest('.reception-notifications')) document.querySelector('.reception-notifications')?.removeAttribute('open');
});
document.addEventListener('keydown',event=>{
    if(event.key==='Escape') document.querySelector('.reception-notifications')?.removeAttribute('open');
});
