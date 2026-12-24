'use strict';

(() => {
    const workspace = document.getElementById('warehouse-workspace');
    if (!workspace) return;

    const api = async (action, query = {}, body) => (await P.api(
        'api/kho.php?' + new URLSearchParams({phan_he:'kiem-ke',action,...query}),
        body ? {method:'POST',body} : {}
    )).data;

    window.WarehouseOperations = {
        async start(id, skus, wholeWarehouse) {
            const ma_cn = window.warehouseCapabilities.ma_cn;
            try {
                return await api('tao',{}, {
                    ma_cn, ma_phieu:id, ...(wholeWarehouse ? {toan_kho:true} : {ma_skus:skus})
                });
            } catch (creationError) {
                if (creationError.status && ![409,500].includes(creationError.status)) throw creationError;
                const existing = await api('chi-tiet',{id}).catch(()=>null);
                const snapshot = new Set(existing?.items.map(item=>item.Ma_SKU));
                if (existing?.Trang_Thai === 'Nháp' && existing.Ma_NV_Lap === source.admin.employeeId
                    && (wholeWarehouse || (snapshot.size === skus.length && skus.every(sku=>snapshot.has(sku))))) return existing;
                throw creationError;
            }
        },
        detail: id => api('chi-tiet',{id}),
        async save(count, items) {
            const id=count.Ma_PKK;
            try {
                return await api('ghi-ket-qua',{id},{phien:count.phien,items});
            } catch (saveError) {
                if (saveError.status && saveError.status !== 409 && saveError.status < 500) throw saveError;
                const saved=await api('chi-tiet',{id}).catch(()=>null);
                if (saved?.Trang_Thai !== 'Nháp' || saved.Ma_NV_Lap !== source.admin.employeeId) throw saveError;
                const values=new Map(saved.items.map(item=>[item.Ma_SKU,item]));
                const quantity=window.WarehouseCountDraft.quantity;
                if (items.every(item=>{
                    const actual=values.get(item.ma_sku);
                    return actual?.Ly_Do === item.ly_do && quantity(actual.SL_Thuc_Te) === quantity(item.so_thuc_te);
                })) return saved;
                throw saveError;
            }
        },
        submit: (count, items) => api('gui-duyet',{id:count.Ma_PKK},{phien:count.phien,items}),
        cancel: count => api('huy',{id:count.Ma_PKK},{phien:count.phien})
    };
})();
