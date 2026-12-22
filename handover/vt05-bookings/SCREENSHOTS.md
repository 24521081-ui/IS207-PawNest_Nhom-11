# Screenshot evidence

`screenshots/00-runtime-blocked.png` chụp route preview thực tế khi chưa có API. Các ảnh còn lại có **TEST FIXTURE**: chụp implementation với dữ liệu minh họa độc lập, không phải dữ liệu vận hành.

| Nhóm | Tên ảnh `.png` trong screenshots |
|---|---|
| Mặc định | 01-default-fixture |
| Tooltip/tab | 02-micro-tooltip, 03-tab-grooming, 05-tab-boarding, 06-tab-combined |
| Cần xử lý/bộ lọc/sort | 04-attention, 07-warning-filter, 08-filter-popover, 09-code-sort |
| Drawer | 10-drawer, 18-detail-error |
| Global period | 11-yesterday, 12-week, 13-empty-period, 14-custom-date |
| Empty search/sidebar | 15-no-search-results, 16-collapsed-sidebar |
| Viewport | 17-viewport-1280/1366/1440/1920/1024/853/390 |
| Error/auth | 19-state-loading/error/offline/forbidden/expired/blocked |

`demo.html` dùng shell PHP render thật rồi đổi đường dẫn asset sang relative; `review-fixture.js` chỉ tồn tại trong handover, không được PHP/public runtime import. Visual review chính thức chưa thực hiện.
