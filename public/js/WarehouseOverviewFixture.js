// Presentation fixture: loaded exclusively by the existing local admin preview guard.
window.warehouseOverviewFixture = {
    items:[
        ['SKU-DEMO-01','Dây dắt thú cưng','Size M',0,0,0,5,'cái',3],
        ['SKU-DEMO-02','Cát vệ sinh đậu nành','6 L',0,0,0,8,'túi',3],
        ['SKU-DEMO-03','Snack vị gà','100 g',5,5,0,5,'gói',2],
        ['SKU-DEMO-04','Dung dịch khử mùi','500 ml',2,0,2,5,'chai',1],
        ['SKU-DEMO-05','Dầu tắm SOS','530 ml',3,0,3,5,'chai',1],
        ['SKU-DEMO-06','Royal Canin Indoor','2 kg',4,0,4,10,'gói',1]
    ],
    documents:[
        {title:'Phiếu nhập kho',route:'warehouse-inbound',count:2,rows:[['PNH0024','Pet Food Việt Nam','8 mặt hàng'],['PNH0023','An Phát','4 mặt hàng']]},
        {title:'Phiếu kiểm kê',route:'warehouse-stocktake',count:1,rows:[['PKK0012','Kiểm kê định kỳ','2 mặt hàng lệch']]}
    ],
    events:[['10:15','Phiếu nhập đã duyệt','PNH0022 · 6 mặt hàng'],['09:12','Ghi nhận thất thoát','Dầu tắm SOS · 15 ml'],['08:40','Điều chỉnh sau kiểm kê','PKK0010 · Thiếu 2 gói']]
};

// Complete, explicit preview inventory shared by both screens; never a runtime fallback.
window.warehouseOverviewFixture.inventory = window.warehouseOverviewFixture.items.map(row=>({sku:row[0],name:row[1],variant:row[2],actual:row[3],reserved:row[4],available:row[5],minimum:row[6],unit:row[7],category:'Hàng mẫu'}));
window.warehouseOverviewFixture.inventory.push(
 {sku:'SKU-DEMO-07',name:'Bát ăn inox',variant:'Size S',actual:8,reserved:2,available:6,minimum:5,unit:'cái',category:'Phụ kiện mẫu'},
 {sku:'SKU-DEMO-08',name:'Dầu xả Bio-Groom',variant:'250 ml',actual:7,reserved:0,available:7,minimum:5,unit:'chai',category:'Hàng mẫu'}
);
for(let n=9;n<=24;n++)window.warehouseOverviewFixture.inventory.push({sku:'SKU-DEMO-'+String(n).padStart(2,'0'),name:'Sản phẩm mẫu '+n,variant:'Phiên bản mẫu',actual:n<11?14:20,reserved:0,available:n<11?14:20,minimum:n<11?10:5,unit:'gói',category:'Hàng mẫu'});
