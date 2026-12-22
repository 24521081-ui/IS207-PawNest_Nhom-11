<?php
declare(strict_types=1);
require_once __DIR__ . '/KyBaoCaoChiNhanh.php';

/** Internal server-rendered projection; not an HTTP contract. Only verified, read-only sources. */
final class TongQuanChiNhanh
{
    public static function read(PDO $pdo, array $user): array
    {
        if (($user['Ma_VT'] ?? '') !== 'VT05' || empty($user['Ma_CN'])) throw new RuntimeException('Không có quyền Tổng quan chi nhánh.');
        if ($pdo->inTransaction()) throw new LogicException('Tổng quan cần snapshot đọc riêng.');
        $branch = (string) $user['Ma_CN'];
        $pdo->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
        $pdo->beginTransaction();
        try {
            $clock = $pdo->query("SELECT NOW(6) AS reference_time, TIMESTAMPDIFF(SECOND,UTC_TIMESTAMP(),NOW()) AS offset_seconds")->fetch(PDO::FETCH_ASSOC);
            if ((int)$clock['offset_seconds'] !== 25200) throw new RuntimeException('Chưa xác nhận đồng bộ múi giờ database +07:00.');
            $reference = new DateTimeImmutable($clock['reference_time'], new DateTimeZone('Asia/Ho_Chi_Minh'));
            $read = static function (string $sql, array $params) use ($pdo): array { $query=$pdo->prepare($sql);$query->execute($params);return $query->fetchAll(PDO::FETCH_ASSOC); };
            $identity=$read('SELECT Ten_CN FROM Chi_Nhanh WHERE Ma_CN=?',[$branch]);
            if (!$identity) throw new RuntimeException('Không tìm thấy chi nhánh của phiên đăng nhập.');
            $periods=[];
            foreach (['today','last7','month','previousMonth'] as $period) {
                $ranges=KyBaoCaoChiNhanh::ranges($period,$reference);
                $parameters=[];
                foreach (['current','previous'] as $key) foreach ($ranges[$key] as $date) $parameters[]=$date->format('Y-m-d H:i:s.u');
                $row=$read("SELECT COUNT(CASE WHEN Ngay_Hoan_Thanh>=? AND Ngay_Hoan_Thanh<? THEN 1 END) AS current_value, COUNT(CASE WHEN Ngay_Hoan_Thanh>=? AND Ngay_Hoan_Thanh<? THEN 1 END) AS previous_value FROM Don_Hang WHERE Ma_CN=? AND Trang_Thai='Hoàn Thành' AND Ngay_Hoan_Thanh>=? AND Ngay_Hoan_Thanh<?",[...$parameters,$branch,min($parameters[0],$parameters[2]),max($parameters[1],$parameters[3])])[0];
                $periods[$period]=['ranges'=>array_map(static fn($range)=>array_map(static fn($date)=>$date->format(DateTimeInterface::ATOM),$range),$ranges),'orders'=>['current'=>(int)$row['current_value'],'previous'=>(int)$row['previous_value'],'growth'=>KyBaoCaoChiNhanh::growth((float)$row['current_value'],(float)$row['previous_value'])]];
            }
            $stock=$read('SELECT COUNT(DISTINCT Ma_SKU) AS count_value FROM vw_canh_bao_ton_kho WHERE Ma_CN=?',[$branch])[0];
            $rooms=$read("SELECT p.Ma_Phong,p.Trang_Thai,EXISTS(SELECT 1 FROM CT_Dat_Phong r JOIN Dat_Lich d ON d.Ma_DL=r.Ma_DL WHERE r.Ma_Phong=p.Ma_Phong AND r.Trang_Thai='Đang Lưu Trú' AND r.Nhan_Phong_Thuc_Te IS NOT NULL AND r.Tra_Phong_Thuc_Te IS NULL AND d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối')) AS occupied FROM Phong p WHERE p.Ma_CN=?",[$branch]);
            $snapshot=['total'=>count($rooms),'occupied'=>0,'ready'=>0,'cleaning'=>0,'unknown'=>0];
            foreach ($rooms as $room) {
                if ((int)$room['occupied']) $snapshot['occupied']++;
                elseif ($room['Trang_Thai']==='Sẵn Sàng') $snapshot['ready']++;
                elseif ($room['Trang_Thai']==='Đang Vệ Sinh') $snapshot['cleaning']++;
                else $snapshot['unknown']++;
            }
            $pdo->commit();
            return ['state'=>'PARTIAL_DATA','branch'=>$branch,'branchName'=>$identity[0]['Ten_CN'],'reference'=>$reference->format(DateTimeInterface::ATOM),'timezone'=>'Asia/Ho_Chi_Minh','periods'=>$periods,'stockCount'=>(int)$stock['count_value'],'rooms'=>$snapshot];
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $error;
        }
    }
}
