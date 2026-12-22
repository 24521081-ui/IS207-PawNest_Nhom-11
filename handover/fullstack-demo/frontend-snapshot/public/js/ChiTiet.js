'use strict';

// Dùng chung cho dialog gốc và hộp thoại do Chung.js quản lý.
const ChiTiet = (() => {
    function fields(entries) {
        const grid = document.createElement('div');
        grid.className = 'ct-fields';
        for (const [title, value] of entries) {
            const label = document.createElement('label');
            label.textContent = title;
            const input = document.createElement('input');
            input.readOnly = true;
            input.defaultValue = value ?? '';
            if (input.value.length > 22) label.className = 'ct-wide';
            label.append(input);
            grid.append(label);
        }
        return grid.outerHTML;
    }

    function attach(dialog, title, close = () => dialog.close()) {
        dialog.classList.add('ct-panel');
        dialog.setAttribute('aria-label', title);
        const header = document.createElement('div');
        header.className = 'ct-head';
        const heading = document.createElement('h2');
        heading.textContent = title;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ct-close';
        button.setAttribute('aria-label', 'Đóng');
        button.textContent = '×';
        button.onclick = close;
        header.append(heading, button);
        dialog.prepend(header);
        dialog.scrollTop = 0;
        return dialog;
    }

    function open(parent, title, html) {
        const dialog = document.createElement('dialog');
        dialog.innerHTML = '<div class="ct-content">' + html + '</div>';
        attach(dialog, title);
        parent.append(dialog);
        dialog.addEventListener('close', () => dialog.remove(), {once:true});
        dialog.showModal();
        return dialog;
    }

    function show(html, title = 'Thông tin chi tiết') {
        modal(html);
        const box = document.querySelector('#modal .modal-box');
        box.querySelector(':scope > .close').remove();
        const heading = box.querySelector(':scope > h2');
        if (heading && title === 'Thông tin chi tiết') {
            title = heading.textContent;
            heading.remove();
        }
        attach(box, title, closeModal);
        box.querySelectorAll('.admin-profile-grid, .staff-detail-facts').forEach(grid => {
            const entries = [...grid.children].map(cell => [cell.querySelector('small')?.textContent, cell.querySelector('strong')?.textContent]);
            if (entries.every(([k,v]) => k && v != null)) grid.outerHTML = fields(entries);
        });
        return box;
    }
    return {fields, attach, open, show};
})();
