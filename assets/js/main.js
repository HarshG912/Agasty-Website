/**
 * Agasty Enterprises - Main Interactive Controller
 * Features: Background Particle Canvas, Motion Video Reels, Deflection Physics Simulator,
 * Project Estimator, Dynamic Spotlight, and Smooth UI Interactions.
 */

function initApp() {
    try { initParticleCanvas(); } catch (e) { console.warn('initParticleCanvas error:', e); }
    try { initDeflectionSimulator(); } catch (e) { console.warn('initDeflectionSimulator error:', e); }
    try { initProjectEstimator(); } catch (e) { console.warn('initProjectEstimator error:', e); }
    try { initSpotlight(); } catch (e) { console.warn('initSpotlight error:', e); }
    try { initMobileNav(); } catch (e) { console.warn('initMobileNav error:', e); }
    try { initFaqAccordion(); } catch (e) { console.warn('initFaqAccordion error:', e); }
    try { initStatsCounter(); } catch (e) { console.warn('initStatsCounter error:', e); }
    try { initEmbeddedFormModal(); } catch (e) { console.warn('initEmbeddedFormModal error:', e); }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

/* ----------------------------------------------------
   1. Interactive Neural Starfield / Particle Background
   ---------------------------------------------------- */
function initParticleCanvas() {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    const count = window.innerWidth < 768 ? 40 : 85;
    let mouse = { x: -1000, y: -1000 };

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 1.6 + 0.8;
            this.baseAlpha = Math.random() * 0.4 + 0.2;
            this.color = Math.random() > 0.6 ? '#60a5fa' : (Math.random() > 0.5 ? '#a855f7' : '#38bdf8');
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
            if (this.y < 0) this.y = height;
            if (this.y > height) this.y = 0;

            // Mouse proximity influence
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                const force = (120 - dist) / 120;
                this.x -= (dx / dist) * force * 1.5;
                this.y -= (dy / dist) * force * 1.5;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.baseAlpha;
            ctx.fill();
        }
    }

    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        // Draw connections between nearby particles
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = '#3b82f6';
                    ctx.globalAlpha = (1 - dist / 100) * 0.12;
                    ctx.lineWidth = 0.7;
                    ctx.stroke();
                }
            }
        }

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(animate);
    }
    animate();
}

/* ----------------------------------------------------
   2. Interactive OHE Mast Deflection & Photo Overlay Demo
   ---------------------------------------------------- */
