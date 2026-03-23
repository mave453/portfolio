/**
 * ShinyText.js
 * Vanilla JS implementation of the React-Bits ShinyText component.
 * Animates a linear gradient sweep across text elements.
 */

class ShinyText {
    constructor(element) {
        this.element = element;
        this.disabled = element.dataset.disabled === 'true';
        this.speed = parseFloat(element.dataset.speed) || 2;
        this.color = element.dataset.color || '#635a5a';
        this.shineColor = element.dataset.shineColor || '#ffffff';
        this.spread = parseInt(element.dataset.spread) || 120;
        this.yoyo = element.dataset.yoyo === 'true';
        this.pauseOnHover = element.dataset.pauseOnHover === 'true';
        this.direction = element.dataset.direction === 'right' ? -1 : 1;
        this.delay = parseFloat(element.dataset.delay) || 0;

        this.isPaused = false;
        this.elapsed = 0;
        this.lastTime = null;
        this.progress = 0;

        this.animationDuration = this.speed * 1000;
        this.delayDuration = this.delay * 1000;

        this.init();
    }

    init() {
        // Apply initial gradient style
        this.element.style.backgroundImage = `linear-gradient(${this.spread}deg, ${this.color} 0%, ${this.color} 35%, ${this.shineColor} 50%, ${this.color} 65%, ${this.color} 100%)`;
        this.element.style.backgroundSize = '200% auto';
        this.element.style.webkitBackgroundClip = 'text';
        this.element.style.backgroundClip = 'text';
        this.element.style.webkitTextFillColor = 'transparent';

        if (this.pauseOnHover) {
            this.element.addEventListener('mouseenter', () => this.isPaused = true);
            this.element.addEventListener('mouseleave', () => this.isPaused = false);
        }

        requestAnimationFrame((time) => this.animate(time));
    }

    animate(time) {
        if (this.disabled) {
            this.element.style.backgroundPosition = '50% center';
            return;
        }

        if (this.lastTime === null) {
            this.lastTime = time;
            requestAnimationFrame((t) => this.animate(t));
            return;
        }

        const deltaTime = time - this.lastTime;
        this.lastTime = time;

        if (!this.isPaused) {
            this.elapsed += deltaTime;
        }

        let p = 0;
        const cycleDuration = this.animationDuration + this.delayDuration;

        if (this.yoyo) {
            const fullCycle = cycleDuration * 2;
            const cycleTime = this.elapsed % fullCycle;

            if (cycleTime < this.animationDuration) {
                const rawP = (cycleTime / this.animationDuration) * 100;
                p = this.direction === 1 ? rawP : 100 - rawP;
            } else if (cycleTime < cycleDuration) {
                p = this.direction === 1 ? 100 : 0;
            } else if (cycleTime < cycleDuration + this.animationDuration) {
                const reverseTime = cycleTime - cycleDuration;
                const rawP = 100 - (reverseTime / this.animationDuration) * 100;
                p = this.direction === 1 ? rawP : 100 - rawP;
            } else {
                p = this.direction === 1 ? 0 : 100;
            }
        } else {
            const cycleTime = this.elapsed % cycleDuration;
            if (cycleTime < this.animationDuration) {
                const rawP = (cycleTime / this.animationDuration) * 100;
                p = this.direction === 1 ? rawP : 100 - rawP;
            } else {
                p = this.direction === 1 ? 100 : 0;
            }
        }

        // backgroundPosition calculation: p=0 -> 150%, p=100 -> -50%
        const bgPos = 150 - p * 2;
        this.element.style.backgroundPosition = `${bgPos}% center`;

        requestAnimationFrame((t) => this.animate(t));
    }
}

// Global initialization function
window.initShinyText = (selector = '.shiny-text') => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => new ShinyText(el));
};
