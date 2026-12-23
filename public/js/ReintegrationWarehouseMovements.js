'use strict';
(async () => {
 if(document.readyState!=='complete')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
 const root=document.getElementById('warehouse-movements');if(!root)return;
 const $=id=>document.getElementById('wm-'+id);
 const escape=v=>String(v??'').replace(/\bgrooming\b/gi, 'chăm sóc lông').replace(/microfiber/gi, 'sợi nhỏ').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim();
 const operations={RECEIPT:'Nhập kho',ORDER_HOLD:'Giữ tồn',ORDER_RELEASE:'Nhả tồn',ORDER_OUT:'Xuất đơn hàng',POS_OUT:'Bán tại quầy',GROOMING_OUT:'Vật tư chăm sóc đã dùng',RETURN_IN:'Hoàn hàng',AUDIT:'Điều chỉnh kiểm kê',WASTE:'Thất thoát'};
 const presets=['Hôm nay','Hôm qua','7 ngày gần nhất','30 ngày gần nhất','Tháng này','Tùy chỉnh','Tất cả thời gian'];
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const clock=document.getElementById('reception-clock');
 const tick=()=>{if(clock)clock.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());};tick();setInterval(tick,30000);
 const shift=(date,n)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
 let sku=new URL(location.href).searchParams.get('sku')||'',period=sku?3:0,operation='',query='',page=1,ascending=false,active=null,opener=null;
 let custom=null;
 let rows=source.admin?.preview && new URL(location.href).searchParams.get('sampleData')==='1' ? (window.PawNestRoleSamples?.movements || []) : null;
 if(!source.admin?.preview){
  const all=async phanHe=>{const result=[];for(let page=1;page<=1000;page++){const data=(await P.api('api/kho.php?'+new URLSearchParams({phan_he:phanHe,action:'danh-sach',page}))).data;result.push(...data.items);if(!data.has_more)return result;}throw Error('Danh sách vượt giới hạn tải.');};
  try{
   const [ledger,stock]=await Promise.all([all('bien-dong'),all('ton-kho')]);
   const products=new Map(stock.map(r=>[r.Ma_SKU,r]));
   rows=ledger.map(r=>{const p=products.get(r.Ma_SKU);return {id:String(r.Ma_BD_TK),sku:r.Ma_SKU,name:p?.Ten_SP||r.Ma_SKU,variant:p?.Ten_Phan_Loai||'',unit:p?.Don_Vi_Tinh||'',timestamp:r.Thoi_Diem_Phat_Sinh,type:r.Loai_Bien_Dong,physicalDelta:r.SL_Bien_Dong_Thuc_Te,reservedDelta:r.SL_Bien_Dong_Giu_Cho,source:r.Ma_Chung_Tu_Tham_Chieu,note:'Người ghi nhận: '+(r.Ma_NV_Ghi_Nhan||'Chưa có dữ liệu'),before:null,after:null};});
   // The API does not publish historical snapshots. Leave them unknown rather than fabricate balances.
   period=6;
  }catch(error){$('message').textContent='Không tải được sổ kho: '+error.message;}
 }
 const fmt=v=>v===null||v===undefined?'Chưa có dữ liệu':new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3}).format(Number(v));
 const neutral=r=>['ORDER_HOLD','ORDER_RELEASE'].includes(r.type);
 const delta=r=>neutral(r)?r.reservedDelta:r.physicalDelta;
 const amount=r=>`${Number(delta(r))>0?'+':Number(delta(r))<0?'−':''}${fmt(Math.abs(Number(delta(r))))} ${escape(r.unit||'')}`;
 const color=r=>neutral(r)?'wm-neutral':Number(delta(r))>0?'wm-increase':'wm-decrease';
 function dates(){const t=today();if(period===6)return null;if(period===5)return custom;return [period===0?t:period===1?shift(t,-1):period===2?shift(t,-6):period===3?shift(t,-29):t.slice(0,7)+'-01',period===1?shift(t,-1):t];}
 function closeMenus(){for(const key of ['time','operation']){$(key+'-menu').hidden=true;$(key).setAttribute('aria-expanded','false');}}
 function closePanel(){const id=active;active=null;$('panel').hidden=true;root.querySelectorAll('.is-selected').forEach(e=>e.classList.remove('is-selected'));(root.querySelector(`[data-movement="${CSS.escape(String(id))}"] button`)||opener)?.focus();}
 function changed(){page=1;if(active!==null)closePanel();render();}
 function render(){
  $('clear').hidden=!$('search').value;$('context').hidden=!sku;$('context').textContent=sku+' ×';
  $('time').textContent=period===5?custom.join(' – ')+' ▾':presets[period]+' ▾';$('time').title=$('time').textContent;
  $('operation').textContent=(operations[operation]||({'increase':'Tăng tồn','decrease':'Giảm tồn','reservation':'Giữ / nhả tồn'}[operation])||'Nghiệp vụ')+' ▾';$('operation').title=$('operation').textContent;
  $('presets').innerHTML=presets.map((p,i)=>`<button type="button" data-period="${i}" aria-pressed="${i===period}">${i===period?'✓ ':''}${p}</button>`).join('');
  $('operation-menu').innerHTML=[['','Tất cả nghiệp vụ'],['increase','Tăng tồn'],['decrease','Giảm tồn'],['reservation','Giữ / nhả tồn'],...Object.entries(operations)].map(([key,label])=>`<button data-operation="${key}" aria-pressed="${key===operation}">${key===operation?'✓ ':''}${label}</button>`).join('');
  if(!rows)return;
  const range=dates();const all=rows.filter(r=>{const date=r.timestamp.slice(0,10);return (!sku||r.sku===sku)&&(!range||date>=range[0]&&date<=range[1])&&normalize([r.name,r.sku,r.variant,r.source,r.id].join(' ')).includes(query)&&(!operation||operation===r.type||operation==='reservation'&&neutral(r)||operation==='increase'&&!neutral(r)&&Number(r.physicalDelta)>0||operation==='decrease'&&!neutral(r)&&Number(r.physicalDelta)<0);}).sort((a,b)=>(a.timestamp.localeCompare(b.timestamp)|| (BigInt(a.id)>BigInt(b.id)?1:BigInt(a.id)<BigInt(b.id)?-1:0))*(ascending?1:-1));
  const pages=Math.max(1,Math.ceil(all.length/20));page=Math.min(page,pages);
  $('message').textContent=!rows.length?'Chưa có biến động kho.':!all.length?'Không có kết quả phù hợp.':'';
  $('rows').innerHTML=all.map(r=>`<tr data-movement="${escape(r.id)}" class="${r.id===active?'is-selected':''}"><td>${escape(r.timestamp.slice(11,16))}<small>${escape(r.timestamp.slice(0,10).split('-').reverse().join('/'))}</small></td><td>${escape(r.name)}<small>${escape(r.variant)} · ${escape(r.sku)}</small></td><td>${escape(operations[r.type]||r.type)}</td><td class="${color(r)}">${amount(r)}</td><td>${fmt(r.after?.physical)} ${r.after?.physical!=null?escape(r.unit):''}</td><td>${escape(r.source)}</td><td><button aria-label="Chi tiết biến động ${escape(r.id)}">›</button></td></tr>`).join('');
  $('count').textContent='';
  const nums=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>0&&n<=pages).sort((a,b)=>a-b);
  $('pages').replaceChildren();
 }
 function detail(r,button){if(active===r.id){closePanel();return;}const wasClosed=$('panel').hidden;active=r.id;opener=button;
  $('detail').innerHTML=`<p>${escape(r.id)} · ${escape(r.timestamp.replace('T',' '))}</p><h3>${escape(r.name)}</h3><small>${escape(r.variant)} · ${escape(r.sku)}</small><p>${escape(operations[r.type]||r.type)}</p><p class="wm-quantity ${color(r)}">${amount(r)}</p><p>Đơn vị: ${escape(r.unit||'Chưa có dữ liệu')}</p><table class="wm-snapshot"><thead><tr><th>Đại lượng</th><th>Trước</th><th>Sau</th></tr></thead><tbody>${[['physical','Thực tế'],['reserved','Giữ chỗ'],['available','Khả dụng']].map(([k,label])=>`<tr><td>${label}</td><td>${fmt(r.before?.[k])}</td><td class="${r.after?.[k]!=null&&r.before?.[k]!=null&&r.before[k]!==r.after[k]?'wm-changed':''}">${fmt(r.after?.[k])}</td></tr>`).join('')}</tbody></table><p>Chứng từ nguồn: ${escape(r.source)}</p>${['RECEIPT','AUDIT'].includes(r.type)?`<a href="${escape(P.url(r.type==='RECEIPT'?'warehouse-inbound':'warehouse-stocktake',{document:r.source}))}">Mở chứng từ nguồn ›</a>`:''}${r.note?`<p>${escape(r.note)}</p>`:''}<button id="wm-history">Lịch sử biến động mặt hàng ›</button>`;
  $('panel').hidden=false;render();$('history').onclick=()=>{sku=r.sku;period=3;operation='';query='';$('search').value='';changed();$('context').focus();};if(wasClosed)$('close').focus();
 }
 for(const key of ['time','operation'])$(key).onclick=()=>{const open=$(key+'-menu').hidden;closeMenus();if(open){$('presets').hidden=false;$('custom').hidden=true;$(key+'-menu').hidden=false;$(key).setAttribute('aria-expanded','true');$(key+'-menu').querySelector('button')?.focus();}};
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.period!==undefined){const i=Number(b.dataset.period);if(i===5){$('presets').hidden=true;$('custom').hidden=false;$('from').value=custom?.[0]||today();$('to').value=custom?.[1]||today();$('from').max=$('to').max=today();$('validation').textContent='';$('from').focus();}else{period=i;closeMenus();changed();$('time').focus();}}
  if(b?.dataset.operation!==undefined){operation=b.dataset.operation;closeMenus();changed();$('operation').focus();}if(b?.dataset.page){page=Number(b.dataset.page);render();$('pages').querySelector('[aria-current=page]')?.focus();}const row=e.target.closest('[data-movement]');if(row)detail(rows.find(r=>String(r.id)===row.dataset.movement),row.querySelector('button'));
 });
 $('back').onclick=()=>{$('custom').hidden=true;$('presets').hidden=false;$('presets').querySelector('button').focus();};
 $('custom').onsubmit=e=>{e.preventDefault();const a=$('from').value,b=$('to').value;if(!a||!b||a>b||b>today()){$('validation').textContent='Chọn đủ ngày, từ ngày không sau đến ngày và không ở tương lai.';return;}custom=[a,b];period=5;closeMenus();changed();$('time').focus();};
 $('search').oninput=()=>{query=normalize($('search').value);changed();};$('clear').onclick=()=>{$('search').value='';query='';changed();$('search').focus();};
 $('context').onclick=()=>{sku='';const url=new URL(location.href);url.searchParams.delete('sku');history.replaceState(null,'',url);changed();$('search').focus();};
 $('sort').onclick=()=>{ascending=!ascending;$('sort').textContent='Thời gian '+(ascending?'↑':'↓');$('sort').closest('th').setAttribute('aria-sort',ascending?'ascending':'descending');changed();};$('close').onclick=closePanel;
 document.addEventListener('click',e=>{if(!e.target.closest('.wm-filter'))closeMenus();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const key=['time','operation'].find(k=>!$(k+'-menu').hidden);if(key){closeMenus();$(key).focus();}else if(active!==null)closePanel();}if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)&&e.target.closest('.wm-menu')){const buttons=[...e.target.closest('.wm-menu').querySelectorAll('button')].filter(b=>b.getClientRects().length);if(!buttons.length)return;const i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();}});
 render();
})();
