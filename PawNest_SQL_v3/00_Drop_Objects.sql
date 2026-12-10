-- =========================================================
-- PAWNEST - 00_DROP_OBJECTS
-- =========================================================
-- MENU
--   1. DROP DATABASE
--   2. CREATE DATABASE
--   3. USE DATABASE
--   4. CHECK DATABASE
-- =========================================================
-- CANH BAO: Xoa toan bo du lieu va doi tuong trong paw_nest.
-- Chi su dung de reset moi truong phat trien.
-- Khong xoa cac database khac hoac tai khoan MySQL Server.
-- =========================================================

-- 01. Xoa schema va toan bo Table, View, Trigger,
--     Function, Procedure, Event thuoc schema.
DROP DATABASE IF EXISTS `paw_nest`;

-- 02. Tao lai schema rong.
CREATE DATABASE IF NOT EXISTS `paw_nest`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

-- 03. Chon schema vua tao.
USE `paw_nest`;

-- 04. Kiem tra cac doi tuong con lai (ky vong: 0 moi loai).
SELECT 'TABLE' AS Loai, COUNT(*) AS So_Luong
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'paw_nest' AND TABLE_TYPE = 'BASE TABLE'
UNION ALL
SELECT 'VIEW', COUNT(*) FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'paw_nest'
UNION ALL
SELECT 'TRIGGER', COUNT(*) FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'paw_nest'
UNION ALL
SELECT 'FUNCTION', COUNT(*) FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'paw_nest' AND ROUTINE_TYPE = 'FUNCTION'
UNION ALL
SELECT 'PROCEDURE', COUNT(*) FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'paw_nest' AND ROUTINE_TYPE = 'PROCEDURE'
UNION ALL
SELECT 'EVENT', COUNT(*) FROM information_schema.EVENTS
WHERE EVENT_SCHEMA = 'paw_nest';
