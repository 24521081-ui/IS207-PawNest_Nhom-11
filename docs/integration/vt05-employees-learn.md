# VT05 Nh?n vi?n V2.2 ? 32 Learn

21?22/12/2026, fe/my@acc3085. Evidence: `handover/vt05-employees/test-results.json`, audit v? checkpoint c?ng th? m?c. Test ???c n?u d??i l? assertion presentation ho?c boundary li?n quan; kh?ng x?c nh?n nghi?p v? live.

## SK01. Shared Layout Reuse

- Kh?i ni?m: T?i d?ng c?ng shell thay v? t?o shell ri?ng.
- V?n ?? PawNest: KhungVanHanh ?? c? V1.4 v?i nhi?u consumer.
- Source: `app/Views/layouts/KhungVanHanh.php`.
- ?p d?ng: Ch? th?m guard branchEmployees v? gi? MenuQuanTri/ManagementPages.
- Sai l?m c?n tr?nh: ??ng suy shell hi?n h?nh gi?ng h?t ?nh thi?t k?.
- Ki?m th?: `Overview still mounts` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: ??ng suy shell hi?n h?nh gi?ng h?t ?nh thi?t k?.

## SK02. Design Lock

- Kh?i ni?m: Thi?t k? kh?a gi?i h?n ph?m vi thay ??i.
- V?n ?? PawNest: ?nh c? ch?n menu nh?ng checkout c? b? menu kh?c.
- Source: `handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Ghi CONFLICT trong audit, gi? header/sidebar v? route hi?n h?nh.
- Sai l?m c?n tr?nh: Kh?ng invent URL ho?c ?m th?m ??i shared menu.
- Ki?m th?: `No employee mount on VT06` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng invent URL ho?c ?m th?m ??i shared menu.

## SK03. Employee Management

- Kh?i ni?m: H? s? l? tra c?u nh?n s?, kh?ng ph?i qu?n tr? to?n b? HR.
- V?n ?? PawNest: Legacy Management c? thao t?c t?o/s?a v? demo.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Bypass legacy tr?n ri?ng employee route; ch? tra c?u ba tab.
- Sai l?m c?n tr?nh: Kh?ng c?p mutation quy?n ch?a x?c minh.
- Ki?m th?: `No legacy business demo scripts` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng c?p mutation quy?n ch?a x?c minh.

## SK04. Employee Identity Component

- Kh?i ni?m: M?t renderer cho c?ng nh?n di?n nh?n vi?n.
- V?n ?? PawNest: Identity xu?t hi?n ? profile, ca, result v? issue.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: D?ng identity(s), initials v? c?ng k?ch th??c avatar.
- Sai l?m c?n tr?nh: Kh?ng t?o b?n HTML identity ri?ng.
- Ki?m th?: `Full contact` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng t?o b?n HTML identity ri?ng.

## SK05. Shared Contact Component

- Kh?i ni?m: C?ng title v? b? c?c cho contact.
- V?n ?? PawNest: ?i?n tho?i/email ??y ?? c?n kh?ng tr?n panel.
- Source: `public/js/BranchEmployees.js; public/tainguyen/BranchEmployees.css`.
- ?p d?ng: contact(s) d?ng pairs, dd wrap v? title Th?ng tin li?n h?.
- Sai l?m c?n tr?nh: Kh?ng mask hay ch? email production.
- Ki?m th?: `Full contact` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng mask hay ch? email production.

## SK06. Component Reusability

- Kh?i ni?m: Chia s? renderer c? c?ng ? ngh?a.
- V?n ?? PawNest: B?ng/section/contact/panel d?ng ? nhi?u tab.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: D?ng table, section, identity, contact, pairs v? setPanel.
- Sai l?m c?n tr?nh: Tr?nh nhi?u panel l?ng ho?c b?n sao contact.
- Ki?m th?: `Single panel` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Tr?nh nhi?u panel l?ng ho?c b?n sao contact.

## SK07. Table Column Alignment

- Kh?i ni?m: M?t table gi? tr?c header v? body.
- V?n ?? PawNest: Thi?t k? c? s?u c?t g?m chevron.
- Source: `public/tainguyen/BranchEmployees.css`.
- ?p d?ng: D?ng table-layout fixed, thead/tbody, t? l? directory v? scroll wrapper.
- Sai l?m c?n tr?nh: Kh?ng t?ch header th?nh grid ri?ng.
- Ki?m th?: `No page overflow 1366` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng t?ch header th?nh grid ri?ng.

## SK08. Compact Toolbar

- Kh?i ni?m: Control d?ng chung chi?u cao v? m?p b?ng.
- V?n ?? PawNest: Search/filters d?i d? l?m h?ng toolbar.
- Source: `public/tainguyen/BranchEmployees.css`.
- ?p d?ng: 36px control, details overlay v? flex wrapping.
- Sai l?m c?n tr?nh: Kh?ng ?? options ??y b?ng xu?ng.
- Ki?m th?: `No page overflow 390` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng ?? options ??y b?ng xu?ng.

## SK09. Vietnamese Accent-insensitive Search

- Kh?i ni?m: Chu?n h?a t?n/m? kh?ng d?u v? ?.
- V?n ?? PawNest: NFD kh?ng t? chuy?n ? th?nh D.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Trim + NFD + b? combining mark + thay ? + lowercase; l?c to?n b? staff tr??c ph?n trang.
- Sai l?m c?n tr?nh: Kh?ng ch? l?c page ?ang nh?n.
- Ki?m th?: `Search entire dataset and resets page` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng ch? l?c page ?ang nh?n.

## SK10. Staff Status Mapping

- Kh?i ni?m: Ph?n bi?t profile status v?i hi?n di?n.
- V?n ?? PawNest: Schema ?ang L?m Vi?c/Ngh? Vi?c kh?c nh?n UI.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Mapping r? th?nh Ho?t ??ng/Ng?ng ho?t ??ng; unknown kh?ng ?p active.
- Sai l?m c?n tr?nh: Kh?ng d?ng profile status t?nh ng??i trong ca.
- Ki?m th?: `Role filter` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng d?ng profile status t?nh ng??i trong ca.

## SK11. Weekly Schedule

- Kh?i ni?m: Tu?n l?ch ng?y kh?c timeline task.
- V?n ?? PawNest: C?n T2?CN v? ??i tu?n m? kh?ng ch? gi? production.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: weekStart/addDays d?ng date-only UTC arithmetic; fixture c? explicit today.
- Sai l?m c?n tr?nh: Live timezone/cutoff v?n ch? policy; helper kh?ng ch?ng minh policy.
- Ki?m th?: `Seven dates` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Live timezone/cutoff v?n ch? policy; helper kh?ng ch?ng minh policy.

## SK12. Shift and Task Separation

- Kh?i ni?m: Roster kh?c ph?n c?ng v? task th?c t?.
- V?n ?? PawNest: PC_DV kh?ng ch?ng minh ca l?m ho?c ng?y ngh?.
- Source: `handover/vt05-employees/AUDIT.md; public/js/BranchEmployees.js`.
- ?p d?ng: Unknown shift d?ng ?; kh?ng c? task kh?ng t? th?nh Ngh?.
- Sai l?m c?n tr?nh: Kh?ng t?i d?ng ph?n c?ng grooming th?nh roster.
- Ki?m th?: `Unknown week not marked rest` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng t?i d?ng ph?n c?ng grooming th?nh roster.

## SK13. Staff Coverage Aggregation

- Kh?i ni?m: ??m distinct ng??i/ng?y theo ca h?p l?.
- V?n ?? PawNest: M?t nh?n vi?n c? th? nhi?u ca c?ng ng?y.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Set employee ID, lo?i off; thi?u l?ch m?t ng??i th? ? thay zero.
- Sai l?m c?n tr?nh: Kh?ng count shift rows th?nh s? ng??i.
- Ki?m th?: `Coverage excludes off days` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng count shift rows th?nh s? ng??i.

## SK14. Data Availability Audit

- Kh?i ni?m: Ph?n bi?t thi?u ngu?n, l?i v? empty.
- V?n ?? PawNest: Checkout ch? c? auth API, schema kh?ng ?? contract.
- Source: `public/js/BranchEmployees.js; handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Gi? ready/loading/error/offline/forbidden/blocked ri?ng; runtime default blocked.
- Sai l?m c?n tr?nh: ??ng n?ng candidate schema th?nh d? li?u live.
- Ki?m th?: `Directory state forbidden` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: ??ng n?ng candidate schema th?nh d? li?u live.

