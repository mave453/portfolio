/**
 * floating.js
 * Adds subtle randomness to floating elements for a premium, non-robotic feel.
 */

document.addEventListener('DOMContentLoaded', () => {
    const floatingElements = document.querySelectorAll('.floating-element');

    floatingElements.forEach((el, index) => {
        // Randomize animation duration slightly (between 3s and 7s)
        const randomDuration = 3 + Math.random() * 4;
        
        // Randomize animation delay (between -5s and 0s to avoid all starting at once)
        const randomDelay = Math.random() * -5;
        
        // Randomize the "intensity" by adjusting the CSS variable if supported or just randomness
        el.style.animationDuration = `${randomDuration.toFixed(2)}s`;
        el.style.animationDelay = `${randomDelay.toFixed(2)}s`;
        
        // Add a class for specific staggering if not using random numbers
        // el.classList.add(`float-${(index % 5) + 1}`);
    });

    console.log(`[FloatingSystem] Initialized ${floatingElements.length} floating elements.`);
});