function initDeflectionSimulator() {
    const canvas = document.getElementById('oheCanvas');
    const heightSlider = document.getElementById('mastHeightSlider');
    const angleSlider = document.getElementById('mastAngleSlider');
    const heightDisplay = document.getElementById('mastHeightDisplay');
    const angleDisplay = document.getElementById('mastAngleDisplay');
    const liveDeflectionValue = document.getElementById('liveDeflectionValue');
    const liveAngleValue = document.getElementById('liveAngleValue');
    const liveDirectionValue = document.getElementById('liveDirectionValue');
    const liveToggleBtn = document.getElementById('oheLiveToggle');

    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mastHeightM = heightSlider ? parseFloat(heightSlider.value) : 6.5;
    let baseTiltDeg = angleSlider ? parseFloat(angleSlider.value) : 0.45;
    let isDragging = false;
    let liveSimEnabled = true;
    let simTime = 0;

    let viewW = 720;
    let viewH = 360;

    function syncCanvasResolution() {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const targetW = Math.round(rect.width * dpr);
            const targetH = Math.round(rect.height * dpr);
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
            }
            viewW = rect.width;
            viewH = rect.height;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
    }

    syncCanvasResolution();
    window.addEventListener('resize', syncCanvasResolution);

    function updateReadouts(activeTiltDeg) {
        const absAngle = Math.abs(activeTiltDeg);
        // Exact formula from SensorDeflectionActivity & PhotoDeflectionActivity:
        // deflection (mm) = height (m) * 1000.0 * tan(radians(angle))
        const deflectionMm = (mastHeightM * 1000.0) * Math.tan((absAngle * Math.PI) / 180.0);

        if (heightDisplay) heightDisplay.textContent = `${mastHeightM.toFixed(1)} m`;
        if (angleDisplay) {
            const sign = activeTiltDeg > 0.005 ? '+' : '';
            angleDisplay.textContent = `${sign}${activeTiltDeg.toFixed(2)}°`;
        }
        if (liveDeflectionValue) liveDeflectionValue.textContent = `${deflectionMm.toFixed(2)} mm`;
        if (liveAngleValue) liveAngleValue.textContent = `${absAngle.toFixed(2)}°`;
        if (liveDirectionValue) {
            if (absAngle < 0.03) {
                liveDirectionValue.textContent = 'True Plumb (Vertical)';
                liveDirectionValue.className = 'text-xl font-black text-emerald-400';
            } else if (activeTiltDeg > 0) {
                liveDirectionValue.textContent = 'Track-Side Lean';
                liveDirectionValue.className = 'text-xl font-black text-amber-400';
            } else {
                liveDirectionValue.textContent = 'Field-Side Lean';
                liveDirectionValue.className = 'text-xl font-black text-cyan-400';
            }
        }
        return deflectionMm;
    }

    function updateTiltFromPointer(clientX) {
        const rect = canvas.getBoundingClientRect();
        const localX = clientX - rect.left;
        const baseX = rect.width * 0.36;
        const rawAngle = ((localX - baseX) / 90) * 2.5;
        baseTiltDeg = Math.max(-2.5, Math.min(2.5, Math.round(rawAngle * 20) / 20));
        if (angleSlider) angleSlider.value = baseTiltDeg.toFixed(2);
    }

    canvas.addEventListener('pointerdown', (e) => {
        isDragging = true;
        canvas.setPointerCapture(e.pointerId);
        updateTiltFromPointer(e.clientX);
    });
    canvas.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        updateTiltFromPointer(e.clientX);
    });
    canvas.addEventListener('pointerup', () => { isDragging = false; });
    canvas.addEventListener('pointercancel', () => { isDragging = false; });

    if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
            mastHeightM = parseFloat(e.target.value);
        });
    }

    if (angleSlider) {
        angleSlider.addEventListener('input', (e) => {
            baseTiltDeg = parseFloat(e.target.value);
        });
    }

    if (liveToggleBtn) {
        liveToggleBtn.addEventListener('click', () => {
            liveSimEnabled = !liveSimEnabled;
            if (liveSimEnabled) {
                liveToggleBtn.textContent = 'LIVE SIM: ON';
                liveToggleBtn.className = 'px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-semibold hover:bg-emerald-500/25 transition';
            } else {
                liveToggleBtn.textContent = 'LIVE SIM: PAUSED';
                liveToggleBtn.className = 'px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-mono font-semibold hover:bg-slate-700 transition';
            }
        });
    }

    function drawFrame() {
        syncCanvasResolution();
        simTime += 0.025;

        // Live dynamic wind / IMU micro-oscillation around user's selected angle
        const liveSway = (liveSimEnabled && !isDragging)
            ? Math.sin(simTime * 1.35) * 0.14 + Math.sin(simTime * 3.4) * 0.025
            : 0;
        const activeTiltDeg = Math.max(-2.5, Math.min(2.5, baseTiltDeg + liveSway));
        const deflectionMm = updateReadouts(activeTiltDeg);

        const w = viewW;
        const h = viewH;
        ctx.clearRect(0, 0, w, h);

        // True-to-scale engineering viewport: keeps 1:1 uniform scale (meters -> px)
        const railY = h - 46;
        const maxDisplayMeters = Math.max(8.2, mastHeightM + 1.4);
        const pxPerM = (railY - 40) / maxDisplayMeters;

        const baseX = Math.round(w * 0.36);
        const implantationM = 2.8; // Standard 2.80m railway OHE mast implantation
        const trackCenterX = baseX + implantationM * pxPerM;

        // Subtle radial ambient glow behind mast & track
        const bgGrad = ctx.createRadialGradient(baseX + implantationM * pxPerM * 0.5, railY - 120, 20, baseX + 60, railY - 120, 320);
        bgGrad.addColorStop(0, 'rgba(30, 58, 138, 0.16)');
        bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0)');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Engineering Grid (1m subdivisions when roomy, fixed 28px subtle grid)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.lineWidth = 1;
        const gridStep = Math.max(24, Math.min(36, pxPerM));
        for (let x = baseX % gridStep; x < w; x += gridStep) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, railY);
            ctx.stroke();
        }
        for (let y = railY; y > 0; y -= gridStep) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // Ballast & Rail Bed
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(0, railY, w, h - railY);

        // Ballast shoulder slope under track
        const sleeperW = 2.6 * pxPerM;
        ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
        ctx.beginPath();
        ctx.moveTo(trackCenterX - sleeperW * 0.72, railY);
        ctx.lineTo(trackCenterX - sleeperW * 0.56, railY - 7);
        ctx.lineTo(trackCenterX + sleeperW * 0.56, railY - 7);
        ctx.lineTo(trackCenterX + sleeperW * 0.72, railY);
        ctx.closePath();
        ctx.fill();

        // Rail Level Datum Line
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(20, railY);
        ctx.lineTo(w - 20, railY);
        ctx.stroke();

        // Broad Gauge Track (1.676 m gauge to exact scale)
        const halfGaugePx = (1.676 * pxPerM) / 2;
        ctx.fillStyle = '#475569';
        ctx.fillRect(trackCenterX - sleeperW / 2, railY - 10, sleeperW, 6); // concrete sleeper

        // Left & Right I-profile Rail Heads
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(trackCenterX - halfGaugePx - 3.5, railY - 19, 7, 9);
        ctx.fillRect(trackCenterX + halfGaugePx - 3.5, railY - 19, 7, 9);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(trackCenterX - halfGaugePx - 5, railY - 12, 10, 2);
        ctx.fillRect(trackCenterX + halfGaugePx - 5, railY - 12, 10, 2);

        // Track Centerline Reference (subtle dashed vertical)
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(trackCenterX, railY);
        ctx.lineTo(trackCenterX, railY - 6.6 * pxPerM);
        ctx.stroke();
        ctx.restore();

        // Concrete Foundation & Muffing Block at Mast Base
        const muffW = Math.max(24, 0.65 * pxPerM);
        const muffH = Math.max(12, 0.35 * pxPerM);
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(baseX - muffW / 2, railY - muffH, muffW, muffH + 4);
        ctx.strokeRect(baseX - muffW / 2, railY - muffH, muffW, muffH + 4);

        // Mast Height in pixels (true scale)
        const mastPxH = mastHeightM * pxPerM;
        const topRefY = railY - mastPxH;

        // Subtle visual exaggeration (4.5x) so 0.45°-2.5° tilts are visible while keeping proportions natural
        const visualRad = (activeTiltDeg * 4.5 * Math.PI) / 180.0;
        const topX = baseX + Math.sin(visualRad) * mastPxH;
        const topY = railY - Math.cos(visualRad) * mastPxH;

        // True Vertical GREEN dashed reference line (DrawingOverlayView.java #4CAF50)
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = '#4CAF50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(baseX, railY);
        ctx.lineTo(baseX, Math.max(18, topRefY - 18));
        ctx.stroke();
        ctx.restore();

        // Animated verticality laser scan dot along green reference line
        const scanProgress = (simTime * 0.42) % 1;
        const scanY = railY - scanProgress * mastPxH;
        ctx.fillStyle = 'rgba(76, 175, 80, 0.95)';
        ctx.beginPath();
        ctx.arc(baseX, scanY, 3, 0, Math.PI * 2);
        ctx.fill();

        // Steel OHE Mast Structure (proportional width ~0.26m)
        const mastVecX = (topX - baseX) / mastPxH;
        const mastVecY = (topY - railY) / mastPxH;
        const perpX = -mastVecY;
        const perpY = mastVecX;
        const halfBaseW = Math.max(5.5, 0.14 * pxPerM);
        const halfTopW = Math.max(4, 0.10 * pxPerM);
        const mastStartY = railY - muffH * 0.7;

        // Mast metallic web fill
        ctx.fillStyle = 'rgba(51, 65, 85, 0.55)';
        ctx.beginPath();
        ctx.moveTo(baseX - perpX * halfBaseW, mastStartY - perpY * halfBaseW);
        ctx.lineTo(topX - perpX * halfTopW, topY - perpY * halfTopW);
        ctx.lineTo(topX + perpX * halfTopW, topY + perpY * halfTopW);
        ctx.lineTo(baseX + perpX * halfBaseW, mastStartY + perpY * halfBaseW);
        ctx.closePath();
        ctx.fill();

        // Mast outer steel flanges
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(baseX - perpX * halfBaseW, mastStartY - perpY * halfBaseW);
        ctx.lineTo(topX - perpX * halfTopW, topY - perpY * halfTopW);
        ctx.moveTo(baseX + perpX * halfBaseW, mastStartY + perpY * halfBaseW);
        ctx.lineTo(topX + perpX * halfTopW, topY + perpY * halfTopW);
        ctx.stroke();

        // Proportional lattice cross-bars
        const rungs = Math.max(7, Math.round(mastHeightM * 1.4));
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < rungs; i++) {
            const t1 = i / rungs;
            const t2 = (i + 1) / rungs;
            const w1 = halfBaseW + (halfTopW - halfBaseW) * t1;
            const w2 = halfBaseW + (halfTopW - halfBaseW) * t2;
            const x1 = baseX + (topX - baseX) * t1;
            const y1 = mastStartY + (topY - mastStartY) * t1;
            const x2 = baseX + (topX - baseX) * t2;
            const y2 = mastStartY + (topY - mastStartY) * t2;
            ctx.beginPath();
            ctx.moveTo(x1 - perpX * w1, y1 - perpY * w1);
            ctx.lineTo(x2 + perpX * w2, y2 + perpY * w2);
            ctx.moveTo(x1 + perpX * w1, y1 + perpY * w1);
            ctx.lineTo(x2 - perpX * w2, y2 - perpY * w2);
            ctx.stroke();
        }

        // Authentic Cantilever Assembly (proportional to real 25kV OHE geometry)
        // Stay anchor near top (0.93 H), Bracket anchor at (0.71 H)
        const stayT = 0.93;
        const bracketT = 0.71;
        const stayAnchorX = baseX + (topX - baseX) * stayT + perpX * halfTopW;
        const stayAnchorY = railY + (topY - railY) * stayT;
        const bracketAnchorX = baseX + (topX - baseX) * bracketT + perpX * halfBaseW * 0.85;
        const bracketAnchorY = railY + (topY - railY) * bracketT;

        // Contact Wire at ~0.77 H (e.g., ~5.5m on 7.1m mast), Catenary at ~0.90 H
        const contactWireY = railY - Math.min(mastPxH * 0.80, 5.5 * pxPerM);
        const catenaryWireY = contactWireY - Math.min(mastPxH * 0.20, 1.3 * pxPerM);
        const tipX = trackCenterX + 0.35 * pxPerM;
        const tipY = catenaryWireY - 0.08 * pxPerM;

        // Top Stay Tube & Bracket Tube meeting cleanly at cantilever tip
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(stayAnchorX, stayAnchorY);
        ctx.lineTo(tipX, tipY);
        ctx.moveTo(bracketAnchorX, bracketAnchorY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Register Arm + Steady Arm supporting Contact Wire
        const regStartT = 0.55;
        const regStartX = bracketAnchorX + (tipX - bracketAnchorX) * regStartT;
        const regStartY = bracketAnchorY + (tipY - bracketAnchorY) * regStartT;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(regStartX, regStartY);
        ctx.lineTo(trackCenterX, contactWireY);
        ctx.stroke();

        // Vertical Dropper between Catenary & Contact Wire
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(trackCenterX, tipY + (catenaryWireY - tipY) * 0.3);
        ctx.lineTo(trackCenterX, contactWireY);
        ctx.stroke();

        // Mast Insulators (Stay & Bracket)
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1;
        const insLen = Math.max(10, 0.35 * pxPerM);
        ctx.fillRect(stayAnchorX + 6, stayAnchorY - 3, insLen, 6);
        ctx.strokeRect(stayAnchorX + 6, stayAnchorY - 3, insLen, 6);
        ctx.fillRect(bracketAnchorX + 6, bracketAnchorY - 5, insLen, 6);
        ctx.strokeRect(bracketAnchorX + 6, bracketAnchorY - 5, insLen, 6);

        // Catenary & Contact Wire End-View Nodes + Animated 25kV Pulse
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(trackCenterX, tipY + 2, 3, 0, Math.PI * 2);
        ctx.fill();

        const pulseR = 6 + Math.sin(simTime * 4.5) * 2.2;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.beginPath();
        ctx.arc(trackCenterX, contactWireY, pulseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(trackCenterX, contactWireY, 3.8, 0, Math.PI * 2);
        ctx.fill();

        // Solid RED Mast Centerline (DrawingOverlayView.java #F44336)
        ctx.strokeStyle = '#F44336';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(baseX, railY);
        ctx.lineTo(topX, topY);
        ctx.stroke();

        // Cyan Deflection Offset Line at Top
        if (Math.abs(topX - baseX) > 2) {
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(baseX, topY);
            ctx.lineTo(topX, topY);
            ctx.stroke();
        }

        // YELLOW Angle Arc at Base (DrawingOverlayView.java #FFFF00)
        if (Math.abs(activeTiltDeg) >= 0.04) {
            const arcRadius = Math.min(95, mastPxH * 0.42);
            const startAngle = -Math.PI / 2;
            const endAngle = startAngle + visualRad;
            ctx.strokeStyle = '#FFFF00';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(baseX, railY, arcRadius, Math.min(startAngle, endAngle), Math.max(startAngle, endAngle));
            ctx.stroke();

            ctx.font = 'bold 11px JetBrains Mono, monospace';
            ctx.fillStyle = '#FFFF00';
            const angleLabelX = activeTiltDeg >= 0 ? baseX + 18 : baseX - 78;
            ctx.fillText(`θ = ${Math.abs(activeTiltDeg).toFixed(2)}°`, angleLabelX, railY - arcRadius - 8);
        }

        // Base & Top Reference Points (Photo Overlay markers)
        [
            { x: baseX, y: railY },
            { x: topX, y: topY }
        ].forEach((pt, idx) => {
            if (idx === 1) {
                const ringR = 8.5 + Math.sin(simTime * 4) * 1.8;
                ctx.strokeStyle = 'rgba(34, 211, 238, 0.48)';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#F44336';
            ctx.lineWidth = 2.2;
            ctx.stroke();
        });

        // Clean Non-Overlapping Labels
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillStyle = '#4CAF50';
        ctx.fillText('TRUE VERTICAL', baseX - 92, Math.max(20, topRefY - 10));

        ctx.fillStyle = '#67e8f9';
        const deltaText = `Δ = ${deflectionMm.toFixed(2)} mm`;
        const deltaLabelX = activeTiltDeg >= 0 ? topX + 12 : topX - 108;
        ctx.fillText(deltaText, deltaLabelX, topY + 4);

        ctx.fillStyle = '#7dd3fc';
        ctx.fillText('25kV CONTACT WIRE', trackCenterX + 10, contactWireY + 4);

        ctx.fillStyle = '#64748b';
        ctx.fillText('RAIL LEVEL (0.00 m)', 22, railY + 24);
        ctx.fillText('1.676m TRACK', trackCenterX - 38, railY + 24);
        ctx.fillText(`IMP ${implantationM.toFixed(1)}m`, (baseX + trackCenterX) / 2 - 22, railY + 24);

        // Compact Live IMU Telemetry HUD in Top-Left
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1;
        ctx.fillRect(16, 16, 174, 44);
        ctx.strokeRect(16, 16, 174, 44);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`MAST HEIGHT: ${mastHeightM.toFixed(1)} m`, 26, 33);
        ctx.fillStyle = liveSimEnabled ? '#34d399' : '#cbd5e1';
        ctx.fillText(liveSimEnabled ? 'IMU STREAM: LIVE' : 'IMU STREAM: PAUSED', 26, 50);

        requestAnimationFrame(drawFrame);
    }

    requestAnimationFrame(drawFrame);
}

