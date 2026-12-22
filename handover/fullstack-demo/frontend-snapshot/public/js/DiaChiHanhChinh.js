'use strict';

let danhMucDangTai;
let soBoChon = 0;

function khoaTen(ten, tinh = false) {
    const gon = String(ten ?? '').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('vi');
    return tinh ? gon.replace(/^(?:tỉnh|thành phố|tp\.?)\s+/u, '') : gon;
}

async function taiDanhMuc() {
    if (!danhMucDangTai) {
        danhMucDangTai = fetch(new URL('../dulieu/dia-chi-hanh-chinh.json', import.meta.url))
            .then(phanHoi => {
                if (!phanHoi.ok) {
                    throw new Error('Không tải được danh mục địa chỉ.');
                }
                return phanHoi.json();
            })
            .then(duLieu => {
                return duLieu.tinh_thanh.sort(
                    (a, b) => a.ten.localeCompare(b.ten, 'vi')
                );
            })
            .catch(loi => {
                danhMucDangTai = null;
                throw loi;
            });
    }
    return danhMucDangTai;
}

/** Giữ nguyên tên field của API; FE và BE cùng đọc public/dulieu/dia-chi-hanh-chinh.json. */
export async function ganChonDiaChi(form, tenTinh = 'province', tenXa = 'ward', tenDiaChi = 'address') {
    const oTinh = form.elements.namedItem(tenTinh);
    const oXaCu = form.elements.namedItem(tenXa);
    const oDiaChi = form.elements.namedItem(tenDiaChi);
    if (!oTinh || !oXaCu || !oDiaChi) throw new Error('Thiếu trường chọn địa chỉ.');
    oDiaChi.maxLength = 255;
    oDiaChi.required = true;
    function kiemTraDiaChiCuThe() {
        const hopLe = oDiaChi.value.trim() !== '' && !/[\x00-\x1f\x7f]/u.test(oDiaChi.value);
        oDiaChi.setCustomValidity(hopLe ? '' : 'Vui lòng nhập số nhà, tên đường hợp lệ.');
        return hopLe;
    }
    oDiaChi.addEventListener('input', kiemTraDiaChiCuThe);
    const tinhDaLuu = oTinh.value;
    const xaDaLuu = oXaCu.value;
    oTinh.readOnly = true;
    oXaCu.disabled = true;
    const danhMuc = await taiDanhMuc();
    const maBoChon = 'dia-chi-hanh-chinh-' + ++soBoChon;
    const goiY = document.createElement('datalist');
    goiY.id = maBoChon;
    goiY.replaceChildren(...danhMuc.map(tinh => new Option(tinh.ten, tinh.ten)));
    oTinh.after(goiY);
    oTinh.setAttribute('list', maBoChon);
    oTinh.autocomplete = 'off';
    oTinh.placeholder = 'Gõ để tìm tỉnh/thành phố';
    oTinh.required = true;
    oTinh.maxLength = 100;
    oTinh.readOnly = false;
    const oXa = document.createElement('input');
    oXa.type = 'text';
    oXa.name = tenXa;
    oXa.required = true;
    oXa.autocomplete = 'off';
    oXa.maxLength = 100;
    oXa.placeholder = 'Chọn tỉnh/thành phố trước';

    const goiYXa = document.createElement('datalist');
    goiYXa.id = maBoChon + '-phuong-xa';

    oXa.setAttribute('list', goiYXa.id);
    oXaCu.replaceWith(oXa);
    oXa.after(goiYXa);
    const ghiChu = document.createElement('p');
    ghiChu.className = 'hint';
    ghiChu.id = maBoChon + '-ghi-chu';
    ghiChu.textContent = tinhDaLuu || xaDaLuu
        ? `Địa danh đã lưu: ${[xaDaLuu, tinhDaLuu].filter(Boolean).join(', ')}. Nếu tên cũ không còn trong danh mục, hãy chọn lại địa danh hiện hành trước khi lưu.`
        : 'Chọn tỉnh/thành phố trước, sau đó chọn phường/xã.';
    (oXa.closest('.two') ?? oXa.closest('label')).after(ghiChu);
    oTinh.setAttribute('aria-describedby', ghiChu.id);
    oXa.setAttribute('aria-describedby', ghiChu.id);
    let tinhHienTai = null;

    function timTinh() {
        return danhMuc.find(tinh => khoaTen(tinh.ten, true) === khoaTen(oTinh.value, true)) ?? null;
    }

    function doiTinh() {
        const tinh = timTinh();
        if (tinh?.ma !== tinhHienTai?.ma) {
            goiYXa.replaceChildren();
            if (tinh) {
                const danhSachXa = [...tinh.phuong_xa].sort(
                    (a, b) => a.ten.localeCompare(
                        b.ten, 'vi', { numeric: true }
                    )
                );
                goiYXa.append(
                    ...danhSachXa.map(xa => new Option(xa.ten, xa.ten))
                );
            }
            oXa.value = '';
            oXa.setCustomValidity('');
        }
        tinhHienTai = tinh;
        oXa.disabled = !tinh;
        oXa.placeholder = tinh
            ? 'Gõ để tìm phường/xã'
            : 'Chọn tỉnh/thành phố trước';
        oTinh.setCustomValidity(
            tinh ? '' : 'Vui lòng chọn tỉnh/thành phố trong danh mục hiện hành.'
        );
        return tinh;
    }

    oTinh.addEventListener('input', doiTinh);
    oTinh.addEventListener('change', doiTinh);
    const tinhBanDau = doiTinh();
    if (tinhBanDau) {
        const cacXa = tinhBanDau.phuong_xa.filter(xa =>
            [xa.ten, xa.ten.replace(/^(?:Phường|Xã|Đặc khu)\s+/u, '')].some(ten => khoaTen(ten) === khoaTen(xaDaLuu)));
        if (cacXa.length === 1) oXa.value = cacXa[0].ten;
    }

    function kiemTra() {
        const tinh = doiTinh();

        const cacXa = tinh
            ? tinh.phuong_xa.filter(
                xa => khoaTen(xa.ten) === khoaTen(oXa.value)
            )
            : [];

        const hopLe = cacXa.length === 1;

        oXa.setCustomValidity(
            hopLe ? '' : 'Vui lòng chọn phường/xã thuộc tỉnh/thành phố đã chọn.'
        );

        if (hopLe) {
            oTinh.value = tinh.ten;
            oXa.value = cacXa[0].ten;
        }

        return kiemTraDiaChiCuThe() && hopLe;
    }

    oXa.addEventListener('input', () => oXa.setCustomValidity(''));
    oXa.addEventListener('change', () => oXa.setCustomValidity(''));

    return { kiemTra };
}
