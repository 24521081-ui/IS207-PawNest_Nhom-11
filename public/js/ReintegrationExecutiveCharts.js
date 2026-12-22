'use strict';
// SVG renderers only. No data fetching, storage, sample values or financial aggregation.
window.ExecutiveCharts = (() => {
    const C={blue:'#345CA8',teal:'#138B89',violet:'#7763A9',gray:'#CBD4DF',steel:'#94A2B6'};
    const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const valid=value=>typeof value==='number'&&Number.isFinite(value);
    const number=value=>valid(value)?new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(value):'—';
    const change=(current,previous,ratio=false)=>!valid(current)||!valid(previous)?'Không có kỳ đối chiếu':ratio?`${number(current-previous)} đpt`:previous>0?`${number((current-previous)/previous*100)}%`:current===0&&previous===0?'Không đổi':previous===0?'Phát sinh mới':'Không áp dụng';
    const mix=(low,high,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(low.slice(i,i+2),16)*(1-t)+parseInt(high.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
    const intensity=(value,values,low='#96B5DE',high='#193E78')=>{const min=Math.min(...values),max=Math.max(...values);return mix(low,high,max===min?1:(value-min)/(max-min));};
    const text=(x,y,label,anchor='middle',extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" ${extra}>${escape(label)}</text>`;
    const wrap=(label,max=16)=>{const words=String(label).split(/\s+/),lines=[''];for(const word of words){const last=lines.length-1;if((lines[last]+' '+word).trim().length>max&&last===0)lines.push(word);else lines[last]+=(lines[last]?' ':'')+word;}return lines.slice(0,2);};
    const label=(x,y,name)=>wrap(name).map((line,i)=>text(x,y+i*12,line)).join('');
    function context(title){const tips=[];return {tips,mark(title,rows,branch){const id=tips.push({title,rows})-1;return `data-tip="${id}" tabindex="0" role="img" aria-label="${escape(title+': '+rows.map(row=>row.join(' ')).join(', '))}" ${branch?`data-branch="${escape(branch)}"`:''}`;},finish(content,legend=''){return {html:`<svg viewBox="0 0 560 207" role="group" aria-label="${escape(title)}">${content}</svg><div class="exec-legend">${legend}</div>`,tips};}};}
    function axis(values,{percent=false}={}){const finite=values.filter(valid),lo=percent?0:Math.min(0,...finite),hi=percent?100:Math.max(0,...finite),span=hi-lo||1;const y=v=>166-(v-lo)/span*144;let svg='';for(let i=0;i<5;i++){const value=lo+span*i/4,py=y(value);svg+=`<path d="M42 ${py}H550" stroke="#EDF0F3"/>`+text(35,py+3,number(value)+(percent?'%':''),'end');}return {y,zero:y(0),svg};}
    const comparison=(item,unit='',share=null)=>[['Kỳ hiện tại',number(item.current)+unit],['Kỳ trước',number(item.previous)+unit],['Biến động',change(item.current,item.previous)],...(valid(share)?[['Tỷ trọng',number(share)+'%']]:[])];
    const empty=message=>({html:`<div class="exec-empty">${escape(message||'Chưa có dữ liệu xác thực')}<small>Không thay dữ liệu thiếu bằng số 0</small></div>`,tips:[]});
    function line(data,hidden=new Set()) {
        if(!Array.isArray(data)||!data.length)return empty();
        const ctx=context('Xu hướng doanh thu & lợi nhuận'),series=[['revenue','Doanh thu',C.blue],['profit','Lợi nhuận gộp',C.teal],['previous','Doanh thu kỳ trước',C.steel]],active=series.filter(([key])=>!hidden.has(key));
        const a=axis(active.flatMap(([key])=>data.map(p=>p[key]))),x=i=>42+i*508/Math.max(1,data.length-1);let content=a.svg;
        content+='<path data-hover-fill fill="#345CA8" fill-opacity=".08"/>';
        for(const [key,,color] of active){let path='',open=false;data.forEach((p,i)=>{if(valid(p[key])){path+=`${open?'L':'M'}${x(i)} ${a.y(p[key])} `;open=true;}else open=false;});content+=`<path d="${path}" fill="none" stroke="${color}" stroke-width="1.8" ${key==='previous'?'stroke-dasharray="5 4"':''}/>`;if(data.length===1&&valid(data[0][key]))content+=`<circle cx="42" cy="${a.y(data[0][key])}" r="3" fill="${color}"/>`;}
        content+='<g data-hover-markers></g>';
        data.forEach((p,i)=>{const px=x(i),left=i===0?42:(x(i-1)+px)/2,right=i===data.length-1?550:(px+x(i+1))/2;content+=`<rect x="${left}" y="20" width="${Math.max(1,right-left)}" height="148" fill="transparent" data-point="${i}" ${ctx.mark(p.label,active.map(([key,name])=>[name,number(p[key])+' tr.']))}/>`;if(i%Math.max(1,Math.ceil(data.length/7))===0||i===data.length-1)content+=text(px,188,p.label);});
        const legend=series.map(([key,name,color])=>`<button type="button" data-series="${key}" aria-pressed="${!hidden.has(key)}"><i class="exec-swatch ${key==='previous'?'exec-dashed':''}" style="--swatch:${color}"></i>${name}</button>`).join('');
        ctx.tips.forEach((tip,i)=>tip.rows.push(['Biến động DT',change(data[i].revenue,data[i].previous)]));
        const result=ctx.finish(content,legend);result.highlight=(svg,index)=>{const p=data[index],px=x(index),fill=svg.querySelector('[data-hover-fill]'),markers=svg.querySelector('[data-hover-markers]');if(!p)return;const revenue=data.slice(0,index+1);fill.setAttribute('d',!hidden.has('revenue')&&revenue.every(p=>valid(p.revenue))?`M${x(0)} ${a.zero} `+revenue.map((v,i)=>`L${x(i)} ${a.y(v.revenue)}`).join(' ')+`L${px} ${a.zero}Z`:'');markers.innerHTML=`<path d="M${px} 20V166" stroke="#94A2B6" stroke-width=".8"/>`+active.filter(([key])=>valid(p[key])).map(([key,,color])=>`<circle cx="${px}" cy="${a.y(p[key])}" r="3" fill="white" stroke="${color}" stroke-width="1.5"/>`).join('');};return result;
    }
    function bars(data,{room=false,percent=false,unit=''}={}) {
        if(!Array.isArray(data)||!data.length)return empty();
        data=room?data:[...data].sort((a,b)=>(b.current??-Infinity)-(a.current??-Infinity));
        const ctx=context(room?'Nhu cầu theo loại phòng':'So sánh chi nhánh'),values=data.flatMap(d=>[d.current,d.previous]).filter(valid),lo=percent?0:Math.min(0,...values),hi=percent?100:Math.max(0,...values),span=hi-lo||1,x=v=>155+(v-lo)/span*325,zero=x(0),height=144/data.length;let content='';
        content+=`<path d="M${zero} 12V166" stroke="#DFE5EB"/>`;
        data.forEach((d,i)=>{const y=20+i*height,color=room?[C.blue,C.teal,C.violet][i%3]:valid(d.current)?intensity(d.current,values):C.gray;content+=`<g ${ctx.mark(d.name,comparison(d,unit),room?null:d.id)}>`+text(0,y+13,d.name,'start');if(valid(d.current)){content+=`<rect x="${Math.min(zero,x(d.current))}" y="${y+3}" width="${Math.abs(x(d.current)-zero)}" height="14" rx="1" fill="${color}"/>`;}if(valid(d.previous))content+=`<path d="M${x(d.previous)} ${y-1}v22" stroke="#233342" stroke-width="2"/>`;content+=text(550,y+14,number(d.current)+unit,'end','class="exec-data-label"')+'</g>';});
        [lo,lo+span/2,hi].forEach(v=>content+=text(x(v),189,number(v)+unit));return ctx.finish(content,'<span>Thanh: kỳ hiện tại</span><span>│ Kỳ trước</span>');
    }
    function heatmap(data) {
        if(!Array.isArray(data)||!data.length)return empty();
        const ctx=context('Mật độ sử dụng dịch vụ'),colors=['#E9F1F7','#C4D9E7','#85ADC7','#447B9F','#174D73'],max=Math.max(0,...data.map(d=>d.current).filter(valid)),slots=[...new Set(data.map(d=>d.slot))],days=['T2','T3','T4','T5','T6','T7','CN'];let content='';
        days.forEach((day,i)=>content+=text(86+i*67,14,day));slots.forEach((slot,j)=>{content+=text(42,41+j*23,slot,'end');days.forEach((day,i)=>{const d=data.find(p=>p.day===day&&p.slot===slot);if(!d||!valid(d.current))return;const level=max?Math.min(4,Math.floor(d.current/max*4)):0;content+=`<g ${ctx.mark(day+' · '+slot,comparison(d,' lượt'))}><rect x="${57+i*67}" y="${25+j*23}" width="58" height="19" rx="2" fill="${colors[level]}"/>`+text(86+i*67,39+j*23,number(d.current),'middle',`style="fill:${level>2?'white':'#233342'}"`)+'</g>';});});return ctx.finish(content,`<span class="exec-scale">Thấp ${colors.map(c=>`<i style="background:${c}"></i>`).join('')} Cao</span>`);
    }
    function grouped(data,{unit='',total=null}={}) {
        if(!Array.isArray(data)||!data.length)return empty();
        const shown=[...data].sort((a,b)=>(b.current??-Infinity)-(a.current??-Infinity)).slice(0,6),ctx=context('Kết quả bán theo sản phẩm'),a=axis(shown.flatMap(d=>[d.current,d.previous])),width=508/shown.length;let content=a.svg;
        shown.forEach((d,i)=>{const x=42+width*(i+.5);content+=`<g ${ctx.mark(d.name,comparison(d,unit,valid(total)&&total>0&&valid(d.current)?d.current/total*100:null))}>`;for(const [key,color,dx] of [['previous',C.gray,-17],['current',C.blue,2]])if(valid(d[key]))content+=`<rect x="${x+dx}" y="${Math.min(a.zero,a.y(d[key]))}" width="15" height="${Math.abs(a.y(d[key])-a.zero)}" fill="${color}"/>`;content+=text(x+9,a.y(d.current??0)-5,number(d.current),'middle','class="exec-data-label"')+label(x,182,d.name)+'</g>';});return ctx.finish(content,'<span><i class="exec-swatch" style="--swatch:#CBD4DF"></i>Kỳ trước</span><span><i class="exec-swatch" style="--swatch:#345CA8"></i>Kỳ hiện tại</span>');
    }
    function stacked(data,{percent=false,customers=false,categories=[]}={}) {
        if(!Array.isArray(data)||!data.length)return empty();
        const ctx=context(customers?'Khách hàng mới và khách cũ':'Cơ cấu hàng hóa theo chi nhánh'),keys=customers?[{id:'old',name:'Khách cũ',color:C.teal},{id:'new',name:'Khách mới',color:C.violet}]:categories.map((d,i)=>({...d,color:[C.blue,C.teal,C.violet,C.steel][i%4]}));
        if(!keys.length)return empty('Chưa có danh mục xác thực');
        const currentTotal=d=>keys.every(k=>valid(d.values[k.id]?.current))?keys.reduce((n,k)=>n+d.values[k.id].current,0):null;
        const prevTotal=d=>keys.every(k=>valid(d.values[k.id]?.previous))?keys.reduce((n,k)=>n+d.values[k.id].previous,0):null;
        const totals=data.map(currentTotal),a=axis([...totals,...data.map(prevTotal)],{percent}),width=508/data.length;let content=a.svg;
        data.forEach((d,i)=>{const total=totals[i],previous=prevTotal(d),x=42+width*(i+.5),w=Math.min(46,width*.48);let base=0;if(valid(total)&&total>0){for(const key of keys){const value=d.values[key.id],part=percent?value.current/total*100:value.current;content+=`<rect x="${x-w/2}" y="${a.y(base+part)}" width="${w}" height="${Math.max(0,a.y(base)-a.y(base+part))}" fill="${key.color}" ${ctx.mark(d.name+' · '+key.name,comparison(value,customers?' khách':'',value.current/total*100),d.id)}/>`;base+=part;}}if(customers&&valid(previous)&&(!percent||previous>0)){const marker=percent?d.values.old.previous/previous*100:previous;content+=`<path d="M${x-w/2-5} ${a.y(marker)}h${w+10}" stroke="#233342" stroke-dasharray="4 3" stroke-width="1.5"/>`;}if(!percent)content+=text(x,a.y(total??0)-6,number(total),'middle','class="exec-data-label"');content+=label(x,182,d.name);});
        return ctx.finish(content,keys.map(k=>`<span><i class="exec-swatch" style="--swatch:${k.color}"></i>${escape(k.name)}</span>`).join('')+(customers?`<span>┄ ${percent?'Tỷ lệ khách cũ':'Tổng khách'} kỳ trước</span>`:''));
    }
    function frequency(data) {
        if(!Array.isArray(data)||!data.length)return empty();
        const ctx=context('Tần suất giao dịch trong kỳ'),a=axis(data.flatMap(d=>[d.current,d.previous])),values=data.map(d=>d.current).filter(valid),total=values.reduce((a,b)=>a+b,0),width=508/data.length;let content=a.svg;
        data.forEach((d,i)=>{const x=42+width*(i+.5);content+=`<g ${ctx.mark(d.name,comparison(d,' khách',total>0&&valid(d.current)?d.current/total*100:null))}>`;if(valid(d.current))content+=`<rect x="${x-20}" y="${a.y(d.current)}" width="40" height="${Math.max(0,a.zero-a.y(d.current))}" fill="${intensity(d.current,values,'#CECAE1','#65518F')}"/>`;if(valid(d.previous))content+=`<path d="M${x-25} ${a.y(d.previous)}h50" stroke="#233342" stroke-dasharray="4 3" stroke-width="1.5"/>`;content+=text(x,a.y(d.current??0)-6,number(d.current),'middle','class="exec-data-label"')+text(x,187,d.name)+'</g>';});return ctx.finish(content,'<span>┄ Số khách kỳ trước</span>');
    }
    return {C,escape,valid,number,change,empty,line,bars,heatmap,grouped,stacked,frequency};
})();
