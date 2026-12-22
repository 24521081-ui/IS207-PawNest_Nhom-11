from pathlib import Path
p=Path('handover/vt04-inventory/check.cjs');s=p.read_text(encoding='utf-8-sig').replace("locator('[data-page=\"2\"]').click()","locator('[data-page=\"2\"]').first().click()");p.write_text(s,encoding='utf-8')
