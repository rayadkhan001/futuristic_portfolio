/* ==========================================================================
   CYBERNETIC GRID DECRYPTION GAME
   Developer: Rayad Hassin Khan
   Features: Canvas Physics, Click Detection, Visual Splash, Cinematic Transitions
   ========================================================================== */

(function() {
    const gameContainer = document.getElementById("game-container");
    const portfolioContainer = document.getElementById("portfolio-container");
    const gameCanvas = document.getElementById("game-canvas");
    const ctx = gameCanvas.getContext("2d");
    
    const skipBtn = document.getElementById("skip-btn");
    const firewallStatus = document.getElementById("firewall-status");
    const progressPercentage = document.getElementById("progress-percentage");
    const progressFill = document.getElementById("progress-fill");

    let nodes = [];
    let sparkles = [];
    const nodeCount = 5;
    let stabilizedCount = 0;
    let gameActive = true;

    // --------------------------------------------------------------------------
    // 1. UTILITIES & MATH
    // --------------------------------------------------------------------------
    function drawHexagon(ctx, x, y, size) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            ctx.lineTo(x + size * Math.cos(angle), y + size * Math.sin(angle));
        }
        ctx.closePath();
    }

    function createSparkles(x, y, color) {
        for (let i = 0; i < 15; i++) {
            sparkles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                size: Math.random() * 2 + 1,
                opacity: 1,
                decay: Math.random() * 0.02 + 0.015,
                color: color
            });
        }
    }

    // --------------------------------------------------------------------------
    // 2. SETUP & RESIZE
    // --------------------------------------------------------------------------
    function resizeCanvas() {
        const rect = gameCanvas.parentElement.getBoundingClientRect();
        gameCanvas.width = rect.width;
        gameCanvas.height = rect.height;
    }

    function initGame() {
        resizeCanvas();
        nodes = [];
        sparkles = [];
        stabilizedCount = 0;
        gameActive = true;

        // Reset progress bar elements
        progressFill.style.width = "0%";
        progressPercentage.textContent = "0%";
        firewallStatus.textContent = "COMPROMISED (LOCKED)";
        firewallStatus.className = "alert-text";

        // Spawn drifting unstable nodes
        for (let i = 0; i < nodeCount; i++) {
            const size = 18;
            nodes.push({
                x: Math.random() * (gameCanvas.width - 60) + 30,
                y: Math.random() * (gameCanvas.height - 60) + 30,
                size: size,
                vx: (Math.random() - 0.5) * 2.5,
                vy: (Math.random() - 0.5) * 2.5,
                isStabilized: false,
                pulse: Math.random() * Math.PI,
                dockIndex: null
            });
        }
    }

    // --------------------------------------------------------------------------
    // 3. COLLISION PHYSICS & RENDERING
    // --------------------------------------------------------------------------
    function updateAndRender() {
        if (!gameActive) return;

        ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

        // Update & Render Nodes
        nodes.forEach((node, idx) => {
            node.pulse += 0.04;

            if (!node.isStabilized) {
                // Drifting physics
                node.x += node.vx;
                node.y += node.vy;

                // Wall bounce boundaries
                if (node.x <= node.size || node.x >= gameCanvas.width - node.size) {
                    node.vx *= -1;
                    node.x = node.x <= node.size ? node.size : gameCanvas.width - node.size;
                }
                if (node.y <= node.size || node.y >= gameCanvas.height - node.size) {
                    node.vy *= -1;
                    node.y = node.y <= node.size ? node.size : gameCanvas.height - node.size;
                }

                // Render Unstable core (Pulse Amber/Orange)
                const glow = Math.sin(node.pulse) * 12 + 10;
                ctx.shadowBlur = glow;
                ctx.shadowColor = "rgba(255, 119, 0, 0.7)";
                ctx.strokeStyle = "rgba(255, 119, 0, 0.9)";
                ctx.lineWidth = 2;
                drawHexagon(ctx, node.x, node.y, node.size);
                ctx.stroke();

                // Inner core
                ctx.fillStyle = `rgba(255, 170, 0, ${0.3 + Math.sin(node.pulse) * 0.25})`;
                drawHexagon(ctx, node.x, node.y, node.size - 6);
                ctx.fill();
            } else {
                // Stabilized core (Locked at Bottom Dock)
                const dockWidth = 40;
                const totalDockWidth = nodeCount * dockWidth + (nodeCount - 1) * 15;
                const startX = (gameCanvas.width - totalDockWidth) / 2;
                const targetX = startX + node.dockIndex * (dockWidth + 15) + dockWidth / 2;
                const targetY = gameCanvas.height - 25;

                // Interpolate position to dock point
                node.x += (targetX - node.x) * 0.1;
                node.y += (targetY - node.y) * 0.1;

                // Render Stabilized core (Glowing Cyan)
                ctx.shadowBlur = 10;
                ctx.shadowColor = "rgba(0, 240, 255, 0.6)";
                ctx.fillStyle = "rgba(0, 240, 255, 0.7)";
                drawHexagon(ctx, node.x, node.y, node.size - 2);
                ctx.fill();
                
                ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
                ctx.lineWidth = 1;
                drawHexagon(ctx, node.x, node.y, node.size - 2);
                ctx.stroke();
            }
        });

        // Clear shadow config for sparkles
        ctx.shadowBlur = 0;

        // Render Sparkles
        sparkles.forEach((spark, idx) => {
            spark.x += spark.vx;
            spark.y += spark.vy;
            spark.opacity -= spark.decay;

            if (spark.opacity <= 0) {
                sparkles.splice(idx, 1);
            } else {
                ctx.beginPath();
                ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
                ctx.fillStyle = spark.color.replace(')', `, ${spark.opacity})`);
                ctx.fill();
            }
        });

        requestAnimationFrame(updateAndRender);
    }

    // --------------------------------------------------------------------------
    // 4. CLICK DETECTION & STABILIZATION
    // --------------------------------------------------------------------------
    gameCanvas.addEventListener("click", (e) => {
        if (!gameActive) return;

        // Initialize AudioSynth on first click if needed
        if (typeof AudioSynth !== 'undefined') {
            AudioSynth.init();
        }

        const rect = gameCanvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            if (node.isStabilized) continue;

            const dist = Math.hypot(mouseX - node.x, mouseY - node.y);
            
            // Hitbox slightly larger than drawing size for usability
            if (dist <= node.size + 12) {
                node.isStabilized = true;
                node.dockIndex = stabilizedCount;
                stabilizedCount++;

                // Visual splash burst
                createSparkles(node.x, node.y, "rgba(0, 240, 255, 1)");
                createSparkles(node.x, node.y, "rgba(255, 183, 0, 1)");

                // Play Audio Synthesizer node hit
                if (typeof AudioSynth !== 'undefined') {
                    AudioSynth.playStabilize();
                }

                // Update percentage displays
                const progress = Math.round((stabilizedCount / nodeCount) * 100);
                progressPercentage.textContent = `${progress}%`;
                progressFill.style.width = `${progress}%`;

                // Check Victory
                if (stabilizedCount === nodeCount) {
                    gameWinProtocol();
                }
                break;
            }
        }
    });

    // --------------------------------------------------------------------------
    // 5. UNLOCK PROTOCOL & OVERLAYS
    // --------------------------------------------------------------------------
    function gameWinProtocol() {
        firewallStatus.textContent = "DECRYPTED (ACCESS GRANTED)";
        firewallStatus.className = "text-glow-cyan";
        
        if (typeof AudioSynth !== 'undefined') {
            AudioSynth.playSuccess();
        }

        setTimeout(() => {
            unlockPortfolio();
        }, 1200);
    }

    function unlockPortfolio() {
        gameActive = false;
        
        // Audio sweep
        if (typeof AudioSynth !== 'undefined') {
            AudioSynth.playClick();
        }

        // Dissolve transition
        gameContainer.style.opacity = "0";
        setTimeout(() => {
            gameContainer.style.display = "none";
            portfolioContainer.classList.remove("hidden");
            
            // Trigger window resize event to force canvas update
            window.dispatchEvent(new Event("resize"));
            
            // Initialize main portfolio timeline reveal animations
            window.scrollTo(0, 0);
            document.getElementById("hero").classList.add("active");
        }, 1000);
    }

    // Connect Skip Bypass action
    skipBtn.addEventListener("click", () => {
        unlockPortfolio();
    });

    // --------------------------------------------------------------------------
    // 6. INIT RUNS
    // --------------------------------------------------------------------------
    window.addEventListener("load", () => {
        initGame();
        updateAndRender();
    });

    // Re-adjust game canvas on resize
    window.addEventListener("resize", () => {
        if (gameActive) {
            resizeCanvas();
        }
    });
})();
