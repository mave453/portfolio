class ElectricBorder {
    constructor(element) {
        this.container = element;
        this.canvasContainer = element.querySelector('.eb-canvas-container');
        this.canvas = element.querySelector('.eb-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        
        // Settings from data attributes or computed styles
        this.color = getComputedStyle(element).getPropertyValue('--electric-border-color').trim() || '#5227FF';
        this.speed = parseFloat(element.dataset.speed) || 1;
        this.chaos = parseFloat(element.dataset.chaos) || 0.12;
        this.borderRadius = parseFloat(getComputedStyle(element).borderRadius) || 24;
        
        this.time = 0;
        this.lastFrameTime = performance.now();
        
        this.octaves = 10;
        this.lacunarity = 1.6;
        this.gain = 0.7;
        this.amplitude = this.chaos;
        this.frequency = 10;
        this.baseFlatness = 0;
        this.displacement = 60;
        this.borderOffset = 60;
        
        this.updateSize();
        
        this.resizeObserver = new ResizeObserver(() => {
            this.updateSize();
        });
        this.resizeObserver.observe(this.container);
        
        this.animate = this.animate.bind(this);
        this.animationId = requestAnimationFrame(this.animate);
    }
    
    random(x) {
        return (Math.sin(x * 12.9898) * 43758.5453) % 1;
    }
    
    noise2D(x, y) {
        const i = Math.floor(x);
        const j = Math.floor(y);
        const fx = x - i;
        const fy = y - j;
        
        const a = this.random(i + j * 57);
        const b = this.random(i + 1 + j * 57);
        const c = this.random(i + (j + 1) * 57);
        const d = this.random(i + 1 + (j + 1) * 57);
        
        const ux = fx * fx * (3.0 - 2.0 * fx);
        const uy = fy * fy * (3.0 - 2.0 * fy);
        
        return a * (1 - ux) * (1 - uy) + b * ux * (1 - uy) + c * (1 - ux) * uy + d * ux * uy;
    }
    
    octavedNoise(x, octaves, lacunarity, gain, baseAmplitude, baseFrequency, time, seed, baseFlatness) {
        let y = 0;
        let amplitude = baseAmplitude;
        let frequency = baseFrequency;
        
        for (let i = 0; i < octaves; i++) {
            let octaveAmplitude = amplitude;
            if (i === 0) {
                octaveAmplitude *= baseFlatness;
            }
            y += octaveAmplitude * this.noise2D(frequency * x + seed * 100, time * frequency * 0.3);
            frequency *= lacunarity;
            amplitude *= gain;
        }
        
        return y;
    }
    
    getCornerPoint(centerX, centerY, radius, startAngle, arcLength, progress) {
        const angle = startAngle + progress * arcLength;
        return {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    }
    
    getRoundedRectPoint(t, left, top, width, height, radius) {
        const straightWidth = width - 2 * radius;
        const straightHeight = height - 2 * radius;
        const cornerArc = (Math.PI * radius) / 2;
        const totalPerimeter = 2 * straightWidth + 2 * straightHeight + 4 * cornerArc;
        const distance = t * totalPerimeter;
        
        let accumulated = 0;
        
        if (distance <= accumulated + straightWidth) {
            const progress = (distance - accumulated) / straightWidth;
            return { x: left + radius + progress * straightWidth, y: top };
        }
        accumulated += straightWidth;
        
        if (distance <= accumulated + cornerArc) {
            const progress = (distance - accumulated) / cornerArc;
            return this.getCornerPoint(left + width - radius, top + radius, radius, -Math.PI / 2, Math.PI / 2, progress);
        }
        accumulated += cornerArc;
        
        if (distance <= accumulated + straightHeight) {
            const progress = (distance - accumulated) / straightHeight;
            return { x: left + width, y: top + radius + progress * straightHeight };
        }
        accumulated += straightHeight;
        
        if (distance <= accumulated + cornerArc) {
            const progress = (distance - accumulated) / cornerArc;
            return this.getCornerPoint(left + width - radius, top + height - radius, radius, 0, Math.PI / 2, progress);
        }
        accumulated += cornerArc;
        
        if (distance <= accumulated + straightWidth) {
            const progress = (distance - accumulated) / straightWidth;
            return { x: left + width - radius - progress * straightWidth, y: top + height };
        }
        accumulated += straightWidth;
        
        if (distance <= accumulated + cornerArc) {
            const progress = (distance - accumulated) / cornerArc;
            return this.getCornerPoint(left + radius, top + height - radius, radius, Math.PI / 2, Math.PI / 2, progress);
        }
        accumulated += cornerArc;
        
        if (distance <= accumulated + straightHeight) {
            const progress = (distance - accumulated) / straightHeight;
            return { x: left, y: top + height - radius - progress * straightHeight };
        }
        accumulated += straightHeight;
        
        const progress = (distance - accumulated) / cornerArc;
        return this.getCornerPoint(left + radius, top + radius, radius, Math.PI, Math.PI / 2, progress);
    }
    
    updateSize() {
        const rect = this.container.getBoundingClientRect();
        const width = rect.width + this.borderOffset * 2;
        const height = rect.height + this.borderOffset * 2;
        
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = width * dpr;
        this.canvas.height = height * dpr;
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(dpr, dpr);
        
        this.c_width = width;
        this.c_height = height;
    }
    
    animate(currentTime) {
        if (!this.canvas || !this.ctx) return;
        
        const deltaTime = (currentTime - this.lastFrameTime) / 1000;
        this.time += deltaTime * this.speed;
        this.lastFrameTime = currentTime;
        
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.scale(dpr, dpr);
        
        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = 1;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        const scale = this.displacement;
        const left = this.borderOffset;
        const top = this.borderOffset;
        const borderWidth = this.c_width - 2 * this.borderOffset;
        const borderHeight = this.c_height - 2 * this.borderOffset;
        const maxRadius = Math.min(borderWidth, borderHeight) / 2;
        const radius = Math.min(this.borderRadius, maxRadius);
        
        const approximatePerimeter = 2 * (borderWidth + borderHeight) + 2 * Math.PI * radius;
        const sampleCount = Math.floor(approximatePerimeter / 2);
        
        this.ctx.beginPath();
        
        for (let i = 0; i <= sampleCount; i++) {
            const progress = i / sampleCount;
            
            const point = this.getRoundedRectPoint(progress, left, top, borderWidth, borderHeight, radius);
            
            const xNoise = this.octavedNoise(
                progress * 8,
                this.octaves,
                this.lacunarity,
                this.gain,
                this.amplitude,
                this.frequency,
                this.time,
                0,
                this.baseFlatness
            );
            
            const yNoise = this.octavedNoise(
                progress * 8,
                this.octaves,
                this.lacunarity,
                this.gain,
                this.amplitude,
                this.frequency,
                this.time,
                1,
                this.baseFlatness
            );
            
            const displacedX = point.x + xNoise * scale;
            const displacedY = point.y + yNoise * scale;
            
            if (i === 0) {
                this.ctx.moveTo(displacedX, displacedY);
            } else {
                this.ctx.lineTo(displacedX, displacedY);
            }
        }
        
        this.ctx.closePath();
        this.ctx.stroke();
        
        this.animationId = requestAnimationFrame(this.animate);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.electric-border').forEach(el => new ElectricBorder(el));
});
