<?php
declare(strict_types=1);

// Sao chép thành mail.local.php rồi điền thông tin trên máy mình.
return [
    'host' => 'smtp.gmail.com',
    'port' => 587,
    'encryption' => 'starttls',
    'username' => 'pawnest114@gmail.com',
    'password' => '',
    'from' => 'pawnest114@gmail.com',
    'reset_secret' => '',
    'reset_url' => 'http://localhost:8000/index.php?trang=dat-lai-mat-khau',
    'reset_rate_dir' => '',
];
