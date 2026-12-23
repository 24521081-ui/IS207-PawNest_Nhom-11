<?php /** Original Calendar presentation; fixture mode is explicit and never a live fallback. */ ?>
<section id="reception-calendar" aria-label="Lịch hẹn" <?= $calendarFixture ? 'data-calendar-fixture' : '' ?>><p role="status">Đang tải lịch hẹn…</p></section>
<?php if ($calendarFixture): ?><script src="js/ReintegrationCalendarPreview.js" defer></script><?php endif; ?>
<noscript>Cần bật JavaScript để sử dụng Calendar.</noscript>
