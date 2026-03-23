/**
 * main.js - Core logic for Cyber Drive Aesthetic
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Loader Removal ---
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                initReveal(); // only start revealing after load
                startTyping();
            }, 600);
        }
    }, 1800);

    // --- 2. Scroll Progress Bar ---
    const scrollProgress = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        scrollProgress.style.width = `${scrollPercent}%`;
    });

    // --- 3. Intersection Observer for Reveals ---
    const reveals = document.querySelectorAll('.reveal');

    function initReveal() {
        const revealOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -80px 0px"
        };

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');

                    // Animate skill bars if present
                    const bars = entry.target.querySelectorAll('.progress-fill');
                    bars.forEach(bar => {
                        const width = bar.getAttribute('data-width');
                        bar.style.width = width;
                    });

                    // Animate percentage counters
                    const pctTexts = entry.target.querySelectorAll('.pct');
                    pctTexts.forEach(pct => {
                        const val = parseInt(pct.getAttribute('data-val'));
                        let current = 0;
                        const duration = 1000; // 1s
                        const start = performance.now();

                        function update(now) {
                            const elapsed = now - start;
                            const progress = Math.min(elapsed / duration, 1);
                            const easeOutQuad = t => t * (2 - t);
                            current = easeOutQuad(progress) * val;

                            pct.innerText = Math.round(current) + "%";

                            if (progress < 1) {
                                requestAnimationFrame(update);
                            } else {
                                pct.innerText = val + "%";
                            }
                        }
                        requestAnimationFrame(update);
                        pct.classList.remove('pct');
                    });

                    observer.unobserve(entry.target);
                }
            });
        }, revealOptions);

        reveals.forEach(reveal => {
            revealObserver.observe(reveal);
        });
    }

    // --- 4. Typewriter Effect ---
    const phrases = [
        "DRIVE BEYOND THE HORIZON.",
        "SYSTEM_STATUS: OPTIMAL.",
        "MAPPING THE DIGITAL VOID.",
        "PRECISION_CORE_ENGAGED."
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typeSpeed = 70;
    const deleteSpeed = 40;
    const holdTime = 2500;
    const typeElement = document.getElementById('typewriter');

    function startTyping() {
        if (!typeElement) return;

        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            typeElement.innerText = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typeElement.innerText = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? deleteSpeed : typeSpeed;

        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = holdTime;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = 500;
        }

        setTimeout(startTyping, speed);
    }

    // --- 5. Form Submission Simulation ---
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const btn = contactForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = "Processing Connection...";
            btn.disabled = true;

            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;
                formStatus.innerHTML = "<span class='status-success'>[MESSAGE SENT] Thank you for reaching out.</span>";
                contactForm.reset();

                setTimeout(() => {
                    formStatus.innerHTML = "";
                }, 6000);
            }, 2000);
        });
    }
});

// --- 6. Modal Logic (Global) ---
const projectData = {
    proj1: {
        title: "DASHBOARD_V1",
        tag: "CORE_ARCH // 2026",
        desc: "A high-density technical interface for real-time monitoring of decentralized assets. Optimized for low-latency data feedback and high-contrast visibility in low-light environments.",
        tech: ["R_01", "STIPL_JS", "M0TION_L"],
        status: "ACTIVE_PROCESS"
    },
    proj2: {
        title: "SYSTEM_SYSTEMS",
        tag: "UIX_PHYSICS // 2025",
        desc: "Interactive physics-based motion system utilizing GLSL fragments for pixel-perfect fluid transitions. Explores the boundary between retro-dithering and modern smoothness.",
        tech: ["GLSL", "CANVAS_L", "CORE_GL"],
        status: "LAB_EXPERIMENTAL"
    },
    proj3: {
        title: "COMMAND_LOG",
        tag: "SYS_INTERFACE // 2024",
        desc: "Brutalist internal command console for encrypted asset management. Features modular technical frames and custom monochrome iconography.",
        tech: ["TS_09", "D3_CORE", "N0DE_SYS"],
        status: "V2_MIGRATION"
    }
};

function openModal(projectId) {
    const modal = document.getElementById('project-modal');
    const modalBody = document.getElementById('modal-body');
    const data = projectData[projectId];

    if (!data) return;

    let techTags = data.tech.map(t => `<span class="tech-tag">${t}</span>`).join("");

    let content = `
        <div class="tech-frame" style="border: none; padding: 0;">
            <h3 class="accent-blue pixel-text" style="font-size: 1rem; margin-bottom: 10px;">${data.title}</h3>
            <p class="text-dim" style="font-size: 0.7rem; margin-bottom: 20px;">[ ${data.tag} ]</p>
            
            <p style="line-height: 1.6; margin-bottom: 25px; font-size: 0.9rem;">${data.desc}</p>
            
            <div class="tech-stack" style="margin-bottom: 30px;">
                ${techTags}
            </div>
            
            <p class="accent-red pixel-text" style="font-size: 0.6rem;">STATUS: ${data.status}_</p>
        </div>
    `;

    modalBody.innerHTML = content;
    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('project-modal').classList.remove('active');
}
