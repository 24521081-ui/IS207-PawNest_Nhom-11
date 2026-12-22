// Deliberately outside public/. Not imported by the production UI.
const date = '2026-12-20';
const employees = [
    ['tu','Trần Minh Tú','08:00','16:00'], ['ha','Lê Thanh Hà','08:00','16:00'],
    ['nam','Phạm Hoàng Nam','09:00','17:00'], ['vy','Nguyễn Thảo Vy','12:00','20:00']
].map(([id,name,start,end]) => ({id,name,branch:'CN01',role:'VT03',active:true,skills:['grooming','cleaning'],shifts:{[date]:{start,end}}}));
const tasks = [
    ['mochi','tu','Mochi','Tắm, sấy','08:00','09:30','completed'],
    ['bong','tu','Bông','Cắt tỉa','10:00','11:30','running'],
    ['bap','tu','Bắp','Tắm, sấy','13:00','14:30','assigned'],
    ['kem','tu','Kem','Grooming','14:45','16:00','assigned'],
    ['mit','ha','Mít','Tắm','09:00','10:00','completed'],
    ['milo','ha','Milo','Cắt tỉa','10:15','11:00','completed'],
    ['miu','ha','Miu','Tắm, sấy','13:00','14:30','assigned'],
    ['lucky','nam','Lucky','Cắt tỉa','09:30','10:45','assigned'],
    ['dau','nam','Đậu','Cắt tỉa','14:30','16:00','assigned'],
    ['nau','vy','Nâu','Tắm, sấy','15:00','16:30','assigned'],
    ['bo','vy','Bơ','Cắt tỉa','17:00','18:30','assigned'],
].map(([id,employee,title,service,start,end,status]) => ({id,employee,title,service,start,end,status,date,branch:'CN01',kind:'grooming',skill:'grooming'}));
module.exports = {branch:'CN01',employees,tasks};