## SK15. Role-specific Analytics

- Kh?i ni?m: M?i role c? ??n v? s? ki?n ri?ng.
- V?n ?? PawNest: Care/reception/warehouse kh?ng th? x?p chung.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: columns theo role, KPI ? n?u ch?a x?c minh, kh?ng chung ranking.
- Sai l?m c?n tr?nh: Kh?ng ch? s? li?u cho role thi?u ngu?n.
- Ki?m th?: `Unknown metrics Nh?n vi?n kho` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng ch? s? li?u cho role thi?u ngu?n.

## SK16. KPI Definition

- Kh?i ni?m: Metric c?n ??nh ngh?a event v? count.
- V?n ?? PawNest: L??t th? kh?ng t? b?ng task hay d?ng d?ch v?.
- Source: `handover/vt05-employees/AUDIT.md`.
- ?p d?ng: UI nh?n scalar ?? x?c minh; audit ch?n visit grouping.
- Sai l?m c?n tr?nh: Fixture ki?m c?ng s? kh?ng ch?ng nh?n c?ng th?c production.
- Ki?m th?: `Care total reconciles` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Fixture ki?m c?ng s? kh?ng ch?ng nh?n c?ng th?c production.

## SK17. KPI Denominator Integrity

- Kh?i ni?m: M?u s? ch? bao g?m event ?? d? li?u.
- V?n ?? PawNest: Completed task c? th? thi?u deadline/actual timestamp.
- Source: `public/js/BranchEmployees.js; handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Hi?n th? ? n?u unknown; kh?ng t? t?nh t? l? t? t?ng ch?a ?? ngu?n.
- Sai l?m c?n tr?nh: Kh?ng ?p denominator zero th?nh 0%.
- Ki?m th?: `Unknown metrics L? t?n` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng ?p denominator zero th?nh 0%.

## SK18. Work Attribution

- Kh?i ni?m: Ghi c?ng theo actual actor ??ng tin c?y.
- V?n ?? PawNest: Assignee, creator v? last updater c? ? ngh?a kh?c nhau.
- Source: `handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Ghi PC_DV.Ma_NV_Thuc_Hien l? candidate, c?n audit reassignment; ch?a aggregate live.
- Sai l?m c?n tr?nh: Attribution live BLOCKED, kh?ng suy t? ng??i ?ang ??ng nh?p.
- Ki?m th?: `No individual revenue column` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Attribution live BLOCKED, kh?ng suy t? ng??i ?ang ??ng nh?p.

