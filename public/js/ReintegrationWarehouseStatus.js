/* Presentation policy; quantities supplied by the authoritative source, never repaired here. */
'use strict';
window.WarehouseStatus = (() => {
    const WARNING_PERCENT = 40;
    const text = value => String(value ?? '').replace(/\bgrooming\b/gi, 'chăm sóc lông').replace(/microfiber/gi, 'sợi nhỏ');
    // Presentation only: omit fixture clauses without changing the source record.
    const note = value => String(value ?? '').split(/\s*[;·\n]\s*/).filter(part => !/\b(?:demo|sample|mock|test)\b/i.test(part)).join('; ').replace(/\bgrooming\b/gi, 'chăm sóc lông').trim();
    const label = value => ({'Đã Duyệt':'Đã duyệt','Đã Hủy':'Đã hủy','Chờ Duyệt':'Chờ duyệt'})[value] || value;
    const meta = Object.freeze({SAFE:{label:'An toàn',color:'#22C55E'},WATCH:{label:'Cần theo dõi',color:'#EAB308'},NEED_REPLENISHMENT:{label:'Cần bổ sung',color:'#EF4444'}});
    // Database quantities are DECIMAL(16,3). Integer arithmetic preserves exact boundaries.
    function quantity(value) {
        if(typeof value !== 'number' && typeof value !== 'string') return null;
        const match=String(value).match(/^(\d+)(?:\.(\d{1,3}))?$/);
        return match ? BigInt(match[1])*1000n+BigInt((match[2]||'').padEnd(3,'0')) : null;
    }
    function formatQuantity(value, missing = '—') {
        const negative=typeof value!=='bigint' && /^-\d/.test(String(value));
        const parsed=typeof value==='bigint'?value:quantity(negative?String(value).slice(1):value);
        const q=negative && parsed!==null ? -parsed : parsed;
        if (q === null) return missing;
        const absolute = q < 0n ? -q : q;
        const whole = (absolute / 1000n).toLocaleString('vi-VN');
        const fraction = (absolute % 1000n).toString().padStart(3, '0').replace(/0+$/, '');
        return (q < 0n ? '-' : '') + whole + (fraction ? ',' + fraction : '');
    }
    function classify(item) {
        const [actual,reserved,available,minimum]=[item.actual,item.reserved,item.available,item.minimum].map(quantity);
        if([actual,reserved,available,minimum].includes(null) || reserved>actual || available!==actual-reserved || !item.unit) return null;
        // Live VT04 uses the server warning flag. The legacy 40% band is fixture-only;
        // the current API has no authoritative WATCH group.
        if (item.warning !== undefined) return Number(item.warning) ? 'NEED_REPLENISHMENT' : 'SAFE';
        return available<=minimum ? 'NEED_REPLENISHMENT' : available*100n<=minimum*BigInt(100+WARNING_PERCENT) ? 'WATCH' : 'SAFE';
    }
    const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim().replace(/\s+/g,' ');
    const compare=(a,b)=>Number(a.available)-Number(b.available)||a.sku.localeCompare(b.sku);
    function summarize(items) {
        const unique=new Map(),duplicates=new Set();
        for(const item of items){if(unique.has(item.sku))duplicates.add(item.sku);else unique.set(item.sku,item);}
        const counts={SAFE:0,WATCH:0,NEED_REPLENISHMENT:0};let invalid=0;
        for(const item of unique.values()){const key=duplicates.has(item.sku)?null:classify(item);if(key)counts[key]++;else invalid++;}
        return {total:unique.size,counts,invalid};
    }
    const unit=value=>String(value??'').trim().toLocaleLowerCase('vi-VN');
    function withUnit(value,label) {
        const formatted=formatQuantity(value);
        return formatted==='—'?formatted:[formatted,unit(label)].filter(Boolean).join(' ');
    }
    return Object.freeze({unit,withUnit,WARNING_PERCENT,meta,quantity,formatQuantity,classify,normalize,compare,summarize,note,label,text});
})();
