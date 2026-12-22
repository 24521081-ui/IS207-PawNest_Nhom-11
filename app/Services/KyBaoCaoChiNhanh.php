<?php
declare(strict_types=1);

/** Pure date arithmetic, NOT a reporting API or a confirmed business timezone policy.
 * Caller must supply the verified business timezone via $reference. Not wired while BE-TIMEZONE is pending.
 */
final class KyBaoCaoChiNhanh
{
    public static function ranges(string $period, DateTimeImmutable $reference): array
    {
        $day = $reference->setTime(0, 0);
        $month = $day->modify('first day of this month');
        switch ($period) {
            case 'today':
                return ['current'=>[$day,$reference], 'previous'=>[$day->modify('-1 day'),$reference->modify('-1 day')]];
            case 'last7':
                return ['current'=>[$day->modify('-6 days'),$reference], 'previous'=>[$day->modify('-13 days'),$reference->modify('-7 days')]];
            case 'month':
                $previous = $month->modify('-1 month');
                $lastDay = (int) $previous->format('t');
                $cutoff = $previous->setDate((int)$previous->format('Y'), (int)$previous->format('m'), min((int)$reference->format('d'), $lastDay))
                    ->setTime((int)$reference->format('H'), (int)$reference->format('i'), (int)$reference->format('s'), (int)$reference->format('u'));
                return ['current'=>[$month,$reference], 'previous'=>[$previous,$cutoff]];
            case 'previousMonth':
                $previous = $month->modify('-1 month');
                return ['current'=>[$previous,$month], 'previous'=>[$month->modify('-2 months'),$previous]];
            default:
                throw new InvalidArgumentException('Kỳ báo cáo không hợp lệ.');
        }
    }

    /** Null means ordinary percentage is unavailable, never Infinity or an invented zero. */
    public static function growth(?float $current, ?float $previous): ?float
    {
        if ($current === null || $previous === null || !is_finite($current) || !is_finite($previous) || $previous <= 0) return null;
        return ($current - $previous) / $previous * 100;
    }
}
