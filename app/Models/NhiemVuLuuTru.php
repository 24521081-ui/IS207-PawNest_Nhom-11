<?php
declare(strict_types=1);
require_once __DIR__.'/PhanCaChamSoc.php';

/** No runtime DDL; older databases keep their existing booking behavior. */
function hoTroNhiemVuLuuTru(PDO $pdo): bool
{
    $q = $pdo->query("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='nhiem_vu_luu_tru'");
    return (int)$q->fetchColumn() === 1;
}

function docNhiemVuLuuTru(PDO $pdo, array $actor, string $maDL): array
{
    $q = $pdo->prepare("SELECT v.Ma_NVLT,v.Ma_CT_DP,v.Ma_TC,t.Ten_TC,r.Ma_Phong,r.Ten_Phong,
        d.Ma_DL,d.Ma_CN,pc.Ma_NV_Thuc_Hien,tk.Ho_Ten Ten_Nhan_Vien,
        v.Ten_Cong_Viec,v.Loai_Hoat_Dong,v.Bat_Dau_Du_Kien,v.Ket_Thuc_Du_Kien,v.Trang_Thai,
        v.Bat_Dau_Thuc_Te,v.Ket_Thuc_Thuc_Te,v.Ma_NV_Bat_Dau,v.Ma_NV_Xac_Nhan,CAST(v.Ma_NK AS CHAR) Ma_NK
        FROM Nhiem_Vu_Luu_Tru v JOIN CT_Dat_Phong dp USING(Ma_CT_DP)
        JOIN Phong r ON r.Ma_Phong=dp.Ma_Phong JOIN Dat_Lich d ON d.Ma_DL=dp.Ma_DL
        JOIN CT_TC_Dat_Phong x ON x.Ma_CT_DP=v.Ma_CT_DP AND x.Ma_TC=v.Ma_TC
        JOIN Thu_Cung t ON t.Ma_TC=v.Ma_TC JOIN PC_Luu_Tru pc ON pc.Ma_CT_DP=v.Ma_CT_DP
        JOIN Nhan_Vien nv ON nv.Ma_NV=pc.Ma_NV_Thuc_Hien JOIN Tai_Khoan tk ON tk.Ma_TK=nv.Ma_TK
        WHERE d.Ma_DL=? AND d.Ma_CN=? AND pc.Ma_NV_Thuc_Hien=? AND nv.Ma_CN=d.Ma_CN
        AND nv.Trang_Thai='Đang Làm Việc' AND tk.Ma_VT='VT03' AND tk.Trang_Thai='Hoạt Động'
        ORDER BY v.Bat_Dau_Du_Kien,v.Ma_NVLT");
    $q->execute([$maDL,$actor['Ma_CN'],$actor['Ma_NV']]);
    return $q->fetchAll(PDO::FETCH_ASSOC);
}

/** Called only inside ghiVongDoiDichVu's existing locked booking transaction. */
function thucHienNhiemVuLuuTru(PDO $pdo, array $actor, array $header, string $action, string $maNVLT, string $now, string $ghiChu = ''): void
{
    if (!hoTroNhiemVuLuuTru($pdo)) throw new LoiXacThuc('Database chưa hỗ trợ nhiệm vụ chăm sóc lưu trú.',409);
    $v = truyVanDichVu($pdo,"SELECT v.*,dp.Trang_Thai Trang_Thai_Phong,dp.Nhan_Phong_Thuc_Te,dp.Tra_Phong_Thuc_Te,
        dp.Nhan_Phong_Du_Kien,dp.Tra_Phong_Du_Kien,pc.Ma_NV_Thuc_Hien
        FROM Nhiem_Vu_Luu_Tru v JOIN CT_Dat_Phong dp USING(Ma_CT_DP) JOIN PC_Luu_Tru pc USING(Ma_CT_DP)
        JOIN CT_TC_Dat_Phong x ON x.Ma_CT_DP=v.Ma_CT_DP AND x.Ma_TC=v.Ma_TC
        WHERE v.Ma_NVLT=? AND dp.Ma_DL=? FOR UPDATE",[$maNVLT,$header['Ma_DL']])->fetch(PDO::FETCH_ASSOC);
    if (!$v || $v['Ma_NV_Thuc_Hien'] !== $actor['Ma_NV']) throw new LoiXacThuc('Nhiệm vụ không thuộc phân công của bạn.',404);
    // Replays do not change timestamps or append another journal entry.
    if ($action === 'xac-nhan-nhiem-vu-luu-tru' && $v['Trang_Thai'] === 'Hoàn Thành') return;
    yeuCauTrangThaiDichVu($v['Trang_Thai'] !== 'Hoàn Thành' && $v['Trang_Thai'] !== 'Đã Hủy','Nhiệm vụ đã kết thúc.');
    yeuCauTrangThaiDichVu($header['Trang_Thai'] === 'Đang Thực Hiện' && $v['Trang_Thai_Phong'] === 'Đang Lưu Trú'
        && $v['Nhan_Phong_Thuc_Te'] && $v['Nhan_Phong_Thuc_Te'] <= $now && !$v['Tra_Phong_Thuc_Te'], 'Thú cưng chưa tiếp nhận hoặc đã kết thúc lưu trú.');
    yeuCauTrangThaiDichVu(substr($v['Bat_Dau_Du_Kien'],0,10) === substr($now,0,10), 'Chỉ thực hiện nhiệm vụ trong ngày được giao.');
    yeuCauTrangThaiDichVu($v['Bat_Dau_Du_Kien'] >= $v['Nhan_Phong_Du_Kien'] && $v['Ket_Thuc_Du_Kien'] <= $v['Tra_Phong_Du_Kien'], 'Nhiệm vụ nằm ngoài thời gian lưu trú.');
    $boQua = ['luu-tru:'.$maNVLT];
    kiemTraLichChamSoc($pdo,$actor['Ma_NV'],$header['Ma_CN'],$v['Bat_Dau_Du_Kien'],$v['Ket_Thuc_Du_Kien'],$boQua);
    if ($v['Trang_Thai'] === 'Đang Thực Hiện' && $action === 'bat-dau-nhiem-vu-luu-tru') return;
    $dangLam = $v['Trang_Thai'] === 'Đang Thực Hiện';
    $denThucTe = $dangLam ? $now : (new DateTimeImmutable($now))->modify('+'.(strtotime($v['Ket_Thuc_Du_Kien'])-strtotime($v['Bat_Dau_Du_Kien'])).' seconds')->format('Y-m-d H:i:s');
    kiemTraLichChamSoc($pdo,$actor['Ma_NV'],$header['Ma_CN'],$dangLam?$v['Bat_Dau_Thuc_Te']:$now,$denThucTe,$boQua,true);
    if ($v['Trang_Thai'] === 'Đang Thực Hiện') {
        yeuCauTrangThaiDichVu($v['Ma_NV_Bat_Dau'] === $actor['Ma_NV'] && $v['Bat_Dau_Thuc_Te'] <= $now,'Người thực hiện hoặc thời gian bắt đầu không còn hợp lệ.');
        if ($action === 'bat-dau-nhiem-vu-luu-tru') return;
    } else {
        yeuCauTrangThaiDichVu($action === 'bat-dau-nhiem-vu-luu-tru','Cần bắt đầu nhiệm vụ trước khi xác nhận.');
        truyVanDichVu($pdo,"UPDATE Nhiem_Vu_Luu_Tru SET Trang_Thai='Đang Thực Hiện',Bat_Dau_Thuc_Te=?,Ma_NV_Bat_Dau=? WHERE Ma_NVLT=?",[$now,$actor['Ma_NV'],$maNVLT]);
        return;
    }
    $noiDung = 'Hoàn thành: '.$v['Ten_Cong_Viec'];
    if ($ghiChu !== '') $noiDung .= "\n".$ghiChu;
    truyVanDichVu($pdo,'INSERT INTO Nhat_Ky_Luu_Tru(Ma_CT_DP,Ma_TC,Ma_NV,Noi_Dung,Loai_Hoat_Dong,Thoi_Diem) VALUES(?,?,?,?,?,?)',
        [$v['Ma_CT_DP'],$v['Ma_TC'],$actor['Ma_NV'],$noiDung,$v['Loai_Hoat_Dong'],$now]);
    $maNK = $pdo->lastInsertId();
    truyVanDichVu($pdo,"UPDATE Nhiem_Vu_Luu_Tru SET Trang_Thai='Hoàn Thành',Ket_Thuc_Thuc_Te=?,Ma_NV_Xac_Nhan=?,Ma_NK=? WHERE Ma_NVLT=?",[$now,$actor['Ma_NV'],$maNK,$maNVLT]);
}
