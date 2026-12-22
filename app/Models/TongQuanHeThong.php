<?php
declare(strict_types=1);

/** Read-only directory. No transaction history, credentials or demo branch map. */
final class TongQuanHeThong
{
    public static function branches(PDO $db): array
    {
        $query = $db->prepare('SELECT Ma_CN AS id, Ten_CN AS name FROM Chi_Nhanh ORDER BY Ten_CN, Ma_CN');
        $query->execute();
        return $query->fetchAll(PDO::FETCH_ASSOC);
    }
}
