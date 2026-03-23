/**
 * cursor.js - Technical Square Cursor for Cyber Drive
 */

document.addEventListener('DOMContentLoaded', () => {
    if (window.innerWidth <= 768) return;

    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    const magnetics = document.querySelectorAll('.aesthetic-button, .nav-links a, .project-card');

    const config = {
        blue: '#5b8fb9',
        cream: '#f1eace',
        red: '#d9534f',
        lerpAmount: 0.2
    };

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
        dot.style.backgroundColor = config.blue;
        dot.style.borderRadius = '50%';
        dot.style.width = '6px';
        dot.style.height = '6px';
    });

    const lerp = (start, end, amt) => (1 - amt) * start + amt * end;

    function renderRing() {
        ringX = lerp(ringX, mouseX, config.lerpAmount);
        ringY = lerp(ringY, mouseY, config.lerpAmount);

        ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
        ring.style.borderRadius = '50%';
        ring.style.borderColor = config.blue;
        ring.style.width = '30px';
        ring.style.height = '30px';
        ring.style.borderWidth = '1px';

        requestAnimationFrame(renderRing);
    }
    requestAnimationFrame(renderRing);

    magnetics.forEach(el => {
        el.addEventListener('mouseenter', () => {
            ring.style.width = '50px';
            ring.style.height = '50px';
            ring.style.borderColor = config.red;
            dot.style.backgroundColor = config.red;
        });

        el.addEventListener('mouseleave', () => {
            ring.style.width = '30px';
            ring.style.height = '30px';
            ring.style.borderColor = config.blue;
            dot.style.backgroundColor = config.blue;
        });
    });

    window.addEventListener('mousedown', () => {
        ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%) scale(0.7)`;
    });
    window.addEventListener('mouseup', () => {
        ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%) scale(1)`;
    });
});
