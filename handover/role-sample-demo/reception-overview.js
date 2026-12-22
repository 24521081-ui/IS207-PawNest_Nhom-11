'use strict';
// Presentation fixtures only, served exclusively by the loopback sample server.
(() => {
const context=JSON.parse(document.getElementById('pawnest-data').textContent);
if(!context.admin?.preview||context.admin.roleCode!=='VT02')return;
const overview=document.querySelector('.reception-dashboard');
const roomRoot=document.getElementById('reception-rooms');
if(!overview&&!roomRoot)return;
const zone='Asia/Ho_Chi_Minh',now=new Date();
const date=value=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
const clock=value=>new Intl.DateTimeFormat('vi-VN',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value));
const shift=Date.parse(date(now)+'T00:00:00+07:00')-Date.parse('2026-12-20T00:00:00+07:00');
function move(value){if(Array.isArray(value))return value.map(move);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,move(v)]));if(typeof value==='string'&&/^2026-12-\d\dT/.test(value))return new Date(Date.parse(value)+shift).toISOString();return value;}
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=params=>'index.php?'+new URLSearchParams({trang:'le-tan-lich-dat',previewRole:'VT02',...params});
Promise.all([fetch('/calendar-fixture.json').then(r=>{if(!r.ok)throw Error('Calendar fixture unavailable');return r.json();}),fetch('/rooms-fixture.json').then(r=>{if(!r.ok)throw Error('Room fixture unavailable');return r.json();})]).then(([calendar,roomFixture])=>{
 const snapshot=move(calendar),rooms=move(roomFixture);
 if(roomRoot&&window.ReceptionRoomMonitor)ReceptionRoomMonitor.mount(roomRoot,{snapshot:rooms,loadState:'ready',now:()=>new Date()});
 if(!overview)return;
 const bookings=snapshot.bookings.filter(b=>b.branch===context.admin.branchCode&&b.status!=='cancelled');
 const count=rows=>new Set(rows.flatMap(b=>(b.pets||[]).map(p=>b.id+'|'+p.id))).size;
 const isReceived=b=>b.receivedAt&&Date.parse(b.receivedAt)<=now.getTime();
 const awaiting=bookings.filter(b=>date(b.receiveAt)===date(now)&&!b.receivedAt);
 const serving=bookings.filter(b=>isReceived(b)&&!b.handedOverAt);
 const handover=serving.filter(b=>date(b.handoverAt)===date(now)&&b.pets.length&&b.pets.every(p=>p.completed));
 const format=value=>new Intl.NumberFormat('vi-VN').format(value);
 overview.dataset.sample='true';
 overview.querySelector(':scope > [role=status]').textContent='Dữ liệu mẫu Tổng quan · cùng bộ lịch với Calendar; trạng thái tiếp nhận và bàn giao chỉ để minh họa.';
 const counters=overview.querySelectorAll('.reception-task strong');counters[0].textContent=count(awaiting);counters[1].textContent=count(handover);
 overview.querySelectorAll('.reception-task')[1].title='Mẫu: thú hoàn tất dịch vụ, chưa bàn giao. Chưa đối chiếu thanh toán thực tế.';
 const receipts=[{id:'SAMPLE-HD01',amount:3200000},{id:'SAMPLE-HD02',amount:1850000},{id:'SAMPLE-HD03',amount:3400000}];
 overview.querySelector('.reception-revenue strong').textContent=format(receipts.reduce((sum,row)=>sum+row.amount,0));
 overview.querySelector('.reception-revenue>div').title='8.450.000 ₫ từ 3 chứng từ mẫu; không phải doanh thu đã xác minh.';
 overview.querySelector('.reception-serving-total strong').textContent=count(serving);
 const groups=['Grooming','Lưu trú','Kết hợp'].map(kind=>({kind,count:count(serving.filter(b=>b.kind===kind))}));
 const colors=['#365b7d','#8ca6bc','#bccbd7'];
 overview.querySelector('.reception-serving .reception-empty').outerHTML='<div class="reception-stacked-bar" aria-hidden="true">'+groups.map((g,i)=>`<i style="width:${count(serving)?100*g.count/count(serving):0}%;background:${colors[i]}"></i>`).join('')+'</div><dl class="reception-serving-legend">'+groups.map((g,i)=>`<div><dt><i class="reception-dot" style="background:${colors[i]}"></i>${g.kind}</dt><dd>${g.count}</dd></div>`).join('')+'</dl>';
 const physical=rooms.rooms.filter(r=>r.branch===context.admin.branchCode),states=['ready','occupied','cleaning'],labels=['Sẵn sàng','Đang lưu trú','Cần vệ sinh'];
 const counts=states.map(state=>physical.filter(r=>r.state===state).length),total=physical.length;
 let offset=0;
 const rings=counts.map((n,i)=>{const length=total?100*n/total:0;const ring=`<circle cx="60" cy="60" r="48" pathLength="100" fill="none" stroke="${colors[i]}" stroke-width="11" stroke-dasharray="${length} ${100-length}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>`;offset+=length;return ring;}).join('');
 overview.querySelector('.reception-rooms .reception-empty').outerHTML='<div class="reception-room-summary"><div class="reception-room-ring"><svg viewBox="0 0 120 120" role="img" aria-label="'+total+' phòng mẫu">'+rings+'<text x="60" y="60" text-anchor="middle" class="reception-ring-total">'+total+'</text><text x="60" y="79" text-anchor="middle" class="reception-ring-unit">phòng mẫu</text></svg></div><dl>'+labels.map((label,i)=>'<div><dt><i class="reception-dot" style="background:'+colors[i]+'"></i>'+label+'</dt><dd>'+counts[i]+'</dd></div>').join('')+'</dl></div>';
 const activity=bookings.filter(isReceived).sort((a,b)=>Date.parse(b.receivedAt)-Date.parse(a.receivedAt)).slice(0,6);
 overview.querySelector('.reception-activity .reception-empty').outerHTML='<ol>'+activity.map(b=>`<li><a href="${escape(link({date:date(b.receiveAt),view:'list',q:b.customer?.name||''}))}"><span aria-hidden="true">↳</span><span class="reception-event"><strong>Đã tiếp nhận · mẫu</strong><span class="reception-customer">${escape(b.customer?.name)}</span><small>${escape(b.kind)} · ${escape(b.pets.map(p=>p.name).join(', '))}</small></span><time datetime="${escape(b.receivedAt)}">${clock(b.receivedAt)}</time></a></li>`).join('')+'</ol>';
 // Counts use half-open display intervals from the current hour; no API policy implied.
 const start=Math.floor(now.getTime()/3600000)*3600000;
 const bins=Array.from({length:4},(_,i)=>{const from=start+i*7200000,to=from+7200000;return {from,to,receive:count(bookings.filter(b=>!b.receivedAt&&Date.parse(b.receiveAt)>=from&&Date.parse(b.receiveAt)<to)),handover:count(serving.filter(b=>Date.parse(b.handoverAt)>=from&&Date.parse(b.handoverAt)<to))};});
 const max=Math.max(3,...bins.flatMap(b=>[b.receive,b.handover]));
 overview.querySelector('.reception-schedule .reception-empty').outerHTML='<div class="reception-chart-area"><div class="reception-chart-axis">'+[max,Math.round(max*2/3),Math.round(max/3),0].map(n=>'<span>'+n+'</span>').join('')+'</div><div class="reception-chart">'+bins.map(b=>'<div class="reception-chart-group"><div class="reception-bars">'+[['receive',b.receive],['handover',b.handover]].map(([key,n])=>`<div style="height:${100*n/max}%"><span>${n||''}</span><i class="is-${key}"></i></div>`).join('')+'</div><small>'+clock(b.from)+'–'+clock(b.to)+'</small></div>').join('')+'</div></div><div class="reception-legend"><span><i class="is-receive"></i>Tiếp nhận</span><span><i class="is-handover"></i>Bàn giao dự kiến</span></div><details class="reception-schedule-data"><summary>Xem dữ liệu lịch mẫu</summary><table><thead><tr><th>Khung giờ</th><th>Tiếp nhận</th><th>Bàn giao dự kiến</th></tr></thead><tbody>'+bins.map(b=>'<tr><td>'+clock(b.from)+'–'+clock(b.to)+'</td><td>'+b.receive+'</td><td>'+b.handover+'</td></tr>').join('')+'</tbody></table></details>';
 overview.dataset.ready='true';
}).catch(error=>{const target=overview?.querySelector('[role=status]')||roomRoot;if(target)target.textContent='Không tải được dữ liệu mẫu: '+error.message;});
})();
