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

const pendingPurchaseKey = 'pawnest-pending-purchase';
let catalogPurchaseInFlight = false;
const purchasePage = () => location.pathname + location.search;

function requestPurchaseLogin(line, action) {
    const pending = {line:{...line}, action, page:purchasePage()};
    rememberPurchaseChoice(line);
    auth('login', {afterLogin(account) {
        if (account.Ma_VT !== 'VT01') return false;
        sessionStorage.setItem(pendingPurchaseKey, JSON.stringify({...pending, accountId:account.Ma_TK}));
        closeModal();
        location.reload();
        return true;
    }});
}

function purchaseBody(line) {
    return {sku_id:line.sku, branch_id:line.branch, quantity:line.qty};
}

async function saveCatalogLine(line) {
    const {data, message} = await P.api('api/gio-hang.php?action=them', {method:'POST', body:purchaseBody(line)});
    applyServerCart(data, cartLineKey(line));
    rememberPurchaseChoice(line);
    notify(message);
}

async function buyCatalogLine(line, addToCart) {
    const {data} = await P.api('api/gio-hang.php?action=mua-ngay', {method:'POST', body:purchaseBody(line)});
    const checkoutKey = 'pawnest-buy-now';
    const previous = sessionStorage.getItem(checkoutKey);
    sessionStorage.setItem(checkoutKey, JSON.stringify([{
        id:data.Ma_SP, sku:data.Ma_SKU, branch:data.Ma_CN, qty:data.So_Luong,
        price:data.Gia_Ban, branchName:data.Ten_CN, criterion:data.Tieu_Chi
    }]));
    if (addToCart) {
        try {
            await saveCatalogLine(line);
        } catch (error) {
            if (previous === null) sessionStorage.removeItem(checkoutKey);
            else sessionStorage.setItem(checkoutKey, previous);
            throw error;
        }
    }
    go('checkout');
}

async function performCatalogPurchase(line, action, resumed = false) {
    if (catalogPurchaseInFlight) return false;
    if (!source.accountId) {
        requestPurchaseLogin(line, action);
        return false;
    }
    if (source.role !== 'VT01') {
        notify('Mua hàng dành cho tài khoản khách hàng.');
        return false;
    }
    catalogPurchaseInFlight = true;
    try {
        if (action === 'buy_now') await buyCatalogLine(line, resumed);
        else await saveCatalogLine(line);
        return true;
    } catch (error) {
        if (error.status === 403) {
            // Kiểm tra phiên khi CSRF bị từ chối. GET cũng nhận token mới từ máy chủ.
            const expired = await P.api('api/gio-hang.php?action=danh-sach').then(() => false, e => e.status === 401);
            if (!expired) throw error;
        } else if (error.status !== 401) {
            throw error;
        }
        requestPurchaseLogin(line, action);
        return false;
    } finally {
        catalogPurchaseInFlight = false;
    }
}

async function resumeCatalogPurchase() {
    let pending;
    try {
        pending = JSON.parse(sessionStorage.getItem(pendingPurchaseKey));
        if (!pending || pending.page !== purchasePage()) return;
        sessionStorage.removeItem(pendingPurchaseKey);
    } catch {
        return;
    }
    const {line, action, accountId} = pending;
    if (!accountId || accountId !== source.accountId || source.role !== 'VT01'
        || !['add_to_cart', 'buy_now'].includes(action) || !line?.id || !line.sku || !line.branch
        || !Number.isSafeInteger(line.qty) || line.qty < 1) return;
    try {
        await performCatalogPurchase(line, action, true);
    } catch (error) {
        notify(error.message);
    }
}