/* ----------------------------------------------------
   4. Interactive Project Scope & Timeline Estimator
   ---------------------------------------------------- */
function initProjectEstimator() {
    const options = document.querySelectorAll('.estimator-option');
    const estimatedTimeEl = document.getElementById('estimatedTime');
    const estimatedTierEl = document.getElementById('estimatedTier');
    const estimatedDeliverablesEl = document.getElementById('estimatedDeliverables');
    const inquiryButton = document.getElementById('estimatorCta');

    if (!options.length) return;

    let selectedFeatures = new Set(['ai-agent', 'mobile']);

    options.forEach(opt => {
        opt.addEventListener('click', () => {
            const val = opt.getAttribute('data-value');
            if (selectedFeatures.has(val)) {
                if (selectedFeatures.size > 1) { // keep at least 1
                    selectedFeatures.delete(val);
                    opt.classList.remove('border-blue-500', 'bg-blue-600/20', 'text-white');
                    opt.classList.add('border-slate-800', 'bg-slate-900/50', 'text-slate-400');
                }
            } else {
                selectedFeatures.add(val);
                opt.classList.add('border-blue-500', 'bg-blue-600/20', 'text-white');
                opt.classList.remove('border-slate-800', 'bg-slate-900/50', 'text-slate-400');
            }
            updateEstimates();
        });
    });

    function updateEstimates() {
        const count = selectedFeatures.size;
        let weeks = '2 - 3 Weeks';
        let tier = 'High Velocity MVP';
        let deliverables = ['Clean Architecture Core', 'CI/CD Automated Pipeline', 'Cloud Deployment'];

        if (count >= 4) {
            weeks = '6 - 10 Weeks';
            tier = 'Enterprise Production Suite';
            deliverables = ['Distributed Edge Architecture', 'Custom AI Agent Mesh', 'Multi-Platform Sync', 'SLA & 24/7 Monitoring'];
        } else if (count >= 2) {
            weeks = '3 - 5 Weeks';
            tier = 'Advanced Growth Solution';
            deliverables = ['Production Sensor Fusion / Backend', 'AI Workflow Integration', 'Telemetry Dashboard'];
        }

        if (estimatedTimeEl) estimatedTimeEl.textContent = weeks;
        if (estimatedTierEl) estimatedTierEl.textContent = tier;
        if (estimatedDeliverablesEl) {
            estimatedDeliverablesEl.innerHTML = deliverables
                .map(d => `<li class="flex items-center gap-2"><i class="fas fa-check-circle text-blue-400 text-xs"></i> <span>${d}</span></li>`)
                .join('');
        }

        if (inquiryButton) {
            const selectedList = Array.from(selectedFeatures).join('+');
            const targetUrl = `https://n8n.agasty.cloud/form/0cb7287e-cd6f-48e4-9029-9852894f781b?tier=${encodeURIComponent(tier)}&features=${encodeURIComponent(selectedList)}`;
            inquiryButton.setAttribute('data-form-url', targetUrl);
        }
    }

    updateEstimates();
}

