// Read-only HTML routing smoke; not a business regression certification.
const fs=require('node:fs');
const routes=[['VT02','le-tan-tong-quan&tab=overview'],['VT02','le-tan-lich-dat'],['VT02','le-tan-lich-dat&tab=assignments'],['VT02','le-tan-tong-quan'],['VT03','care-assignments'],['VT03','care-stays'],['VT03','care-rooms'],['VT04','warehouse-dashboard'],['VT04','warehouse-inventory'],['VT04','warehouse-inbound'],['VT04','warehouse-stocktake'],['VT04','warehouse-movements'],['VT05','branch-dashboard&view=services'],['VT05','branch-employees'],['VT06','system-dashboard']];
(async()=>{
const results=[];
for(const [role,route] of routes){const response=await fetch('http://127.0.0.1:60937/index.php?trang='+route+'&previewRole='+role);const html=await response.text();results.push({role,route,status:response.status===200&&!html.includes('js/BranchOverview.js')?'PASS':'FAIL',scope:'HTTP status 200 + VT05 assets absent only; workflows NOT_RUN'});}
fs.writeFileSync(__dirname+'/regression-smoke.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));if(results.some(x=>x.status==='FAIL'))process.exitCode=1;
})();
