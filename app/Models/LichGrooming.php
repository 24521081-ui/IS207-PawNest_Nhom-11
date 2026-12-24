<?php
declare(strict_types=1);

// Chính sách F25 được Minh duyệt, chỉ áp Grooming; không đổi timezone/config toàn hệ thống.
function chinhSachGrooming(): array
{
    return ['timezone' => 'Asia/Ho_Chi_Minh', 'iso_offset' => '+07:00', 'gio_mo' => '08:00', 'gio_dong' => '20:00',
        'buoc_giao_phut' => 30, 'dat_truoc_phut' => 60, 'dat_truoc_ngay' => 30,
        'nhan_vien_luu_tru' => 2, 'max_nodes' => 50000, 'max_body_bytes' => 65536,
        'max_pets' => 200, 'max_lua_chon' => 2000, 'so_ngay_tim_thay_the' => 7];
}
    
function khoangGroomingHopLe(mixed $k): bool
{
    return is_array($k) && isset($k['start'], $k['end']) && is_int($k['start'])
        && is_int($k['end']) && $k['start'] >= 0 && $k['end'] > $k['start'];
}

// Mọi đơn vị thời gian là phút nguyên; không SQL, session, HTTP hoặc DOM.
function kiemTraKhoangGrooming(int $start, int $end, string $pet, array $capacity, array $occupied, array $placed): bool
{
    $events = [$start, $end];
    foreach ([...$capacity, ...$occupied, ...$placed] as $k) {
        if ($k['start'] < $end && $start < $k['end']) {
            $events[] = max($start, $k['start']);
            $events[] = min($end, $k['end']);
        }
    }
    foreach ([...$occupied, ...$placed] as $k) {
        if (($k['pet'] ?? $k['id'] ?? null) === $pet && $k['start'] < $end && $start < $k['end']) {
            return false;
        }
    }
    $events = array_values(array_unique($events));
    sort($events, SORT_NUMERIC);
    foreach (array_slice($events, 0, -1) as $t) {
        $units = null;
        foreach ($capacity as $k) {
            if ($k['start'] <= $t && $t < $k['end']) $units = $k['units'];
        }
        if ($units === null) return false;
        $load = 1;
        foreach ($occupied as $k) {
            if ($k['start'] <= $t && $t < $k['end']) $load += $k['units'] ?? 1;
        }
        foreach ($placed as $k) if ($k['start'] <= $t && $t < $k['end']) $load++;
        if ($load > $units) return false;
    }
    return true;
}

function kiemTraPhuongAnGrooming(array $jobs, array $windows, array $capacity, array $occupied, array $plan): bool
{
    if (count($jobs) !== count($plan)) return false;
    $seen = [];
    $placed = [];
    foreach ($plan as $k) {
        $job = null;
        foreach ($jobs as $j) if ($j['id'] === ($k['id'] ?? null)) $job = $j;
        if (!$job || isset($seen[$job['id']]) || !khoangGroomingHopLe($k)
            || $k['end'] - $k['start'] !== $job['duration']) return false;
        $inside = false;
        foreach ($windows as $w) if ($w['start'] <= $k['start'] && $k['end'] <= $w['end']) $inside = true;
        if (!$inside || !kiemTraKhoangGrooming($k['start'], $k['end'], $job['id'], $capacity, $occupied, $placed)) return false;
        $seen[$job['id']] = true;
        $placed[] = $k;
    }
    return true;
}

