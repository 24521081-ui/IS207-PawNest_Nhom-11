/* Isolated presentation fixture, loaded only by the server's existing adminPreview guard.
   Supplier links below are explicit test inputs, never derived from category or last receipt. */
'use strict';
window.warehouseReceiptFixture={
 branch:'BRANCH-PREVIEW',warehouse:'WAREHOUSE-PREVIEW',
 suppliers:[{id:'SUP-DEMO-A',name:'Nhà cung cấp mẫu An Phát',active:true},{id:'SUP-DEMO-B',name:'Nhà cung cấp mẫu Pet Food',active:true}],
 assignments:{'SKU-DEMO-01':'SUP-DEMO-A','SKU-DEMO-02':'SUP-DEMO-A','SKU-DEMO-03':'SUP-DEMO-B','SKU-DEMO-04':'SUP-DEMO-A','SKU-DEMO-05':'SUP-DEMO-B','SKU-DEMO-06':'SUP-DEMO-B','SKU-DEMO-07':'SUP-DEMO-A','SKU-DEMO-08':'SUP-DEMO-B'},
 receipts:[
 {id:'PNH-DEMO-24',supplier:'SUP-DEMO-B',created:'2026-12-21T10:45:00+07:00',creator:'Nhân viên mẫu',status:'Nháp',note:'Mẫu độc lập, không phải phiếu chờ duyệt.',lines:[{sku:'SKU-DEMO-03',quantity:'20',unit:'gói'},{sku:'SKU-DEMO-06',quantity:'30',unit:'gói'}]},
 {id:'PNH-DEMO-23',supplier:'SUP-DEMO-A',created:'2026-12-21T09:30:00+07:00',creator:'Nhân viên mẫu',status:'Nháp',lines:[{sku:'SKU-DEMO-01',quantity:'12',unit:'cái'}]},
 {id:'PNH-DEMO-22',supplier:'SUP-DEMO-B',created:'2026-12-21T08:15:00+07:00',approved:'2026-12-21T09:00:00+07:00',creator:'Nhân viên mẫu',status:'Đã Duyệt',lines:[{sku:'SKU-DEMO-03',quantity:'10',unit:'gói'},{sku:'SKU-DEMO-06',quantity:'25',unit:'gói'}]},
 {id:'PNH-DEMO-21',supplier:'SUP-DEMO-A',created:'2026-12-20T14:20:00+07:00',creator:'Nhân viên mẫu',status:'Đã Hủy',lines:[{sku:'SKU-DEMO-01',quantity:'8',unit:'cái'}]},
 {id:'PNH-DEMO-20',supplier:'SUP-DEMO-A',created:'2026-12-20T12:00:00+07:00',approved:'2026-12-20T13:00:00+07:00',creator:'Nhân viên mẫu',status:'Đã Duyệt',lines:[{sku:'SKU-DEMO-01',quantity:'6',unit:'cái'}]}
 ]
};
for(const receipt of window.warehouseReceiptFixture.receipts){receipt.branch='BRANCH-PREVIEW';receipt.warehouse='WAREHOUSE-PREVIEW';}
Object.assign(window.warehouseReceiptFixture.assignments,{
 'SKU-DEMO-09':'SUP-DEMO-A','SKU-DEMO-10':'SUP-DEMO-B','SKU-DEMO-11':'SUP-DEMO-A','SKU-DEMO-12':'SUP-DEMO-B',
 'SKU-DEMO-13':'SUP-DEMO-A','SKU-DEMO-14':'SUP-DEMO-B','SKU-DEMO-15':'SUP-DEMO-A','SKU-DEMO-16':'SUP-DEMO-B',
 'SKU-DEMO-17':'SUP-DEMO-A','SKU-DEMO-18':'SUP-DEMO-B','SKU-DEMO-19':'SUP-DEMO-A','SKU-DEMO-20':'SUP-DEMO-B',
 'SKU-DEMO-21':'SUP-DEMO-A','SKU-DEMO-22':'SUP-DEMO-B','SKU-DEMO-23':'SUP-DEMO-A','SKU-DEMO-24':'SUP-DEMO-B'
});
