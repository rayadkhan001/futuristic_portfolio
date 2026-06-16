/* ==========================================================================
   FUTURISTIC PERSONAL PORTFOLIO INTERACTION ENGINE
   Developer: Rayad Hassin Khan
   Features: Web Audio Synth, Canvas Particle Simulation, Scroll Interactions
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. AUDIO SYNTHESIS ENGINE (Web Audio API)
// --------------------------------------------------------------------------
const AudioSynth = {
    ctx: null,
    isInitialized: false,

    init() {
        if (this.isInitialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.isInitialized = true;
            console.log("Audio Engine Ready.");
        } catch (e) {
            console.warn("Web Audio API not supported in this browser.", e);
        }
    },

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    playClick() {
        this.resume();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'sine';
        // Quick frequency decay for mechanical snap
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.08);

        gainNode.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    },

    playHover() {
        this.resume();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'triangle';
        // Soft frequency sweep upward
        osc.frequency.setValueAtTime(300, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.12);

        gainNode.gain.setValueAtTime(0.04, this.ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.12);
    },

    playTyping() {
        this.resume();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'sine';
        // Randomize pitch slightly for organic typing feel
        const pitch = 300 + Math.random() * 400;
        osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.04);

        gainNode.gain.setValueAtTime(0.06, this.ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.04);
    },

    playStabilize() {
        this.resume();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.25);

        gainNode.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.25);
    },

    playSuccess() {
        this.resume();
        if (!this.ctx) return;

        const time = this.ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C major cyber chord
        
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time + idx * 0.08);

            gainNode.gain.setValueAtTime(0.0, time + idx * 0.08);
            gainNode.gain.linearRampToValueAtTime(0.08, time + idx * 0.08 + 0.04);
            gainNode.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.08 + 0.5);

            osc.connect(gainNode);
            gainNode.connect(this.ctx.destination);

            osc.start(time + idx * 0.08);
            osc.stop(time + idx * 0.08 + 0.5);
        });
    }
};

// --------------------------------------------------------------------------
// 2. BACKGROUND CANVAS PARTICLE SYSTEM
// --------------------------------------------------------------------------
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById("bg-canvas");
        this.ctx = this.canvas.getContext("2d");
        this.particles = [];
        this.maxParticles = 80;
        this.mouse = { x: null, y: null, radius: 150 };

        this.init();
        this.bindEvents();
        this.animate();
    }

    init() {
        this.resizeCanvas();
        this.particles = [];
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push(this.createParticle());
        }
    }

    createParticle() {
        const isEmbers = Math.random() > 0.45; // 45% warm embers, 55% white/blue dust
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height + this.canvas.height, // Spawn low
            size: isEmbers ? Math.random() * 3 + 1.5 : Math.random() * 1.5 + 0.5,
            speedX: Math.random() * 0.8 - 0.4,
            speedY: isEmbers ? -(Math.random() * 1.2 + 0.4) : -(Math.random() * 0.6 + 0.2),
            opacity: Math.random() * 0.6 + 0.25,
            color: isEmbers ? 
                `rgba(${240 + Math.floor(Math.random()*15)}, ${100 + Math.floor(Math.random()*60)}, 0, ` : 
                `rgba(${100 + Math.floor(Math.random()*50)}, 220, 255, `,
            type: isEmbers ? 'ember' : 'dust',
            sway: Math.random() * 5,
            swaySpeed: Math.random() * 0.02 + 0.005
        };
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    bindEvents() {
        window.addEventListener("resize", () => this.resizeCanvas());
        window.addEventListener("mousemove", (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        window.addEventListener("mouseleave", () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach((p, idx) => {
            // Update positions
            p.y += p.speedY;
            p.sway += p.swaySpeed;
            p.x += p.speedX + Math.sin(p.sway) * 0.25;

            // Mouse interaction (repelling dust, atmospheric wake)
            if (this.mouse.x !== null && this.mouse.y !== null && p.type === 'dust') {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const distance = Math.hypot(dx, dy);

                if (distance < this.mouse.radius) {
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    p.x += (dx / distance) * force * 2.5;
                    p.y += (dy / distance) * force * 2.5;
                }
            }

            // Wrap margins
            if (p.y < -20 || p.x < -20 || p.x > this.canvas.width + 20) {
                this.particles[idx] = this.createParticle();
                this.particles[idx].y = this.canvas.height + 10;
            }

            // Draw
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color + p.opacity + ')';
            
            // Add slight outer shadow glow to embers
            if (p.type === 'ember') {
                this.ctx.shadowBlur = 8;
                this.ctx.shadowColor = 'rgba(255, 120, 0, 0.4)';
            } else {
                this.ctx.shadowBlur = 0;
            }

            this.ctx.fill();
        });

        // Clear shadow settings for efficiency
        this.ctx.shadowBlur = 0;

        requestAnimationFrame(() => this.animate());
    }
}

// --------------------------------------------------------------------------
// 3. CORE NAVIGATION & MENU TOGGLE
// --------------------------------------------------------------------------
function setupNavigation() {
    const menuToggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    const navItems = document.querySelectorAll(".nav-item, .mobile-nav-item");

    menuToggle.addEventListener("click", () => {
        menuToggle.classList.toggle("open");
        mobileNav.classList.toggle("open");
        AudioSynth.playClick();
    });

    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const targetId = item.getAttribute("href");
            const targetSec = document.querySelector(targetId);
            
            // Close mobile menu if open
            menuToggle.classList.remove("open");
            mobileNav.classList.remove("open");
            
            AudioSynth.playClick();

            if (targetSec) {
                window.scrollTo({
                    top: targetSec.offsetTop - 70,
                    behavior: "smooth"
                });
            }
        });

        item.addEventListener("mouseenter", () => AudioSynth.playHover());
    });
}

// --------------------------------------------------------------------------
// 4. SCROLL HOOKS (SCROLL REVEAL & SPECS ANIMATOR)
// --------------------------------------------------------------------------
let skillBarsAnimated = false;

function setupScrollReveal() {
    const sections = document.querySelectorAll(".section-container");
    const navItems = document.querySelectorAll(".nav-item");
    const skillSection = document.getElementById("skills");
    const timelineBeam = document.getElementById("timeline-beam");
    const timelineNodes = document.querySelectorAll(".timeline-node");
    const timelineWrapper = document.querySelector(".timeline-wrapper");

    window.addEventListener("scroll", () => {
        const scrollPos = window.scrollY + window.innerHeight * 0.35;
        const currentScrollY = window.scrollY;

        // 1. Reveal sections on scroll
        sections.forEach(sec => {
            const secTop = sec.offsetTop;
            const secHeight = sec.offsetHeight;

            if (currentScrollY >= secTop - window.innerHeight * 0.6) {
                sec.classList.add("active");
            }

            // Update active navbar item
            if (currentScrollY >= secTop - 100 && currentScrollY < secTop + secHeight - 100) {
                const secId = sec.getAttribute("id");
                navItems.forEach(nav => {
                    nav.classList.remove("active");
                    if (nav.getAttribute("data-sec") === secId) {
                        nav.classList.add("active");
                    }
                });
            }
        });

        // 2. Animate Skill Bars when scrolling in
        if (skillSection && !skillBarsAnimated) {
            const rect = skillSection.getBoundingClientRect();
            if (rect.top <= window.innerHeight * 0.75) {
                animateSkillBars();
                skillBarsAnimated = true;
            }
        }

        // 3. Dynamic Timeline Progress Beam
        if (timelineWrapper && timelineBeam) {
            const wrapperRect = timelineWrapper.getBoundingClientRect();
            const wrapperHeight = timelineWrapper.offsetHeight;
            const triggerOffset = window.innerHeight * 0.6;
            
            // If timeline is in view
            if (wrapperRect.top < triggerOffset) {
                let progress = ((triggerOffset - wrapperRect.top) / wrapperHeight) * 100;
                progress = Math.max(0, Math.min(100, progress));
                timelineBeam.style.height = `${progress}%`;

                // Activate timeline nodes
                timelineNodes.forEach(node => {
                    const nodeRect = node.getBoundingClientRect();
                    if (nodeRect.top < triggerOffset) {
                        node.classList.add("active");
                    } else {
                        node.classList.remove("active");
                    }
                });
            }
        }
    });
}

function animateSkillBars() {
    const bars = document.querySelectorAll(".skill-bar");
    bars.forEach(bar => {
        const targetWidth = bar.getAttribute("data-width");
        bar.style.width = targetWidth;
    });
}

// --------------------------------------------------------------------------
// 5. PROJECT FILTERING
// --------------------------------------------------------------------------
function setupProjectFilter() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            AudioSynth.playClick();

            const category = btn.getAttribute("data-filter");

            projectCards.forEach(card => {
                const cardCat = card.getAttribute("data-category");
                
                if (category === "all" || cardCat === category) {
                    card.style.display = "flex";
                    setTimeout(() => {
                        card.style.opacity = "1";
                        card.style.transform = "scale(1)";
                    }, 50);
                } else {
                    card.style.opacity = "0";
                    card.style.transform = "scale(0.9)";
                    setTimeout(() => {
                        card.style.display = "none";
                    }, 300);
                }
            });
        });
        btn.addEventListener("mouseenter", () => AudioSynth.playHover());
    });

    // Add sound effects to project cards hover & click links
    projectCards.forEach(card => {
        card.addEventListener("mouseenter", () => AudioSynth.playHover());
        const links = card.querySelectorAll(".hud-link");
        links.forEach(l => {
            l.addEventListener("click", () => AudioSynth.playClick());
            l.addEventListener("mouseenter", (e) => {
                e.stopPropagation(); // Avoid triggering card hover again
                AudioSynth.playHover();
            });
        });
    });
}

// --------------------------------------------------------------------------
// 6. CONTACT TERMINAL LOGS, INPUT CLICKS, & SUBMISSION
// --------------------------------------------------------------------------
function setupContactTerminal() {
    const form = document.getElementById("secure-contact-form");
    const overlay = document.getElementById("form-overlay");
    const overlayText = document.getElementById("overlay-status-text");
    const inputs = form.querySelectorAll("input, textarea");
    const terminalTime = document.getElementById("terminal-time");
    const pingTime = document.getElementById("ping-time");

    // Dynamic Terminal Time
    setInterval(() => {
        const now = new Date();
        terminalTime.textContent = now.toTimeString().split(' ')[0];
    }, 1000);

    // Randomize ping time slightly to look organic
    setInterval(() => {
        const ms = 18 + Math.floor(Math.random() * 10);
        pingTime.textContent = `${ms}ms`;
    }, 4000);

    // Click & Keyboard noises
    inputs.forEach(input => {
        input.addEventListener("keydown", () => AudioSynth.playTyping());
        input.addEventListener("focus", () => AudioSynth.playHover());
    });

    // Form Submission Protocol
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        AudioSynth.playClick();
        
        // Show status loading overlay
        overlay.classList.remove("hidden");
        overlayText.textContent = "ESTABLISHING SECURE GATEWAY...";

        const steps = [
            { text: "RESOLVING HOST...", delay: 800 },
            { text: "TRANSMITTING DATA PACKETS (2.4KB)...", delay: 1600 },
            { text: "TRANSMISSION LOCKED AND SUCCESSFUL.", delay: 2400 }
        ];

        steps.forEach((step, index) => {
            setTimeout(() => {
                overlayText.textContent = step.text;
                if (index === steps.length - 1) {
                    // Success triggers sound and clear inputs
                    AudioSynth.playSuccess();
                    
                    // Show a message in a popover or inline
                    setTimeout(() => {
                        overlay.classList.add("hidden");
                        form.reset();
                        alert("Transmission Complete. Code 200: Secure message decrypted and archived on remote host.");
                    }, 1200);
                }
            }, step.delay);
        });
    });

    // Hover sounds for direct contacts and submit button
    const submitBtn = document.getElementById("submit-btn");
    submitBtn.addEventListener("mouseenter", () => AudioSynth.playHover());
    
    const links = document.querySelectorAll(".direct-channels a, .footer-socials a");
    links.forEach(l => {
        l.addEventListener("mouseenter", () => AudioSynth.playHover());
        l.addEventListener("click", () => AudioSynth.playClick());
    });
}

// --------------------------------------------------------------------------
// 7. INITIALIZE ENGINE
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // Canvas Particles init
    new ParticleSystem();

    // Setup Navigation, Scroll animations, Filters, Contacts
    setupNavigation();
    setupScrollReveal();
    setupProjectFilter();
    setupContactTerminal();

    // Hover sounds for Hero buttons
    const heroBtns = document.querySelectorAll(".hero-actions .hud-button");
    heroBtns.forEach(btn => {
        btn.addEventListener("mouseenter", () => AudioSynth.playHover());
        btn.addEventListener("click", () => AudioSynth.playClick());
    });

    // Initialize Web Audio on first body click/touch to bypass policies
    document.body.addEventListener("click", () => {
        AudioSynth.init();
    }, { once: true });
});