function deXuatLichGrooming(array $jobs, array $windows, ?array $capacity, array $occupied = [], array $options = []): array
{
    $result = static fn(string $status, array $plan = [], int $nodes = 0): array =>
        ['status' => $status, 'plan' => $plan, 'nodes' => $nodes, 'optimal' => false];
    if (!$jobs || !$windows || !array_is_list($jobs) || !array_is_list($windows) || !array_is_list($occupied)) return $result('INVALID_INPUT');
    $seen = [];
    foreach ($jobs as $j) {
        if (!is_array($j) || !is_string($j['id'] ?? null) || $j['id'] === '' || isset($seen[$j['id']])
            || !is_int($j['duration'] ?? null) || $j['duration'] <= 0) return $result('INVALID_INPUT');
        $seen[$j['id']] = true;
    }
    foreach ([...$windows, ...$occupied] as $k) if (!khoangGroomingHopLe($k)) return $result('INVALID_INPUT');
    // units=0 represents a pet's busy interval at another branch, not local resource load.
    foreach ($occupied as $k) if (array_key_exists('units', $k) && (!is_int($k['units']) || !in_array($k['units'], [0, 1], true))) return $result('INVALID_INPUT');
    usort($windows, static fn($a, $b) => $a['start'] <=> $b['start']);
    for ($i = 1; $i < count($windows); $i++) if ($windows[$i]['start'] < $windows[$i-1]['end']) return $result('INVALID_INPUT');
    if ($capacity === null || !$capacity) return $result('CAPACITY_UNKNOWN');
    if (!array_is_list($capacity)) return $result('INVALID_INPUT');
    foreach ($capacity as $k) if (!khoangGroomingHopLe($k) || !is_int($k['units'] ?? null) || $k['units'] < 0) return $result('INVALID_INPUT');
    usort($capacity, static fn($a, $b) => $a['start'] <=> $b['start']);
    for ($i = 1; $i < count($capacity); $i++) if ($capacity[$i]['start'] < $capacity[$i-1]['end']) return $result('INVALID_INPUT');
    foreach ($windows as $w) {
        $cursor = $w['start'];
        foreach ($capacity as $k) {
            if ($k['end'] <= $cursor) continue;
            if ($k['start'] > $cursor) break;
            $cursor = min($w['end'], $k['end']);
            if ($cursor === $w['end']) break;
        }
        if ($cursor !== $w['end']) return $result('CAPACITY_UNKNOWN');
        $events = [$w['start'], $w['end']];
        foreach ([...$capacity, ...$occupied] as $k) {
            if ($k['start'] < $w['end'] && $w['start'] < $k['end']) {
                $events[] = max($w['start'], $k['start']);
                $events[] = min($w['end'], $k['end']);
            }
        }
        $events = array_values(array_unique($events));
        sort($events, SORT_NUMERIC);
        foreach (array_slice($events, 0, -1) as $t) {
            $units = 0; $load = 0;
            foreach ($capacity as $k) if ($k['start'] <= $t && $t < $k['end']) $units = $k['units'];
            foreach ($occupied as $k) if ($k['start'] <= $t && $t < $k['end']) $load += $k['units'] ?? 1;
            if ($load > $units) return $result('CAPACITY_UNKNOWN');
        }
    }
    $maxGap = max(array_map(static fn($w) => $w['end'] - $w['start'], $windows));
    foreach ($jobs as $j) if ($j['duration'] > $maxGap) return $result('INFEASIBLE');
    usort($jobs, static fn($a, $b) => ($b['duration'] <=> $a['duration']) ?: strcmp($a['id'], $b['id']));
    $budget = $options['max_nodes'] ?? chinhSachGrooming()['max_nodes'];
    if (!is_int($budget) || $budget < 0) return $result('INVALID_INPUT');
    $nodes = 0;
    $limited = false;
    $starts = static function(array $job) use ($windows, $occupied): Generator {
        $priority = [];
        foreach ($windows as $w) $priority[] = $w['start'];
        foreach ($occupied as $k) $priority[] = $k['end'];
        sort($priority, SORT_NUMERIC);
        $seenStarts = [];
        foreach (array_unique($priority) as $s) {
            foreach ($windows as $w) {
                if ($s >= $w['start'] && $job['duration'] <= $w['end'] - $s) {
                    $seenStarts[$s] = true;
                    yield $s;
                }
            }
        }
        foreach ($windows as $w) {
            $last = $w['end'] - $job['duration'];
            for ($s = $w['start']; $s <= $last; $s++) if (!isset($seenStarts[$s])) yield $s;
        }
    };
    $try = static function(array $job, int $s, array $placed) use (&$nodes, &$limited, $budget, $capacity, $occupied): bool {
        if ($nodes >= $budget) { $limited = true; return false; }
        $nodes++;
        return kiemTraKhoangGrooming($s, $s + $job['duration'], $job['id'], $capacity, $occupied, $placed);
    };
    // Forward LPT: strict earliest minute; priority candidates are only for fallback.
    $greedy = [];
    foreach ($jobs as $j) {
        $found = false;
        foreach ($windows as $w) {
            for ($s = $w['start']; $j['duration'] <= $w['end'] - $s; $s++) {
                if ($try($j, $s, $greedy)) { $greedy[] = ['id' => $j['id'], 'start' => $s, 'end' => $s + $j['duration']]; $found = true; break 2; }
                if ($limited) break 2;
            }
        }
        if (!$found) break;
    }
    if (kiemTraPhuongAnGrooming($jobs, $windows, $capacity, $occupied, $greedy)) return $result('FEASIBLE', $greedy, $nodes);
    $search = function(int $i, array $placed) use (&$search, $jobs, $starts, $try, &$limited): ?array {
        if ($i === count($jobs)) return $placed;
        $j = $jobs[$i];
        foreach ($starts($j) as $s) {
            if ($try($j, $s, $placed)) {
                $p = $search($i + 1, [...$placed, ['id' => $j['id'], 'start' => $s, 'end' => $s + $j['duration']]]);
                if ($p !== null) return $p;
            }
            if ($limited) return null;
        }
        return null;
    };
    $plan = $limited ? null : $search(0, []);
    if ($plan !== null && kiemTraPhuongAnGrooming($jobs, $windows, $capacity, $occupied, $plan)) return $result('FEASIBLE', $plan, $nodes);
    return $result($limited ? 'SEARCH_LIMIT' : 'INFEASIBLE', [], $nodes);
}
