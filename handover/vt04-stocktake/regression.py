from pathlib import Path
p=Path('handover/vt04-receipts/check.cjs');s=p.read_text(encoding='utf-8-sig').replace("locator('.wr-form-footer')", "locator('#wr-draft .wr-form-footer')");p.write_text(s,encoding='utf-8')
