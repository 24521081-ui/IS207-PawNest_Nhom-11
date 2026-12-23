'use strict';
(() => {
 const root=document.getElementById('warehouse-inventory');if(!root)return;
 const $=id=>document.getElementById('wi-'+id), S=window.WarehouseStatus;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const data=!!window.warehouseOverviewLive?window.warehouseOverviewLive:null, items=data?.inventory||[];
 let status=new URLSearchParams(location.search).get('inventoryStatus')||'',category='',search='',page=1,descending=false,active=null,opener=null;
 if(!S.meta[status])status='';
 const selected=new Set(),size=20;let countMode=false;const originalHead=root.querySelector('thead').innerHTML;
 const normalSearch=$('search').placeholder;
 const countEligible=i=>window.WarehouseCountDraft.quantity(String(i.actual))!==null&&!!i.unit;
 window.WarehouseInventorySelection={selected:()=>[...selected],allWarehouse:()=>{items.filter(i=>countEligible(i)).forEach(i=>selected.add(i.sku));render();}};
 const fmt=v=>v===null||v===undefined?'—':new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3}).format(Number(v));
 const badge=item=>{const key=S.classify(item);return key?`<span class="wi-dot ${key}"></span>${S.meta[key].label}`:'Dữ liệu không hợp lệ';};
 function filtered(){return items.filter(i=>(!status||S.classify(i)===status)&&(!category||i.category===category)&&S.normalize([i.sku,i.name,i.variant].join(' ')).includes(search)).sort((a,b)=>{if(search){const exact=Number(S.normalize(b.sku)===search)-Number(S.normalize(a.sku)===search);if(exact)return exact;}return (descending?-1:1)*(Number(a.available)-Number(b.available))||a.sku.localeCompare(b.sku);});}
 function selectable(i){return countMode?countEligible(i):S.classify(i)&&!window.WarehouseWorkspace?.hasSku(i.sku);}
 function visibleRows(){const all=filtered();return countMode?all.slice((page-1)*size,page*size):all;}
 function render(){
  $('tabs').innerHTML=[['','Tất cả'],...Object.entries(S.meta).map(([k,v])=>[k,v.label])].map(([key,label])=>`<button data-status="${key}" aria-current="${status===key}">${label}</button>`).join('');
  $('clear').hidden=!$('search').value;$('filter').classList.toggle('is-active',!!category);
  if(!data)return;
  const all=filtered();page=Math.max(1,Math.min(page,Math.ceil(all.length/size)));const visible=countMode?all.slice((page-1)*size,page*size):all;
  $('message').textContent=!items.length?'Chưa có mặt hàng.':!all.length?'Không có kết quả phù hợp.':items.some(i=>!S.classify(i))?'Một số mặt hàng thiếu thông tin tồn kho. Vui lòng kiểm tra với quản lý.':'';
  if(countMode){$('rows').innerHTML=visible.map(i=>`<tr><td><input type="checkbox" data-select="${esc(i.sku)}" aria-label="Chọn ${esc(S.text(i.name))}" ${countMode&&!countEligible(i)?'disabled':''} ${selected.has(i.sku)?'checked':''}></td><td>${esc(i.sku)}</td><td>${esc(S.text(i.name))}<small>${esc(S.text(i.variant))} · ${esc(i.unit)}</small></td><td>${esc(i.category||'Chưa có danh mục')}</td><td>${fmt(i.actual)}</td></tr>`).join('');}else $('rows').innerHTML=visible.map(i=>`<tr data-row="${esc(i.sku)}" class="${active===i.sku?'is-open':''}"><td><input type="checkbox" data-select="${esc(i.sku)}" aria-label="Chọn ${esc(S.text(i.name))}" ${selected.has(i.sku)?'checked':''}></td><td>${esc(i.sku)}</td><td>${esc(S.text(i.name))}<small>${esc(S.text(i.variant))} · ${esc(i.unit||'Chưa có đơn vị')}</small></td><td>${fmt(i.actual)}</td><td>${fmt(i.reserved)}</td><td class="wi-available ${S.classify(i)||''}">${fmt(i.available)}</td><td>${fmt(i.minimum)}</td><td>${badge(i)}</td><td><button data-detail="${esc(i.sku)}" aria-label="Chi tiết ${esc(S.text(i.name))}">›</button></td></tr>`).join('');
  const eligible=visible.filter(selectable),count=eligible.filter(i=>selected.has(i.sku)).length;$('all').disabled=!eligible.length;$('all').checked=count>0&&count===eligible.length;$('all').indeterminate=count>0&&count<eligible.length;
  $('create').disabled=![...selected].some(sku=>S.classify(items.find(i=>i.sku===sku)));$('create').textContent=`＋ Lập phiếu nhập${selected.size?' ('+selected.size+')':''}`;
  $('count').textContent='';
  const pages=Math.max(1,Math.ceil(all.length/size)),numbers=[...new Set([1,page-1,page,page+1,pages])].filter(p=>p>0&&p<=pages).sort((a,b)=>a-b);
  window.dispatchEvent(new Event('warehouse-selection-updated'));
  $('pages').innerHTML=countMode&&pages>1?numbers.map(n=>`<button type="button" data-page="${n}" aria-current="${page===n?'page':'false'}">${n}</button>`).join(''):'';
 }
 function reset(){page=1;if(!countMode)selected.clear();close();render();}
 function close(){if(active)opener=[...root.querySelectorAll('[data-detail]')].find(b=>b.dataset.detail===active)||opener;active=null;$('panel').hidden=true;opener?.focus();root.querySelectorAll('.is-open').forEach(e=>e.classList.remove('is-open'));}
 window.WarehouseInventoryDetail = item => {
  const source=window.warehouseReceiptLive,assigned=source?.assignments?.[item.sku];
  const supplier=source?.suppliers?.find(s=>s.id===assigned&&s.active)?.name;
  const receipts=(source?.receipts||[]).filter(r=>r.lines.some(l=>l.sku===item.sku));
  const identity=[item.sku,S.text(item.variant)].filter(Boolean).map(esc).join(' · ');
  const metadata=[['Nhóm hàng',item.category],['Đơn vị tính',item.unit]].filter(([,v])=>v);
  const stats=[['Thực tế',item.actual],['Giữ chỗ',item.reserved],['Tối thiểu',item.minimum]];
  return `<div class="wi-stock-detail"><h3>${esc(S.text(item.name))}</h3><small>${identity}</small>
    <dl>${metadata.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    <div class="wi-stock-available"><span>Khả dụng</span><strong>${fmt(item.available)}</strong></div>
    <dl class="wi-stock-stats">${stats.map(([label,value])=>`<div><dt>${label}</dt><dd>${fmt(value)}</dd></div>`).join('')}</dl>
    <p>${badge(item)}</p><section><h4>Nhà cung cấp</h4><p>${esc(supplier||'Chưa có nhà cung cấp')}</p></section>
    <section><h4>Lịch sử nhập kho</h4>${receipts.length?receipts.map(r=>{
      const line=r.lines.find(l=>l.sku===item.sku);
      return `<div class="wi-stock-history"><span><strong>${esc(r.id)}</strong><small>${esc(S.label(r.status))}${r.approved?' · '+esc(r.approved.slice(0,10).split('-').reverse().join('/')):''}</small></span><span>${fmt(line.quantity)} ${esc(line.unit)}</span></div>`;
    }).join(''):'<p>Chưa có phiếu nhập.</p>'}</section></div>`;
 };
 function detail(sku,button){
  if(active===sku){close();return;}
  const item=items.find(i=>i.sku===sku);
  if(!item)return;
  active=sku;opener=button;$('title').textContent='Chi tiết tồn kho';
  const movement='index.php?'+new URLSearchParams({trang:'warehouse-movements',sku});
  $('detail').innerHTML=window.WarehouseInventoryDetail(item)+`<a href="${esc(movement)}">Xem lịch sử biến động</a>`;
  $('panel').hidden=false;render();
 }
 $('category').insertAdjacentHTML('beforeend',[...new Set(items.map(i=>i.category).filter(Boolean))].map(c=>`<option>${esc(c)}</option>`).join(''));
 $('search').addEventListener('input',()=>{search=S.normalize($('search').value);reset();});$('clear').onclick=()=>{$('search').value='';search='';reset();$('search').focus();};
 $('category').onchange=()=>{category=$('category').value;reset();};$('reset').onclick=()=>{category='';$('category').value='';reset();};
 function pop(open){$('popover').hidden=!open;$('filter').setAttribute('aria-expanded',String(open));}
 $('filter').onclick=()=>pop($('popover').hidden);$('filter-close').onclick=()=>{pop(false);$('filter').focus();};document.addEventListener('click',e=>{if(!e.target.closest('.wi-filter'))pop(false);});
 function bindSort(){if(!$('sort'))return;$('sort').onclick=()=>{descending=!descending;page=1;$('sort').textContent='Khả dụng '+(descending?'↓':'↑');$('sort').closest('th').setAttribute('aria-sort',descending?'descending':'ascending');render();};}bindSort();
 root.addEventListener('change',e=>{if(e.target.id!=='wi-all'&&!e.target.dataset.select)return;if(e.target.id==='wi-all')visibleRows().filter(selectable).forEach(i=>e.target.checked?selected.add(i.sku):selected.delete(i.sku));else if(e.target.dataset.select)e.target.checked?selected.add(e.target.dataset.select):selected.delete(e.target.dataset.select);render();});
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.hasAttribute('data-status')){status=b.dataset.status;reset();}if(b?.dataset.page){page=Number(b.dataset.page);render();}const row=e.target.closest('[data-row]');if(!countMode&&row&&!e.target.closest('input,label')&&(!b||b.hasAttribute('data-detail')))detail(row.dataset.row,row.querySelector('[data-detail]'));});
 $('close').onclick=close;document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('popover').hidden){pop(false);$('filter').focus();}else close();}});

 window.addEventListener('warehouse-selector-mode',e=>{countMode=e.detail==='count';selected.clear();$('tabs').hidden=countMode;$('create').hidden=countMode;$('search').placeholder=countMode?'Tìm sản phẩm, mã SKU...':normalSearch;$('filter').lastChild.textContent=countMode?'Danh mục':'Bộ lọc';status='';search='';category='';$('search').value='';$('category').value='';root.classList.toggle('is-count-selector',countMode);root.querySelector('thead').innerHTML=countMode?'<tr><th><input id="wi-all" type="checkbox" aria-label="Chọn trang hiện tại"></th><th>Mã SKU</th><th>Sản phẩm</th><th>Danh mục</th><th>Tồn thực tế</th></tr>':originalHead;bindSort();reset();});
 window.addEventListener('warehouse-inventory-filter',e=>{status=S.meta[e.detail]?e.detail:'';category='';$('category').value='';search='';$('search').value='';reset();});
 window.addEventListener('warehouse-selection-clear',()=>{selected.clear();render();});
 const clock=document.getElementById('reception-clock');if(clock)clock.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'}).format(new Date());render();
})();
