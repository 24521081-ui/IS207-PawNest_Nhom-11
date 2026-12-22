/* In-memory presentation model. Not a write API contract or supplier policy. */
'use strict';
window.WarehouseReceiptDraft=class {
 constructor(source,inventory){this.source=source;this.inventory=inventory;this.lines=new Map();this.notes=new Map();}
 supplier(sku){const id=this.source?.assignments[sku];return this.source?.suppliers.find(s=>s.id===id&&s.active)||null;}
 latest(item,supplier){
  if(!this.source)return {state:'unavailable',quantity:''};
  const matches=this.source.receipts.filter(r=>r.status==='Đã Duyệt'&&r.branch===this.source.branch&&r.warehouse===this.source.warehouse&&r.supplier===supplier.id&&Number.isFinite(Date.parse(r.approved))&&r.lines.some(l=>l.sku===item.sku&&l.unit===item.unit)).sort((a,b)=>Date.parse(b.approved)-Date.parse(a.approved)||b.id.localeCompare(a.id));
  return matches.length?{state:'found',quantity:matches[0].lines.find(l=>l.sku===item.sku&&l.unit===item.unit).quantity}:{state:'empty',quantity:''};
 }
 add(skus){for(const sku of new Set(skus)){if(this.lines.has(sku))continue;const item=this.inventory.find(i=>i.sku===sku);if(!item||!window.WarehouseStatus.classify(item))continue;const supplier=this.supplier(sku),history=supplier?this.latest(item,supplier):{state:'unavailable',quantity:''};this.lines.set(sku,{item,supplier,quantity:String(history.quantity),history:history.state});}}
 groups(){const groups=new Map();for(const line of this.lines.values()){const id=line.supplier?.id||'UNRESOLVED';if(!groups.has(id))groups.set(id,{id,name:line.supplier?.name||'Chưa xác định nhà cung cấp',lines:[],note:this.notes.get(id)||''});groups.get(id).lines.push(line);}return [...groups.values()];}
 remove(sku){const group=this.lines.get(sku)?.supplier?.id||'UNRESOLVED';this.lines.delete(sku);if(!this.groups().some(g=>g.id===group))this.notes.delete(group);}
 removeGroup(id){for(const [sku,line]of this.lines)if((line.supplier?.id||'UNRESOLVED')===id)this.lines.delete(sku);this.notes.delete(id);}
 clear(){this.lines.clear();this.notes.clear();}
 static validQuantity(value){return typeof value==='string'&&/^\d{1,13}(?:\.\d{1,3})?$/.test(value)&&BigInt(value.replace('.','').replace(/^0+/, '')||'0')>0n;}
 errors(){const errors=[];if(!this.lines.size)errors.push('Chưa có SKU.');for(const [sku,l]of this.lines){if(!l.supplier)errors.push(sku+': chưa có nhà cung cấp được chỉ định.');if(!this.constructor.validQuantity(l.quantity))errors.push(sku+': số lượng phải lớn hơn 0, tối đa 13 chữ số nguyên và 3 chữ số lẻ.');if(!l.item.unit)errors.push(sku+': thiếu đơn vị nhập.');}return errors;}
};
