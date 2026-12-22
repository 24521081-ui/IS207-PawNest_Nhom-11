'use strict';
// Existing HTTP contracts only. No StaffDemo/fixture/storage as business source.
(() => {
const get=async endpoint=>(await P.api('api/'+endpoint)).data;
async function all(endpoint){let rows=[];for(let page=1;page<=1000;page++){const response=await get(endpoint+'&page='+page);rows.push(...response.items);if(!(response.has_more||page<(response.pagination?.total_pages||1)))return rows;}throw Error('Danh sách vượt giới hạn tải.');}
const backendLink=(route,label)=>{const a=document.createElement('a');a.href='index.php?'+new URLSearchParams({trang:route,backend:'1'});a.textContent=label;a.style.cssText='display:inline-block;padding:9px 12px;margin:0 8px 14px 0;border:1px solid #d6dce1;border-radius:4px;font-size:12px';return a;};
async function warehouse(){const host=document.getElementById('warehouse-workspace');if(!host)return;
 const controls=document.createElement('div');controls.append(backendLink(source.page==='warehouse-dashboard'?'warehouse-inbound':source.page,'Lập, sửa và xử lý chứng từ'),backendLink('warehouse-inventory','Nghiệp vụ kho'));host.before(controls);
 controls.addEventListener('click',event=>{if(event.target.closest('a'))event.stopPropagation();});
 try{
 const [stock,receipts,counts,ledger]=await Promise.all([all('kho.php?phan_he=ton-kho&action=danh-sach'),all('kho.php?phan_he=nhap-kho&action=danh-sach'),all('kho.php?phan_he=kiem-ke&action=danh-sach'),get('kho.php?phan_he=bien-dong&action=danh-sach')]);
 window.warehouseOverviewLive={inventory:stock.map(r=>({sku:r.Ma_SKU,name:r.Ten_SP,variant:r.Ten_Phan_Loai,actual:r.SL_Ton_Thuc_Te,reserved:r.SL_Giu_Cho,available:r.SL_Kha_Dung,minimum:r.Dinh_Muc_Ton_Toi_Thieu,unit:'',category:r.Ma_DM_SP})),documents:[],events:ledger.items.slice(0,6).map(r=>[r.Thoi_Diem_Phat_Sinh,r.Loai_Bien_Dong,r.Ma_SKU+' · '+r.Ma_Chung_Tu_Tham_Chieu])};
 const details=await Promise.all(receipts.map(r=>get('kho.php?phan_he=nhap-kho&action=chi-tiet&id='+encodeURIComponent(r.Ma_PNH))));
 const countDetails=await Promise.all(counts.map(r=>get('kho.php?phan_he=kiem-ke&action=chi-tiet&id='+encodeURIComponent(r.Ma_PKK))));
 window.warehouseReceiptLive={branch:source.admin.branchCode,warehouse:stock[0]?.Ma_Kho,suppliers:[...new Set(details.map(r=>r.Nha_Cung_Cap).filter(Boolean))].map(name=>({id:name,name,active:true})),assignments:{},receipts:details.map(r=>({id:r.Ma_PNH,supplier:r.Nha_Cung_Cap,created:r.Ngay_Tao,creator:r.Ma_NV_Lap,status:r.Trang_Thai,branch:r.Ma_CN,warehouse:r.Ma_Kho,note:r.Ghi_Chu,lines:r.items.map(l=>({sku:l.Ma_SKU,quantity:l.So_Luong,unit:null}))}))};
 window.warehouseCountLive=countDetails.map(r=>({id:r.Ma_PKK,created:r.Ngay_Tao?.slice(0,10).split('-').reverse().join('/'),time:r.Ngay_Tao?.slice(11,16),creator:r.Ma_NV_Lap,status:r.Trang_Thai,lines:r.items.map(l=>({sku:l.Ma_SKU,name:l.Ten_SP,variant:l.Ten_Phan_Loai,unit:null,system:l.SL_He_Thong,count:l.Ly_Do==null?null:l.SL_Thuc_Te,reason:l.Ly_Do}))}));
 window.warehouseOverviewLive.documents=[{title:'Phiếu nhập kho',route:'warehouse-inbound',state:'Nháp',count:details.filter(r=>r.Trang_Thai==='Nháp').length,rows:details.filter(r=>r.Trang_Thai==='Nháp').map(r=>[r.Ma_PNH,r.Nha_Cung_Cap||'Chưa có nhà cung cấp',r.items.length+' mặt hàng'])},{title:'Phiếu kiểm kê',route:'warehouse-stocktake',state:'Nháp',count:counts.filter(r=>r.Trang_Thai==='Nháp').length,rows:counts.filter(r=>r.Trang_Thai==='Nháp').map(r=>[r.Ma_PKK,r.Ghi_Chu||'',r.Ngay_Tao])}];
 await mountWarehouse();
 host.querySelectorAll('*').forEach(node=>{if(node.childNodes.length===1&&node.firstChild.nodeType===Node.TEXT_NODE&&node.textContent.includes('Ngày mẫu'))node.textContent=node.textContent.replace('Ngày mẫu','Cập nhật');});
 // Real mutations remain in the existing backend forms until their refined editors are connected.
 const disclosure=document.createElement('p');disclosure.textContent='Dữ liệu kho từ API thật. Đơn vị tính, nhà cung cấp theo SKU chưa được API cung cấp; dùng nút nghiệp vụ để lập, sửa và xử lý chứng từ trên backend.';disclosure.style.cssText='font-size:12px;color:#526176';controls.append(disclosure);
 }catch(error){
   const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='Không tải được dữ liệu kho: '+error.message;
   const retry=document.createElement('button');retry.type='button';retry.textContent='Thử lại';retry.onclick=()=>location.reload();p.append(' ',retry);controls.append(p);
   // Mount the same tables, filters and draft editors with no business data.
   // A failed read must never remove the approved workspace or become a zero-stock snapshot.
   await mountWarehouse();
 }
}
let warehouseMounted=false;
async function mountWarehouse(){
 if(warehouseMounted)return;warehouseMounted=true;
 for(const name of ['WarehouseReceiptDraft','WarehouseCountDraft','WarehouseOverview','WarehouseInventory','WarehouseReceipts','WarehouseCount'])await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='js/Reintegration'+name+'.js';script.onload=resolve;script.onerror=()=>reject(Error('Không tải được thành phần giao diện kho.'));document.body.append(script);});
}
async function branch(){const root=document.getElementById('vt05-overview');if(!root)return;
 root.prepend(backendLink('branch-dashboard','Báo cáo và nghiệp vụ hiện có'));
 let revision=0;
 async function refresh(){const version=++revision;root.dataset.state='LOADING';try{
 const period=root.querySelector('#vt05-period').value,today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 let start=today.slice(0,7)+'-01',end=today;
 if(period==='today')start=today;
 if(period==='last7')start=new Date(Date.parse(today+'T12:00:00+07:00')-6*86400000).toISOString().slice(0,10);
 if(period==='previousMonth'){const first=new Date(today.slice(0,7)+'-01T12:00:00+07:00');end=new Date(first.getTime()-86400000).toISOString().slice(0,10);start=end.slice(0,7)+'-01';}
 const [report,stock,physical]=await Promise.all([get('bao-cao.php?action=tong-quan-chi-nhanh&tu_ngay='+start+'&den_ngay='+end),all('kho.php?phan_he=ton-kho&action=danh-sach&tinh_trang=ton-thap'),get('dich-vu-dat-lich.php?action=phong')]);if(version!==revision)return;
 root.querySelector('[data-kpi="orders"] .vt05-value').textContent=report.ban_hang.tong.so_don_hoan_thanh;
 root.querySelector('[data-kpi="orders"] [role=tooltip]').textContent='Số đơn sản phẩm Hoàn Thành, theo Ngay_Hoan_Thanh; gồm POS và trực tuyến. Chưa có so sánh cùng cutoff.';
 root.querySelector('[data-kpi="orders"] .vt05-tip-anchor').firstChild.textContent='Đơn hoàn thành trong kỳ';
 root.querySelector('#vt05-range').textContent=start.split('-').reverse().join('/')+' – '+end.split('-').reverse().join('/')+' · Báo cáo ngày theo contract hiện có; chưa đối chiếu MTD cùng giờ.';
 root.querySelector('.vt05-action[data-panel="stock"] .vt05-count').textContent=new Set(stock.map(r=>r.Ma_SKU)).size;
 // The existing room contract provides actual arrivals/departures separately from reservations.
 const rooms=physical.filter(r=>r.Ma_CN===source.admin.branchCode),occupied=rooms.filter(r=>r.Lich.some(v=>v.Trang_Thai==='Đang Lưu Trú'&&v.Nhan_Phong_Thuc_Te&&!v.Tra_Phong_Thuc_Te)).length;
 const cleaning=rooms.filter(r=>r.Trang_Thai==='Đang Vệ Sinh'&&!r.Lich.some(v=>v.Trang_Thai==='Đang Lưu Trú'&&v.Nhan_Phong_Thuc_Te&&!v.Tra_Phong_Thuc_Te)).length;
 const ready=rooms.filter(r=>r.Trang_Thai==='Sẵn Sàng'&&!r.Lich.some(v=>v.Trang_Thai==='Đang Lưu Trú'&&v.Nhan_Phong_Thuc_Te&&!v.Tra_Phong_Thuc_Te)).length;
 const roomNode=root.querySelectorAll('.vt05-operations>div')[1];
 if(rooms.length>0 && rooms.length===occupied+cleaning+ready){roomNode.querySelector('.vt05-operation-value').replaceChildren();const value=document.createTextNode((100*occupied/rooms.length).toLocaleString('vi-VN',{maximumFractionDigits:1})+'% '),small=document.createElement('small');small.textContent=occupied+'/'+rooms.length+' phòng';roomNode.querySelector('.vt05-operation-value').append(value,small);roomNode.querySelectorAll('dd').forEach((node,i)=>node.textContent=[occupied,ready,cleaning][i]);const track=roomNode.querySelector('.vt05-track');track.replaceChildren();[occupied,ready,cleaning].forEach((count,i)=>{const bar=document.createElement('span');bar.style.width=(count/rooms.length*100)+'%';bar.style.background=['#a38aeb','#c9ede1','#f5b969'][i];track.append(bar);});}
 root.querySelector('.vt05-status').textContent='Đã kết nối báo cáo đơn hàng và tồn kho. Doanh thu thuần toàn nguồn, giá vốn dịch vụ, ca nhân viên và phân bổ doanh thu còn thiếu contract; dấu — giữ đúng phần chưa xác định.';root.dataset.state='PARTIAL_DATA';
 root.querySelectorAll('[data-panel="stock"]').forEach(button=>button.onclick=()=>{const body=root.querySelector('.vt05-panel-body');if(root.querySelector('#vt05-panel').hidden)return;body.replaceChildren();for(const row of stock){const p=document.createElement('p');p.textContent=row.Ma_SKU+' · '+row.Ten_SP+' · Khả dụng '+row.SL_Kha_Dung+' / tối thiểu '+row.Dinh_Muc_Ton_Toi_Thieu;body.append(p);}if(!stock.length)body.textContent='Không có SKU dưới định mức trong chi nhánh.';});
 }catch(error){if(version!==revision)return;root.dataset.state='ERROR';root.querySelector('.vt05-status').textContent='Không tải được dữ liệu: '+error.message;}}
 root.querySelector('#vt05-period').addEventListener('change',refresh);await refresh();
}
if(source.admin?.preview)mountWarehouse();else{warehouse();branch();}
})();
