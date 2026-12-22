'use strict';

const chonKhoPhieu = document.querySelector('#phieu-kho-in');
chonKhoPhieu?.addEventListener('change', () => {
    document.body.dataset.khoIn = chonKhoPhieu.value;
});
document.querySelector('#phieu-in')?.addEventListener('click', () => window.print());
