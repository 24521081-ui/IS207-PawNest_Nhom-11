# Bằng chứng trình bày V2.2

`screenshots/00-runtime-blocked.png`: route preview thực tế, không đưa fixture vào runtime.

Các ảnh khác: browser chụp component implementation với **TEST FIXTURE**, không phải dữ liệu vận hành hoặc bằng chứng E2E backend.

| Nhóm | Ảnh |
|---|---|
| Hồ sơ/tìm kiếm/bộ lọc | 01-directory-fixture, 02-search-fixture, 03-role-dropdown, 04-status-dropdown, 05-profile |
| Lịch tuần | 06-schedule, 07-morning, 08-middle, 09-afternoon, 10-day-off, 11-previous-week, 12-schedule-role |
| Kết quả | 13-results-care, 14-heatmap, 15-personal-result, 20-reception, 21-warehouse, 22-previous-period |
| Cần xem xét | 16-late, 17-issue-person, 18-overdue, 19-loss |
| Fallback | 23-empty, 24-sidebar-collapsed, 25-viewport-1366/1440/1920/1280/1024/853/390 |

Tên ảnh không có extension trong bảng; tất cả là `.png` trong `screenshots/`. Effective viewport 1024/853 chỉ kiểm fallback, không đại diện thao tác zoom browser thật. Role lễ tân/kho không có số minh họa được duyệt nên giữ —; kỳ trước có empty presentation state. Visual review chính thức vẫn pending.