## SK19. Completion Timestamp

- Kh?i ni?m: Completion event c?n timestamp ??ng ngh?a.
- V?n ?? PawNest: Ngay_Cap_Nhat kh?ng nh?t thi?t l? gi? ho?n t?t.
- Source: `database/01_Tables.sql (read-only); handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Audit Ket_Thuc_Thuc_Te + Ho?n Th?nh, kh?ng d?ng updated_at t? ??ng.
- Sai l?m c?n tr?nh: Source-only audit kh?ng x?c minh d? li?u ho?n th?nh live.
- Ki?m th?: `No browser errors` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Source-only audit kh?ng x?c minh d? li?u ho?n th?nh live.

## SK20. Overdue and Late Completion

- Kh?i ni?m: Tr? ?? ho?n t?t kh?c ?ang qu? h?n.
- V?n ?? PawNest: Hai nh?m c?n status/cutoff/deadline kh?c nhau.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Issue late/overdue t?ch ri?ng; kh?ng g?p c?nh b?o ho?c t?o s? gi?.
- Sai l?m c?n tr?nh: Live semantics BLOCKED ??n khi contract deadline ???c duy?t.
- Ki?m th?: `Single panel` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Live semantics BLOCKED ??n khi contract deadline ???c duy?t.

## SK21. Revenue Attribution Boundary

- Kh?i ni?m: Doanh thu ch? ? c?p nh?m/chi nh?nh.
- V?n ?? PawNest: V1.4 ch?a c? ngu?n net Grooming ???c th?ng nh?t.
- Source: `public/js/BranchEmployees.js; handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Gi? slot KPI nh?m; kh?ng c? c?t doanh thu nh?n vi?n hay c?ng th?c m?i.
- Sai l?m c?n tr?nh: Kh?ng ph?n b? revenue theo task count.
- Ki?m th?: `No individual revenue column` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng ph?n b? revenue theo task count.

