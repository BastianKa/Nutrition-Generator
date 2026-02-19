/**
 * Nährwerte-Generator Pro Controller
 */

class NutritionApp {
    constructor() {
        this.dirHandle = null;
        this.products = {};
        this.activeProductKey = null;
        this.isDirty = false;
        this.isConnected = false;

        this.ui = {
            btnPickFolder: document.getElementById('btnPickFolder'),
            btnChangeFolder: document.getElementById('btnChangeFolder'),
            btnReload: document.getElementById('btnReload'),
            btnBackup: document.getElementById('btnBackup'),
            btnImport: document.getElementById('btnImport'),
            connectionStatus: document.getElementById('connectionStatus'),
            folderMeta: document.getElementById('folderMeta'),
            lblFolderPath: document.getElementById('lblFolderPath'),
            lblFileCount: document.getElementById('lblFileCount'),

            inpSearch: document.getElementById('inpSearch'),
            selSort: document.getElementById('selSort'),
            productListContainer: document.getElementById('productListContainer'),
            btnNewProduct: document.getElementById('btnNewProduct'),

            inpName: document.getElementById('inpName'),
            inpSku: document.getElementById('inpSku'),
            inpEnergyKJ: document.getElementById('inpEnergyKJ'),
            inpEnergyKcal: document.getElementById('inpEnergyKcal'),
            inpFat: document.getElementById('inpFat'),
            inpSaturated: document.getElementById('inpSaturated'),
            inpCarbs: document.getElementById('inpCarbs'),
            inpSugar: document.getElementById('inpSugar'),
            inpFiber: document.getElementById('inpFiber'),
            inpProtein: document.getElementById('inpProtein'),
            inpSalt: document.getElementById('inpSalt'),
            inpIngredients: document.getElementById('inpIngredients'),
            inpFooter: document.getElementById('inpFooter'),

            // Spacer
            inpSpacerHeight: document.getElementById('inpSpacerHeight'),

            // Border Controls
            chkBorderOuter: document.getElementById('chkBorderOuter'),
            chkBorderLeft: document.getElementById('chkBorderLeft'),
            chkBorderMid: document.getElementById('chkBorderMid'),
            chkBorderRight: document.getElementById('chkBorderRight'),

            // Row-based Borders
            chkLineHeader: document.getElementById('chkLineHeader'),
            chkLineEnergy: document.getElementById('chkLineEnergy'),
            chkLineFat: document.getElementById('chkLineFat'),
            chkLineSaturated: document.getElementById('chkLineSaturated'),
            chkLineCarbs: document.getElementById('chkLineCarbs'),
            chkLineSugar: document.getElementById('chkLineSugar'),
            chkLineFiber: document.getElementById('chkLineFiber'),
            chkLineProtein: document.getElementById('chkLineProtein'),
            chkLineSalt: document.getElementById('chkLineSalt'),

            inpFrameWidth: document.getElementById('inpFrameWidth'),
            inpFrameRadius: document.getElementById('inpFrameRadius'),
            inpFrameColor: document.getElementById('inpFrameColor'),

            inpHeaderWidth: document.getElementById('inpHeaderWidth'),
            inpHeaderColor: document.getElementById('inpHeaderColor'),

            inpInnerWidth: document.getElementById('inpInnerWidth'),
            inpInnerColor: document.getElementById('inpInnerColor'),

            btnApplyStylingGlobally: document.getElementById('btnApplyStylingGlobally'),

            btnSave: document.getElementById('btnSave'),
            btnGenerate: document.getElementById('btnGenerate'),
            saveStatus: document.getElementById('saveStatus'),

            codePreview: document.getElementById('codePreview'),
            visualPreview: document.getElementById('visualPreview'),
            tablePreview: document.getElementById('tablePreview'),
            btnCopyTable: document.getElementById('btnCopyTable'),
            tabBtns: document.querySelectorAll('.tab-btn'),
            toastContainer: document.getElementById('toastContainer'),

            // Table Preview options
            chkTransposeTable: document.getElementById('chkTransposeTable'),
            chkCopyLabels: document.getElementById('chkCopyLabels')

        };

        this.init();
    }

