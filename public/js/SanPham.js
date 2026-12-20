'use strict';
function changeQuantity(delta) {
    quantity = Math.max(1, Math.min(20, quantity + delta));
    $('#q').textContent = quantity;
    refreshStockSelection();
}
function buyProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product)
        return;
    buyNow = [{ id, qty: quantity, variant: product.variant }];
    try {
        sessionStorage.setItem('pawnest-buy-now', JSON.stringify(buyNow));
        go('checkout');
    }
    catch {
        notify('Cần bật lưu trữ trình duyệt để thử mua ngay.');
    }
}
const stock = $('#product-stock');
let stockBranch = null;
let stockQuantities = [];
let stockTimer;

function refreshStockSelection() {
    if (!stock) return;
    for (const button of stock.querySelectorAll('[data-stock-branch]')) {
        const index = Number(button.dataset.stockBranch);
        button.disabled = stockQuantities[index] === null || stockQuantities[index] < quantity;
        button.setAttribute('aria-pressed', String(stockBranch === index));
    }
    const available = stockQuantities[stockBranch];
    const standard = $('#variant').value === 'standard';
    const canBuy = standard && Number.isFinite(available) && available >= quantity;
    document.querySelectorAll('[data-stock-buy]').forEach(button => { button.disabled = !canBuy; });
    $('#stock-selection').textContent = !standard
        ? 'SKU này dùng để xem tồn mẫu.'
        : stockBranch === null ? 'Chọn chi nhánh còn đủ số lượng.'
        : !canBuy ? 'Chi nhánh này không đủ số lượng mẫu. Giảm số lượng hoặc chọn chi nhánh khác.'
        : `Đã chọn ${branches[stockBranch]}. Tồn mẫu khả dụng: ${available}.`;
}

function loadStockFixture(retry = false) {
    clearTimeout(stockTimer);
    const variant = $('#variant').value;
    stockQuantities = [];
    $('#stock-branches').replaceChildren();
    $('#stock-retry').hidden = true;
    $('#stock-message').textContent = 'Đang tải tồn mẫu theo chi nhánh…';
    refreshStockSelection();
    stockTimer = setTimeout(() => {
        // Số lượng độc lập cho từng SKU và chi nhánh, chỉ để trình diễn.
        const sample = Number(stock.dataset.productId) % 4;
        stockQuantities = variant === 'standard' ? [12 + sample, 0, 3, 7] : [0, 4 + sample, 9, retry ? 2 : null];
        P.mount('#stock-branches', branches.map((name, index) => {
            const count = stockQuantities[index];
            return `<button type="button" class="choice" data-stock-branch="${index}" aria-pressed="false">
                <b>${esc(name)}</b><span>${count === null ? 'Chưa tải được tồn mẫu' : count === 0 ? 'Hết hàng · 0' : `Còn ${count} sản phẩm mẫu`}</span>
            </button>`;
        }).join(''));
        $('#stock-message').textContent = 'Tồn khả dụng theo chi nhánh · Dữ liệu mẫu';
        $('#stock-retry').hidden = !stockQuantities.includes(null);
        refreshStockSelection();
    }, 180);
}

function readPurchaseChoice(id) {
    try {
        return JSON.parse(sessionStorage.getItem('pawnest-purchase-' + id));
    } catch {
        return null;
    }
}

function rememberPurchaseChoice(line) {
    try {
        sessionStorage.setItem('pawnest-purchase-' + line.id, JSON.stringify({ sku: line.sku, branch: line.branch }));
    } catch {
        // Giỏ vẫn dùng được nếu trình duyệt chặn ghi nhớ lựa chọn trong phiên.
    }
}

function stockLimit(sku, branch) {
    const available = sku?.stock[branch];
    return available == null ? 0 : Math.floor(Number(available));
}

async function requireCustomerForPurchase(productId) {
    if (source.role === 'VT01') return true;
    if (!source.accountId) location.assign(P.url('dang-nhap', { next: 'chi-tiet-san-pham', id: productId }));
    else notify('Mua hàng dành cho tài khoản khách hàng.');
    return false;
}

async function saveCatalogLine(line) {
    if (!await requireCustomerForPurchase(line.id)) return false;
    const body = { sku_id: line.sku, branch_id: line.branch, quantity: line.qty };
    const { data, message } = await P.api('api/gio-hang.php?action=them', { method: 'POST', body });
    applyServerCart(data, cartLineKey(line));
    rememberPurchaseChoice(line);
    notify(message);
    return true;
}

