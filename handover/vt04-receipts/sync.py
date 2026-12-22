from pathlib import Path
p=Path('public/js/WarehouseOverview.js');s=p.read_text(encoding='utf-8');s=s.replace('    const S=window.WarehouseStatus', '''    if(window.warehouseReceiptFixture){
        const receipts=window.warehouseReceiptFixture.receipts.filter(r=>r.status==='Nháp');
        data.documents[0]={title:'Phiếu nhập kho',route:'warehouse-inbound',state:'Nháp',count:receipts.length,rows:receipts.map(r=>[r.id,window.warehouseReceiptFixture.suppliers.find(s=>s.id===r.supplier)?.name||'Chưa có nhà cung cấp',new Set(r.lines.map(l=>l.sku)).size+' mặt hàng'])};
    }
    const S=window.WarehouseStatus''',1)
s=s.replace('${esc(document.querySelector(`.staff-nav a[href*="${group.route}"]`).href)}','${esc(document.querySelector(`.staff-nav a[href*="${group.route}"]`).href+(group.state?\'&receiptStatus=\'+encodeURIComponent(group.state):\'\'))}')
s=s.replace('<small>Chờ duyệt</small></span><span class="wo-doc-count" aria-label="${group.count} ${esc(group.title)} chờ duyệt">','<small>${esc(group.state||\'Chờ duyệt\')}</small></span><span class="wo-doc-count" aria-label="${group.count} ${esc(group.title)} ${esc(group.state||\'Chờ duyệt\')}">')
s=s.replace("['Trạng thái','Chờ duyệt (mẫu giao diện)']", "['Trạng thái',data.documents[group].state||'Chờ duyệt (mẫu giao diện)']");p.write_text(s,encoding='utf-8')
p=Path('public/js/WarehouseReceiptDraft.js');s=p.read_text(encoding='utf-8').replace('&&r.approved&&r.lines.some','&&Number.isFinite(Date.parse(r.approved))&&r.lines.some');p.write_text(s,encoding='utf-8')
