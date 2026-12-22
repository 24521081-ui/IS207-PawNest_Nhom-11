// Test-only presentation data. Never imported from public/ or a runtime route.
const charges=[
    {id:'g1',kind:'grooming',petIds:['p1'],label:'Tắm sấy',amount:'150000'},
    {id:'g2',kind:'grooming',petIds:['p1'],label:'Cắt tỉa lông',amount:'180000'},
    {id:'g3',kind:'grooming',petIds:['p1'],label:'Vệ sinh tai',amount:'20000'},
    {id:'g4',kind:'grooming',petIds:['p2'],label:'Tắm sấy',amount:'120000'},
    {id:'g5',kind:'grooming',petIds:['p2'],label:'Cắt tỉa lông',amount:'150000'},
    {id:'g6',kind:'grooming',petIds:['p3'],label:'Tắm sấy',amount:'180000'},
    {id:'r1',kind:'lodging',petIds:['p3'],label:'Phòng Cozy · 72 giờ',amount:'450000'},
    {id:'f1',kind:'fee',petIds:['p2'],label:'Tiếp nhận trễ · Milo',amount:'50000'}
];
const booking={id:'DL0082',branchCode:'CN01',customer:'Nguyễn Hoàng Anh',phone:'0900 000 123',eligible:true,serviceLabel:'Grooming, lưu trú',pets:[{id:'p1',name:'Mochi',breed:'Corgi'},{id:'p2',name:'Milo',breed:'Poodle'},{id:'p3',name:'Miu',breed:'Mèo Anh lông ngắn'}],charges,discount:'0',prepaid:'375000',prepaidLabel:'Đã đặt cọc',due:'925000'};
module.exports={branchCode:'CN01',products:[
    {id:'SKU01',branchCode:'CN01',name:'Royal Canin Mini Adult',variant:'2 kg',category:'Thức ăn',price:'250000',available:12},
    {id:'SKU02',branchCode:'CN01',name:'Pate Whiskas vị cá ngừ',variant:'85 g',category:'Thức ăn',price:'18000',available:20},
    {id:'SKU03',branchCode:'CN01',name:'Dầu tắm dịu nhẹ',variant:'250 ml',category:'Vệ sinh',price:'120000',available:0},
    {id:'SKU04',branchCode:'CN01',name:'Dây dắt thú cưng',variant:'Cỡ M',category:'Phụ kiện',price:'98000',available:1}
],appointments:[booking,{...structuredClone(booking),id:'DL0083',customer:'Trần Hoàng Anh',phone:'0900.000.124'},
    {...structuredClone(booking),id:'DL0084',customer:'Khách không đủ điều kiện',eligible:false}]};
