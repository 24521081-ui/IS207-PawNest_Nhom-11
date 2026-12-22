'use strict';
/* Isolated SVG renderers based on the existing BranchAnalytics approach.
 * Values are authorized aggregates, never raw transactions or inferred events. */
window.BranchReportCharts=(()=>{
 const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=(v,money=false)=>Number.isFinite(v)?new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(money?v/1e6:v):'—';
 const colors={revenue:'var(--br-revenue)',cost:'var(--br-cost)',profit:'var(--br-profit)'};
 const tip=(text)=>`tabindex="0" data-tip="${e(text)}"`;
 const empty=text=>`<p class="br-chart-empty" role="status">${e(text||'Chưa có dữ liệu.')}</p>`;
 const legend=()=>`<div class="br-legend">${[['revenue','Doanh thu'],['cost','Giá vốn'],['profit','Lợi nhuận gộp']].map(([id,label])=>`<span><i style="background:${colors[id]}"></i>${label}</span>`).join('')}</div>`;
 const profit=r=>Number.isFinite(r.revenue)&&Number.isFinite(r.cost)?r.revenue-r.cost:null;
 const margin=r=>r.revenue>0&&profit(r)!==null?profit(r)/r.revenue*100:null;
 function line(points){
  if(!Array.isArray(points)||!points.length)return empty();
  const values=points.flatMap(p=>[p.revenue,p.cost,profit(p)]).filter(Number.isFinite);
  if(!values.length)return empty();
  const min=Math.min(0,...values),max=Math.max(0,...values),span=max-min||1;
  const x=i=>42+i/Math.max(1,points.length-1)*490,y=v=>175-(v-min)/span*145;
  let svg=`<svg class="br-svg" viewBox="0 0 550 210" role="img" aria-label="Doanh thu, giá vốn và lợi nhuận gộp theo khoảng thời gian">`;
  for(let i=0;i<=4;i++){const v=min+span*i/4,yy=y(v);svg+=`<path d="M42 ${yy}H534" class="br-gridline"/><text x="34" y="${yy+4}" text-anchor="end">${fmt(v,true)}</text>`;}
  for(const [id,label] of [['revenue','Doanh thu'],['cost','Giá vốn'],['profit','Lợi nhuận gộp']]){
   let d='',open=false;
   points.forEach((p,i)=>{const v=id==='profit'?profit(p):p[id];if(!Number.isFinite(v)){open=false;return;}d+=(open?'L':'M')+x(i)+' '+y(v);open=true;});
   svg+=`<path d="${d}" stroke="${colors[id]}" fill="none" stroke-width="2.3"/>`;
   points.forEach((p,i)=>{const v=id==='profit'?profit(p):p[id];if(Number.isFinite(v))svg+=`<circle cx="${x(i)}" cy="${y(v)}" r="3.4" fill="${colors[id]}" ${tip(p.label+' · '+label+': '+fmt(v,true)+' triệu đồng')}/>`;});
  }
  points.forEach((p,i)=>{if(points.length<=8||i%Math.ceil(points.length/7)===0||i===points.length-1)svg+=`<text x="${x(i)}" y="201" text-anchor="${i===0?'start':i===points.length-1?'end':'middle'}">${e(p.label)}</text>`;});
  return legend()+svg+'</svg>';
 }
 function stacked(rows){
  if(!Array.isArray(rows)||!rows.length||rows.some(r=>!Number.isFinite(r.revenue)||!Number.isFinite(r.cost)))return empty();
  const min=Math.min(0,...rows.map(profit)),max=Math.max(0,...rows.map(r=>Math.max(r.cost,r.revenue))),span=max-min||1;
  const x=v=>40+(v-min)/span*490,zero=x(0),h=rows.length*60+35;
  let svg=`<svg class="br-svg br-stack-svg" viewBox="0 0 550 ${h}" role="img" aria-label="Giá vốn và lợi nhuận theo hoạt động, cùng thang đo">`;
  rows.forEach((r,i)=>{
   const yy=i*60+15,p=profit(r),end=p<0?Math.abs(x(p)-zero):Math.abs(x(r.cost+p)-x(r.cost));
   svg+=`<text x="40" y="${yy}">${e(r.name)}</text><text x="530" y="${yy}" text-anchor="end">${fmt(r.revenue,true)} tr</text><rect x="40" y="${yy+8}" width="490" height="24" fill="var(--br-track)"/>`;
   const title=`${r.name} · Doanh thu ${fmt(r.revenue,true)} tr · Giá vốn ${fmt(r.cost,true)} tr · LN gộp ${fmt(p,true)} tr · Biên ${fmt(margin(r))}%`;
   svg+=`<rect x="${zero}" y="${yy+8}" width="${Math.max(0,x(r.cost)-zero)}" height="24" fill="var(--br-cost)" ${tip(title)}/>`;
   svg+=`<rect x="${p<0?x(p):x(r.cost)}" y="${yy+8}" width="${end}" height="24" fill="var(--br-profit)" ${tip(title)}/>`;
   if(x(r.cost)-zero>48)svg+=`<text x="${(zero+x(r.cost))/2}" y="${yy+24}" text-anchor="middle" class="br-dark-label">${fmt(r.cost,true)}</text>`;
   if(end>48)svg+=`<text x="${p<0?(x(p)+zero)/2:(x(r.cost)+x(r.cost+p))/2}" y="${yy+24}" text-anchor="middle" class="br-dark-label">${fmt(p,true)}</text>`;
  });
  svg+=`<path d="M${zero} 20V${h-20}" class="br-baseline"/>`;
  for(let i=0;i<=4;i++){const v=min+span*i/4;svg+=`<text x="${x(v)}" y="${h-3}" text-anchor="middle">${fmt(v,true)}</text>`;}
  return `<div class="br-legend"><span><i style="background:var(--br-cost)"></i>Giá vốn</span><span><i style="background:var(--br-profit)"></i>Lợi nhuận gộp</span></div>`+svg+'</svg>';
 }
 function rank(rows,criterion){
  if(!Array.isArray(rows)||!rows.length)return empty();const money=criterion==='revenue';
  const list=rows.filter(r=>Number.isFinite(r[criterion])).sort((a,b)=>b[criterion]-a[criterion]||a.name.localeCompare(b.name,'vi')).slice(0,5);
  if(!list.length)return empty();const max=Math.max(0,...list.map(r=>r[criterion]));
  if(list.some(r=>r[criterion]<0))return empty('Không thể xếp hạng thanh dương với giá trị âm.');
  return `<div class="br-rank">${list.map((r,i)=>`<div ${tip(r.name+': '+fmt(r[criterion],money)+(money?' triệu đồng':' sản phẩm'))}><span>${e(r.name)}</span><div class="br-rank-track"><i style="width:${max?r[criterion]/max*100:0}%;background:var(--br-${i?'rank':'leader'})"></i></div><span>${fmt(r[criterion],money)}</span></div>`).join('')}<div class="br-rank-axis"><span>0</span><span>${fmt(max/2,money)}</span><span>${fmt(max,money)}</span></div><small>${money?'triệu đồng':'sản phẩm'}</small></div>`;
 }
 function donut(entries,{id,unit,money=false,selected=null,fixed=false}={}){
  if(!Array.isArray(entries)||entries.some(r=>!Number.isFinite(r.value)||r.value<0))return empty('Chưa đủ dữ liệu tỷ trọng.');
  const total=entries.reduce((sum,r)=>sum+r.value,0);if(!Number.isFinite(total)||total===0)return empty('Chưa có dữ liệu tỷ trọng.');
  const colors=['revenue','ochre','iris','cost','profit','rank'],color=r=>fixed?r.id==='returning'?'revenue':'cost':colors[[...String(r.id)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0)%colors.length];
  const active=entries.find(r=>r.id===selected);let offset=0;
  const arcs=entries.map(r=>{const share=r.value/total*100,len=Math.max(0,share-.45),arc=`<circle class="br-arc" cx="95" cy="95" r="72" pathLength="100" fill="none" stroke="var(--br-${color(r)})" stroke-width="29" stroke-dasharray="${len} ${100-len}" stroke-dashoffset="${-offset}" transform="rotate(-90 95 95)" style="opacity:${selected&&r.id!==selected?'.35':'1'}" role="button" aria-pressed="${r.id===selected}" data-donut="${e(id)}" data-id="${e(r.id)}" ${tip(r.name+': '+fmt(r.value,money)+' '+unit+' · '+fmt(share)+'%')}/>`;offset+=share;return arc;}).join('');
  return `<div class="br-donut-layout"><div class="br-donut"><svg viewBox="0 0 190 190" role="group" aria-label="Tỷ trọng ${e(unit)}">${arcs}</svg><div class="br-donut-center"><strong>${fmt(active?.value??total,money)}</strong><small>${e(active?active.name:unit)}</small></div></div><div class="br-donut-legend">${entries.map(r=>`<button type="button" data-donut="${e(id)}" data-id="${e(r.id)}" aria-pressed="${selected===r.id}" style="opacity:${selected&&selected!==r.id?'.4':'1'}" ${tip(r.name+': '+fmt(r.value,money)+' '+unit)}><span><i style="background:var(--br-${color(r)})"></i>${e(r.name)}</span><span>${fmt(r.value/total*100)}%</span><small>${fmt(r.value,money)} ${e(unit)}</small></button>`).join('')}</div></div>`;
 }
 function heat(data){
  if(!data||!Array.isArray(data.slots)||!Array.isArray(data.values)||data.values.length!==data.slots.length||data.values.some(row=>!Array.isArray(row)||row.length!==7||row.some(v=>!Number.isSafeInteger(v)||v<0)))return empty('Chưa có dữ liệu khung giờ.');
  const max=Math.max(0,...data.values.flat()),days=['T2','T3','T4','T5','T6','T7','CN'];
  return `<div class="br-heat-wrap"><table class="br-heat"><thead><tr><th></th>${days.map(d=>`<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${data.slots.map((slot,i)=>`<tr><th scope="row">${e(slot)}</th>${data.values[i].map((v,j)=>{const level=max?Math.min(4,Math.floor(v/max*4)):0;return `<td tabindex="0" class="br-heat-${level}" data-tip="${e(days[j]+' · '+slot+' · '+v+' lượt')}">${v}</td>`;}).join('')}</tr>`).join('')}</tbody></table><div class="br-heat-legend">Thấp ${[0,1,2,3,4].map(i=>`<i class="br-heat-${i}"></i>`).join('')} Cao</div></div>`;
 }
 function columns(values){
  if(!Array.isArray(values)||values.length!==6||values.some(v=>!Number.isSafeInteger(v)||v<0))return empty();
  const max=Math.max(1,...values),x=i=>55+i*80,y=v=>175-v/max*140;
  let svg='<svg class="br-svg" viewBox="0 0 550 210" role="img" aria-label="Số khách theo tần suất">';
  for(let i=0;i<=4;i++){const v=max*i/4;svg+=`<path d="M35 ${y(v)}H535" class="br-gridline"/><text x="28" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`;}
  values.forEach((v,i)=>{const label=i===5?'6+ lần':(i+1)+' lần';svg+=`<rect x="${x(i)}" y="${y(v)}" width="40" height="${175-y(v)}" fill="var(--br-revenue)" ${tip(label+': '+v+' khách hàng')}/><text x="${x(i)+20}" y="${y(v)-7}" text-anchor="middle">${v}</text><text x="${x(i)+20}" y="199" text-anchor="middle">${label}</text>`;});return svg+'</svg>';
 }
 return {line,stacked,rank,donut,heat,columns,empty,fmt,profit,margin};
})();