function setupCatalogPurchase(form, id, variants, branchNames, choice, onAdded, gallery) {
    const skuField = form.elements.sku;
    const branchField = form.elements.branch;
    const qty = form.elements.quantity;
    const price = form.querySelector('[data-purchase-price]');
    const stockMessage = form.querySelector('[data-purchase-stock]');
    const retry = form.querySelector('[data-purchase-retry]');
    const status = form.querySelector('[data-purchase-status]');
    const add = form.querySelector('[type="submit"]');
    const buy = form.querySelector('[data-buy-now]');
    const steps = [...form.querySelectorAll('[data-purchase-step]')];
    const number = new Intl.NumberFormat('vi-VN');
    let sending = false;
    let stockState = 'idle';
    let quantities = {};
    let revision = 0;
    const activeSku = () => variants.find(sku => sku.id === skuField.value);
    const line = () => ({ id, sku: skuField.value, branch: branchField.value, qty: qty ? qty.valueAsNumber : 1, selected: true });
    const limitAt = branch => quantities[branch] ?? 0;

    function message(value) {
        status.textContent = value;
        status.hidden = !value;
    }

    function updateControls() {
        const item = line();
        const limit = limitAt(item.branch);
        const valid = stockState === 'ready' && limit > 0 && Number.isSafeInteger(item.qty) && item.qty > 0 && item.qty <= limit;
        skuField.disabled = sending;
        branchField.disabled = sending || stockState !== 'ready' || !Object.keys(branchNames).length;
        if (qty) {
            qty.disabled = sending || stockState !== 'ready' || limit < 1;
            if (limit > 0) qty.max = limit;
            else qty.removeAttribute('max');
            for (const button of steps) {
                button.disabled = qty.disabled || (Number(button.dataset.purchaseStep) < 0 ? item.qty <= 1 : item.qty >= limit);
            }
        }
        add.disabled = sending || !valid;
        if (buy) buy.disabled = sending || !valid;
        if (!sending) message(limit > 0 && stockState === 'ready' && !valid ? 'Nhập số lượng từ 1 đến ' + number.format(limit) + ' theo tồn chi nhánh.' : '');
    }

    function renderStock(preferredBranch) {
        const options = Object.entries(branchNames).map(([id, name]) => {
            const count = quantities[id];
            const description = count == null ? 'Chưa có dữ liệu' : count < 1 ? 'Hết hàng' : 'Còn ' + number.format(count);
            const option = new Option(name + ' — ' + description, id);
            option.disabled = count == null || count < 1;
            return option;
        });
        branchField.replaceChildren(new Option('Chọn chi nhánh', ''), ...options);
        branchField.value = limitAt(preferredBranch) > 0 ? preferredBranch : '';
    }

    function describeStock() {
        stockMessage.textContent = branchField.value
            ? 'Còn ' + number.format(limitAt(branchField.value)) + ' sản phẩm tại chi nhánh đã chọn.'
            : 'Chọn chi nhánh còn hàng để mua.';
    }

    async function loadStock(preferredBranch, checkBranch = false) {
        const sku = activeSku();
        const ticket = ++revision;
        stockState = sku ? 'loading' : 'idle';
        retry.hidden = true;
        if (!checkBranch) {
            price.textContent = sku ? money(sku.price) : '';
            if (gallery) showCatalogImage(sku?.image ?? gallery.baseImage, gallery);
            if (qty) qty.value = 1;
        }
        stockMessage.textContent = sku ? 'Đang kiểm tra tồn kho…' : 'Chọn phân loại để xem tồn.';
        updateControls();
        if (!sku) {
            branchField.replaceChildren(new Option('Chọn chi nhánh', ''));
            return;
        }
        const query = new URLSearchParams({action: checkBranch ? 'kha-dung' : 'theo-sku', ma_sku: sku.id});
        if (checkBranch) query.set('ma_cn', preferredBranch);
        try {
            const { data } = await P.api('api/ton-kho.php?' + query);
            if (ticket !== revision) return;
            const readQuantity = value => value === null || !Number.isFinite(Number(value)) || Number(value) < 0
                ? null : Math.floor(Number(value));
            const rows = checkBranch ? [data] : data.Chi_Nhanh;
            if (!Array.isArray(rows) || rows.some(row => !row.Ma_CN || row.SL_Kha_Dung === undefined)) {
                throw new Error('Phản hồi tồn kho thiếu dữ liệu.');
            }
            const fresh = Object.fromEntries(rows.map(row => [row.Ma_CN, readQuantity(row.SL_Kha_Dung)]));
            quantities = checkBranch ? { ...quantities, ...fresh } : fresh;
            stockState = 'ready';
            if (qty && checkBranch && (limitAt(preferredBranch) < 1 || qty.valueAsNumber > limitAt(preferredBranch))) qty.value = 1;
            renderStock(preferredBranch);
            if (preferredBranch && !branchField.value) stockMessage.textContent = 'Chi nhánh vừa chọn không còn đủ hàng hoặc chưa có dữ liệu tồn.';
            else if (!Object.keys(branchNames).length) stockMessage.textContent = 'Chưa có chi nhánh đang hoạt động.';
            else describeStock();
            const item = line();
            if (item.branch) rememberPurchaseChoice(item);
        } catch {
            if (ticket !== revision) return;
            stockState = 'error';
            quantities = {};
            branchField.replaceChildren(new Option('Chọn chi nhánh', ''));
            stockMessage.textContent = 'Chưa tải được tồn kho. Hãy thử lại.';
            retry.hidden = false;
        }
        updateControls();
    }

    skuField.replaceChildren(new Option('Chọn phân loại', ''), ...variants.map(sku => new Option(sku.name, sku.id)));
    skuField.value = variants.some(sku => sku.id === choice?.sku) ? choice.sku : qty || variants.length === 1 ? variants[0].id : '';
    skuField.addEventListener('change', () => loadStock(branchField.value));
    branchField.addEventListener('change', () => {
        if (branchField.value) loadStock(branchField.value, true);
        else {
            describeStock();
            updateControls();
        }
    });
    retry.addEventListener('click', () => loadStock(branchField.value));
    qty?.addEventListener('input', updateControls);
    for (const button of steps) button.addEventListener('click', () => {
        qty.value = Math.max(1, Math.min(limitAt(branchField.value), (qty.valueAsNumber || 1) + Number(button.dataset.purchaseStep)));
        updateControls();
    });
    loadStock(choice?.branch);

    form.addEventListener('submit', async event => {
        event.preventDefault();
        updateControls();
        if (add.disabled) return;
        sending = true;
        updateControls();
        let problem;
        try {
            if (await performCatalogPurchase(line(), 'add_to_cart')) onAdded?.();
        } catch (error) {
            problem = error.message;
        } finally {
            sending = false;
            updateControls();
            if (problem) message(problem);
        }
    });
    buy?.addEventListener('click', async () => {
        updateControls();
        if (buy.disabled) return;
        const item = line();
        sending = true;
        updateControls();
        let problem;
        try {
            await performCatalogPurchase(item, 'buy_now');
        } catch (error) {
            problem = error.message;
        } finally {
            sending = false;
            updateControls();
            if (problem) message(problem);
        }
    });
}

