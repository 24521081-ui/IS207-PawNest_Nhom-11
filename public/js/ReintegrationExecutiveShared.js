'use strict';
window.VT06Shared = (() => {
    const C = {
        navy: '#003959',
        blue: '#345CA8',
        teal: '#138B89',
        violet: '#7763A9',
        gray: '#CBD4DF',
        steel: '#94A2B6',
        rankHigh: '#193E78',
        rankLow: '#96B5DE',
    };

    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const valid = v => typeof v === 'number' && Number.isFinite(v);
    const num = (v, maxFrac = 1) => valid(v) ? new Intl.NumberFormat('vi-VN', { maximumFractionDigits: maxFrac }).format(v) : '—';
    const vnd = v => valid(Number(v)) ? new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Number(v)) + ' ₫' : '—';
    const normVi = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

    function pctChange(cur, prev) {
        if (!valid(cur) || !valid(prev)) return null;
        if (prev > 0) return ((cur - prev) / prev) * 100;
        if (cur === 0 && prev === 0) return 0;
        return null;
    }

    function changeText(cur, prev, isRatio = false) {
        if (!valid(cur) || !valid(prev)) return 'Chưa có kỳ đối chiếu';
        if (isRatio) return `${cur - prev >= 0 ? '+' : ''}${num(cur - prev, 1)} đpt`;
        if (prev > 0) {
            const p = ((cur - prev) / prev) * 100;
            return `${p > 0 ? '+' : ''}${num(p, 1)}%`;
        }
        if (cur === 0 && prev === 0) return 'Không đổi';
        if (prev === 0 && cur > 0) return 'Phát sinh mới';
        return '—';
    }

    // Zigzag Trending Up / Trending Down SVG icon (strictly no straight arrows/chevrons/filled badges)
    // semantic: 'positive' (up=teal, down=red) | 'negative' (up=red, down=teal) | 'neutral' (gray)
    function trendHtml(cur, prev, isRatio = false, semantic = 'positive') {
        if (!valid(cur) || !valid(prev)) return '<span class="vt06-trend">—</span>';
        const delta = cur - prev;
        const text = changeText(cur, prev, isRatio);
        if (delta > 0) {
            const cls = semantic === 'neutral' ? '' : (semantic === 'negative' ? 'is-down' : 'is-up');
            return `<span class="vt06-trend ${cls}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>${esc(text)}</span>`;
        }
        if (delta < 0) {
            const cls = semantic === 'neutral' ? '' : (semantic === 'negative' ? 'is-up' : 'is-down');
            return `<span class="vt06-trend ${cls}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>${esc(text)}</span>`;
        }
        return `<span class="vt06-trend">${esc(text)}</span>`;
    }

    function mixColor(low, high, t) {
        const clamped = Math.max(0, Math.min(1, t));
        return '#' + [1, 3, 5].map(i => {
            const a = parseInt(low.slice(i, i + 2), 16);
            const b = parseInt(high.slice(i, i + 2), 16);
            return Math.round(a * (1 - clamped) + b * clamped).toString(16).padStart(2, '0');
        }).join('');
    }

    function rankColor(value, values, low = C.rankLow, high = C.rankHigh) {
        const finite = values.filter(valid);
        if (!finite.length || !valid(value)) return C.gray;
        const min = Math.min(...finite), max = Math.max(...finite);
        return mixColor(low, high, max === min ? 1 : (value - min) / (max - min));
    }

    function dateRanges(period) {
        const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
        const parse = ymd => { const [y, m, d] = ymd.split('-').map(Number); return { y, m, d }; };
        const fmt = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
        const add = (ymd, delta) => { const { y, m, d } = parse(ymd); return fmt(y, m, d + delta); };
        const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
        const { y, m, d } = parse(today);
        let curStart = today, curEnd = today, prevStart = today, prevEnd = today;
        if (period === 'today') {
            prevStart = prevEnd = add(today, -1);
        } else if (period === 'last7') {
            curStart = add(today, -6); curEnd = today;
            prevStart = add(today, -13); prevEnd = add(today, -7);
        } else if (period === 'previousMonth') {
            const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
            const p2y = pm === 1 ? py - 1 : py, p2m = pm === 1 ? 12 : pm - 1;
            curStart = fmt(py, pm, 1); curEnd = fmt(py, pm, dim(py, pm));
            prevStart = fmt(p2y, p2m, 1); prevEnd = fmt(p2y, p2m, dim(p2y, p2m));
        } else if (period === 'quarter') {
            const qm = Math.floor((m - 1) / 3) * 3 + 1;
            curStart = fmt(y, qm, 1); curEnd = today;
            const span = Math.max(0, Math.round((Date.parse(curEnd) - Date.parse(curStart)) / 86400000));
            const pqy = qm === 1 ? y - 1 : y, pqm = qm === 1 ? 10 : qm - 3;
            const pqMax = fmt(pqy, pqm + 2, dim(pqy, pqm + 2));
            prevStart = fmt(pqy, pqm, 1);
            const cand = add(prevStart, span);
            prevEnd = cand < pqMax ? cand : pqMax;
        } else if (period === 'year') {
            curStart = fmt(y, 1, 1); curEnd = today;
            prevStart = fmt(y - 1, 1, 1); prevEnd = fmt(y - 1, m, Math.min(d, dim(y - 1, m)));
        } else {
            curStart = fmt(y, m, 1); curEnd = today;
            const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
            prevStart = fmt(py, pm, 1); prevEnd = fmt(py, pm, Math.min(d, dim(py, pm)));
        }
        const fmtVi = ymd => ymd.split('-').reverse().join('/');
        const labels = { today: 'hôm qua', last7: '7 ngày liền trước', month: 'tháng trước', previousMonth: 'tháng liền trước', quarter: 'quý trước', year: 'năm trước' };
        return {
            curStart, curEnd, prevStart, prevEnd,
            label: `${fmtVi(curStart)} – ${fmtVi(curEnd)} · So với ${labels[period] || 'kỳ trước'} (${fmtVi(prevStart)} – ${fmtVi(prevEnd)})`,
        };
    }

    // Clear Liquid Glass Floating Tooltip Controller
    function createTooltip() {
        let el = document.getElementById('vt06-tooltip');
        if (!el) {
            el = document.createElement('div');
            el.id = 'vt06-tooltip';
            el.className = 'vt06-tooltip';
            el.setAttribute('role', 'tooltip');
            el.hidden = true;
            document.body.append(el);
        }
        let raf = 0, pos = null, activeKey = '';
        function place(x, y) {
            pos = { x, y };
            if (raf) return;
            raf = requestAnimationFrame(() => {
                raf = 0;
                const { width, height } = el.getBoundingClientRect();
                const gap = 14, margin = 8;
                let left = pos.x + gap, top = pos.y + gap;
                if (left + width > innerWidth - margin) left = pos.x - width - gap;
                if (top + height > innerHeight - margin) top = pos.y - height - gap;
                left = Math.max(margin, Math.min(left, innerWidth - width - margin));
                top = Math.max(margin, Math.min(top, innerHeight - height - margin));
                el.style.transform = `translate3d(${left}px,${top}px,0)`;
            });
        }
        function show(key, item, x, y) {
            if (!item) return hide();
            if (activeKey !== key) {
                el.innerHTML = `<strong>${esc(item.title)}</strong><dl>${item.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
                activeKey = key;
            }
            el.hidden = false;
            place(x, y);
        }
        function hide() {
            el.hidden = true;
            activeKey = '';
            if (raf) { cancelAnimationFrame(raf); raf = 0; }
        }
        return { show, hide };
    }

    function bindChartTitles(root, selector) {
        if (!root) return;
        const labels = new WeakMap();
        let tooltip, active;
        function show(event) {
            const mark = event.target.closest(selector);
            if (!mark || !root.contains(mark)) return;
            if (!labels.has(mark) && mark.title) {
                labels.set(mark, mark.title);
                if (!mark.getAttribute('aria-label')) mark.setAttribute('aria-label', mark.title);
                mark.removeAttribute('title');
            }
            const title = labels.get(mark);
            if (!title) return;
            tooltip ??= createTooltip();
            active = mark;
            const rect = mark.getBoundingClientRect();
            tooltip.show(title, { title, rows: [] },
                event.clientX ?? rect.left + rect.width / 2, event.clientY ?? rect.bottom);
        }
        function hide(event) {
            if (active && !active.contains(event.relatedTarget)) {
                tooltip.hide();
                active = null;
            }
        }
        root.addEventListener('pointerover', show);
        root.addEventListener('pointerout', hide);
        root.addEventListener('focusin', show);
        root.addEventListener('focusout', hide);
        root.addEventListener('keydown', event => {
            if (event.key === 'Escape' && active) {
                tooltip.hide();
                active = null;
            }
        });
    }

    // Shared SVG Chart Renderers
    const svgText = (x, y, t, anchor = 'middle', cls = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" ${cls ? `class="${cls}"` : ''}>${esc(t)}</text>`;
    function wrapLabel(str, max = 14) {
        const words = String(str ?? '').split(/\s+/);
        const lines = [''];
        for (const w of words) {
            const i = lines.length - 1;
            if ((lines[i] + ' ' + w).trim().length > max && i === 0) lines.push(w);
            else lines[i] += (lines[i] ? ' ' : '') + w;
        }
        return lines.slice(0, 2);
    }
    const emptyChart = msg => ({ html: `<div class="exec-empty">${esc(msg || 'Chưa có dữ liệu trong kỳ')}<small>Không thay dữ liệu thiếu bằng số 0</small></div>`, tips: [] });

    function groupedVertical(items, { seriesA, seriesB, unit = '', entityAttr = 'data-entity', emptyMsg } = {}) {
        if (!Array.isArray(items) || !items.length) return emptyChart(emptyMsg);
        const vals = items.flatMap(d => [d.a, d.b]).filter(valid);
        if (!vals.length) return emptyChart(emptyMsg);
        const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), span = hi - lo || 1;
        const y = v => 164 - ((v - lo) / span) * 140;
        const zero = y(0);
        let svg = '';
        for (let i = 0; i < 5; i++) {
            const val = lo + (span * i) / 4, py = y(val);
            svg += `<path d="M44 ${py}H550" stroke="#EDF0F3"/>` + svgText(38, py + 3, num(val, 1), 'end');
        }
        const tips = [];
        const step = 506 / items.length;
        const barW = Math.min(20, Math.max(8, step * 0.28));
        items.forEach((d, idx) => {
            const cx = 44 + step * (idx + 0.5);
            const tipIdx = tips.push({
                title: d.name,
                rows: [
                    [seriesA.label, valid(d.a) ? num(d.a, 1) + unit : '—'],
                    [seriesB.label, valid(d.b) ? num(d.b, 1) + unit : '—'],
                    ...(d.extraRows || []),
                ],
            }) - 1;
            const attr = d.id ? `${entityAttr}="${esc(d.id)}"` : '';
            svg += `<g data-tip="${tipIdx}" ${attr} tabindex="0">`;
            if (valid(d.a)) {
                svg += `<rect x="${cx - barW - 2}" y="${Math.min(zero, y(d.a))}" width="${barW}" height="${Math.max(1, Math.abs(y(d.a) - zero))}" rx="1" fill="${seriesA.color}"/>`;
            }
            if (valid(d.b)) {
                svg += `<rect x="${cx + 2}" y="${Math.min(zero, y(d.b))}" width="${barW}" height="${Math.max(1, Math.abs(y(d.b) - zero))}" rx="1" fill="${seriesB.color}"/>`;
            }
            const topVal = Math.max(valid(d.a) ? d.a : 0, valid(d.b) ? d.b : 0);
            svg += svgText(cx, y(topVal) - 5, valid(d.a) ? num(d.a, 1) : '—', 'middle', 'vt06-data-label');
            wrapLabel(d.name, 13).forEach((ln, li) => { svg += svgText(cx, 180 + li * 12, ln); });
            svg += '</g>';
        });
        const legend = `<span><i class="exec-swatch" style="--swatch:${seriesA.color}"></i>${esc(seriesA.label)}</span><span><i class="exec-swatch" style="--swatch:${seriesB.color}"></i>${esc(seriesB.label)}</span>`;
        return { html: `<svg viewBox="0 0 560 207">${svg}</svg><div class="exec-legend">${legend}</div>`, tips };
    }

    function horizontalRanking(items, { unit = '', entityAttr = 'data-entity', emptyMsg, lowColor = C.rankLow, highColor = C.rankHigh, legendText = null, maxFrac = 1 } = {}) {
        if (!Array.isArray(items) || !items.length) return emptyChart(emptyMsg);
        const sorted = [...items].sort((a, b) => (b.current ?? -Infinity) - (a.current ?? -Infinity)).slice(0, 8);
        const vals = sorted.flatMap(d => [d.current, d.previous]).filter(valid);
        if (!vals.length) return emptyChart(emptyMsg);
        const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), span = hi - lo || 1;
        const x = v => 154 + ((v - lo) / span) * 332;
        const zero = x(0);
        const rowH = Math.min(34, 152 / sorted.length);
        let svg = `<path d="M${zero} 12V168" stroke="#DFE5EB"/>`;
        const tips = [];
        sorted.forEach((d, idx) => {
            const y = 18 + idx * rowH;
            const color = rankColor(d.current, sorted.map(r => r.current), lowColor, highColor);
            const rows = Array.isArray(d.tipRows) ? d.tipRows : [
                ['Kỳ hiện tại', valid(d.current) ? num(d.current, maxFrac) + unit : '—'],
                ['Kỳ trước', valid(d.previous) ? num(d.previous, maxFrac) + unit : '—'],
                ['Biến động', changeText(d.current, d.previous)],
            ];
            const tipIdx = tips.push({ title: d.name, rows }) - 1;
            const attr = d.id ? `${entityAttr}="${esc(d.id)}"` : '';
            const shortName = d.name.length > 22 ? d.name.slice(0, 21) + '…' : d.name;
            svg += `<g data-tip="${tipIdx}" ${attr} tabindex="0">`;
            svg += svgText(0, y + 13, shortName, 'start');
            if (valid(d.current)) {
                svg += `<rect x="${Math.min(zero, x(d.current))}" y="${y + 3}" width="${Math.max(2, Math.abs(x(d.current) - zero))}" height="14" rx="1" fill="${color}"/>`;
            }
            if (valid(d.previous)) {
                svg += `<path d="M${x(d.previous)} ${y}v20" stroke="#233342" stroke-width="1.8"/>`;
            }
            svg += svgText(554, y + 14, (valid(d.current) ? num(d.current, maxFrac) : '—') + unit, 'end', 'vt06-data-label');
            svg += '</g>';
        });
        [lo, lo + span / 2, hi].forEach(v => { svg += svgText(x(v), 190, num(v, 0) + unit); });
        const hasPrev = sorted.some(d => valid(d.previous));
        const legend = legendText ?? `<span>Thanh: Kỳ hiện tại (${highColor} → ${lowColor})</span>${hasPrev ? '<span>│ Kỳ trước</span>' : ''}`;
        return { html: `<svg viewBox="0 0 560 207">${svg}</svg><div class="exec-legend">${legend}</div>`, tips };
    }

    function groupedHorizontal(items, { seriesA, seriesB, unit = '', entityAttr = 'data-entity', emptyMsg } = {}) {
        if (!Array.isArray(items) || !items.length) return emptyChart(emptyMsg);
        const shown = [...items].sort((a, b) => (b.a ?? -Infinity) - (a.a ?? -Infinity)).slice(0, 6);
        const vals = shown.flatMap(d => [d.a, d.b]).filter(valid);
        if (!vals.length) return emptyChart(emptyMsg);
        const max = Math.max(0, ...vals) || 1;
        const x = v => 154 + (Math.max(0, v) / max) * 332;
        const rowH = Math.min(28, 152 / shown.length);
        let svg = `<path d="M154 12V168" stroke="#DFE5EB"/>`;
        const tips = [];
        shown.forEach((d, idx) => {
            const y = 16 + idx * rowH;
            const tipIdx = tips.push({
                title: d.name,
                rows: [
                    [seriesA.label, valid(d.a) ? num(d.a, 1) + unit : '—'],
                    [seriesB.label, valid(d.b) ? num(d.b, 1) + unit : '—'],
                    ...(d.extraRows || []),
                ],
            }) - 1;
            const attr = d.id ? `${entityAttr}="${esc(d.id)}"` : '';
            const shortName = d.name.length > 22 ? d.name.slice(0, 21) + '…' : d.name;
            svg += `<g data-tip="${tipIdx}" ${attr} tabindex="0">`;
            svg += svgText(0, y + 13, shortName, 'start');
            if (valid(d.a)) svg += `<rect x="154" y="${y + 2}" width="${Math.max(2, x(d.a) - 154)}" height="8" rx="1" fill="${seriesA.color}"/>`;
            if (valid(d.b)) svg += `<rect x="154" y="${y + 11}" width="${Math.max(2, x(d.b) - 154)}" height="8" rx="1" fill="${seriesB.color}"/>`;
            svg += svgText(554, y + 13, (valid(d.a) ? num(d.a, 1) : '—') + unit, 'end', 'vt06-data-label');
            svg += '</g>';
        });
        [0, max / 2, max].forEach(v => { svg += svgText(x(v), 190, num(v, 0) + unit); });
        const legend = `<span><i class="exec-swatch" style="--swatch:${seriesA.color}"></i>${esc(seriesA.label)}</span><span><i class="exec-swatch" style="--swatch:${seriesB.color}"></i>${esc(seriesB.label)}</span>`;
        return { html: `<svg viewBox="0 0 560 207">${svg}</svg><div class="exec-legend">${legend}</div>`, tips };
    }

    function matrixHeatmap(rows, cols, valuesMap, { unit = '', emptyMsg } = {}) {
        if (!rows.length || !cols.length) return emptyChart(emptyMsg);
        const vals = [];
        rows.forEach(r => cols.forEach(c => {
            const v = valuesMap.get(r.id + '|' + c.id);
            if (valid(v)) vals.push(v);
        }));
        if (!vals.length) return emptyChart(emptyMsg);
        const max = Math.max(0, ...vals);
        const palette = ['#EDF3F8', '#C4D9E7', '#85ADC7', '#447B9F', '#174D73'];
        const leftW = 128, topH = 26;
        const cellW = Math.min(92, (550 - leftW) / cols.length);
        const cellH = Math.min(26, (176 - topH) / rows.length);
        let svg = '';
        const tips = [];
        cols.forEach((c, ci) => {
            const shortC = c.name.replace(/^PawNest\s+/i, '').slice(0, 12);
            svg += svgText(leftW + ci * cellW + cellW / 2, 16, shortC, 'middle');
        });
        rows.forEach((r, ri) => {
            const shortR = r.name.length > 18 ? r.name.slice(0, 17) + '…' : r.name;
            svg += svgText(leftW - 8, topH + ri * cellH + cellH / 2 + 3, shortR, 'end');
            cols.forEach((c, ci) => {
                const v = valuesMap.get(r.id + '|' + c.id) ?? 0;
                const level = max > 0 ? Math.min(4, Math.round((v / max) * 4)) : 0;
                const tipIdx = tips.push({
                    title: `${r.name} · ${c.name}`,
                    rows: [['Giá trị', num(v, 0) + unit]],
                }) - 1;
                const x = leftW + ci * cellW + 2, y = topH + ri * cellH + 2;
                svg += `<g data-tip="${tipIdx}" tabindex="0"><rect x="${x}" y="${y}" width="${Math.max(8, cellW - 4)}" height="${Math.max(8, cellH - 4)}" rx="2" fill="${palette[level]}"/>`;
                svg += `<text x="${x + (cellW - 4) / 2}" y="${y + (cellH - 4) / 2 + 3}" text-anchor="middle" style="fill:${level >= 3 ? '#fff' : '#233342'}">${num(v, 0)}</text></g>`;
            });
        });
        return {
            html: `<svg viewBox="0 0 560 207">${svg}</svg><div class="exec-legend"><span class="exec-scale">Thấp ${palette.map(c => `<i style="background:${c}"></i>`).join('')} Cao</span></div>`,
            tips,
        };
    }

    function bindPlotTooltips(container, getTips, tooltip) {
        container.addEventListener('pointermove', ev => {
            const t = ev.target.closest('[data-tip]');
            if (!t) { tooltip.hide(); return; }
            const tips = getTips(t.closest('.vt06-plot'));
            const item = tips?.[Number(t.dataset.tip)];
            if (item) tooltip.show((t.closest('.vt06-plot')?.id || '') + ':' + t.dataset.tip, item, ev.clientX, ev.clientY);
        });
        container.addEventListener('pointerleave', () => tooltip.hide(), true);
        container.addEventListener('focusin', ev => {
            const t = ev.target.closest('[data-tip]');
            if (!t) return;
            const tips = getTips(t.closest('.vt06-plot'));
            const item = tips?.[Number(t.dataset.tip)];
            const rect = t.getBoundingClientRect();
            if (item) tooltip.show((t.closest('.vt06-plot')?.id || '') + ':' + t.dataset.tip, item, rect.x + rect.width / 2, rect.y + rect.height / 2);
        });
        container.addEventListener('focusout', ev => {
            if (ev.target.closest('[data-tip]')) tooltip.hide();
        });
    }

    return {
        C, esc, valid, num, vnd, normVi, pctChange, changeText, trendHtml,
        dateRanges, createTooltip, bindChartTitles, emptyChart, groupedVertical, horizontalRanking,
        groupedHorizontal, matrixHeatmap, bindPlotTooltips,
    };
})();
