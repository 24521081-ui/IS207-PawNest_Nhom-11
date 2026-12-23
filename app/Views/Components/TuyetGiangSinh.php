<?php
$bongTuyet = ['❄', '❅', '❆'];
$doTreTuyet = range(-18, -1);
shuffle($doTreTuyet);
?>
<div class="christmas-snow" aria-hidden="true">
    <?php foreach ($doTreTuyet as $i => $doTre): ?>
        <?php
        // Each flake gets a separate horizontal band across the viewport.
        $viTriTuyet = mt_rand(200 + intdiv(9600 * $i, 18), 200 + intdiv(9600 * ($i + 1), 18) - ($i < 17 ? 1 : 0)) / 100;
        ?>
        <span style="--snow-x: <?= $viTriTuyet ?>%; --snow-size: <?= mt_rand(11, 18) ?>px; --snow-opacity: <?= mt_rand(45, 70) / 100 ?>; --snow-duration: <?= mt_rand(14, 22) ?>s; --snow-delay: <?= $doTre ?>s"><?= $bongTuyet[$i % count($bongTuyet)] ?></span>
    <?php endforeach; ?>
</div>
