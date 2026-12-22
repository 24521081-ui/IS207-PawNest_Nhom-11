'use strict';
// Presentation helpers only. Inputs are already aggregated/authorized on the server.
window.BranchAnalytics = (() => {
    const ns='http://www.w3.org/2000/svg';
    const money=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(value/1000000)+' tr';
    function svg(tag,attrs={}){const node=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);return node;}
    function line(root,points){
        root.replaceChildren();
        if(!Array.isArray(points)||!points.length){root.textContent='Chưa có dữ liệu doanh thu lũy kế.';return null;}
        if(points.some(p=>typeof p.label!=='string'||[p.current,p.previous].some(v=>v!==null&&!Number.isFinite(v))))throw Error('Dữ liệu biểu đồ không hợp lệ.');
        const values=points.flatMap(p=>[p.current,p.previous]).filter(v=>v!==null);
        if(!values.length){root.textContent='Chưa có dữ liệu doanh thu lũy kế.';return null;}
        const min=Math.min(0,...values),max=Math.max(1,...values),range=max-min;
        const x=i=>44+(points.length===1?0:i/(points.length-1)*500),y=v=>174-(v-min)/range*145;
        const chart=svg('svg',{viewBox:'0 0 560 205',role:'img','aria-label':'Doanh thu lũy kế hai kỳ',tabindex:0});chart.classList.add('vt05-revenue-svg');
        for(let i=0;i<4;i++){const value=min+range*i/3,yy=y(value);chart.append(svg('path',{d:`M44 ${yy}H544`,stroke:'#edf0f4','stroke-dasharray':'3 4'}));const text=svg('text',{x:0,y:yy+4});text.textContent=money(value);chart.append(text);}
        function path(key){let d='',open=false;points.forEach((p,i)=>{if(p[key]===null){open=false;return;}d+=(open?'L':'M')+x(i)+' '+y(p[key]);open=true;});return d;}
        for(const [key,color] of [['previous','#b5d8fc'],['current','#518cf5']])chart.append(svg('path',{d:path(key),stroke:color,'stroke-width':2.5,fill:'none'}));
        const currentSegments=[];let segment=[];points.forEach((p,i)=>{if(p.current===null){if(segment.length)currentSegments.push(segment);segment=[];}else segment.push([i,p.current]);});if(segment.length)currentSegments.push(segment);
        for(const segment of currentSegments){const d='M'+segment.map(([i,v])=>x(i)+' '+y(v)).join('L')+`L${x(segment.at(-1)[0])} ${y(0)}L${x(segment[0][0])} ${y(0)}Z`;const fill=svg('path',{d,fill:'#edf4ff','fill-opacity':'.65'});chart.insertBefore(fill,chart.querySelector('path[stroke="#b5d8fc"]'));}
        const ticks=[...new Set([0,Math.floor((points.length-1)/2),points.length-1])];for(const i of ticks){const text=svg('text',{x:x(i),y:199,'text-anchor':i===0?'start':i===points.length-1?'end':'middle'});text.textContent=points[i].label;chart.append(text);}
        const guide=svg('path',{stroke:'#aab7c6','stroke-dasharray':'3 3',visibility:'hidden'}),dot=svg('circle',{r:4,fill:'#518cf5',visibility:'hidden'});chart.append(guide,dot);root.append(chart);
        const tip=document.createElement('div');tip.className='vt05-chart-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;root.append(tip);
        let index=0;
        function show(i){index=Math.max(0,Math.min(points.length-1,i));const p=points[index];guide.setAttribute('d',`M${x(index)} 20V174`);guide.setAttribute('visibility','visible');dot.setAttribute('visibility',p.current===null?'hidden':'visible');if(p.current!==null){dot.setAttribute('cx',x(index));dot.setAttribute('cy',y(p.current));}tip.hidden=false;tip.textContent=p.label+'\nKỳ hiện tại: '+(p.current===null?'Chưa đến thời điểm':money(p.current))+'\nKỳ đối chiếu: '+(p.previous===null?'Chưa có dữ liệu':money(p.previous));tip.style.left=Math.max(0,Math.min(62,index/Math.max(1,points.length-1)*70))+'%';}
        function hide(){guide.setAttribute('visibility','hidden');dot.setAttribute('visibility','hidden');tip.hidden=true;}
        chart.addEventListener('pointermove',event=>{const bounds=chart.getBoundingClientRect();show(Math.round(((event.clientX-bounds.left)/bounds.width*560-44)/500*(points.length-1)));});chart.addEventListener('pointerleave',hide);chart.addEventListener('focus',()=>show(index));chart.addEventListener('blur',hide);chart.addEventListener('keydown',event=>{if(event.key==='Escape')hide();if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));}});
        const details=document.createElement('details'),summary=document.createElement('summary'),table=document.createElement('table');details.className='vt05-chart-data';summary.textContent='Xem dữ liệu doanh thu';details.append(summary);const head=table.createTHead().insertRow();for(const label of ['Thời điểm','Kỳ hiện tại','Kỳ đối chiếu']){const th=document.createElement('th');th.textContent=label;head.append(th);}const rows=table.createTBody();for(const p of points){const row=rows.insertRow();for(const value of [p.label,p.current===null?'Chưa đến thời điểm':money(p.current),p.previous===null?'Chưa có dữ liệu':money(p.previous)])row.insertCell().textContent=value;}details.append(table);root.append(details);
        return {show,hide};
    }
    function donut(root,entries){
        const donut=root.querySelector('#vt05-donut'),buttons=[...root.querySelectorAll('[data-source]')],keys=['blue','mint','violet'],colors=['#518cf5','#36c9a0','#a38aeb'];
        if(entries.length!==3||entries.some((e,i)=>e.key!==keys[i]||!Number.isFinite(e.value)||e.value<0))throw Error('Cơ cấu doanh thu không phù hợp với donut.');
        const total=entries.reduce((sum,e)=>sum+e.value,0);donut.querySelector('svg')?.remove();donut.classList.toggle('has-data',total>0);
        let selected=null;const controller=new AbortController(),signal=controller.signal;
        const chart=svg('svg',{viewBox:'0 0 142 142','aria-label':'Cơ cấu doanh thu'});chart.classList.add('vt05-donut-svg');let offset=0;
        const arcs=entries.map((entry,i)=>{const share=total?entry.value/total*100:0,circle=svg('circle',{cx:71,cy:71,r:59,pathLength:100,fill:'none',stroke:colors[i],'stroke-width':17,'stroke-dasharray':`${Math.max(0,share-.5)} ${100-Math.max(0,share-.5)}`,'stroke-dashoffset':-offset,transform:'rotate(-90 71 71)',tabindex:entry.value>0?0:-1,role:'button','aria-label':entry.label+' '+money(entry.value)});offset+=share;circle.dataset.donut=entry.key;chart.append(circle);return circle;});
        function render(hover=null){const active=hover??selected,item=entries.find(e=>e.key===active),center=donut.querySelector('span');center.querySelector('strong').textContent=total?money(item?.value??total):'0';center.querySelector('small').textContent=item?(item.value/total*100).toLocaleString('vi-VN',{maximumFractionDigits:1})+'% · '+item.label:total?'triệu đồng':'Chưa có doanh thu';buttons.forEach((button,i)=>{button.setAttribute('aria-pressed',String(selected===entries[i].key));button.style.opacity=active&&entries[i].key!==active?'.45':'1';});arcs.forEach((arc,i)=>arc.style.opacity=active&&entries[i].key!==active?'.45':'1');}
        function select(key){selected=selected===key?null:key;render();}
        entries.forEach((entry,i)=>{const button=buttons[i];button.disabled=!total||entry.value===0;button.lastElementChild.textContent=money(entry.value);button.querySelector('small').textContent=total?(100*entry.value/total).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%':'0%';for(const node of [button,arcs[i]]){node.addEventListener('mouseenter',()=>render(entry.key),{signal});node.addEventListener('mouseleave',()=>render(),{signal});node.addEventListener('focus',()=>render(entry.key),{signal});node.addEventListener('blur',()=>render(),{signal});node.addEventListener('click',()=>select(entry.key),{signal});}arcs[i].addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(entry.key);}},{signal});});
        if(total)donut.prepend(chart);render();document.addEventListener('keydown',event=>{if(event.key==='Escape'){selected=null;render();}},{signal});root.querySelector('#vt05-period')?.addEventListener('change',()=>{selected=null;render();},{signal});
        return {reset(){selected=null;render();},destroy(){controller.abort();}};
    }
    return {line,donut};
})();