/* ----------------------------------------------------
   5. Dynamic Spotlight Tracking on Cards
   ---------------------------------------------------- */
function initSpotlight() {
    const cards = document.querySelectorAll('.spotlight-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

/* ----------------------------------------------------
   6. Mobile Navigation Drawer
   ---------------------------------------------------- */
function initMobileNav() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileNavDrawer');
    const closeBtn = document.getElementById('mobileCloseBtn');
    const links = document.querySelectorAll('.mobile-nav-link');

    if (!menuBtn || !drawer) return;

    function openDrawer() {
        drawer.classList.remove('translate-x-full');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        drawer.classList.add('translate-x-full');
        document.body.style.overflow = '';
    }

    menuBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openDrawer();
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeDrawer();
        });
    }

    links.forEach(l => {
        l.addEventListener('click', (e) => {
            const href = l.getAttribute('href');
            closeDrawer();
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    setTimeout(() => {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }, 120);
                }
            }
        });
    });

    drawer.addEventListener('click', (e) => {
        if (e.target === drawer) {
            closeDrawer();
        }
    });
}

/* ----------------------------------------------------
   7. FAQ Accordion
   ---------------------------------------------------- */
function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const header = item.querySelector('.faq-question');
        const content = item.querySelector('.faq-answer');
        const icon = item.querySelector('.faq-icon');

        if (!header || !content) return;

        header.addEventListener('click', (e) => {
            e.preventDefault();
            const isOpen = !content.classList.contains('hidden') && content.style.display !== 'none';
            // Close all
            document.querySelectorAll('.faq-answer').forEach(ans => {
                ans.classList.add('hidden');
                ans.style.display = 'none';
            });
            document.querySelectorAll('.faq-icon').forEach(ic => ic.style.transform = 'rotate(0deg)');

            if (!isOpen) {
                content.classList.remove('hidden');
                content.style.display = 'block';
                if (icon) icon.style.transform = 'rotate(180deg)';
            }
        });
    });
}

