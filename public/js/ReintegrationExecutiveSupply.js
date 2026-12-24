'use strict';
(() => {
    const root = document.getElementById('vt06-supply');
    if (!root || !window.VT06Shared || !window.ReintegrationData) return;

    const S = window.VT06Shared;
    const RD = window.ReintegrationData;
    const tooltip = S.createTooltip();

    const DUSTY_ROSE_HIGH = '#AD6887';
    const DUSTY_ROSE_LOW = '#E1BDCE';
    const WARNING_PERCENT = 40;

    const els = {
        status: document.getElementById('vt06-sup-status'),
        returnsCount: document.getElementById('vt06-returns-count'),
        invKpis: document.getElementById('vt06-inv-kpis'),
        invMode: document.getElementById('vt06-inv-chart-mode'),
        invPlot: document.getElementById('vt06-inv-plot'),
        invTable: document.getElementById('vt06-inv-table'),
        supSearch: document.getElementById('vt06-sup-search'),
        supCat: document.getElementById('vt06-sup-cat'),
        supList: document.getElementById('vt06-sup-product-list'),
        supDetail: document.getElementById('vt06-sup-detail'),
        drawer: document.getElementById('vt06-sup-drawer'),
        drawerTitle: document.getElementById('vt06-sup-drawer-title'),
        drawerBody: document.getElementById('vt06-sup-drawer-body'),
        drawerFoot: document.getElementById('vt06-sup-drawer-foot'),
        drawerClose: document.getElementById('vt06-sup-drawer-close'),
        modal: document.getElementById('vt06-sup-modal'),
        modalTitle: document.getElementById('vt06-sup-modal-title'),
        modalBody: document.getElementById('vt06-sup-modal-body'),
        modalFoot: document.getElementById('vt06-sup-modal-foot'),
        modalClose: document.getElementById('vt06-sup-modal-close'),
    };

    const state = {
        tab: root.dataset.initialTab === 'suppliers' ? 'suppliers' : 'inventory',
        // Tab 1: Inventory
        invMode: 'value',
        branches: [],
        stockItems: [],
        warehouseStaff: [],
        branchSummaries: [],
        selectedBranchId: null,
        invChartTips: [],
        invLoaded: false,
        invUsedSalePriceFallback: false,
        // Tab 2: Suppliers
        categories: [],
        products: [],
        receiptQuotesByProduct: new Map(), // Ma_SP -> Array of supplier quote summaries from Phieu_NH
        receiptsScanned: 0,
        supSearch: '',
        supCat: '',
        selectedProductId: null,
        savedSupplierKey: null,
        draftSupplierKey: null,
        supLoaded: false,
    };

    const isDirty = () => state.selectedProductId !== null && state.draftSupplierKey !== state.savedSupplierKey;

    function syncUrl() {
        const u = new URL(location.href);
        if (state.tab === 'suppliers') u.searchParams.set('tab', 'suppliers');
        else u.searchParams.delete('tab');
        history.replaceState(null, '', u);
    }

    function openDialog(title, bodyHtml, footHtml) {
        els.modalTitle.textContent = title;
        els.modalBody.innerHTML = bodyHtml;
        els.modalFoot.innerHTML = footHtml;
        els.modal.showModal();
    }

    function closeDrawer() {
        els.drawer.hidden = true;
        state.selectedBranchId = null;
        els.invTable.querySelectorAll('tbody tr[aria-selected="true"]').forEach(tr => tr.setAttribute('aria-selected', 'false'));
    }

    // Matches PawNest warehouse-status-v1 thresholds
    function classifyStock(row) {
        const avail = Number(row.SL_Kha_Dung);
        const min = Number(row.Dinh_Muc_Ton_Toi_Thieu);
        if (!Number.isFinite(avail) || !Number.isFinite(min)) return 'SAFE';
        if (avail <= min) return 'NEED_REPLENISHMENT';
        if (avail * 100 <= min * (100 + WARNING_PERCENT)) return 'WATCH';
        return 'SAFE';
    }

    // ==================== PENDING RETURNS BADGE (TH01) ====================
    async function loadPendingReturnsCount() {
        try {
            const res = await RD.get('don-hang.php?action=van-hanh-danh-sach-tra-hang&status=' + encodeURIComponent('Chờ Duyệt') + '&page=1');
            const items = Array.isArray(res?.items) ? res.items : [];
            const count = items.length;
            if (count > 0) {
                els.returnsCount.textContent = res.has_more ? `${count}+` : String(count);
                els.returnsCount.hidden = false;
                els.returnsCount.setAttribute('aria-label', `${count} yêu cầu trả hàng chờ duyệt`);
            } else {
                els.returnsCount.hidden = true;
            }
        } catch {
            els.returnsCount.hidden = true;
        }
    }

    // ==================== TAB 1: TỒN KHO CHI NHÁNH ====================
    async function loadInventoryTab() {
        if (state.invLoaded) { renderInventoryTab(); return; }
        els.status.textContent = 'Đang tải dữ liệu tồn kho các chi nhánh…';
        try {
            const [branches, stockRows, staffRows] = await Promise.all([
                RD.get('chi-nhanh.php?action=danh-sach'),
                RD.paged('kho.php?phan_he=ton-kho&action=danh-sach'),
                RD.all('nhan-vien.php?action=danh-sach&role=VT04&work_status=' + encodeURIComponent('Đang Làm Việc')).catch(() => []),
            ]);
            state.branches = Array.isArray(branches) ? branches : [];
            state.stockItems = Array.isArray(stockRows) ? stockRows : [];
            state.warehouseStaff = Array.isArray(staffRows) ? staffRows : [];

            let usedSalePrice = false;
            const byBranch = new Map();
            for (const b of state.branches) {
                byBranch.set(b.Ma_CN, {
                    id: b.Ma_CN,
                    name: b.Ten_CN,
                    status: b.Trang_Thai,
                    valueVnd: 0,
                    safe: 0,
                    watch: 0,
                    low: 0,
                    totalSkus: 0,
                    replenishItems: [],
                });
            }
            for (const row of state.stockItems) {
                if (!byBranch.has(row.Ma_CN)) {
                    byBranch.set(row.Ma_CN, {
                        id: row.Ma_CN,
                        name: row.Ten_CN || row.Ma_CN,
                        status: 'Hoạt Động',
                        valueVnd: 0,
                        safe: 0,
                        watch: 0,
                        low: 0,
                        totalSkus: 0,
                        replenishItems: [],
                    });
                }
                const b = byBranch.get(row.Ma_CN);
                const qty = Number(row.SL_Ton_Thuc_Te) || 0;
                let unitPrice = 0;
                if (row.Gia_Von_Binh_Quan !== undefined && row.Gia_Von_Binh_Quan !== null && Number(row.Gia_Von_Binh_Quan) > 0) {
                    unitPrice = Number(row.Gia_Von_Binh_Quan);
                } else {
                    unitPrice = Number(row.Gia_Ban) || 0;
                    if (qty > 0 && unitPrice > 0) usedSalePrice = true;
                }
                b.valueVnd += qty * unitPrice;
                b.totalSkus += 1;
                const cls = classifyStock(row);
                if (cls === 'NEED_REPLENISHMENT') {
                    b.low += 1;
                    b.replenishItems.push(row);
                } else if (cls === 'WATCH') {
                    b.watch += 1;
                } else {
                    b.safe += 1;
                }
            }
            state.invUsedSalePriceFallback = usedSalePrice;
            state.branchSummaries = [...byBranch.values()].map(b => ({
                ...b,
                valueMillions: b.valueVnd / 1e6,
                shortageCount: b.low + b.watch,
            }));
            state.invLoaded = true;
            renderInventoryTab();
            els.status.textContent = 'Đã kết nối api/kho.php (tồn kho), api/chi-nhanh.php, api/nhan-vien.php (NV kho VT04) và api/don-hang.php (trả hàng TH01).'
                + (usedSalePrice ? ' Giá trị tồn tạm tính theo giá bán SKU do API tồn kho chưa trả Gia_Von_Binh_Quan; biến động kỳ trước hiển thị — do chưa có lịch sử đối chiếu.' : '');
        } catch (err) {
            els.status.textContent = err?.message || 'Không thể tải dữ liệu tồn kho.';
            els.invPlot.innerHTML = S.emptyChart('Không thể tải dữ liệu tồn kho').html;
            els.invTable.querySelector('tbody').innerHTML = `<tr><td colspan="5">${S.esc(err?.message || 'Lỗi tải dữ liệu tồn kho.')}</td></tr>`;
        }
    }

    function renderInventoryTab() {
        const rows = state.branchSummaries;
        const activeWarehouses = rows.filter(b => b.status === 'Hoạt Động').length;
        const totalValueM = rows.reduce((s, b) => s + b.valueMillions, 0);
        const totalWatch = rows.reduce((s, b) => s + b.watch, 0);
        const totalLow = rows.reduce((s, b) => s + b.low, 0);
        const totalSafe = rows.reduce((s, b) => s + b.safe, 0);

        // 4 KPIs (no cards, semantic zigzag icons: Value=neutral, Watch/Low=inverted negative; null prev -> —)
        els.invKpis.innerHTML = `
            <article>
                <h3>Kho chi nhánh</h3>
                <div class="vt06-kpi-val">${S.num(activeWarehouses, 0)}<small>/ ${rows.length} kho</small></div>
                <div class="vt06-kpi-sub">Kho đang hoạt động</div>
            </article>
            <article>
                <h3>Giá trị tồn kho</h3>
                <div class="vt06-kpi-val">${S.num(totalValueM, 1)}<small>tr.</small></div>
                <div class="vt06-kpi-sub">${S.trendHtml(totalValueM, null, false, 'neutral')} <span>Chưa có kỳ đối chiếu</span></div>
            </article>
            <article>
                <h3>Cần theo dõi</h3>
                <div class="vt06-kpi-val">${S.num(totalWatch, 0)}<small>SKU</small></div>
                <div class="vt06-kpi-sub">${S.trendHtml(totalWatch, null, false, 'negative')} <span>Chưa có kỳ đối chiếu</span></div>
            </article>
            <article>
                <h3>Cần bổ sung</h3>
                <div class="vt06-kpi-val">${S.num(totalLow, 0)}<small>SKU</small></div>
                <div class="vt06-kpi-sub">${S.trendHtml(totalLow, null, false, 'negative')} <span>Chưa có kỳ đối chiếu</span></div>
            </article>
        `;

        // Dusty Rose horizontal bar chart
        const isShortage = state.invMode === 'shortage';
        const chartItems = rows.map(b => ({
            id: b.id,
            name: b.name,
            current: isShortage ? b.low : b.valueMillions,
            previous: null,
            tipRows: [
                ['Giá trị tồn', S.num(b.valueMillions, 1) + ' tr.'],
                ['An toàn', S.num(b.safe, 0) + ' SKU'],
                ['Theo dõi', S.num(b.watch, 0) + ' SKU'],
                ['Cần bổ sung', S.num(b.low, 0) + ' SKU'],
            ],
        }));
        const chart = S.horizontalRanking(chartItems, {
            unit: isShortage ? ' SKU' : ' tr.',
            entityAttr: 'data-branch-id',
            lowColor: DUSTY_ROSE_LOW,
            highColor: DUSTY_ROSE_HIGH,
            maxFrac: isShortage ? 0 : 1,
            legendText: `<span><i class="exec-swatch" style="--swatch:${DUSTY_ROSE_HIGH}"></i>${isShortage ? 'Số SKU cần bổ sung' : 'Giá trị tồn kho'} (Dusty Rose ${DUSTY_ROSE_HIGH} → ${DUSTY_ROSE_LOW})</span>`,
            emptyMsg: 'Chưa có dữ liệu tồn kho theo chi nhánh',
        });
        state.invChartTips = chart.tips;
        els.invPlot.innerHTML = chart.html;

        // Table: Tình trạng kho chi nhánh
        const sorted = [...rows].sort((a, b) => isShortage ? (b.low - a.low || b.watch - a.watch) : (b.valueMillions - a.valueMillions));
        els.invTable.querySelector('tbody').innerHTML = sorted.length ? sorted.map(b => `
            <tr data-branch-id="${S.esc(b.id)}" aria-selected="${state.selectedBranchId === b.id}">
                <td><span class="vt06-row-link">${S.esc(b.name)}</span></td>
                <td class="num">${S.num(b.valueMillions, 1)} tr.</td>
                <td class="num"><span class="vt06-inv-badge-safe">${S.num(b.safe, 0)}</span></td>
                <td class="num"><span class="vt06-inv-badge-watch">${S.num(b.watch, 0)}</span></td>
                <td class="num"><span class="vt06-inv-badge-low">${S.num(b.low, 0)}</span></td>
            </tr>
        `).join('') : '<tr><td colspan="5">Chưa có dữ liệu kho chi nhánh.</td></tr>';

        els.invTable.querySelector('tfoot').innerHTML = `
            <tr>
                <td>Tổng cộng</td>
                <td class="num">${S.num(totalValueM, 1)} tr.</td>
                <td class="num">${S.num(totalSafe, 0)}</td>
                <td class="num">${S.num(totalWatch, 0)}</td>
                <td class="num">${S.num(totalLow, 0)}</td>
            </tr>
        `;
    }

    function highlightBranch(branchId) {
        els.invPlot.querySelectorAll('[data-branch-id]').forEach(el => {
            el.classList.toggle('is-highlighted', !!branchId && el.dataset.branchId === branchId);
            el.classList.toggle('is-dimmed', !!branchId && el.dataset.branchId !== branchId);
        });
        els.invTable.querySelectorAll('tbody tr[data-branch-id]').forEach(tr => {
            tr.classList.toggle('is-highlighted', !!branchId && tr.dataset.branchId === branchId);
            tr.classList.toggle('is-dimmed', !!branchId && tr.dataset.branchId !== branchId);
        });
    }

    function openBranchDrawer(branchId) {
        if (state.selectedBranchId === branchId && !els.drawer.hidden) { closeDrawer(); return; }
        const b = state.branchSummaries.find(x => x.id === branchId);
        if (!b) return;
        state.selectedBranchId = branchId;
        els.invTable.querySelectorAll('tbody tr[data-branch-id]').forEach(tr => {
            tr.setAttribute('aria-selected', String(tr.dataset.branchId === branchId));
        });

        const total = b.totalSkus || 1;
        const pSafe = (b.safe / total) * 100;
        const pWatch = (b.watch / total) * 100;
        const pLow = (b.low / total) * 100;

        const lowList = [...b.replenishItems].sort((a, c) => Number(a.SL_Kha_Dung) - Number(c.SL_Kha_Dung));
        const staff = state.warehouseStaff.filter(s => s.Ma_CN === branchId);

        els.drawerTitle.textContent = `Kho ${b.name}`;
        els.drawerBody.innerHTML = `
            <div class="vt06-drawer-section">
                <h4>Cơ cấu 3 trạng thái tồn kho (${S.num(b.totalSkus, 0)} SKU)</h4>
                <dl class="vt06-kv">
                    <dt>Mã chi nhánh</dt><dd>${S.esc(b.id)}</dd>
                    <dt>Giá trị tồn kho</dt><dd>${S.num(b.valueMillions, 1)} tr.</dd>
                </dl>
                <div class="vt06-stock-bar" role="img" aria-label="An toàn ${b.safe}, Theo dõi ${b.watch}, Cần bổ sung ${b.low}">
                    ${b.safe > 0 ? `<i class="seg-safe" style="flex:${b.safe}"></i>` : ''}
                    ${b.watch > 0 ? `<i class="seg-watch" style="flex:${b.watch}"></i>` : ''}
                    ${b.low > 0 ? `<i class="seg-low" style="flex:${b.low}"></i>` : ''}
                </div>
                <div class="vt06-stock-legend">
                    <span><i style="background:#13847E"></i>An toàn: <strong>${S.num(b.safe, 0)}</strong> (${S.num(pSafe, 0)}%)</span>
                    <span><i style="background:#E3A741"></i>Theo dõi: <strong>${S.num(b.watch, 0)}</strong> (${S.num(pWatch, 0)}%)</span>
                    <span><i style="background:#BC4961"></i>Cần bổ sung: <strong>${S.num(b.low, 0)}</strong> (${S.num(pLow, 0)}%)</span>
                </div>
            </div>
            <div class="vt06-drawer-section">
                <h4>Mặt hàng cần bổ sung (${S.num(lowList.length, 0)})</h4>
                ${lowList.length ? lowList.slice(0, 20).map(item => `
                    <div class="vt06-replenish-item">
                        <div>
                            <strong>${S.esc(item.Ten_SP)}</strong>
                            <small>${S.esc(item.Ma_SKU)}${item.Ten_Phan_Loai ? ' · ' + S.esc(item.Ten_Phan_Loai) : ''}</small>
                        </div>
                        <span class="vt06-replenish-qty">${WarehouseStatus.formatQuantity(item.SL_Kha_Dung)} / ${WarehouseStatus.formatQuantity(item.Dinh_Muc_Ton_Toi_Thieu)}</span>
                    </div>
                `).join('') + (lowList.length > 20 ? `<p class="vt06-sku-meta">Và ${lowList.length - 20} mặt hàng khác…</p>` : '')
                : '<p class="vt06-sku-meta">Không có mặt hàng nào dưới định mức tối thiểu.</p>'}
            </div>
            <div class="vt06-drawer-section">
                <h4>Nhân viên kho phụ trách (${S.num(staff.length, 0)})</h4>
                ${staff.length ? staff.map(st => `
                    <div class="vt06-staff-card">
                        <strong>${S.esc(st.Ho_Ten)} (${S.esc(st.Ma_NV)})</strong>
                        <small>Điện thoại: ${S.esc(st.SDT || 'Chưa cập nhật')}</small>
                        <small>Email: ${S.esc(st.Email || 'Chưa cập nhật')}</small>
                    </div>
                `).join('') : '<p class="vt06-sku-meta">Chưa có nhân viên kho (VT04) đang làm việc tại chi nhánh này.</p>'}
            </div>
        `;
        els.drawerFoot.innerHTML = `<a class="vt06-btn" href="${S.esc(P.url('system-kho', { backend: '1' }))}">Mở nghiệp vụ chứng từ kho</a>`;
        els.drawer.hidden = false;
    }

    // ==================== TAB 2: NHÀ CUNG CẤP (Master-Detail 32% / 68%) ====================
    async function loadSuppliersTab() {
        if (state.supLoaded) { renderSuppliersMaster(); renderSupplierDetail(); return; }
        els.status.textContent = 'Đang tải danh mục sản phẩm và lịch sử phiếu nhập kho…';
        try {
            const [cats, prods, receiptListRes] = await Promise.all([
                RD.get('quan-tri-san-pham.php?action=danh-muc'),
                RD.all('quan-tri-san-pham.php?action=danh-sach'),
                RD.paged('kho.php?phan_he=nhap-kho&action=danh-sach'),
            ]);
            state.categories = Array.isArray(cats) ? cats : [];
            state.products = Array.isArray(prods) ? prods : [];

            // Extract real historical import quotes from recent Phieu_NH receipts
            const receipts = receiptListRes.filter(r => r.Trang_Thai === 'Đã Duyệt');
            const details = await Promise.all(
                receipts.map(r => RD.get('kho.php?phan_he=nhap-kho&action=chi-tiet&id=' + encodeURIComponent(r.Ma_PNH)))
            );
            state.receiptsScanned = details.filter(Boolean).length;

            // Map SKU -> Ma_SP from already loaded stockItems or product list
            const skuToSp = new Map();
            for (const row of state.stockItems) skuToSp.set(row.Ma_SKU, row.Ma_SP);
            const nameToSp = new Map(state.products.map(p => [S.normVi(p.Ten_SP), p.Ma_SP]));

            const rawByProdSup = new Map(); // Ma_SP -> Map(supplierName -> entries[])
            for (const rec of details) {
                if (!rec || !Array.isArray(rec.items)) continue;
                const supName = String(rec.Nha_Cung_Cap || '').trim() || 'Chưa ghi tên nhà cung cấp';
                const dateStr = String(rec.Ngay_Tao || '');
                for (const it of rec.items) {
                    const maSp = skuToSp.get(it.Ma_SKU) || nameToSp.get(S.normVi(it.Ten_SP));
                    if (!maSp) continue;
                    const price = Number(it.Don_Gia_Nhap);
                    if (!Number.isFinite(price)) continue;
                    if (!rawByProdSup.has(maSp)) rawByProdSup.set(maSp, new Map());
                    const supMap = rawByProdSup.get(maSp);
                    if (!supMap.has(supName)) supMap.set(supName, []);
                    supMap.get(supName).push({
                        maPnh: rec.Ma_PNH,
                        sku: it.Ma_SKU,
                        variant: it.Ten_Phan_Loai || '',
                        price,
                        qty: Number(it.So_Luong) || 0,
                        date: dateStr,
                        status: rec.Trang_Thai || '',
                    });
                }
            }

            state.receiptQuotesByProduct.clear();
            for (const [maSp, supMap] of rawByProdSup.entries()) {
                const list = [];
                for (const [supName, entries] of supMap.entries()) {
                    entries.sort((a, b) => String(b.date).localeCompare(String(a.date)));
                    const latest = entries[0];
                    const prev = entries.slice(1).find(entry => entry.sku === latest.sku);
                    list.push({
                        key: supName,
                        name: supName,
                        latestPrice: latest.price,
                        prevPrice: prev ? prev.price : null,
                        latestDate: latest.date,
                        latestReceipt: latest.maPnh,
                        latestSku: latest.sku,
                        receiptCount: new Set(entries.map(e => e.maPnh)).size,
                        totalQty: entries.reduce((s, e) => s + e.qty, 0),
                    });
                }
                list.sort((a, b) => a.latestPrice - b.latestPrice || a.name.localeCompare(b.name, 'vi'));
                state.receiptQuotesByProduct.set(maSp, list);
            }

            const stock = await RD.paged('kho.php?phan_he=ton-kho&action=danh-sach');
            for (const product of state.products) {
                const variants = [...new Map(stock.filter(row => row.Ma_SP === product.Ma_SP)
                    .map(row => [row.Ma_SKU,row])).values()];
                const history = state.receiptQuotesByProduct.get(product.Ma_SP) || [];
                const current = history.find(q => q.name === product.Ten_NCC);
                if (!product.Ten_NCC) continue;
                const prices = variants.map(v => v.Ma_SKU + ' · ' + (v.Don_Gia_Nhap_Mac_Dinh == null
                    ? 'Chưa đặt giá' : S.vnd(v.Don_Gia_Nhap_Mac_Dinh)));
                state.receiptQuotesByProduct.set(product.Ma_SP, [{
                    key: product.Ma_NCC, name: product.Ten_NCC, latestPrice: null, prevPrice: null,
                    latestDate: '', latestReceipt: 'Chưa nhập', receiptCount: 0, totalQty: 0,
                    ...current, contact: variants[0]?.Lien_He, prices
                }]);
            }

            // Populate category dropdown
            els.supCat.innerHTML = '<option value="">Tất cả nhóm hàng</option>' +
                state.categories.map(c => `<option value="${S.esc(c.Ma_DM_SP)}">${S.esc(c.Ten_DM_SP)}</option>`).join('');

            if (!state.selectedProductId && state.products.length) {
                // Prefer first product that has import quotes, else first product
                const withQuote = state.products.find(p => state.receiptQuotesByProduct.has(p.Ma_SP));
                selectProduct((withQuote || state.products[0]).Ma_SP, true);
            }
            state.supLoaded = true;
            renderSuppliersMaster();
            renderSupplierDetail();
            els.status.textContent = `Đã tải ${state.products.length} sản phẩm (api/quan-tri-san-pham.php) và đối chiếu ${state.receiptsScanned} phiếu nhập gần nhất (api/kho.php).`;
        } catch (err) {
            els.status.textContent = err?.message || 'Không thể tải dữ liệu nhà cung cấp.';
            els.supList.innerHTML = `<p class="vt06-sku-meta" style="padding:12px">${S.esc(err?.message || 'Lỗi tải danh sách sản phẩm.')}</p>`;
        }
    }

    function filteredProducts() {
        const q = S.normVi(state.supSearch);
        return state.products.filter(p => {
            if (state.supCat && p.Ma_DM_SP !== state.supCat) return false;
            if (!q) return true;
            return S.normVi([p.Ma_SP, p.Ten_SP, p.Ten_DM_SP || ''].join(' ')).includes(q);
        });
    }

    function selectProduct(maSp, skipDirtyCheck = false) {
        if (!skipDirtyCheck && state.selectedProductId === maSp) return;
        const doSelect = () => {
            state.selectedProductId = maSp;
            const quotes = state.receiptQuotesByProduct.get(maSp) || [];
            const defaultKey = quotes.length ? quotes[0].key : null;
            state.savedSupplierKey = defaultKey;
            state.draftSupplierKey = defaultKey;
            renderSuppliersMaster();
            renderSupplierDetail();
        };
        if (!skipDirtyCheck && isDirty()) {
            confirmDiscardChanges(doSelect);
            return;
        }
        doSelect();
    }

    function confirmDiscardChanges(onDiscard) {
        openDialog(
            'Thay đổi chưa được lưu',
            '<p>Bạn đã thay đổi lựa chọn nhà cung cấp nhưng chưa lưu. Bạn có muốn bỏ thay đổi để chuyển mục không?</p>',
            `<button type="button" class="vt06-btn" id="vt06-dlg-stay">Ở lại</button>
             <button type="button" class="vt06-btn vt06-btn-danger" id="vt06-dlg-discard">Bỏ thay đổi</button>`
        );
        document.getElementById('vt06-dlg-stay').addEventListener('click', () => els.modal.close());
        document.getElementById('vt06-dlg-discard').addEventListener('click', () => {
            els.modal.close();
            state.draftSupplierKey = state.savedSupplierKey;
            onDiscard();
        });
    }

    function renderSuppliersMaster() {
        const list = filteredProducts();
        els.supList.innerHTML = list.length ? list.map(p => {
            const qCount = (state.receiptQuotesByProduct.get(p.Ma_SP) || []).length;
            const selected = p.Ma_SP === state.selectedProductId;
            return `<button type="button" class="vt06-sup-item" role="option" data-sup-prod="${S.esc(p.Ma_SP)}" aria-selected="${selected}">
                <strong>${S.esc(p.Ten_SP)}</strong>
                <small><span>${S.esc(p.Ma_SP)} · ${S.esc(p.Ten_DM_SP || 'Chưa phân nhóm')}</span><span>${qCount ? qCount + ' NCC' : '—'}</span></small>
            </button>`;
        }).join('') : '<p class="vt06-sku-meta" style="padding:12px">Không tìm thấy sản phẩm phù hợp.</p>';
    }

    function renderSupplierDetail() {
        const prod = state.products.find(p => p.Ma_SP === state.selectedProductId);
        if (!prod) {
            els.supDetail.innerHTML = '<div class="vt06-sup-detail-empty">Chọn một sản phẩm bên trái để xem so sánh giá nhập và thông tin nhà cung cấp.</div>';
            return;
        }
        const quotes = state.receiptQuotesByProduct.get(prod.Ma_SP) || [];
        const minPrice = quotes.length ? Math.min(...quotes.map(q => q.latestPrice)) : null;
        const selectedQuote = quotes.find(q => q.key === state.draftSupplierKey) || quotes[0] || null;
        const dirty = isDirty();

        els.supDetail.innerHTML = `
            <div class="vt06-sup-prod-head">
                <div>
                    <h3>${S.esc(prod.Ten_SP)}</h3>
                    <div class="vt06-sup-prod-meta">
                        <span>Mã SP: <strong>${S.esc(prod.Ma_SP)}</strong></span>
                        <span>Nhóm hàng: <strong>${S.esc(prod.Ten_DM_SP || '—')}</strong></span>
                        <span>Đơn vị: <strong>${S.esc(prod.Don_Vi_Tinh || '—')}</strong></span>
                        <span>Trạng thái: <strong>${S.esc(prod.Trang_Thai || '—')}</strong></span>
                    </div>
                </div>
            </div>

            <div class="vt06-section-head">
                <h3>Lịch sử giá nhập</h3>
                <span class="vt06-sku-meta">${quotes.length ? `Trích xuất từ ${state.receiptsScanned} phiếu nhập kho gần nhất` : 'Chưa có phiếu nhập'}</span>
            </div>

            ${quotes.length ? `
                <div class="vt06-table-wrap">
                    <table class="vt06-table" id="vt06-sup-compare-table">
                        <thead>
                            <tr>
                                <th>Nhà cung cấp</th>
                                <th class="num">Đơn giá nhập</th>
                                <th class="num">Biến động giá</th>
                                <th>Phiếu gần nhất</th>
                                <th class="num">Lựa chọn</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${quotes.map(q => {
                                const isLowest = minPrice !== null && q.latestPrice === minPrice;
                                const checked = selectedQuote && selectedQuote.key === q.key;
                                return `<tr data-sup-row="${S.esc(q.key)}" aria-selected="${checked}">
                                    <td><strong>${S.esc(q.name)}</strong></td>
                                    <td class="num ${isLowest ? 'vt06-sup-price-low' : ''}">${q.latestPrice == null ? '—' : S.vnd(q.latestPrice)}</td>
                                    <td class="num">${S.trendHtml(q.latestPrice, q.prevPrice, false, 'negative')}</td>
                                    <td>${S.esc(q.latestReceipt)}${q.latestDate ? ' · ' + S.esc(q.latestDate.slice(0, 10)) : ''}</td>
                                    <td class="num"><input type="radio" class="vt06-sup-radio" name="vt06_supplier_choice" value="${S.esc(q.key)}" ${checked ? 'checked' : ''} aria-label="Chọn ${S.esc(q.name)}"></td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            ` : `
                <div class="vt06-notice-line">
                    Sản phẩm này chưa có lịch sử nhập kho trong các phiếu gần nhất và BE hiện chưa có API báo giá theo từng nhà cung cấp.
                </div>
            `}

            <div class="vt06-sup-info-box" id="vt06-sup-info-box">
                <div class="vt06-section-head">
                    <h3>Thông tin nhà cung cấp</h3>
                </div>
                ${selectedQuote ? renderSupplierInfoContent(selectedQuote) : '<p class="vt06-sku-meta">Chưa có nhà cung cấp nào được ghi nhận cho sản phẩm này.</p>'}
            </div>

            <div class="vt06-sup-actions">
                ${dirty ? '<span class="vt06-sup-dirty-note">Có thay đổi lựa chọn nhà cung cấp chưa lưu</span>' : ''}
                <button type="button" class="vt06-btn" id="vt06-sup-cancel" ${dirty ? '' : 'disabled'}>Hủy</button>
                <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-sup-save" ${dirty ? '' : 'disabled'}>Lưu lựa chọn</button>
            </div>
        `;

        // Radio & row selection
        els.supDetail.querySelectorAll('input[name="vt06_supplier_choice"]').forEach(radio => {
            radio.addEventListener('change', () => {
                state.draftSupplierKey = radio.value;
                renderSupplierDetail();
            });
        });
        els.supDetail.querySelectorAll('#vt06-sup-compare-table tbody tr[data-sup-row]').forEach(tr => {
            tr.addEventListener('click', ev => {
                if (ev.target.matches('input[type="radio"]')) return;
                state.draftSupplierKey = tr.dataset.supRow;
                renderSupplierDetail();
            });
        });

        document.getElementById('vt06-sup-cancel')?.addEventListener('click', () => {
            state.draftSupplierKey = state.savedSupplierKey;
            renderSupplierDetail();
        });

        document.getElementById('vt06-sup-save')?.addEventListener('click', () => {
            const chosen = quotes.find(q => q.key === state.draftSupplierKey);
            if (!chosen) return;
            openDialog(
                'Xác nhận đổi nhà cung cấp ưu tiên',
                `<p>Bạn muốn chọn <strong>${S.esc(chosen.name)}</strong> (${S.vnd(chosen.latestPrice)}) làm nhà cung cấp ưu tiên cho <strong>${S.esc(prod.Ten_SP)}</strong>?</p>
                 <div class="vt06-notice-line">Lưu ý kỹ thuật: Backend hiện chưa có API lưu nhà cung cấp ưu tiên hoặc bảng danh mục nhà cung cấp trong CSDL. Hệ thống sẽ không ghi giả dữ liệu lên máy chủ.</div>`,
                `<button type="button" class="vt06-btn" id="vt06-dlg-cancel">Đóng</button>
                 <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-dlg-confirm">Xác nhận</button>`
            );
            document.getElementById('vt06-dlg-cancel').addEventListener('click', () => els.modal.close());
            document.getElementById('vt06-dlg-confirm').addEventListener('click', () => {
                els.modal.close();
                if (typeof window.notify === 'function') {
                    window.notify('Chức năng lưu nhà cung cấp ưu tiên chưa được Backend hỗ trợ API.');
                }
                els.status.textContent = 'Chưa thể lưu lựa chọn: Backend hiện chưa cung cấp API lưu nhà cung cấp ưu tiên theo sản phẩm.';
            });
        });
    }

    function renderSupplierInfoContent(q) {
        return `
            <dl class="vt06-sup-info-grid">
                <div><dt>Tên nhà cung cấp</dt><dd>${S.esc(q.name)}</dd></div>
                <div><dt>Đơn giá nhập gần nhất</dt><dd>${q.latestPrice == null ? '—' : S.vnd(q.latestPrice)}</dd></div>
                <div><dt>Số phiếu nhập đã ghi nhận</dt><dd>${S.num(q.receiptCount, 0)} phiếu (${S.num(q.totalQty, 0)} đơn vị)</dd></div>
                <div><dt>Chứng từ gần nhất</dt><dd>${S.esc(q.latestReceipt)}${q.latestDate ? ' · ' + S.esc(q.latestDate.slice(0, 10)) : ''}</dd></div>
                <div><dt>Liên hệ / Điện thoại / Email</dt><dd>${S.esc(q.contact || 'Chưa cập nhật')}</dd></div>
                <div><dt>Giá nhập mặc định</dt><dd>${q.prices.map(S.esc).join('<br>')}</dd></div>
                <div><dt>Địa chỉ / Điều khoản thanh toán</dt><dd>Chưa hỗ trợ (BE chưa có API danh mục NCC)</dd></div>
            </dl>
        `;
    }

    // ==================== TAB SWITCHING & EVENTS ====================
    function activateTab(nextTab) {
        if (state.tab === nextTab) return;
        const doSwitch = () => {
            tooltip.hide();
            closeDrawer();
            state.tab = nextTab;
            syncUrl();
            root.querySelectorAll('[data-sup-tab]').forEach(btn => {
                const active = btn.dataset.supTab === nextTab;
                btn.setAttribute('aria-selected', String(active));
                btn.tabIndex = active ? 0 : -1;
            });
            document.getElementById('vt06-sup-panel-inventory').hidden = nextTab !== 'inventory';
            document.getElementById('vt06-sup-panel-suppliers').hidden = nextTab !== 'suppliers';
            if (nextTab === 'suppliers') void loadSuppliersTab();
            else void loadInventoryTab();
        };
        if (state.tab === 'suppliers' && isDirty()) {
            confirmDiscardChanges(doSwitch);
            return;
        }
        doSwitch();
    }

    root.querySelectorAll('[data-sup-tab]').forEach(btn => {
        btn.addEventListener('click', () => activateTab(btn.dataset.supTab));
    });
    root.querySelector('.exec-tabs').addEventListener('keydown', ev => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) return;
        const tabs = [...root.querySelectorAll('[data-sup-tab]')];
        const idx = tabs.indexOf(document.activeElement);
        if (idx < 0) return;
        ev.preventDefault();
        const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].click();
        tabs[next].focus();
    });

    // Tab 1 interactions: dropdown, chart <-> table hover/click sync, drawer
    els.invMode.addEventListener('change', () => {
        state.invMode = els.invMode.value;
        renderInventoryTab();
    });

    S.bindPlotTooltips(els.invPlot, () => state.invChartTips, tooltip);

    els.invPlot.addEventListener('pointerover', ev => {
        const g = ev.target.closest('[data-branch-id]');
        if (g) highlightBranch(g.dataset.branchId);
    });
    els.invPlot.addEventListener('pointerleave', () => highlightBranch(null));
    els.invPlot.addEventListener('click', ev => {
        const g = ev.target.closest('[data-branch-id]');
        if (g) openBranchDrawer(g.dataset.branchId);
    });

    els.invTable.addEventListener('pointerover', ev => {
        const tr = ev.target.closest('tbody tr[data-branch-id]');
        if (tr) highlightBranch(tr.dataset.branchId);
    });
    els.invTable.addEventListener('pointerleave', () => highlightBranch(null));
    els.invTable.addEventListener('click', ev => {
        const tr = ev.target.closest('tbody tr[data-branch-id]');
        if (tr) openBranchDrawer(tr.dataset.branchId);
    });

    els.drawerClose.addEventListener('click', closeDrawer);
    els.modalClose.addEventListener('click', () => els.modal.close());

    // Tab 2 interactions: search, category filter, product list click
    els.supSearch.addEventListener('input', () => {
        state.supSearch = els.supSearch.value;
        renderSuppliersMaster();
    });
    els.supCat.addEventListener('change', () => {
        state.supCat = els.supCat.value;
        renderSuppliersMaster();
    });
    els.supList.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-sup-prod]');
        if (btn) selectProduct(btn.dataset.supProd);
    });

    document.addEventListener('keydown', ev => {
        if (ev.key === 'Escape') {
            tooltip.hide();
            if (!els.drawer.hidden) closeDrawer();
        }
    });
    document.addEventListener('scroll', () => tooltip.hide(), true);
    window.addEventListener('resize', () => tooltip.hide());
    window.addEventListener('beforeunload', ev => {
        if (isDirty()) {
            ev.preventDefault();
            ev.returnValue = '';
        }
    });

    // Initial boot
    void loadPendingReturnsCount();
    if (state.tab === 'suppliers') {
        void loadInventoryTab().then(() => loadSuppliersTab());
    } else {
        void loadInventoryTab();
    }
})();
