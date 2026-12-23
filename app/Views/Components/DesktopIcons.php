<?php

function desktopIcon(string $name): string
{
    static $paths = [
        'overview' => 'M3 3h7v7H3zM14 3h7v4h-7zM14 11h7v10h-7zM3 14h7v7H3z',
        'grid' => 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
        'calendar' => 'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
        'assignment' => 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 3v6m10 0v6M7 15v6',
        'rooms' => 'M3 18V6m18 12v-5a3 3 0 0 0-3-3H9v5m-6 0h18M3 10h6',
        'door' => 'M4 21h16M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M14 12h.01',
        'scissors' => 'M6 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M8.12 8.12 12 12m8-8L8.12 15.88m6.76-1.06L20 20',
        'bag' => 'M6 8h12l1 12H5L6 8zm3 0V6a3 3 0 0 1 6 0v2',
        'cube' => 'M12 3 3 8v8l9 5 9-5V8zM3 8l9 5 9-5m-9 5v8',
        'chart' => 'M4 4v16h16M8 16v-4m4 4V9m4 7V6',
        'store' => 'M3 9l2-5h14l2 5M3 9a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0M5 11v9h14v-9M9 20v-5h6v5',
        'house' => 'M3 10.5 12 3l9 7.5M5 9.5V20h14V9.5M9.5 20v-6h5v6',
        'doc' => 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm3 6h8M8 13h8M8 17h5',
        'orders' => 'M12 3 3 8v8l9 5 9-5V8zM3 8l9 5 9-5m-9 5v8M7.5 5.5l9 5',
        'payment' => 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M7 15h3',
        'users' => 'M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m18 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm3-4a4 4 0 0 1 0 8',
        'panel' => 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm4 0v16',
        'bell' => 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
        'more' => 'M12 5h.01M12 12h.01M12 19h.01',
        'user' => 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
        'receive' => 'M14 8l4 4-4 4m4-4H3m14-8h4v16h-4',
        'handover' => 'M15 8l4 4-4 4m4-4H8m0-8H3v16h5',
        'check' => 'm5 12 4 4L19 6',
        'read' => 'm3 12 4 4L17 6m-5 10L22 6',
        'alert' => 'M10.3 4.8a2 2 0 0 1 3.4 0l8 13.7a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 9v4m0 4h.01',
        'search' => 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-2 4 6 6',
        'filter' => 'M4 6h16M7 12h10m-7 6h4',
        'close' => 'm6 6 12 12M6 18 18 6',
        'left' => 'm15 6-6 6 6 6',
        'right' => 'm9 6 6 6-6 6',
        'down' => 'm6 9 6 6 6-6',
    ];
    return '<svg class="desktop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'
        . ($name === 'more' ? '3' : '1.65') . '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'
        . $paths[$name] . '"/></svg>';
}