## SK22. Comparable Period Growth

- Kh?i ni?m: K? ??i chi?u c?ng cutoff v? ph?m vi.
- V?n ?? PawNest: MTD kh?ng th? so to?n th?ng tr??c t?y ti?n.
- Source: `public/js/BranchEmployees.js; handover/vt05-employees/fixture.cjs`.
- ?p d?ng: Kh?ng t? t?nh growth live; ch? render n?u presentation model explicit.
- Sai l?m c?n tr?nh: Fixture +14,3% kh?ng ch?ng minh comparison engine; live BLOCKED.
- Ki?m th?: `Unknown metrics L? t?n` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Fixture +14,3% kh?ng ch?ng minh comparison engine; live BLOCKED.

## SK23. Heatmap Aggregation

- Kh?i ni?m: Heatmap s? l??ng c?ng vi?c, kh?ng ph?i c?ng su?t.
- V?n ?? PawNest: Source ch?a c? validated event bucket/serving hours.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Renderer c? hour labels, counts tooltip/click; fixture 08?19 ch? harness.
- Sai l?m c?n tr?nh: Kh?ng d?ng % hay hardcode gi? ph?c v? live.
- Ki?m th?: `Heat toggle` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng d?ng % hay hardcode gi? ph?c v? live.

## SK24. Read-only Statistical Breakdown

- Kh?i ni?m: Nh?m lo?i vi?c l? th?ng k? kh?ng ph?i navigation.
- V?n ?? PawNest: Thanh ngang d? b? hi?u th?nh n?t m? nghi?p v?.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: div/span/i cho breakdown; kh?ng handler/link/chevron.
- Sai l?m c?n tr?nh: Kh?ng t?o workflow grooming m?i t? breakdown.
- Ki?m th?: `Breakdown is read only` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng t?o workflow grooming m?i t? breakdown.

## SK25. Employee Drill-down

- Kh?i ni?m: M? ??ng ng??i trong ng? c?nh ?ang xem.
- V?n ?? PawNest: Issue c?n detail li?n quan c?ng k? v? contact.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Inline slot c?ng panel, m?t ng??i m?t l?c, collapse khi ch?n l?i.
- Sai l?m c?n tr?nh: Kh?ng panel l?ng panel ho?c modal ri?ng.
- Ki?m th?: `Nested employee collapses` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng panel l?ng panel ho?c modal ri?ng.

## SK26. Toggle Interaction

- Kh?i ni?m: C?ng target m?/??ng, target m?i thay n?i dung.
- V?n ?? PawNest: List/ca/heat/issue c?n consistent toggle.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: setPanel gi? key; closePanel restore focus; issue employee c? expanded state.
- Sai l?m c?n tr?nh: Panel overlay che v?ng b?n ph?i; ??ng b?ng X/Escape tr??c ch?n v?ng b? che.
- Ki?m th?: `Same row toggles closed` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Panel overlay che v?ng b?n ph?i; ??ng b?ng X/Escape tr??c ch?n v?ng b? che.

## SK27. Scroll Containment

