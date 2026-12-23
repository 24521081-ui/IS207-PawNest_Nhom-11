'use strict';
// Presentation helpers for VT05 Overview charts (Cumulative Line & Revenue Composition Donut) with Clear Liquid Glass Tooltip.
window.BranchAnalytics = (() => {
    const ns = 'http://www.w3.org/2000/svg';
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fmtMil = value => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(value / 1000000);
    const money = value => fmtMil(value) + ' tr';
    function svg(tag, attrs = {}) {
        const node = document.createElementNS(ns, tag);
        for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
        return node;
    }

    function getGlassTooltip() {
        let el = document.getElementById('vt05-glass-tooltip');
        if (!el) {
            el = document.createElement('div');
            el.id = 'vt05-glass-tooltip';
            el.className = 'vt05-glass-tooltip';
            el.setAttribute('role', 'tooltip');
            el.hidden = true;
            document.body.append(el);
        }
        return el;
    }

    let rafId = 0;
    function showGlass(title, rows, clientX, clientY) {
        const el = getGlassTooltip();
        el.innerHTML = `<strong>${esc(title)}</strong><dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
        el.hidden = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            rafId = 0;
            const { width, height } = el.getBoundingClientRect();
            const gap = 14, margin = 8;
            let left = clientX + gap, top = clientY + gap;
            if (left + width > innerWidth - margin) left = clientX - width - gap;
            if (top + height > innerHeight - margin) top = clientY - height - gap;
            left = Math.max(margin, Math.min(left, innerWidth - width - margin));
            top = Math.max(margin, Math.min(top, innerHeight - height - margin));
            el.style.transform = `translate3d(${left}px,${top}px,0)`;
        });
    }

    function hideGlass() {
        const el = document.getElementById('vt05-glass-tooltip');
        if (el) el.hidden = true;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }

    function line(root, points) {
        root.replaceChildren();
        if (!Array.isArray(points) || !points.length) {
            root.innerHTML = '<p class="vt05-empty">Chưa có dữ liệu doanh thu lũy kế.</p>';
            return null;
        }
        const values = points.flatMap(p => [p.current, p.previous]).filter(v => v !== null && Number.isFinite(v));
        if (!values.length) {
            root.innerHTML = '<p class="vt05-empty">Chưa có dữ liệu doanh thu lũy kế.</p>';
            return null;
        }
        const min = Math.min(0, ...values), max = Math.max(100000, ...values), range = max - min || 1;
        const x = i => 48 + (points.length === 1 ? 248 : (i / (points.length - 1)) * 494);
        const y = v => 172 - ((v - min) / range) * 144;

        const chart = svg('svg', { viewBox: '0 0 560 202', role: 'img', 'aria-label': 'Doanh thu lũy kế hai kỳ', tabindex: 0 });
        chart.classList.add('vt05-revenue-svg');

        const defs = svg('defs');
        const grad = svg('linearGradient', { id: 'vt05-cum-grad', x1: '0', y1: '0', x2: '0', y2: '1' });
        grad.append(
            svg('stop', { offset: '0%', 'stop-color': '#255B98', 'stop-opacity': '0.18' }),
            svg('stop', { offset: '100%', 'stop-color': '#255B98', 'stop-opacity': '0.01' })
        );
        defs.append(grad);
        chart.append(defs);

        for (let i = 0; i < 4; i++) {
            const value = min + (range * i) / 3, yy = y(value);
            chart.append(svg('path', { d: `M48 ${yy}H542`, stroke: '#edf0f4', 'stroke-dasharray': '3 4' }));
            const text = svg('text', { x: 42, y: yy + 4, 'text-anchor': 'end' });
            text.textContent = fmtMil(value) + ' tr';
            chart.append(text);
        }

        function buildPath(key) {
            let d = '', open = false;
            points.forEach((p, i) => {
                if (p[key] === null || !Number.isFinite(p[key])) { open = false; return; }
                d += (open ? 'L' : 'M') + x(i) + ' ' + y(p[key]);
                open = true;
            });
            return d;
        }

        // Area fill under current line
        const curSeg = [];
        points.forEach((p, i) => { if (p.current !== null && Number.isFinite(p.current)) curSeg.push([i, p.current]); });
        if (curSeg.length > 1) {
            const areaD = 'M' + curSeg.map(([i, v]) => x(i) + ' ' + y(v)).join('L') +
                `L${x(curSeg.at(-1)[0])} ${y(0)}L${x(curSeg[0][0])} ${y(0)}Z`;
            chart.append(svg('path', { d: areaD, fill: 'url(#vt05-cum-grad)' }));
        }

        const prevD = buildPath('previous');
        if (prevD) chart.append(svg('path', { d: prevD, stroke: '#B8CCE4', 'stroke-width': 1.7, fill: 'none', 'stroke-linecap': 'round' }));
        const curD = buildPath('current');
        if (curD) chart.append(svg('path', { d: curD, stroke: '#255B98', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }));

        // Static end-point vertical dashed guide & dot on latest current point
        const lastCur = curSeg.at(-1);
        if (lastCur) {
            const [li, lv] = lastCur;
            chart.append(svg('path', { d: `M${x(li)} ${y(lv)}V172`, stroke: '#94A3B8', 'stroke-dasharray': '3 3', 'stroke-width': 1 }));
            chart.append(svg('circle', { cx: x(li), cy: y(lv), r: 4, fill: '#255B98', stroke: '#fff', 'stroke-width': 1.5 }));
        }

        const ticks = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];
        for (const i of ticks) {
            const text = svg('text', { x: x(i), y: 194, 'text-anchor': i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle' });
            text.textContent = points[i].label;
            chart.append(text);
        }

        const guide = svg('path', { stroke: '#64748B', 'stroke-dasharray': '3 3', visibility: 'hidden' });
        const dotCur = svg('circle', { r: 4.5, fill: '#255B98', stroke: '#fff', 'stroke-width': 1.5, visibility: 'hidden' });
        const dotPrev = svg('circle', { r: 3.5, fill: '#B8CCE4', stroke: '#fff', 'stroke-width': 1.2, visibility: 'hidden' });
        chart.append(guide, dotPrev, dotCur);
        root.append(chart);

        let index = curSeg.length ? curSeg.at(-1)[0] : 0;
        function showAt(i, clientX, clientY) {
            index = Math.max(0, Math.min(points.length - 1, i));
            const p = points[index];
            guide.setAttribute('d', `M${x(index)} 18V172`);
            guide.setAttribute('visibility', 'visible');
            if (p.current !== null && Number.isFinite(p.current)) {
                dotCur.setAttribute('cx', x(index));
                dotCur.setAttribute('cy', y(p.current));
                dotCur.setAttribute('visibility', 'visible');
            } else dotCur.setAttribute('visibility', 'hidden');
            if (p.previous !== null && Number.isFinite(p.previous)) {
                dotPrev.setAttribute('cx', x(index));
                dotPrev.setAttribute('cy', y(p.previous));
                dotPrev.setAttribute('visibility', 'visible');
            } else dotPrev.setAttribute('visibility', 'hidden');

            showGlass(p.label, [
                ['Kỳ hiện tại', p.current === null ? '—' : money(p.current)],
                ['Kỳ trước', p.previous === null ? '—' : money(p.previous)],
            ], clientX, clientY);
        }
        function hide() {
            guide.setAttribute('visibility', 'hidden');
            dotCur.setAttribute('visibility', 'hidden');
            dotPrev.setAttribute('visibility', 'hidden');
            hideGlass();
        }
        chart.addEventListener('pointermove', event => {
            const bounds = chart.getBoundingClientRect();
            const rel = ((event.clientX - bounds.left) / bounds.width * 560 - 48) / 494;
            const idx = points.length === 1 ? 0 : Math.round(rel * (points.length - 1));
            showAt(idx, event.clientX, event.clientY);
        });
        chart.addEventListener('pointerleave', hide);
        chart.addEventListener('focus', () => {
            const b = chart.getBoundingClientRect();
            showAt(index, b.left + b.width / 2, b.top + 40);
        });
        chart.addEventListener('blur', hide);
        chart.addEventListener('keydown', event => {
            if (event.key === 'Escape') hide();
            if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
                event.preventDefault();
                const b = chart.getBoundingClientRect();
                showAt(index + (event.key === 'ArrowRight' ? 1 : -1), b.left + b.width / 2, b.top + 40);
            }
        });
        return { hide };
    }

    function donut(root, entries) {
        const donutEl = root.querySelector('#vt05-donut');
        const buttons = [...root.querySelectorAll('[data-source]')];
        const keys = ['blue', 'mint', 'violet'];
        const colors = ['#3B82F6', '#10B981', '#8B5CF6'];
        if (entries.length !== 3 || entries.some((e, i) => e.key !== keys[i] || !Number.isFinite(e.value) || e.value < 0)) {
            throw Error('Cơ cấu doanh thu không phù hợp với donut.');
        }
        const total = entries.reduce((sum, e) => sum + e.value, 0);
        donutEl.querySelector('svg')?.remove();
        donutEl.classList.toggle('has-data', total > 0);
        let selected = null;
        const controller = new AbortController(), signal = controller.signal;
        const chart = svg('svg', { viewBox: '0 0 142 142', 'aria-label': 'Cơ cấu doanh thu' });
        chart.classList.add('vt05-donut-svg');
        let offset = 0;
        const arcs = entries.map((entry, i) => {
            const share = total ? (entry.value / total) * 100 : 0;
            const len = share > 0 ? Math.max(0.6, share - (entries.filter(x => x.value > 0).length > 1 ? 0.6 : 0)) : 0;
            const circle = svg('circle', {
                cx: 71, cy: 71, r: 58, pathLength: 100, fill: 'none', stroke: colors[i], 'stroke-width': 18,
                'stroke-dasharray': `${len} ${100 - len}`, 'stroke-dashoffset': -offset,
                transform: 'rotate(-90 71 71)', tabindex: entry.value > 0 ? 0 : -1, role: 'button',
                'aria-label': entry.label + ' ' + money(entry.value),
            });
            offset += share;
            circle.dataset.donut = entry.key;
            chart.append(circle);
            return circle;
        });

        function render(hover = null) {
            const active = hover ?? selected;
            const item = entries.find(e => e.key === active);
            const center = donutEl.querySelector('span');
            center.querySelector('strong').textContent = total ? fmtMil(item?.value ?? total) : '0';
            center.querySelector('small').textContent = item
                ? (item.value / total * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '% · ' + item.label
                : 'triệu đồng';
            buttons.forEach((button, i) => {
                const isMatch = entries[i].key === active;
                button.setAttribute('aria-pressed', String(selected === entries[i].key));
                button.style.opacity = active && !isMatch ? '.42' : '1';
                button.style.background = isMatch ? '#F1F5F9' : '';
            });
            arcs.forEach((arc, i) => {
                arc.style.opacity = active && entries[i].key !== active ? '.38' : '1';
            });
        }

        function select(key) { selected = selected === key ? null : key; render(); }

        entries.forEach((entry, i) => {
            const button = buttons[i];
            const pctStr = total ? (100 * entry.value / total).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%' : '0%';
            button.disabled = !total || entry.value === 0;
            button.lastElementChild.textContent = money(entry.value);
            button.querySelector('small').textContent = pctStr;
            const onMove = ev => {
                render(entry.key);
                if (total > 0) showGlass(entry.label, [['Doanh thu', money(entry.value)], ['Tỷ trọng', pctStr]], ev.clientX, ev.clientY);
            };
            const onLeave = () => { render(); hideGlass(); };
            for (const node of [button, arcs[i]]) {
                node.addEventListener('pointermove', onMove, { signal });
                node.addEventListener('pointerleave', onLeave, { signal });
                node.addEventListener('focus', () => render(entry.key), { signal });
                node.addEventListener('blur', onLeave, { signal });
                node.addEventListener('click', () => select(entry.key), { signal });
            }
            arcs[i].addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(entry.key); }
            }, { signal });
        });
        if (total > 0) donutEl.prepend(chart);
        render();
        document.addEventListener('keydown', event => { if (event.key === 'Escape') { selected = null; render(); hideGlass(); } }, { signal });
        return { reset() { selected = null; render(); }, destroy() { controller.abort(); hideGlass(); } };
    }

    return { line, donut, showGlass, hideGlass };
})();