    init() {
        this.bindEventListeners();
        this.restoreFolder();

        // Prevent accidental tab closing
        window.onbeforeunload = (e) => {
            if (this.isDirty) {
                e.preventDefault();
                return 'Du hast ungespeicherte Änderungen. Wirklich verlassen?';
            }
        };
    }

    bindEventListeners() {
        this.ui.btnPickFolder.addEventListener('click', () => this.pickFolder());
        this.ui.btnChangeFolder.addEventListener('click', () => this.pickFolder());
        this.ui.btnReload.addEventListener('click', () => this.loadProducts());
        this.ui.btnNewProduct.addEventListener('click', () => this.createNewProduct());
        this.ui.inpSearch.addEventListener('input', () => this.renderProductList());
        this.ui.selSort.addEventListener('change', () => this.renderProductList());
        this.ui.btnSave.addEventListener('click', () => this.saveActiveProduct());
        this.ui.btnGenerate.addEventListener('click', () => this.generateAndCopyHTML());
        this.ui.btnCopyTable.addEventListener('click', () => this.copyTableData());

        this.ui.btnBackup.addEventListener('click', () => this.backupData());
        this.ui.btnImport.addEventListener('click', () => this.importBackup());
        this.ui.btnApplyStylingGlobally.addEventListener('click', () => this.applyStylingGlobally());

        const inputIds = Object.keys(this.ui).filter(k => this.ui[k] && (this.ui[k].tagName === 'INPUT' || this.ui[k].tagName === 'TEXTAREA' || this.ui[k].tagName === 'SELECT'));
        inputIds.forEach(id => {
            // Exclude non-data inputs from triggering isDirty
            if (id === 'inpSearch' || id === 'selSort') return;

            const el = this.ui[id];
            const event = (el.type === 'checkbox' || el.tagName === 'SELECT') ? 'change' : 'input';
            el.addEventListener(event, () => {
                this.markAsDirty();
                this.generateHTML();
                if (id === 'inpFooter') this.autoResizeTextarea(el);
            });
        });

        this.ui.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });
    }

    autoResizeTextarea(el) {
        el.style.height = 'auto';
        el.style.height = (el.scrollHeight) + 'px';
    }

    switchTab(tabId) {
        this.ui.tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabId));
        const visual = document.getElementById('visualPreview');
        const code = document.getElementById('codePreviewContainer');
        const table = document.getElementById('tablePreviewContainer');

        if (visual) visual.classList.toggle('active', tabId === 'visual');
        if (code) code.classList.toggle('active', tabId === 'code');
        if (table) table.classList.toggle('active', tabId === 'table');

        // Show/Hide buttons based on tab
        this.ui.btnGenerate.style.display = tabId === 'visual' || tabId === 'code' ? 'inline-flex' : 'none';
        this.ui.btnCopyTable.style.display = tabId === 'table' ? 'inline-flex' : 'none';
    }


    markAsDirty() {
        this.isDirty = true;
        this.ui.saveStatus.textContent = 'Ungespeichert ●';
        this.ui.saveStatus.className = 'save-status dirty';
        this.updateAllInputFeedback();
    }

    confirmDiscardChanges() {
        if (!this.isDirty) return true;
        return confirm('Du hast ungespeicherte Änderungen am aktuellen Produkt. Möchtest du diese wirklich verwerfen?');
    }

    updateAllInputFeedback() {
        const required = ['inpName', 'inpSku', 'inpIngredients', 'inpEnergyKJ', 'inpEnergyKcal', 'inpFat', 'inpSaturated', 'inpCarbs', 'inpSugar', 'inpFiber', 'inpProtein', 'inpSalt'];
        required.forEach(id => {
            const el = this.ui[id];
            if (!el) return;
            const hasVal = el.value.toString().trim() !== '';
            const target = el.closest('.input-with-unit') || el;
            target.classList.toggle('input-success', hasVal);
            target.classList.toggle('input-error', !hasVal);
        });
    }

    async pickFolder() {
        if (!this.confirmDiscardChanges()) return;
        try {
            this.dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
            await this.saveHandleToIndexedDB(this.dirHandle);
            this.isConnected = true;
            this.updateConnectionUI();
            await this.loadProducts();
            this.showToast(`Ordner verbunden!`, 'success');
        } catch (e) { }
    }

    async restoreFolder() {
        try {
            const h = await this.getHandleFromIndexedDB();
            if (h && await h.queryPermission({ mode: 'readwrite' }) === 'granted') {
                this.dirHandle = h;
                this.isConnected = true;
                this.updateConnectionUI();
                await this.loadProducts();
            }
        } catch (e) { }
    }

    updateConnectionUI() {
        this.ui.connectionStatus.textContent = 'Verbunden ✅';
        this.ui.connectionStatus.className = 'status-indicator connected';
        this.ui.lblFolderPath.textContent = this.dirHandle.name;
        this.ui.folderMeta.style.display = 'flex';
        this.ui.btnPickFolder.style.display = 'none';
        this.ui.btnChangeFolder.style.display = 'inline-flex';
        this.ui.btnReload.style.display = 'inline-flex';
    }

    async loadProducts() {
        if (!this.dirHandle) return;
        this.products = {};
        for await (const entry of this.dirHandle.values()) {
            if (entry.kind === 'file' && entry.name.endsWith('.json')) {
                try {
                    const f = await entry.getFile();
                    const d = JSON.parse(await f.text());
                    this.products[entry.name.replace('.json', '')] = d;
                } catch (e) { console.error("Error loading file", entry.name, e); }
            }
        }
        this.ui.lblFileCount.textContent = Object.keys(this.products).length;
        this.renderProductList();
    }

    renderProductList() {
        const container = this.ui.productListContainer;
        if (!container) return;
        container.innerHTML = '';
        const search = this.ui.inpSearch.value.toLowerCase();
        const sortMode = this.ui.selSort.value;

        let keys = Object.keys(this.products);

        if (sortMode === 'newest') {
            keys.sort((a, b) => (this.products[b].lastModified || 0) - (this.products[a].lastModified || 0));
        } else {
            keys.sort((a, b) => {
                const nameA = (this.products[a].inpName || this.products[a].name || a).toLowerCase();
                const nameB = (this.products[b].inpName || this.products[b].name || b).toLowerCase();
                return nameA.localeCompare(nameB);
            });
        }

        keys.forEach(k => {
            const p = this.products[k];
            const name = p.inpName || p.name || k;
            const sku = p.inpSku || p.sku || '';
            if (name.toLowerCase().includes(search) || sku.toLowerCase().includes(search)) {
                const item = document.createElement('div');
                item.className = `product-item ${this.activeProductKey === k ? 'active' : ''}`;
                item.innerHTML = `<div><h4>${name}</h4><span>${sku}</span></div><button class="delete-btn" title="Löschen">🗑️</button>`;
                item.onclick = () => this.loadProduct(k);
                item.querySelector('.delete-btn').onclick = (e) => this.deleteProduct(k, e);
                container.appendChild(item);
            }
        });
    }

    loadProduct(k) {
        if (!this.confirmDiscardChanges()) return;

        const p = this.products[k];
        this.activeProductKey = k;

        const legacyMap = {
            inpName: 'name', inpSku: 'sku', inpEnergyKJ: 'energie_kj', inpEnergyKcal: 'energie_kcal',
            inpFat: 'fett', inpSaturated: 'gesaettigt', inpCarbs: 'kohlenhydrate', inpSugar: 'zucker',
            inpFiber: 'ballaststoffe', inpProtein: 'eiweiss', inpSalt: 'salz',
            inpIngredients: 'zutaten', inpFooter: 'footer'
        };

        Object.keys(this.ui).forEach(id => {
            const el = this.ui[id];
            if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;

            let val = p[id];
            if (val === undefined && legacyMap[id]) val = p[legacyMap[id]];

            if (el.type === 'checkbox') {
                if (val !== undefined) el.checked = val;
                else {
                    // Default values for new/legacy products
                    if (id === 'chkTransposeTable') el.checked = false;
                    else el.checked = true;
                }
            } else {
                if (val !== undefined) el.value = val;
                else {
                    if (el.type === 'number') {
                        if (id === 'inpSpacerHeight') el.value = 20;
                        else if (id.includes('Radius')) el.value = 0;
                        else el.value = 1;
                    } else if (el.type === 'color') {
                        el.value = id.includes('Header') ? '#000000' : '#e2e8f0';
                    } else el.value = '';
                }
            }
            if (id === 'inpFooter') this.autoResizeTextarea(el);
        });

        this.isDirty = false;
        this.ui.saveStatus.textContent = 'Geladen';
        this.generateHTML();
        this.renderProductList();
        this.updateAllInputFeedback();
    }

    async saveActiveProduct() {
        const requiredMap = {
            'inpName': 'Produktname',
            'inpSku': 'SKU',
            'inpIngredients': 'Zutaten',
            'inpEnergyKJ': 'Energie (kJ)',
            'inpEnergyKcal': 'Energie (kcal)',
            'inpFat': 'Fett',
            'inpSaturated': 'davon gesättigte Fettsäuren',
            'inpCarbs': 'Kohlenhydrate',
            'inpSugar': 'davon Zucker',
            'inpFiber': 'Ballaststoffe',
            'inpProtein': 'Eiweiß',
            'inpSalt': 'Salz'
        };

        const missingFields = [];
        Object.keys(requiredMap).forEach(id => {
            const el = this.ui[id];
            if (!el || el.value.toString().trim() === '') {
                missingFields.push(requiredMap[id]);
            }
        });

        if (missingFields.length > 0 || !this.dirHandle) {
            if (!this.dirHandle) {
                this.showToast('Bitte erst einen Ordner wählen!', 'error');
            } else {
                this.showToast(`Pflichtfelder fehlen: ${missingFields.join(', ')}`, 'error');
            }
            this.updateAllInputFeedback();
            return;
        }

        const name = this.ui.inpName.value.trim();
        const data = this.collectData();
        data.lastModified = Date.now();

        try {
            const file = await this.dirHandle.getFileHandle(`${name}.json`, { create: true });
            const writable = await file.createWritable();
            await writable.write(JSON.stringify(data, null, 2));
            await writable.close();
            this.products[name] = data;
            this.activeProductKey = name;
            this.isDirty = false;
            this.ui.saveStatus.textContent = 'Gespeichert ✅';
            this.renderProductList();
            this.showToast('Gespeichert!', 'success');
        } catch (e) {
            this.showToast('Fehler beim Speichern!', 'error');
        }
    }

    collectData() {
        const data = {};
        Object.keys(this.ui).forEach(id => {
            const el = this.ui[id];
            if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
                // Do not save meta-inputs to product data
                if (id === 'inpSearch' || id === 'selSort') return;
                data[id] = el.type === 'checkbox' ? el.checked : el.value;
            }
        });
        return data;
    }

    async deleteProduct(k, e) {
        e.stopPropagation();
        if (!confirm(`Produkt "${k}" wirklich löschen?`)) return;
        try {
            await this.dirHandle.removeEntry(`${k}.json`);
            delete this.products[k];
            if (this.activeProductKey === k) {
                this.isDirty = false; // Bypass check
                this.createNewProduct();
            }
            this.renderProductList();
        } catch (e) { }
    }

    createNewProduct() {
        if (!this.confirmDiscardChanges()) return;

        this.activeProductKey = null;
        Object.keys(this.ui).forEach(id => {
            const el = this.ui[id];
            if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
            if (el.type === 'checkbox') {
                if (id === 'chkTransposeTable') el.checked = false;
                else el.checked = true;
            }
            else if (el.type === 'number') {
                if (id === 'inpSpacerHeight') el.value = 20;
                else el.value = id.includes('Radius') ? 0 : 1;
            }
            else if (el.type === 'color') el.value = id.includes('Header') ? '#000000' : '#e2e8f0';
            else el.value = '';
            if (id === 'inpFooter') this.autoResizeTextarea(el);
        });
        this.isDirty = false;
        this.ui.saveStatus.textContent = 'Neu';
        this.generateHTML();
        this.renderProductList();
        this.updateAllInputFeedback();
    }

    generateHTML() {
        const d = this.collectData();
        if (!d.inpName) {
            this.ui.visualPreview.innerHTML = '<div class="placeholder-text">Hier erscheint die Voraschau...</div>';
            return;
        }

        const fBorder = `${d.inpFrameWidth}px solid ${d.inpFrameColor}`;
        const hBorder = `${d.inpHeaderWidth}px solid ${d.inpHeaderColor}`;
        const iBorder = `${d.inpInnerWidth}px solid ${d.inpInnerColor}`;

        let tableStyle = `width: 100%; border-collapse: separate; border-spacing: 0; overflow: visible;`;
        if (d.chkBorderOuter) tableStyle += ` border: ${fBorder};`;
        if (d.inpFrameRadius > 0) tableStyle += ` border-radius: ${d.inpFrameRadius}px; overflow: hidden;`;

        const getCellStyle = (colIdx, hasLineBelow, isHeaderRow = false) => {
            let s = `padding: 6px 8px; vertical-align: top;`;
            if (hasLineBelow) {
                s += ` border-bottom: ${isHeaderRow ? hBorder : iBorder};`;
            }
            if (d.chkBorderLeft && colIdx === 0) s += ` border-left: ${iBorder};`;
            if (d.chkBorderMid && colIdx === 1) s += ` border-left: ${iBorder};`;
            if (d.chkBorderRight && colIdx === 1) s += ` border-right: ${iBorder};`;
            if (colIdx === 1) s += ` text-align: right;`;
            return s;
        };

        const rows = [
            { label: 'Energie', val: `${d.inpEnergyKJ ? d.inpEnergyKJ + ' kJ / ' : ''}${d.inpEnergyKcal || ''} kcal`, chk: d.chkLineEnergy },
            { label: 'Fett', val: d.inpFat ? d.inpFat + ' g' : '', chk: d.chkLineFat },
            { label: '<em>davon gesättigte Fettsäuren</em>', val: d.inpSaturated ? d.inpSaturated + ' g' : '', chk: d.chkLineSaturated, indent: true },
            { label: 'Kohlenhydrate', val: d.inpCarbs ? d.inpCarbs + ' g' : '', chk: d.chkLineCarbs },
            { label: '<em>davon Zucker*</em>', val: d.inpSugar ? d.inpSugar + ' g' : '', chk: d.chkLineSugar, indent: true },
            { label: 'Ballaststoffe', val: d.inpFiber ? d.inpFiber + ' g' : '', chk: d.chkLineFiber },
            { label: 'Eiweiß', val: d.inpProtein ? d.inpProtein + ' g' : '', chk: d.chkLineProtein },
            { label: 'Salz', val: d.inpSalt ? d.inpSalt + ' g' : '', chk: d.chkLineSalt }
        ];

        let tbody = `<tr><td colspan="2" style="${getCellStyle(0, d.chkLineHeader !== false, true)} font-weight: bold;">Nährwerte pro 100 g</td></tr>`;
        rows.forEach((r) => {
            const indent = r.indent ? ' padding-left: 20px;' : '';
            tbody += `<tr>
                <td style="${getCellStyle(0, r.chk)}${indent} width: 55%;">${r.label}</td>
                <td style="${getCellStyle(1, r.chk)} width: 45%;">${r.val}</td>
            </tr>`;
        });

        const spacer = d.inpSpacerHeight > 0 ? `<div style="height: ${d.inpSpacerHeight}px;"></div>` : '';

        const html = `<p><strong>Zutaten:</strong> ${d.inpIngredients.replace(/\n/g, '<br>')}</p>\n${spacer}\n<table style="${tableStyle}"><tbody>${tbody}</tbody></table>\n${d.inpFooter ? `<p>${d.inpFooter.replace(/\n/g, '<br>')}</p>` : ''}`;

        this.ui.codePreview.textContent = html;
        this.ui.visualPreview.innerHTML = html;

        this.updateTablePreview(d);

        return html;
    }

    updateTablePreview(d) {
        const rows = [
            { label: 'Produktname', val: d.inpName || '' },
            { label: 'SKU', val: d.inpSku || '' },
            { label: 'Zutaten', val: d.inpIngredients || '' },
            { label: 'Energie', val: `${d.inpEnergyKJ ? d.inpEnergyKJ + ' kJ / ' : ''}${d.inpEnergyKcal ? d.inpEnergyKcal + ' kcal' : ''}` },
            { label: 'Fett', val: d.inpFat ? d.inpFat + ' g' : '' },
            { label: 'davon gesättigte Fettsäuren', val: d.inpSaturated ? d.inpSaturated + ' g' : '' },
            { label: 'Kohlenhydrate', val: d.inpCarbs ? d.inpCarbs + ' g' : '' },
            { label: 'davon Zucker', val: d.inpSugar ? d.inpSugar + ' g' : '' },
            { label: 'Ballaststoffe', val: d.inpFiber ? d.inpFiber + ' g' : '' },
            { label: 'Eiweiß', val: d.inpProtein ? d.inpProtein + ' g' : '' },
            { label: 'Salz', val: d.inpSalt ? d.inpSalt + ' g' : '' },
            { label: 'Fußnote', val: d.inpFooter || '' }
        ];

        let tableHtml = `<table>`;

        if (d.chkTransposeTable) {
            // Transposed: Labels in first row, Values in second row
            if (d.chkCopyLabels) {
                tableHtml += `<thead><tr>${rows.map(r => `<th>${r.label}</th>`).join('')}</tr></thead>`;
            }
            tableHtml += `<tbody><tr>${rows.map(r => `<td>${r.val || '-'}</td>`).join('')}</tr></tbody>`;
        } else {
            // Normal: Label left, Value right
            tableHtml += `<thead><tr>${d.chkCopyLabels ? '<th>Bezeichnung</th>' : ''}<th>Wert</th></tr></thead><tbody>`;
            rows.forEach(r => {
                tableHtml += `<tr>${d.chkCopyLabels ? `<td>${r.label}</td>` : ''}<td class="text-right">${r.val || '-'}</td></tr>`;
            });
            tableHtml += `</tbody>`;
        }

        tableHtml += `</table>`;
        this.ui.tablePreview.innerHTML = tableHtml;
    }


    copyTableData() {
        const d = this.collectData();
        const rows = [
            { label: 'Produktname', val: d.inpName || '' },
            { label: 'SKU', val: d.inpSku || '' },
            { label: 'Zutaten', val: (d.inpIngredients || '').replace(/\n/g, ' ') },
            { label: 'Energie', val: `${d.inpEnergyKJ ? d.inpEnergyKJ + ' kJ / ' : ''}${d.inpEnergyKcal ? d.inpEnergyKcal + ' kcal' : ''}` },
            { label: 'Fett', val: d.inpFat ? d.inpFat + ' g' : '' },
            { label: 'davon gesättigte Fettsäuren', val: d.inpSaturated ? d.inpSaturated + ' g' : '' },
            { label: 'Kohlenhydrate', val: d.inpCarbs ? d.inpCarbs + ' g' : '' },
            { label: 'davon Zucker', val: d.inpSugar ? d.inpSugar + ' g' : '' },
            { label: 'Ballaststoffe', val: d.inpFiber ? d.inpFiber + ' g' : '' },
            { label: 'Eiweiß', val: d.inpProtein ? d.inpProtein + ' g' : '' },
            { label: 'Salz', val: d.inpSalt ? d.inpSalt + ' g' : '' },
            { label: 'Fußnote', val: (d.inpFooter || '').replace(/\n/g, ' ') }
        ];

        let finalRows = [];

        if (d.chkTransposeTable) {
            if (d.chkCopyLabels) {
                finalRows.push(rows.map(r => r.label));
            }
            finalRows.push(rows.map(r => r.val));
        } else {
            if (d.chkCopyLabels) {
                finalRows.push(['Bezeichnung', 'Wert']);
                rows.forEach(r => finalRows.push([r.label, r.val]));
            } else {
                rows.forEach(r => finalRows.push([r.val]));
            }
        }

        const tsv = finalRows.map(row => row.join('\t')).join('\n');

        // provide HTML table for clipboard
        const blob = new Blob([this.ui.tablePreview.innerHTML], { type: 'text/html' });
        const textBlob = new Blob([tsv], { type: 'text/plain' });

        const data = [new ClipboardItem({
            'text/plain': textBlob,
            'text/html': blob
        })];

        navigator.clipboard.write(data).then(() => {
            this.showToast('Tabelle kopiert! 📋', 'success');
        }).catch(err => {
            navigator.clipboard.writeText(tsv).then(() => {
                this.showToast('Tabelle kopiert (TSV)! 📋', 'success');
            });
        });
    }


    generateAndCopyHTML() {
        const h = this.generateHTML();
        if (h) navigator.clipboard.writeText(h).then(() => this.showToast('HTML kopiert! 📋', 'success'));
    }

    async backupData() {
        if (!this.products || Object.keys(this.products).length === 0 || !this.dirHandle) {
            this.showToast(!this.dirHandle ? 'Bitte erst einen Ordner wählen!' : 'Keine Daten zum Sichern vorhanden!', 'error');
            return;
        }
        try {
            const backupDir = await this.dirHandle.getDirectoryHandle('backups', { create: true });
            const dataStr = JSON.stringify(this.products, null, 2);
            const now = new Date();
            const timestamp = now.toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + now.getHours() + '-' + now.getMinutes();
            const fileName = `backup_${timestamp}.json`;

            const fileHandle = await backupDir.getFileHandle(fileName, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(dataStr);
            await writable.close();

            this.showToast(`Backup in /backups gespeichert! 💾`, 'success');
        } catch (e) {
            console.error(e);
            this.showToast('Fehler beim Backup!', 'error');
        }
    }

    async importBackup() {
        if (!this.dirHandle) {
            this.showToast('Bitte erst einen Ordner wählen!', 'error');
            return;
        }

        try {
            const [fileHandle] = await window.showOpenFilePicker({
                types: [{ description: 'JSON Backup', accept: { 'application/json': ['.json'] } }],
                multiple: false
            });

            const file = await fileHandle.getFile();
            const content = await file.text();
            const importedProducts = JSON.parse(content);

            const keys = Object.keys(importedProducts);
            if (keys.length === 0) {
                this.showToast('Das Backup enthält keine Produkte!', 'error');
                return;
            }

            if (!confirm(`Möchtest du wirklich ${keys.length} Produkte importieren? Existierende Produkte mit gleichem Namen werden überschrieben.`)) {
                return;
            }

            let successCount = 0;
            for (const name of keys) {
                try {
                    const data = importedProducts[name];
                    const productFileHandle = await this.dirHandle.getFileHandle(`${name}.json`, { create: true });
                    const writable = await productFileHandle.createWritable();
                    await writable.write(JSON.stringify(data, null, 2));
                    await writable.close();
                    successCount++;
                } catch (err) {
                    console.error(`Fehler beim Import von ${name}:`, err);
                }
            }

            this.showToast(`${successCount} Produkte erfolgreich importiert! ✨`, 'success');

            // Reload after a short delay so the user can read the toast
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } catch (e) {
            if (e.name !== 'AbortError') {
                console.error(e);
                this.showToast('Fehler beim Import!', 'error');
            }
        }
    }

    async applyStylingGlobally() {
        if (!this.dirHandle) {
            this.showToast('Bitte erst einen Ordner wählen!', 'error');
            return;
        }
        const keys = Object.keys(this.products);
        if (keys.length === 0) {
            this.showToast('Keine Produkte vorhanden!', 'error');
            return;
        }

        if (!confirm(`Möchtest du das aktuelle Design (Rahmen, Farben, Linien) auf ALLE ${keys.length} Produkte übertragen?`)) {
            return;
        }

        const stylingIds = [
            'inpSpacerHeight',
            'chkBorderOuter', 'chkBorderLeft', 'chkBorderMid', 'chkBorderRight',
            'chkLineHeader', 'chkLineEnergy', 'chkLineFat', 'chkLineSaturated', 'chkLineCarbs', 'chkLineSugar', 'chkLineFiber', 'chkLineProtein', 'chkLineSalt',
            'inpFrameWidth', 'inpFrameRadius', 'inpFrameColor',
            'inpHeaderWidth', 'inpHeaderColor',
            'inpInnerWidth', 'inpInnerColor',
            'chkTransposeTable', 'chkCopyLabels'
        ];

        const currentStyling = {};
        stylingIds.forEach(id => {
            const el = this.ui[id];
            if (el) currentStyling[id] = el.type === 'checkbox' ? el.checked : el.value;
        });

        let successCount = 0;
        for (const name of keys) {
            try {
                const productData = { ...this.products[name], ...currentStyling };
                productData.lastModified = Date.now();

                const fileHandle = await this.dirHandle.getFileHandle(`${name}.json`, { create: true });
                const writable = await fileHandle.createWritable();
                await writable.write(JSON.stringify(productData, null, 2));
                await writable.close();

                this.products[name] = productData;
                successCount++;
            } catch (err) {
                console.error(`Fehler beim globalen Styling von ${name}:`, err);
            }
        }

        this.showToast(`Design erfolgreich auf ${successCount} Produkte angewendet! 🎨`, 'success');
        this.renderProductList();
        this.isDirty = false;
        this.ui.saveStatus.textContent = 'Design synchronisiert';
    }

    showToast(msg, type) {
        const t = document.createElement('div');
        t.className = `toast ${type}`;
        t.innerText = msg;
        this.ui.toastContainer.appendChild(t);
        setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3000);
    }

    async saveHandleToIndexedDB(h) {
        const db = await this.openDB();
        db.transaction('settings', 'readwrite').objectStore('settings').put(h, 'lastHandle');
    }
    async getHandleFromIndexedDB() {
        const db = await this.openDB();
        return new Promise(r => {
            const req = db.transaction('settings', 'readonly').objectStore('settings').get('lastHandle');
            req.onsuccess = () => r(req.result);
            req.onerror = () => r(null);
        });
    }
    async openDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open('NutritionDB', 1);
            req.onupgradeneeded = e => e.target.result.createObjectStore('settings');
            req.onsuccess = e => resolve(e.target.result);
            req.onerror = e => reject(e.target.error);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => new NutritionApp());
village
