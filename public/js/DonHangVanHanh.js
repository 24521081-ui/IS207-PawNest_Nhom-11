'use strict';

async function hienDonVanHanh() {
    const vung = document.querySelector('#staff-orders');
    if (!vung) return;
    const quanLy = source.role === 'VT05';
    const trangDanhSach = quanLy ? 'quan-ly-don-mua' : 'le-tan-don-hang';
    const trangChiTiet = quanLy ? 'quan-ly-chi-tiet-don-mua' : 'le-tan-chi-tiet-don-hang';
    const query = new URLSearchParams(location.search);
    const id = query.get('id') || '';
    try {
        if (vung.dataset.view === 'order-detail') {
            const {data: don} = await P.api('api/don-hang.php?' + new URLSearchParams({action:'van-hanh-chi-tiet',id}));
            vung.innerHTML = '<section class="staff-card"><a class="staff-table-link" href="' + esc(P.url(trangDanhSach))
                + '">← Danh sách</a><h2>' + esc(don.Ma_DH) + '</h2><p>' + esc(don.Ma_CN + ' · ' + don.Trang_Thai)
                + '</p><p>' + esc(don.Ten_Nguoi_Nhan + ' · ' + (don.SDT_Nguoi_Nhan ?? '') + ' · ' + don.Dia_Chi_Giao_Hang)
                + '</p><div class="staff-order-items">' + don.items.map(dong => '<p>' + esc(dong.Ten_Hang_Khi_Dat)
                    + ' × ' + dong.So_Luong + ' · ' + money(dong.Don_Gia_Khi_Dat) + '</p>').join('')
                + '</div><p>Phí giao ' + money(don.Phi_Giao) + ' · Voucher ' + esc(don.Ma_Voucher ?? 'Không áp dụng')
                + '</p><p>' + esc(don.Phuong_Thuc_TT + ' · ' + (don.thanh_toan.find(gd => gd.Trang_Thai === 'Cần Hoàn Tiền')?.Trang_Thai ?? don.thanh_toan.at(-1)?.Trang_Thai ?? 'Chưa ghi nhận'))
                + '</p><p>' + esc(don.tai_chinh?.thong_bao || '') + '</p><strong>' + money(don.Tong_Tien) + '</strong><div class="staff-action-stack"></div>'
                + '<p role="status"></p></section>';
            if (don.Trang_Thai === 'Chờ Xử Lý') {
                const nut = document.createElement('button');
                nut.className = 'staff-button staff-button-primary';
                nut.textContent = 'Tiếp nhận đơn';
                vung.querySelector('.staff-action-stack').append(nut);
                nut.addEventListener('click', async () => {
                    nut.disabled = true;
                    try {
                        await P.api('api/don-hang.php?' + new URLSearchParams({action:'tiep-nhan',id}), {method:'POST',body:{}});
                        await hienDonVanHanh();
                    } catch (error) {
                        vung.querySelector('[role=status]').textContent = error.message;
                        nut.disabled = false;
                    }
                });
            }
            if (['Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị'].includes(don.Trang_Thai)
                && !don.lich_su.some(moc => moc.Loai_Bien_Dong === 'ORDER_OUT')) {
                const formHuy = document.createElement('form');
                formHuy.innerHTML = '<label class="field">Lý do hủy<textarea name="reason" required maxlength="1000"></textarea></label>'
                    + '<button type="submit" class="staff-button staff-button-danger-outline">Hủy đơn</button>';
                vung.querySelector('.staff-action-stack').append(formHuy);
                formHuy.addEventListener('submit', async event => {
                    event.preventDefault();
                    const nut = formHuy.querySelector('button');
                    nut.disabled = true;
                    try {
                        await P.api('api/don-hang.php?' + new URLSearchParams({action:'van-hanh-huy',id}),
                            {method:'POST',body:Object.fromEntries(new FormData(formHuy))});
                        await hienDonVanHanh();
                    } catch (error) {
                        vung.querySelector('[role=status]').textContent = error.message;
                        nut.disabled = false;
                    }
                });
            }
            await hienNutPhieuBanHang(vung.querySelector('.staff-action-stack'), don.Ma_DH, 'staff-button staff-button-primary');
            return;
        }
        const loc = {q: query.get('q') || '', status: query.get('status') || ''};
        const {data} = await P.api('api/don-hang.php?' + new URLSearchParams({
            action:'van-hanh-danh-sach', page:query.get('page') || '1', ...loc
        }));
        vung.innerHTML = '<section class="staff-card staff-filter-card"><h2>Đơn hàng sản phẩm</h2>'
            + '<form class="staff-filter-form"><label>Mã đơn<input name="q" maxlength="100"></label>'
            + '<label>Trạng thái<select name="status"><option value="">Tất cả</option></select></label>'
            + '<button class="staff-button staff-button-primary">Lọc dữ liệu</button></form></section>'
            + '<section class="staff-card">' + (data.items.length ? '<table class="staff-table"><thead><tr>'
                + '<th>Mã đơn</th><th>Người nhận</th><th>Trạng thái</th><th>Tổng tiền</th></tr></thead><tbody>'
                + data.items.map(don => '<tr><td data-label="Mã đơn"><a class="staff-table-link" href="'
                    + esc(P.url(trangChiTiet,{id:don.Ma_DH})) + '">' + esc(don.Ma_DH) + '</a></td>'
                    + '<td data-label="Người nhận">' + esc(don.Ten_Nguoi_Nhan ?? '') + '</td>'
                    + '<td data-label="Trạng thái">' + esc(don.Trang_Thai) + '</td>'
                    + '<td data-label="Tổng tiền">' + money(don.Tong_Tien) + '</td></tr>').join('') + '</tbody></table>'
                : '<p>Không tìm thấy đơn.</p>') + '<div class="staff-action-stack"></div></section>';
        const form = vung.querySelector('form');
        form.elements.q.value = loc.q;
        form.elements.status.append(...['Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy']
            .map(s => new Option(s,s)));
        form.elements.status.value = loc.status;
        form.addEventListener('submit', event => {
            event.preventDefault();
            location.assign(P.url(trangDanhSach, Object.fromEntries(new FormData(form))));
        });
        for (const [co, page, label] of [[data.page > 1, data.page - 1,'Trang trước'],[data.has_more,data.page + 1,'Trang sau']]) {
            if (!co) continue;
            const a = document.createElement('a');
            a.className = 'staff-button';
            a.textContent = label;
            a.href = P.url(trangDanhSach,{page,...loc});
            vung.querySelector('.staff-action-stack').append(a);
        }
    } catch (error) {
        vung.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    }
}

void hienDonVanHanh();
