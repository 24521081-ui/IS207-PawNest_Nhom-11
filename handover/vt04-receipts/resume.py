from pathlib import Path
p=Path('public/js/WarehouseReceipts.js');s=p.read_text(encoding='utf-8').replace('current=route;form=false;closePanel();',"current=route;form=false;if(route==='warehouse-inventory'&&draft.lines.size)picking=true;closePanel();");p.write_text(s,encoding='utf-8')
