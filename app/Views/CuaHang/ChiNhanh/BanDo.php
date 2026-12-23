<svg class="branch-map-art" viewBox="0 0 700 440" preserveAspectRatio="none" aria-hidden="true">
    <defs>
        <g id="branch-map-buildings">
            <rect x="2" y="4" width="23" height="18" rx="3"/>
            <rect x="31" y="4" width="36" height="19" rx="3"/>
            <rect x="75" y="5" width="20" height="27" rx="3"/>
            <rect x="103" y="4" width="34" height="25" rx="3"/>
            <rect x="2" y="30" width="30" height="21" rx="3"/>
            <rect x="40" y="31" width="24" height="19" rx="3"/>
            <rect x="73" y="40" width="31" height="15" rx="3"/>
            <rect x="113" y="38" width="26" height="18" rx="3"/>
        </g>
        <path id="branch-map-minor-roads" d="M-10 54 183 84 315 56 467 64 705 31M-7 102 172 112 323 89 464 100 701 80M-9 177 142 191 255 163 379 171 504 131M0 230 114 229 255 207 390 218 518 177M-15 270 127 276 255 251 380 259 504 241M0 352 165 355 271 330 399 336 513 303 704 304M0 407 167 401 302 372 450 396 707 368M64 0 89 128 87 264 116 442M117 0 139 127 125 234 163 447M217 0 240 104 216 214 248 438M280 0 293 111 270 264 315 443M372 0 357 114 388 224 371 332 400 444M463 0 451 111 441 223 476 346 454 445M532-8 530 89 503 201 540 299 555 444M625-3 604 112 653 228 646 449"/>
        <path id="branch-map-main-roads" d="M-15 144 130 151 232 124 349 133 449 116 566 142 714 171M-15 317 135 304 251 300 358 277 464 289 586 259 720 251M153-12 185 62 179 147 165 255 203 344 211 454M425-9 412 79 408 129 418 213 464 289 484 368 524 452"/>
    </defs>
    <rect width="700" height="440" fill="#eeede5"/>
    <g fill="#dedcd2" stroke="#d1cfc4" stroke-width=".9">
        <use href="#branch-map-buildings" transform="translate(12 3) scale(.87 .78)"/>
        <use href="#branch-map-buildings" transform="translate(192 13) rotate(-9) scale(1.18 .8)"/>
        <use href="#branch-map-buildings" transform="translate(435 3) rotate(-4) scale(.9 .92)"/>
        <use href="#branch-map-buildings" transform="translate(23 193) rotate(-4) scale(.88 1.3)"/>
        <use href="#branch-map-buildings" transform="translate(183 176) rotate(-6) scale(1.45 1.78)"/>
        <use href="#branch-map-buildings" transform="translate(417 166) rotate(12) scale(.93 1.62)"/>
        <use href="#branch-map-buildings" transform="translate(576 100) rotate(9) scale(.79 1.18)"/>
        <use href="#branch-map-buildings" transform="translate(32 326) rotate(7) scale(1.08 1.42)"/>
        <use href="#branch-map-buildings" transform="translate(269 318) rotate(-8) scale(.88 1.21)"/>
        <use href="#branch-map-buildings" transform="translate(551 361) rotate(-9) scale(.97 1.28)"/>
    </g>
    <g fill="#cfe3c6" stroke="#bfd5b6">
        <path d="M15 70 62 64 79 89 67 126 20 118Z"/>
        <path d="m303 18 50-9 40 17-6 25-75 13Z"/>
        <path d="m66 324 57-8 17 29-17 43-50 3-19-29Z"/>
        <path d="m576 298 65-16 33 24-11 35-51 10-31-23Z"/>
    </g>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <use href="#branch-map-minor-roads" stroke="#dcdad1" stroke-width="7"/>
        <use href="#branch-map-minor-roads" stroke="#fff" stroke-width="5"/>
        <path d="M674-25C634 31 552 51 566 134s76 115 17 186-117 41-106 148" stroke="#a7cdd8" stroke-width="47"/>
        <path d="M674-25C634 31 552 51 566 134s76 115 17 186-117 41-106 148" stroke="#bfdee7" stroke-width="41"/>
        <path d="M565 126c-37 23-86 21-105 52s-6 51-38 74" stroke="#b2d7e2" stroke-width="14"/>
        <use href="#branch-map-main-roads" stroke="#d9c79d" stroke-width="13"/>
        <use href="#branch-map-main-roads" stroke="#fff2ce" stroke-width="10"/>
        <path d="m-10 375 103 7 122-37 113 20 159-28 113 23 111-10" stroke="#dbd9d0" stroke-width="10"/>
        <path d="m-10 375 103 7 122-37 113 20 159-28 113 23 111-10" stroke="#fff" stroke-width="8"/>
    </g>
    <g class="branch-map-street-labels">
        <text x="44" y="145" transform="rotate(3 44 145)">Đường An Viên</text>
        <text x="258" y="119" transform="rotate(4 258 119)">Đại lộ Vườn Xanh</text>
        <text x="136" y="294">Đường Bình An</text>
        <text x="470" y="279" transform="rotate(-12 470 279)">Đường Ven Kênh</text>
        <text x="601" y="206" transform="rotate(72 601 206)" fill="#526e7b">Kênh An Bình</text>
        <text x="588" y="321" fill="#52714d">Công viên</text>
    </g>
    <path class="branch-map-guide" d="M 315 205 L <?= $selectedPosition[0] * 7 ?> <?= $selectedPosition[1] * 4.4 ?>"/>
</svg>
