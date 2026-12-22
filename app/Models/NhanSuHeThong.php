<?php
declare(strict_types=1);

/** Read-only, role-limited projection. Scope confirmed by Minh for VT06 workforce V1.3. */
final class NhanSuHeThong
{
    private const ROLES = "('VT02','VT03','VT04','VT05')";

    public function __construct(private PDO $db) {}

    public function snapshot(callable $read): array
    {
        if ($this->db->inTransaction()) throw new LogicException('Snapshot must own its read transaction.');
        $this->db->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
        $this->db->exec('SET TRANSACTION READ ONLY');
        $this->db->beginTransaction();
        try { $result = $read(); $this->db->commit(); return $result; }
        catch (Throwable $error) { if ($this->db->inTransaction()) $this->db->rollBack(); throw $error; }
    }

    public function overview(): array
    {
        return $this->snapshot(function (): array {
            $branches = $this->db->query('SELECT Ma_CN AS id, Ten_CN AS name FROM Chi_Nhanh ORDER BY Ten_CN, Ma_CN')->fetchAll();
            $counts = $this->db->prepare('SELECT n.Ma_CN AS branchId, t.Ma_VT AS roleId, COUNT(DISTINCT n.Ma_NV) AS count
                FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK JOIN Chi_Nhanh c ON c.Ma_CN=n.Ma_CN
                WHERE n.Trang_Thai=:status AND t.Ma_VT IN ' . self::ROLES . ' GROUP BY n.Ma_CN,t.Ma_VT');
            $counts->execute(['status'=>'Đang Làm Việc']);
            $managers = $this->db->prepare("SELECT n.Ma_CN AS branchId, n.Ma_NV AS id, t.Ho_Ten AS name
                FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK
                WHERE n.Ma_CN IS NOT NULL AND n.Trang_Thai=:status AND t.Ma_VT='VT05' ORDER BY t.Ho_Ten,n.Ma_NV");
            $managers->execute(['status'=>'Đang Làm Việc']);
            return ['branches'=>$branches, 'counts'=>$counts->fetchAll(), 'managers'=>$managers->fetchAll()];
        });
    }

    public function branchExists(string $id): bool
    {
        $query = $this->db->prepare('SELECT 1 FROM Chi_Nhanh WHERE Ma_CN=?');
        $query->execute([$id]);
        return $query->fetchColumn() !== false;
    }

    public function directory(array $filters): array
    {
        return $this->snapshot(function () use ($filters): array {
            if ($filters['branch'] !== '' && !$this->branchExists($filters['branch'])) throw new InvalidArgumentException('Chi nhánh không tồn tại.', 400);
            $where = ['t.Ma_VT IN ' . self::ROLES]; $params = [];
            if ($filters['branch'] !== '') { $where[] = 'n.Ma_CN=:branch'; $params['branch'] = $filters['branch']; }
            if ($filters['role'] !== '') { $where[] = 't.Ma_VT=:role'; $params['role'] = $filters['role']; }
            if ($filters['q'] !== '') {
                $where[] = "(t.Ho_Ten COLLATE utf8mb4_unicode_ci LIKE :name ESCAPE '=' OR n.Ma_NV COLLATE utf8mb4_unicode_ci LIKE :code ESCAPE '=')";
                $needle = '%' . strtr($filters['q'], ['='=>'==','%'=>'=%','_'=>'=_']) . '%';
                $params['name'] = $needle; $params['code'] = $needle;
            }
            $from = ' FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK LEFT JOIN Chi_Nhanh c ON c.Ma_CN=n.Ma_CN JOIN Vai_Tro v ON v.Ma_VT=t.Ma_VT WHERE ' . implode(' AND ', $where);
            $count = $this->db->prepare('SELECT COUNT(*)' . $from); $count->execute($params);
            $total = (int)$count->fetchColumn();
            $page = min($filters['page'], max(1, (int)ceil($total / $filters['size'])));
            $query = $this->db->prepare('SELECT n.Ma_NV AS id,t.Ho_Ten AS name,n.Ma_CN AS branchId,c.Ten_CN AS branchName,t.Ma_VT AS roleId,v.Ten_VT AS roleName,n.Trang_Thai AS status'
                . $from . ' ORDER BY t.Ho_Ten,n.Ma_NV LIMIT :limit OFFSET :offset');
            foreach ($params as $key=>$value) $query->bindValue(':' . $key, $value, PDO::PARAM_STR);
            $query->bindValue(':limit', $filters['size'], PDO::PARAM_INT);
            $query->bindValue(':offset', ($page - 1) * $filters['size'], PDO::PARAM_INT);
            $query->execute();
            return ['rows'=>$query->fetchAll(), 'total'=>$total, 'page'=>$page, 'size'=>$filters['size']];
        });
    }

    public function employee(string $id): ?array
    {
        $query = $this->db->prepare('SELECT n.Ma_NV AS id,t.Ho_Ten AS name,n.Ma_CN AS branchId,c.Ten_CN AS branchName,t.Ma_VT AS roleId,v.Ten_VT AS roleName,n.Trang_Thai AS status,t.SDT AS phone,t.Email AS email
            FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK LEFT JOIN Chi_Nhanh c ON c.Ma_CN=n.Ma_CN JOIN Vai_Tro v ON v.Ma_VT=t.Ma_VT
            WHERE n.Ma_NV=:id AND t.Ma_VT IN ' . self::ROLES);
        $query->execute(['id'=>$id]);
        $row = $query->fetch();
        return $row === false ? null : $row;
    }
}