/* ----------------------------------------------------
   8. Stats Counter on Scroll
   ---------------------------------------------------- */
function initStatsCounter() {
    const counters = document.querySelectorAll('.counter-val');
    if (!counters.length) return;

    let started = false;

    function startCounting() {
        counters.forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-target'));
            const suffix = counter.getAttribute('data-suffix') || '';
            const decimals = parseInt(counter.getAttribute('data-decimals') || '0', 10);
            const duration = 1800;
            const startTime = performance.now();

            function updateNumber(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const ease = 1 - Math.pow(1 - progress, 3);
                const current = (ease * target).toFixed(decimals);
                counter.textContent = `${current}${suffix}`;
                if (progress < 1) {
                    requestAnimationFrame(updateNumber);
                }
            }
            requestAnimationFrame(updateNumber);
        });
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !started) {
                started = true;
                startCounting();
            }
        });
    }, { threshold: 0.3 });

    const statsSection = document.getElementById('stats');
    if (statsSection) observer.observe(statsSection);
}

/* ----------------------------------------------------
   9. Embedded Form Modal Controller
   ---------------------------------------------------- */
function initEmbeddedFormModal() {
    const modal = document.getElementById('formModal');
    const iframe = document.getElementById('modalFormIframe');
    const closeBtn = document.getElementById('formModalClose');
    const defaultUrl = 'https://n8n.agasty.cloud/form/0cb7287e-cd6f-48e4-9029-9852894f781b';

    if (!modal || !iframe) return;

    function openModal(customUrl) {
        // Close mobile drawer if open
        const drawer = document.getElementById('mobileNavDrawer');
        if (drawer) {
            drawer.classList.add('translate-x-full');
        }

        const urlToLoad = customUrl || defaultUrl;
        if (!iframe.src || iframe.src === 'about:blank' || (customUrl && iframe.src !== urlToLoad)) {
            iframe.src = urlToLoad;
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        modal.style.cssText = 'display: flex !important; position: fixed !important; inset: 0 !important; z-index: 99999 !important;';
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        modal.style.cssText = 'display: none !important;';
        document.body.style.overflow = '';
    }

    // Expose globally so inline onclick or other scripts can call them directly
    window.openConsultationModal = function (e, customUrl) {
        if (e) {
            if (e.preventDefault) e.preventDefault();
            if (e.stopPropagation) e.stopPropagation();
        }
        openModal(customUrl);
    };

    window.closeConsultationModal = function (e) {
        if (e) {
            if (e.preventDefault) e.preventDefault();
            if (e.stopPropagation) e.stopPropagation();
        }
        closeModal();
    };

    // Global document-level click delegation for .open-form-btn
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.open-form-btn');
        if (btn) {
            e.preventDefault();
            e.stopPropagation();
            const customUrl = btn.getAttribute('data-form-url');
            openModal(customUrl);
        }
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeModal();
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display !== 'none' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });
}