function showCatalogImage(path, gallery) {
    const main = $('#product-gallery-main');
    if (!main) return;
    main.hidden = !path;
    $('[data-gallery-empty]').hidden = !!path;
    const illustrative = !!path && path === gallery.fallbackImage;
    $('[data-gallery-credit]').hidden = !illustrative;
    if (path) {
        main.src = path;
        main.alt = (illustrative ? 'Ảnh minh họa · ' : '') + gallery.name;
    } else {
        main.removeAttribute('src');
    }
    document.querySelectorAll('[data-gallery-src]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.gallerySrc === path));
    });
}

const catalogStock = $('#catalog-stock-data');
if (catalogStock) {
    const gallery = JSON.parse(catalogStock.textContent);
    const { product, variants, branches } = gallery;
    document.querySelectorAll('[data-gallery-src]').forEach(button => {
        button.addEventListener('click', () => showCatalogImage(button.dataset.gallerySrc, gallery));
    });
    setupCatalogPurchase($('[data-catalog-purchase]'), product, variants, branches, readPurchaseChoice(product), null, gallery);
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
        if (event.target.name === 'loai-sp') productFilters.querySelector('[name="nhom"]')?.remove();
        productFilters.requestSubmit();
    });
    $('#product-sort').addEventListener('change', event => { productFilters.elements.sort.value = event.target.value; productFilters.requestSubmit(); });
}

const quickTemplate = $('#catalog-quick-template');
if (quickTemplate) document.addEventListener('click', async event => {
    const trigger = event.target.closest('[data-quick-product]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const id = trigger.dataset.quickProduct;
    const product = source.catalogProducts?.find(item => item.id === id);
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
            await performCatalogPurchase(line, 'add_to_cart');
        } catch (error) {
            notify(error.message);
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
    $('#catalog-quick-title').textContent = product?.name ?? trigger.getAttribute('aria-label');
    const form = dialog.querySelector('[data-catalog-purchase]');
    setupCatalogPurchase(form, id, variants, branchNames, null, closeModal);
    form.elements.sku.focus();
});

void resumeCatalogPurchase();