- Kh?i ni?m: V?ng b?ng/panel t? cu?n trong viewport.
- V?n ?? PawNest: Screen-reader label absolute ? c?t ngo?i scroll g?y t?ng root width.
- Source: `public/tainguyen/BranchEmployees.css`.
- ?p d?ng: Fixed top/left label 1px clipped, panel header c? ??nh v? body overflow auto.
- Sai l?m c?n tr?nh: C?n ?o document.scrollWidth, kh?ng ch? body rect.
- Ki?m th?: `No page overflow 853` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: C?n ?o document.scrollWidth, kh?ng ch? body rect.

## SK28. Race Condition Prevention

- Kh?i ni?m: Kh?ng ?? response c? ??i ng? c?nh m?i.
- V?n ?? PawNest: Ch?a c? async employee transport.
- Source: `public/js/BranchEmployees.js; handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Filters ??ng panel v? render ??ng b?; ch?a t?o fetch kh?ng c? endpoint.
- Sai l?m c?n tr?nh: Async abort/sequence v? stale-response test c?n BLOCKED, kh?ng nh?n PASS live.
- Ki?m th?: `Role filter` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Async abort/sequence v? stale-response test c?n BLOCKED, kh?ng nh?n PASS live.

## SK29. Branch Isolation

- Kh?i ni?m: Server m?i l? ranh gi?i truy c?p.
- V?n ?? PawNest: FE filtering kh?ng b?o v? PII ho?c l?ch s? chuy?n nh?nh.
- Source: `public/index.php (unchanged); handover/vt05-employees/AUDIT.md`.
- ?p d?ng: Gi? requireRole/Ma_CN guard v? kh?ng ??a employee data th?t ra browser.
- Sai l?m c?n tr?nh: Preview mount isolation kh?ng ch?ng nh?n IDOR/ACL live.
- Ki?m th?: `No employee mount on VT06` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Preview mount isolation kh?ng ch?ng nh?n IDOR/ACL live.

## SK30. Contact Privacy

- Kh?i ni?m: Full contact ph?i ?i c?ng server scope.
- V?n ?? PawNest: M?n y?u c?u phone/email ??y ?? nh?ng kh?ng c? endpoint scoped.
- Source: `public/js/BranchEmployees.js`.
- ?p d?ng: Runtime kh?ng nh?ng contact; fixture d?ng example.com; escaping n?i dung.
- Sai l?m c?n tr?nh: Kh?ng m? quy?n v? UI y?u c?u full contact.
- Ki?m th?: `Escaped untrusted identity` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Kh?ng m? quy?n v? UI y?u c?u full contact.

## SK31. Database Freeze

- Kh?i ni?m: B?o to?n schema/routine v? d? li?u.
- V?n ?? PawNest: Kh?ng c? roster kh?ng ph?i l? do th?m b?ng/seed.
- Source: `handover/vt05-employees/freeze-verification.json`.
- ?p d?ng: Kh?ng SQL/query/mutation; so hash source tr??c/sau.
- Sai l?m c?n tr?nh: Checksum source kh?ng ph?i ki?m to?n d? li?u DB live.
- Ki?m th?: `Runtime no employee fixture` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Checksum source kh?ng ph?i ki?m to?n d? li?u DB live.

## SK32. Regression Testing

- Kh?i ni?m: Test ??ng phi?n b?n v? ??ng ph?m vi ?nh h??ng.
- V?n ?? PawNest: Shared layout dirty t? nhi?u task; kh?ng quy m?i diff v?o task n?y.
- Source: `handover/vt05-employees/browser-test.cjs; test-results.json`.
- ?p d?ng: Baseline tr??c s?a, guarded mount checks b?n role v? VT05 overview/services.
- Sai l?m c?n tr?nh: Smoke presentation kh?ng thay E2E nghi?p v? v? manual visual review.
- Ki?m th?: `Overview still mounts` PASS trong test-results (fixture/smoke); ph?n live c?n API/DB v?n BLOCKED.
- B?i h?c: Smoke presentation kh?ng thay E2E nghi?p v? v? manual visual review.
