// Isolated UI test input only. Not imported by any operational asset or PHP view.
const defs=[['DV01','Tắm và sấy','grooming','active'],['DV02','Cắt tỉa lông','grooming','active'],['DV03','Cắt móng','grooming','active'],['DV04','Vệ sinh tai','grooming','active'],['DV05','Chăm sóc da và lông','grooming','active'],['DV06','Vệ sinh răng miệng','grooming','paused'],['LP01','Cozy','boarding','active'],['LP02','Nest','boarding','active'],['LP03','Suite','boarding','active']];
const services=defs.map(([id,name,group,offering])=>({id,name,group,offering,branch:'CN01',prices:group==='grooming'?[{label:'Giá tham khảo',amount:50000,unit:'dịch vụ'}]:[{label:'Gói 24 giờ',amount:250000,unit:'gói 24 giờ'},{label:'Gói 72 giờ',amount:650000,unit:'gói 72 giờ'}]}));
const period=(current,previous,currentLabel,previousLabel,comparisonLabel,rangeLabel)=>({status:'ready',currentLabel,previousLabel,comparisonLabel,rangeLabel,commonUnit:'lượt',units:{grooming:'lượt',boarding:'lượt'},metrics:services.map((r,i)=>({id:r.id,group:r.group,current:current[i],previous:previous[i],unit:'lượt'}))});
module.exports={status:'ready',branch:'CN01',branchName:'Chi nhánh CN01',services,periods:{
 month:period([128,96,74,52,38,24,40,35,40],[110,89,77,46,40,24,30,25,27],'Tháng này','Tháng trước','So với tháng trước · cùng thời điểm','TEST: 01–21/12/2026 đối chiếu 01–21/11/2026, cùng giờ chốt'),
 today:period([2,0,1,0,0,0,1,0,0],[1,1,1,0,0,0,0,0,0],'Hôm nay','Hôm qua','So với hôm qua · cùng thời điểm','TEST: 21/12 đối chiếu 20/12/2026, cùng giờ chốt'),
 week:period([10,9,7,5,3,0,4,2,3],[9,8,7,3,2,1,3,2,1],'Tuần này','Tuần trước','So với tuần trước · cùng thời điểm','TEST: đầu tuần đến giờ chốt, đối chiếu khoảng tương ứng tuần trước'),
 previousMonth:period([210,150,110,90,60,40,80,60,55],[200,140,100,80,50,40,70,50,40],'Tháng trước','Tháng liền trước','So với tháng liền trước','TEST: toàn tháng 11 đối chiếu toàn tháng 10/2026')
}};
