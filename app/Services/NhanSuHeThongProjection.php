<?php
declare(strict_types=1);

/** Aggregates only verified, active, assigned VT02–VT05 rows produced by the Model. */
final class NhanSuHeThongProjection
{
    public const ROLES = [
        ['id'=>'VT05','name'=>'Quản lý chi nhánh','short'=>'Quản lý','color'=>'#334D73'],
        ['id'=>'VT02','name'=>'Lễ tân','short'=>'Lễ tân','color'=>'#6589B5'],
        ['id'=>'VT03','name'=>'Chăm sóc','short'=>'Chăm sóc','color'=>'#80B7BE'],
        ['id'=>'VT04','name'=>'Nhân viên kho','short'=>'Kho','color'=>'#A9AECF'],
    ];

    public static function overview(array $source): array
    {
        $empty = array_fill_keys(array_column(self::ROLES, 'id'), 0);
        $branches = [];
        foreach ($source['branches'] as $branch) $branches[$branch['id']] = $branch + ['counts'=>$empty, 'total'=>0, 'managers'=>[]];
        foreach ($source['counts'] as $row) {
            if (!isset($branches[$row['branchId']]) || !array_key_exists($row['roleId'], $empty)) throw new UnexpectedValueException('Aggregate outside scope.');
            $branches[$row['branchId']]['counts'][$row['roleId']] = (int)$row['count'];
        }
        foreach ($source['managers'] as $manager) if (isset($branches[$manager['branchId']])) $branches[$manager['branchId']]['managers'][] = ['id'=>$manager['id'],'name'=>$manager['name']];
        $totals = $empty;
        foreach ($branches as &$branch) {
            $branch['total'] = array_sum($branch['counts']);
            foreach ($empty as $role=>$unused) $totals[$role] += $branch['counts'][$role];
        }
        unset($branch);
        return ['status'=>'ready','branches'=>array_values($branches),'totals'=>['total'=>array_sum($totals),'roles'=>$totals,'branches'=>count($branches)],
            'asOf'=>(new DateTimeImmutable('now',new DateTimeZone('Asia/Ho_Chi_Minh')))->format(DateTimeInterface::ATOM)];
    }
}
