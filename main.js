const app = {
    bakery: null,
    baseImage: null, // HTMLImageElement
    queue: [],
    
    config: {
        'MaxiRico': {
            font: 65,
            recuadros: { lote: [220, 1250, 400, 150], vence: [1150, 1250, 400, 150] },
            templates: [
                "ETIQUETA BIZCOCHO SABOR VAINILLA CON COCO PLANTILLA - MAXIRICO",
                "ETIQUETA GALLETAS MANTEQUILLA PLANTILLA - MAXIRICO",
                "ETIQUETA HOJALDRE CON CREMA PASTELERA PLANTILLA - MAXIRICO",
                "ETIQUETA PAN HOJALDRE CON MERMELADA DE PIÑA PLANTILLA - MAXIRICO",
                "ETIQUETA PAN PARA CROISSANT PLANTILLA - MAXIRICO",
                "ETIQUETA PASTELITOS CON JALEA DE PIÑA PLANTILLA - MAXIRICO",
                "ETIQUETA SEMITA CON YEMA PLANTILLA - MAXIRICO",
                "ETIQUETA SEMITAS PLANTILLA - MAXIRICO"
            ].map(name => ({name, path: `./MaxiRico/${name}.png`}))
        },
        'Nanas': {
            font: 55,
            recuadros: { lote: [200, 1300, 400, 150], vence: [780, 1300, 400, 150] },
            templates: [
                "ETIQUETA BIZCOCHO SABOR VAINILLA CON COCO PLANTILLA - NANAS",
                "ETIQUETA GALLETAS MANTEQUILLA PLANTILLA - NANAS",
                "ETIQUETA HOJALDRE CON CREMA PASTELERA PLANTILLA - NANAS",
                "ETIQUETA PAN HOJALDRE CON MERMELADA DE PIÑA PLANTILLA - NANAS",
                "ETIQUETA PAN PARA CROISSANT PLANTILLA - NANAS",
                "ETIQUETA PASTELITOS CON JALEA DE PIÑA PLANTILLA - NANAS",
                "ETIQUETA SEMITA CON YEMA PLANTILLA - NANAS",
                "ETIQUETA SEMITAS PLANTILLA - NANAS"
            ].map(name => ({name, path: `./Nanas/${name}.png`}))
        }
    },

    init() {
        // Setup Date inputs
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 2);

        document.getElementById('input-date-prod').valueAsDate = today;
        document.getElementById('input-date-vence').valueAsDate = tomorrow;

        // Image upload listener
        document.getElementById('image-upload').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    app.baseImage = img;
                    app.updatePreview();
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });

        // Template Selector listener
        document.getElementById('template-select').addEventListener('change', (e) => {
            if(e.target.value) {
                app.loadTemplateFromUrl(e.target.value);
            }
        });

        // Navigation
        document.getElementById('btn-back').addEventListener('click', () => {
            app.switchView('selector');
        });
        document.getElementById('btn-settings').addEventListener('click', () => {
            document.getElementById('modal-settings').style.display = 'flex';
        });
    },

    selectBakery(name) {
        this.bakery = name;
        document.getElementById('app-title').textContent = "Editor - " + name;
        this.switchView('editor');
        
        // Populate select list
        const select = document.getElementById('template-select');
        select.innerHTML = '<option value="">-- Elige una plantilla --</option>';
        this.config[name].templates.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t.path;
            opt.textContent = t.name.replace(` PLANTILLA - ${name.toUpperCase()}`, "");
            select.appendChild(opt);
        });

        if (this.baseImage) this.updatePreview();
    },

    loadTemplateFromUrl(url) {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
            app.baseImage = img;
            app.updatePreview();
        };
        img.src = url;
    },

    switchView(viewName) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view'));
        document.getElementById('view-' + viewName).classList.add('active-view');
        
        const btnBack = document.getElementById('btn-back');
        if(viewName === 'selector') {
            btnBack.classList.add('hidden');
            document.getElementById('app-title').textContent = "Sephu Etiquetas";
        } else {
            btnBack.classList.remove('hidden');
        }
    },

    closeSettings() {
        document.getElementById('modal-settings').style.display = 'none';
    },

    formatDate(dateObj) {
        // Force dd/mm/yyyy exactly like Python
        // input[type=date].valueAsDate uses UTC at midnight.
        const d = dateObj.getUTCDate().toString().padStart(2, '0');
        const m = (dateObj.getUTCMonth() + 1).toString().padStart(2, '0');
        const y = dateObj.getUTCFullYear();
        return `${d}/${m}/${y}`;
    },

    processImage(f_lote, f_vence) {
        if (!this.baseImage) return null;
        
        const canvas = document.createElement('canvas');
        canvas.width = this.baseImage.width;
        canvas.height = this.baseImage.height;
        const ctx = canvas.getContext('2d');

        // Draw Base
        ctx.drawImage(this.baseImage, 0, 0);

        // Settings
        const cfg = this.config[this.bakery];
        ctx.font = `bold ${cfg.font}px Arial, Helvetica, sans-serif`;
        ctx.fillStyle = "black";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";

        // Draw function centered in rect
        const drawCentered = (text, rect) => {
            const [x, y, w, h] = rect;
            const cx = x + (w / 2);
            const cy = y + (h / 2);
            ctx.fillText(text, cx, cy);
        };

        if (cfg.recuadros.lote) drawCentered(f_lote, cfg.recuadros.lote);
        if (cfg.recuadros.vence) drawCentered(f_vence, cfg.recuadros.vence);

        return canvas.toDataURL('image/jpeg', 0.9);
    },

    updatePreview() {
        if (!this.baseImage) return;
        const dtProd = document.getElementById('input-date-prod').valueAsDate || new Date();
        const dtVence = document.getElementById('input-date-vence').valueAsDate || new Date();
        
        const dataUrl = this.processImage(this.formatDate(dtProd), this.formatDate(dtVence));
        
        const canvas = document.getElementById('preview-canvas');
        const ctx = canvas.getContext('2d');
        
        const previewImg = new Image();
        previewImg.onload = () => {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
            document.querySelector('.preview-container').classList.add('has-image');
            
            // Draw fit
            const scale = Math.min(canvas.width / previewImg.width, canvas.height / previewImg.height);
            const w = previewImg.width * scale;
            const h = previewImg.height * scale;
            const x = (canvas.width - w) / 2;
            const y = (canvas.height - h) / 2;
            ctx.clearRect(0,0,canvas.width,canvas.height);
            ctx.drawImage(previewImg, x, y, w, h);
        };
        previewImg.src = dataUrl;
    },

    addToQueue() {
        if (!this.baseImage) {
            alert("Sube una imagen base primero.");
            return;
        }

        const inputProd = document.getElementById('input-date-prod');
        const inputVence = document.getElementById('input-date-vence');
        const qty = parseInt(document.getElementById('input-qty').value) || 1;

        if (!inputProd.value || !inputVence.value) {
            alert("Completa ambas fechas");
            return;
        }

        const baseProd = inputProd.valueAsDate;
        const baseVence = inputVence.valueAsDate;

        for (let i = 0; i < qty; i++) {
            const currP = new Date(baseProd);
            currP.setUTCDate(currP.getUTCDate() + i);
            const currV = new Date(baseVence);
            currV.setUTCDate(currV.getUTCDate() + i);

            const strP = this.formatDate(currP);
            const strV = this.formatDate(currV);

            const processedDataUrl = this.processImage(strP, strV);
            
            this.queue.push({
                lote: strP,
                dataUrl: processedDataUrl,
                id: Date.now() + i
            });
        }
        
        this.renderQueue();
        alert(`Se añadieron ${qty} etiquetas.`);
    },

    removeQueueItem(id) {
        this.queue = this.queue.filter(q => q.id !== id);
        this.renderQueue();
    },

    clearQueue() {
        this.queue = [];
        this.renderQueue();
    },

    renderQueue() {
        const ulist = document.getElementById('queue-list');
        ulist.innerHTML = '';
        if (this.queue.length === 0) {
            ulist.innerHTML = `<div class="empty-state">No hay etiquetas en espera</div>`;
            return;
        }

        this.queue.forEach(q => {
            const li = document.createElement('li');
            li.className = 'queue-item';
            
            li.innerHTML = `
                <div class="queue-item-info">
                    <img src="${q.dataUrl}" alt="preview">
                    <span>Lote: <b>${q.lote}</b></span>
                </div>
                <button class="text-btn danger" onclick="app.removeQueueItem(${q.id})">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            ulist.appendChild(li);
        });
        
        // Scroll to bottom
        ulist.scrollTop = ulist.scrollHeight;
    },

    async generatePDF() {
        if (this.queue.length === 0) {
            alert("La cola está vacía");
            return;
        }

        const overlay = document.getElementById('loading-overlay');
        overlay.classList.remove('hidden');
        overlay.style.display = 'flex';

        // Allow UI to render loading screen before heavy CPU work
        await new Promise(r => setTimeout(r, 100));

        try {
            // Document config Landscape Letter
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'pt',
                format: 'letter' // 11x8.5 inches -> 792x612 pt
            });

            const pw = 792;
            const ph = 612;
            const c_cols = parseInt(document.getElementById('setting-cols').value) || 5;
            const c_rows = parseInt(document.getElementById('setting-rows').value) || 4;
            const c_spac = parseInt(document.getElementById('setting-spacing').value) || 6;

            const cw = (pw - (c_spac * (c_cols + 1))) / c_cols;
            const ch = (ph - (c_spac * (c_rows + 1))) / c_rows;

            // En Python: It creates ONE page for EACH item in the queue, filling it up.
            // "for i, info in enumerate(self.etiquetas_con_fecha)... for r... for col..."
            // Let's do exactly that. 1 item in queue = 1 full page filled with that exact item.
            
            for (let i = 0; i < this.queue.length; i++) {
                if (i > 0) pdf.addPage();
                const itemData = this.queue[i].dataUrl;

                for (let r = 0; r < c_rows; r++) {
                    for (let c = 0; c < c_cols; c++) {
                        const x = c_spac + c * (cw + c_spac);
                        const y = c_spac + r * (ch + c_spac);
                        
                        pdf.addImage(itemData, 'JPEG', x, y, cw, ch);
                    }
                }
            }

            // Save PDF
            const pdfBlob = pdf.output('blob');
            const url = URL.createObjectURL(pdfBlob);
            
            // In iOS Safari, opening blob in new tab is best for saving/printing
            const a = document.createElement('a');
            a.href = url;
            a.download = `Etiquetas_${this.bakery}_${Date.now()}.pdf`;
            a.target = '_blank';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            overlay.style.display = 'none';
        } catch (e) {
            console.error(e);
            alert("Error al generar: " + e.message);
            overlay.style.display = 'none';
        }
    }
};

// Start
document.addEventListener('DOMContentLoaded', () => {
    app.init();
    
    // Auto-update preview when dates change
    document.getElementById('input-date-prod').addEventListener('change', () => app.updatePreview());
    document.getElementById('input-date-vence').addEventListener('change', () => app.updatePreview());
});