function setupCatalogPurchase(form, id, variants, branchNames, choice, onAdded) {
    const skuField = form.elements.sku;
    const qty = form.elements.quantity;
    const price = form.querySelector('[data-purchase-price]');
    const branchList = form.querySelector('[data-purchase-branches]');
    const status = form.querySelector('[data-purchase-status]');
    const add = form.querySelector('[type="submit"]');
    const buy = form.querySelector('[data-buy-now]');
    const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 });
    let sending = false;
    const activeSku = () => variants.find(sku => sku.id === skuField.value);
    const selectedBranch = () => form.querySelector('[name="branch"]:checked')?.value ?? '';
    const line = () => ({ id, sku: skuField.value, branch: selectedBranch(), qty: qty ? qty.valueAsNumber : 1, selected: true });
    function message(value) {
        status.textContent = value;
        status.hidden = !value;
    }
    function updateControls() {
        const item = line();
        const limit = stockLimit(activeSku(), item.branch);
        const valid = Number.isSafeInteger(item.qty) && item.qty > 0 && item.qty <= limit;
        const maxStock = Math.max(0, ...Object.keys(branchNames).map(branch => stockLimit(activeSku(), branch)));
        if (qty) {
            if (maxStock) qty.max = maxStock;
            else qty.removeAttribute('max');
            qty.disabled = !maxStock;
        }
        add.disabled = sending || !valid;
        if (buy) buy.disabled = sending || !Number.isSafeInteger(item.qty) || item.qty < 1 || item.qty > (item.branch ? limit : maxStock);
        if (!sending) message(limit && !valid ? 'Nhập số lượng từ 1 đến ' + number.format(limit) + ' theo tồn chi nhánh.' : '');
    }
    function showSku(preferredBranch) {
        const sku = activeSku();
        price.textContent = sku ? money(sku.price) : '';
        if (form === $('[data-catalog-purchase]') && $('#catalog-stock-data') && sku?.image) showCatalogImage(sku.image);
        branchList.replaceChildren();
        if (!sku || !Object.keys(branchNames).length) {
            branchList.textContent = sku ? 'Chưa có chi nhánh đang hoạt động.' : 'Chọn phân loại để xem tồn.';
        }
        if (sku) for (const [branch, name] of Object.entries(branchNames)) {
            const count = sku.stock[branch];
            const row = document.createElement('label');
            row.className = 'catalog-branch';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'branch';
            radio.value = branch;
            radio.disabled = stockLimit(sku, branch) < 1;
            radio.checked = !radio.disabled && preferredBranch === branch;
            const label = document.createElement('span');
            label.textContent = name;
            const stock = document.createElement('strong');
            stock.textContent = count == null ? 'Chưa có dữ liệu'
                : Number(count) === 0 ? 'Hết hàng' : number.format(count) + ' khả dụng';
            row.append(radio, label, stock);
            branchList.appendChild(row);
        }
        updateControls();
    }

    skuField.replaceChildren(new Option('Chọn phân loại', ''), ...variants.map(sku => new Option(sku.name + ' · ' + sku.id, sku.id)));
    skuField.value = variants.some(sku => sku.id === choice?.sku) ? choice.sku : qty || variants.length === 1 ? variants[0].id : '';
    function rememberCurrentBranch() {
        const item = line();
        if (stockLimit(activeSku(), item.branch) > 0) rememberPurchaseChoice(item);
    }
    skuField.addEventListener('change', () => {
        showSku(selectedBranch());
        rememberCurrentBranch();
    });
    branchList.addEventListener('change', () => {
        updateControls();
        rememberCurrentBranch();
    });
    qty?.addEventListener('input', updateControls);
    showSku(choice?.branch);

    form.addEventListener('submit', async event => {
        event.preventDefault();
        updateControls();
        if (add.disabled) return;
        sending = true;
        updateControls();
        let problem;
        try {
            if (await saveCatalogLine(line())) onAdded?.();
        } catch (error) {
            if (error.status === 401) P.profileError(error);
            problem = error.message;
        } finally {
            sending = false;
            updateControls();
            if (problem) message(problem);
        }
    });
    buy?.addEventListener('click', async () => {
        updateControls();
        if (buy.disabled || !await requireCustomerForPurchase(id)) return;
        sending = true;
        updateControls();
        try {
            const item = line();
            const { data } = await P.api('api/gio-hang.php?action=mua-ngay', {
                method: 'POST', body: { sku_id: item.sku, quantity: item.qty, ...(item.branch ? {branch_id:item.branch} : {}) }
            });
            sessionStorage.setItem('pawnest-buy-now', JSON.stringify([{
                id: data.Ma_SP, sku: data.Ma_SKU, branch: data.Ma_CN, qty: data.So_Luong,
                price: data.Gia_Ban, branchName: data.Ten_CN, criterion: data.Tieu_Chi
            }]));
            go('checkout');
        } catch (error) {
            if (error.status === 401) P.profileError(error);
            sending = false;
            updateControls();
            message(error.message);
        }
    });
}

