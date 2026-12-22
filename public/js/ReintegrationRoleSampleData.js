'use strict';
// Populate existing presentation components; no templates for missing designs are created.
(() => {
 if(!source.admin?.preview || new URL(location.href).searchParams.get('sampleData')!=='1')return;
 const money=n=>Number(n).toLocaleString('vi-VN'),$=(selector,root=document)=>root.querySelector(selector);
 window.addEventListener('pawnest:sample-ready',event=>{
  const data=event.detail;
  const label=$('.reintegration-source-status');if(label)label.textContent='Dữ liệu mẫu · Thao tác chỉ diễn ra trong trình duyệt; không ghi lên Backend.';
  const overview=$('.reception-dashboard');
  if(overview){
   const put=(selector,value)=>{const node=$(selector,overview);if(node)node.textContent=value;};
   put('.reception-empty','Dữ liệu mô phỏng để kiểm tra giao diện.');
   overview.querySelectorAll('.reception-task strong').forEach((node,i)=>node.textContent=[8,3][i]);
   put('.reception-revenue strong',money(4850000));put('.reception-serving-total strong','12');
   put('.reception-serving .reception-empty','Grooming: 6 · Lưu trú: 4 · Kết hợp: 2');
   put('.reception-rooms .reception-empty','18 phòng · 9 đang sử dụng · 6 sẵn sàng · 3 đang vệ sinh / bảo trì');
   put('.reception-activity .reception-empty','10:45 · Milo được tiếp nhận | 10:20 · Hoàn tất tắm sấy Bông | 09:50 · Nhận phòng Cozy C01');
   put('.reception-schedule .reception-empty','11:30 · Bắp – Tắm sấy | 13:00 · Luna – Cắt tỉa | 14:30 · Miu – Nhận phòng Nest');
  }
  const root=$('#vt05-overview');if(!root)return;
  const model=data.overview;
  const draw=()=>{
   const period=$('#vt05-period',root).value,factor={today:.04,last7:.33,month:1,previousMonth:.9}[period];
   for(const key of ['revenue','profit','orders','pets']){
    const card=$('[data-kpi="'+key+'"]',root);$('.vt05-value',card).textContent=['revenue','profit'].includes(key)?(model[key]*factor/1e6).toLocaleString('vi-VN',{maximumFractionDigits:1})+' tr.':money(Math.round(model[key]*factor));
    const anchor=$('.vt05-tip-anchor',card);anchor.firstChild.textContent='↗ +11,7% ';$('[role=tooltip]',card).textContent='Dữ liệu mẫu · So sánh kỳ tương ứng để kiểm tra hiển thị.';
   }
   $('#vt05-range',root).textContent='Dữ liệu mẫu · '+$('#vt05-period option:checked',root).textContent+' · Mốc minh họa tháng 12/2026';
   $('#vt05-line',root).replaceChildren();BranchAnalytics.line($('#vt05-line',root),model.trend.map(p=>({...p,current:Math.round(p.current*factor),previous:Math.round(p.previous*factor)})));
   $('#vt05-donut svg',root)?.remove();BranchAnalytics.donut(root,model.composition.map(row=>({...row,value:Math.round(row.value*factor)})));
   root.querySelectorAll('.vt05-action .vt05-count').forEach((node,i)=>node.textContent=[3,2,4,6][i]);
   root.querySelectorAll('.vt05-operation-value').forEach((node,i)=>node.firstChild.textContent=i?'50% ':'24 ');
   root.querySelectorAll('.vt05-operations dd').forEach((node,i)=>node.textContent=[16,5,3,9,6,3][i]);
   root.querySelectorAll('.vt05-track').forEach((track,i)=>{track.replaceChildren();[i?50:67,i?33:21,i?17:12].forEach((share,j)=>{const bar=document.createElement('span');bar.style.width=share+'%';bar.style.background=['#36c9a0','#518cf5','#a38aeb'][j];track.append(bar);});});
   $('.vt05-workload p',root).textContent='Nguyễn Minh Tú 6,2 / 8 giờ · Trần Thu Hà 5,8 / 8 giờ · Lê Hoàng Nam 4,5 / 8 giờ';
   $('.vt05-status',root).textContent='Dữ liệu mẫu đầy đủ cho kiểm tra giao diện · Không phải số liệu kinh doanh.';
   root.dataset.state='DEMO';
  };
  draw();$('#vt05-period',root).addEventListener('change',draw);
  root.addEventListener('click',event=>{
   const button=event.target.closest('[data-panel]');if(!button)return;
   const body=$('.vt05-panel-body',root);body.replaceChildren();
   const groups={receipts:['PNH-DEMO-24 · Pet Food · 6 mặt hàng','PNH-DEMO-23 · An Phát · 3 mặt hàng','PNH-DEMO-22 · Vật tư chăm sóc · 4 mặt hàng'],counts:['PKK-DEMO-12 · Kiểm kê tuần · 2 chênh lệch','PKK-DEMO-11 · Kho chi nhánh · 1 chênh lệch'],late:['DL-DEMO-101 · Milo · 08:30','DL-DEMO-102 · Bông · 09:00','DL-DEMO-103 · Luna · 09:30','DL-DEMO-104 · Miu · 10:00'],stock:['Dây dắt · Khả dụng 0 / tối thiểu 5','Cát đậu nành · Khả dụng 0 / tối thiểu 8','Snack gà · Khả dụng 0 / tối thiểu 5','Khử mùi · Khả dụng 2 / tối thiểu 5','Dầu tắm · Khả dụng 3 / tối thiểu 5','Royal Canin · Khả dụng 4 / tối thiểu 10']};
   for(const row of groups[button.dataset.panel]||[]){const p=document.createElement('p');p.textContent=row;body.append(p);}
  });
 },{once:true});
})();
