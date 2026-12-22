<?php
declare(strict_types=1);

/** Calendar utility. The caller supplies timezone; this does not approve BE-TIMEZONE. */
final class KyBaoCaoHeThong
{
    public const PERIODS = ['today', 'last7', 'month', 'previousMonth', 'quarter', 'year'];

    private static function shift(DateTimeImmutable $date, int $months): DateTimeImmutable
    {
        $target = $date->modify('first day of this month')->modify("$months months");
        return $target->setDate((int)$target->format('Y'), (int)$target->format('m'), min((int)$date->format('d'), (int)$target->format('t')));
    }

    public static function ranges(string $period, DateTimeImmutable $reference): array
    {
        $day = $reference->setTime(0, 0);
        $month = $day->modify('first day of this month');
        $end = $reference;
        switch ($period) {
            case 'today': $start = $day; $previous = $day->modify('-1 day'); $cutoff = $end->modify('-1 day'); break;
            case 'last7': $start = $day->modify('-6 days'); $previous = $start->modify('-7 days'); $cutoff = $end->modify('-7 days'); break;
            case 'month': $start = $month; $previous = $month->modify('-1 month'); $cutoff = self::shift($end, -1); break;
            case 'previousMonth': $start = $month->modify('-1 month'); $end = $month; $previous = $start->modify('-1 month'); $cutoff = $start; break;
            case 'quarter':
                $start = $month->setDate((int)$day->format('Y'), 1 + 3 * intdiv((int)$day->format('n') - 1, 3), 1);
                $previous = $start->modify('-3 months'); $cutoff = self::shift($end, -3); break;
            case 'year': $start = $month->setDate((int)$day->format('Y'), 1, 1); $previous = $start->modify('-1 year'); $cutoff = self::shift($end, -12); break;
            default: throw new InvalidArgumentException('Kỳ phân tích không hợp lệ.');
        }
        return ['current'=>[$start, $end], 'previous'=>[$previous, $cutoff],
            'granularity'=>match ($period) { 'today'=>'hour', 'quarter','year'=>'month', default=>'day' }];
    }
}
