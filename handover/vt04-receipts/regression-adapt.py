from pathlib import Path
p=Path('handover/vt04-inventory/check.cjs');s=p.read_text(encoding='utf-8-sig').replace("locator('[data-select]", "locator('#wi-rows [data-select]").replace("locator('[data-detail]", "locator('#wi-rows [data-detail]");p.write_text(s,encoding='utf-8')