function showCatalogImage(path) {
    const main = $('#product-gallery-main');
    if (!main || !path) return;
    main.setAttribute('src', path);
    document.querySelectorAll('[data-gallery-src]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.gallerySrc === path));
    });
}
document.querySelectorAll('[data-gallery-src]').forEach(button => {
    button.addEventListener('click', () => showCatalogImage(button.dataset.gallerySrc));
});

const catalogStock = $('#catalog-stock-data');
if (catalogStock) {
    const { product, variants, branches: branchNames } = JSON.parse(catalogStock.textContent);
    setupCatalogPurchase($('[data-catalog-purchase]'), product, variants, branchNames, readPurchaseChoice(product));
} else if (stock) {
    $('#variant').addEventListener('change', () => {
        stockBranch = null;
        loadStockFixture();
    });
    $('#stock-branches').addEventListener('click', event => {
        const button = event.target.closest('[data-stock-branch]');
        if (!button || button.disabled) return;
        stockBranch = Number(button.dataset.stockBranch);
        refreshStockSelection();
    });
    $('#stock-retry').addEventListener('click', () => loadStockFixture(true));
    loadStockFixture();
}
const productFilters = $('#product-filters');
if (productFilters) {
    if (matchMedia('(max-width: 640px)').matches) productFilters.querySelector('details').open = false;
    productFilters.addEventListener('change', event => {
        if (event.target.name === 'nhom') productFilters.querySelector('[name="loai-sp"]')?.remove();
        productFilters.requestSubmit();
    });
    $('#product-sort').addEventListener('change', event => { productFilters.elements.sort.value = event.target.value; productFilters.requestSubmit(); });
}

const quickTemplate = $('#catalog-quick-template');
if (quickTemplate) $('.catalog').addEventListener('click', async event => {
    const trigger = event.target.closest('[data-quick-product]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const id = trigger.dataset.quickProduct;
    const product = source.catalogProducts.find(item => item.id === id);
    const variants = cartCatalog?.variants?.[id] ?? [];
    const branchNames = cartCatalog?.branches ?? {};
    const possible = variants.flatMap(sku => Object.keys(branchNames)
        .filter(branch => stockLimit(sku, branch) > 0).map(branch => ({ sku: sku.id, branch })));
    const preferred = readPurchaseChoice(id);
    const choice = possible.find(item => item.sku === preferred?.sku && item.branch === preferred?.branch)
        ?? (possible.length === 1 ? possible[0] : null);
    if (choice) {
        const line = { id, ...choice, qty: 1, selected: true };
        if (trigger.dataset.sending) return;
        trigger.dataset.sending = 'true';
        try {
            await saveCatalogLine(line);
        } catch (error) {
            P.profileError(error);
        } finally {
            delete trigger.dataset.sending;
        }
        return;
    }
    trigger.focus();
    if (!variants.length) {
        modal(cartCatalog?.variants == null ? '<p>Chưa tải được tồn kho. Hãy tải lại danh mục để thử lại.</p>'
            : '<p>Sản phẩm hiện chưa có phân loại đang bán.</p>');
        return;
    }
    modal('');
    const dialog = $('.modal-box');
    dialog.append(quickTemplate.content.cloneNode(true));
    dialog.classList.add('catalog-quick-dialog');
    dialog.setAttribute('aria-labelledby', 'catalog-quick-title');
    $('#catalog-quick-title').textContent = product.name;
    const form = dialog.querySelector('[data-catalog-purchase]');
    setupCatalogPurchase(form, id, variants, branchNames, null, closeModal);
    form.elements.sku.focus();
});
