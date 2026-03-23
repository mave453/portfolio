class TextPressure {
    constructor(selector, options = {}) {
        this.elements = document.querySelectorAll(selector);
        this.options = {
            width: options.width !== undefined ? options.width : true,
            weight: options.weight !== undefined ? options.weight : true,
            italic: options.italic !== undefined ? options.italic : true,
            alpha: options.alpha !== undefined ? options.alpha : false,
            maxDistFactor: options.maxDistFactor || 0.5,
            ...options
        };

        this.mouse = { x: 0, y: 0 };
        this.cursor = { x: 0, y: 0 };
        this.spans = [];

        this.init();
    }

    init() {
        this.elements.forEach(el => {
            // Only wrap if it hasn't been wrapped yet
            if (!el.querySelector('.text-pressure-char')) {
                this._wrapElement(el);
            } else {
                // If already wrapped, just collect the spans
                const elementSpans = Array.from(el.querySelectorAll('.text-pressure-char'));
                this.spans.push(...elementSpans);
            }
        });

        window.addEventListener('mousemove', e => {
            this.cursor.x = e.clientX;
            this.cursor.y = e.clientY;
        });

        window.addEventListener('touchmove', e => {
            const t = e.touches[0];
            this.cursor.x = t.clientX;
            this.cursor.y = t.clientY;
        }, { passive: true });

        this.animate();
    }

    _wrapElement(el) {
        const text = el.textContent.trim();
        el.innerHTML = '';
        el.classList.add('text-pressure-link');
        
        // Split by characters but preserve spaces as &nbsp;
        const chars = text.split('');
        chars.forEach(char => {
            const span = document.createElement('span');
            if (char === ' ') {
                span.innerHTML = '&nbsp;';
            } else {
                span.textContent = char;
            }
            span.className = 'text-pressure-char';
            el.appendChild(span);
            this.spans.push(span);
        });
    }

    dist(a, b) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    getAttr(distance, maxDist, minVal, maxVal) {
        const val = maxVal - Math.abs((maxVal * distance) / maxDist);
        return Math.max(minVal, val + minVal);
    }

    animate() {
        this.mouse.x += (this.cursor.x - this.mouse.x) / 15;
        this.mouse.y += (this.cursor.y - this.mouse.y) / 15;

        this.spans.forEach(span => {
            const rect = span.getBoundingClientRect();
            const charCenter = {
                x: rect.x + rect.width / 2,
                y: rect.y + rect.height / 2
            };

            const d = this.dist(this.mouse, charCenter);
            const container = span.parentElement;
            const maxDist = container.getBoundingClientRect().width * this.options.maxDistFactor || 100;

            const wdth = this.options.width ? Math.floor(this.getAttr(d, maxDist, 75, 125)) : 100;
            const wght = this.options.weight ? Math.floor(this.getAttr(d, maxDist, 400, 500)) : 400;
            const italVal = this.options.italic ? this.getAttr(d, maxDist, 0, 1).toFixed(2) : 0;
            const alphaVal = this.options.alpha ? this.getAttr(d, maxDist, 0, 1).toFixed(2) : 1;

            const fontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${italVal}`;
            
            if (span.style.fontVariationSettings !== fontVariationSettings) {
                span.style.fontVariationSettings = fontVariationSettings;
            }
            
            if (this.options.alpha) {
                span.style.opacity = alphaVal;
            }
        });

        requestAnimationFrame(() => this.animate());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Target both legacy nav-links and the new global target class
    new TextPressure('.nav-links a, .text-pressure-target');
});
