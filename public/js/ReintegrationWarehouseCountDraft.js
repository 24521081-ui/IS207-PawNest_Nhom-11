'use strict';
/* Exact DECIMAL(16,3) presentation arithmetic; server must verify context and results. */
window.WarehouseCountDraft=class {
 constructor(){this.lines=new Map();this.note='';}
 static quantity(value){if(typeof value!=='string'||!/^\d{1,13}(?:\.\d{1,3})?$/.test(value))return null;const [whole,fraction='']=value.split('.');return BigInt(whole)*1000n+BigInt(fraction.padEnd(3,'0'));}
 static decimal(value){if(value===null)return '';const absolute=value<0n?-value:value;return (value<0n?'-':'')+(absolute/1000n).toString()+(absolute%1000n?'.'+(absolute%1000n).toString().padStart(3,'0').replace(/0+$/,''):'');}
 static format(value){return window.WarehouseStatus.formatQuantity(value);}
 static display(value){return (value!==null&&value>0n?'+':'')+this.format(value);}
 static integerUnit(unit){return ['gói','cái'].includes(String(unit??'').trim().toLocaleLowerCase('vi'));}
 add(items){for(const item of items){if(this.lines.has(item.sku)||this.constructor.quantity(String(item.actual))===null||!item.unit)continue;this.lines.set(item.sku,{item:{...item},system:String(item.actual),count:'',reason:'',context:'preview-unverified'});}}
 validCount(line){const actual=this.constructor.quantity(line.count);return actual!==null&&(!this.constructor.integerUnit(line.item.unit)||actual%1000n===0n);}
 variance(line){const system=this.constructor.quantity(line.system);return !this.validCount(line)||system===null?null:this.constructor.quantity(line.count)-system;}
 summary(){let counted=0,variance=0;for(const line of this.lines.values()){const delta=this.variance(line);if(delta!==null){counted++;if(delta!==0n)variance++;}}return {total:this.lines.size,counted,variance};}
 errors(){const result=[];if(!this.lines.size)result.push('Chưa có SKU.');for(const line of this.lines.values()){const delta=this.variance(line);if(delta===null)result.push(line.item.sku+': số lượng chưa hợp lệ.');else if(delta!==0n&&!line.reason.trim())result.push(line.item.sku+': cần lý do chênh lệch.');}return result;}
 view(filter){return [...this.lines.values()].filter(l=>{const d=this.variance(l);return filter==='uncounted'?d===null:filter==='variance'?d!==null&&d!==0n:filter==='matched'?d===0n:true;});}
 clear(){this.lines.clear();this.note='';}
};
