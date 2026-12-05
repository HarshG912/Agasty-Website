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
        const railY = rect.height - 46;
        const maxDisplayMeters = Math.max(8.2, mastHeightM + 1.5);
        const pxPerM = (railY - 42) / maxDisplayMeters;
        const baseX = rect.width * 0.53 - (2.2 + 2.8) * pxPerM;
        const rawAngle = ((localX - baseX) / 85) * 2.5;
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

    function drawPill(x, y, text, textColor, borderColor, bgColor) {
        ctx.save();
        ctx.font = '10px JetBrains Mono, monospace';
        const padX = 7;
        const boxH = 18;
        const textW = ctx.measureText(text).width;
        const boxW = textW + padX * 2;
        const rx = x - boxW / 2;
        const ry = y - boxH / 2;

        ctx.fillStyle = bgColor || 'rgba(9, 13, 22, 0.88)';
        ctx.strokeStyle = borderColor || 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(rx, ry, boxW, boxH, 5);
        } else {
            ctx.rect(rx, ry, boxW, boxH);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = textColor || '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y + 0.5);
        ctx.restore();
    }

    function drawMastAndCantilever(opts) {
        const {
            baseX, railY, mastPxH, pxPerM, tiltDeg, trackCenterX,
            directionSign, muffW, muffH, isPrimary, simTime
        } = opts;

        const visualRad = (tiltDeg * 4.5 * Math.PI) / 180.0;
        const topX = baseX + Math.sin(visualRad) * mastPxH;
        const topY = railY - Math.cos(visualRad) * mastPxH;

        // Concrete Foundation & Muffing Block
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = isPrimary ? '#94a3b8' : '#64748b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(baseX - muffW / 2, railY - muffH, muffW, muffH + 4);
        ctx.strokeRect(baseX - muffW / 2, railY - muffH, muffW, muffH + 4);

        // Anchor Baseplate
        ctx.fillStyle = '#475569';
        ctx.fillRect(baseX - muffW * 0.34, railY - muffH - 3, muffW * 0.68, 3);

        // Steel OHE Mast Structure (proportional width ~0.26m)
        const mastVecX = (topX - baseX) / mastPxH;
        const mastVecY = (topY - railY) / mastPxH;
        const perpX = -mastVecY;
        const perpY = mastVecX;
        const halfBaseW = Math.max(5.5, 0.14 * pxPerM);
        const halfTopW = Math.max(4, 0.10 * pxPerM);
        const mastStartY = railY - muffH;

        // Mast metallic web fill
        const mastGrad = ctx.createLinearGradient(baseX - halfBaseW, 0, baseX + halfBaseW, 0);
        mastGrad.addColorStop(0, isPrimary ? 'rgba(71, 85, 105, 0.72)' : 'rgba(51, 65, 85, 0.55)');
        mastGrad.addColorStop(0.5, isPrimary ? 'rgba(100, 116, 139, 0.55)' : 'rgba(71, 85, 105, 0.4)');
        mastGrad.addColorStop(1, isPrimary ? 'rgba(51, 65, 85, 0.72)' : 'rgba(30, 41, 59, 0.55)');
        ctx.fillStyle = mastGrad;
        ctx.beginPath();
        ctx.moveTo(baseX - perpX * halfBaseW, mastStartY - perpY * halfBaseW);
        ctx.lineTo(topX - perpX * halfTopW, topY - perpY * halfTopW);
        ctx.lineTo(topX + perpX * halfTopW, topY + perpY * halfTopW);
        ctx.lineTo(baseX + perpX * halfBaseW, mastStartY + perpY * halfBaseW);
        ctx.closePath();
        ctx.fill();

        // Outer Steel Flanges
        ctx.strokeStyle = isPrimary ? 'rgba(226, 232, 240, 0.8)' : 'rgba(148, 163, 184, 0.58)';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(baseX - perpX * halfBaseW, mastStartY - perpY * halfBaseW);
        ctx.lineTo(topX - perpX * halfTopW, topY - perpY * halfTopW);
        ctx.moveTo(baseX + perpX * halfBaseW, mastStartY + perpY * halfBaseW);
        ctx.lineTo(topX + perpX * halfTopW, topY + perpY * halfTopW);
        ctx.stroke();

        // Cross-Lattice Rungs
        const rungs = Math.max(7, Math.round(mastHeightM * 1.4));
        ctx.strokeStyle = isPrimary ? 'rgba(148, 163, 184, 0.45)' : 'rgba(148, 163, 184, 0.3)';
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

        // Cantilever Assembly extending toward its track (directionSign: +1 = right, -1 = left)
        const stayT = 0.93;
        const bracketT = 0.71;
        const mastEdgeOffset = directionSign * halfTopW;
        const stayAnchorX = baseX + (topX - baseX) * stayT + mastEdgeOffset;
        const stayAnchorY = railY + (topY - railY) * stayT;
        const bracketAnchorX = baseX + (topX - baseX) * bracketT + directionSign * halfBaseW * 0.85;
        const bracketAnchorY = railY + (topY - railY) * bracketT;

        const contactWireY = railY - Math.min(mastPxH * 0.80, 5.5 * pxPerM);
        const catenaryWireY = contactWireY - Math.min(mastPxH * 0.20, 1.3 * pxPerM);
        const tipX = trackCenterX + directionSign * 0.32 * pxPerM;
        const tipY = catenaryWireY - 0.08 * pxPerM;

        // Top Stay Tube & Bracket Tube
        ctx.strokeStyle = isPrimary ? 'rgba(56, 189, 248, 0.85)' : 'rgba(56, 189, 248, 0.62)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(stayAnchorX, stayAnchorY);
        ctx.lineTo(tipX, tipY);
        ctx.moveTo(bracketAnchorX, bracketAnchorY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Register Arm + Steady Arm holding Contact Wire
        const regStartT = 0.56;
        const regStartX = bracketAnchorX + (tipX - bracketAnchorX) * regStartT;
        const regStartY = bracketAnchorY + (tipY - bracketAnchorY) * regStartT;
        ctx.strokeStyle = isPrimary ? 'rgba(125, 211, 252, 0.9)' : 'rgba(125, 211, 252, 0.68)';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(regStartX, regStartY);
        ctx.lineTo(trackCenterX, contactWireY);
        ctx.stroke();

        // Vertical Dropper
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.52)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(trackCenterX, tipY + (catenaryWireY - tipY) * 0.3);
        ctx.lineTo(trackCenterX, contactWireY);
        ctx.stroke();

        // Ribbed Ceramic Insulators near Mast
        const insLen = Math.max(9, 0.32 * pxPerM);
        const insXStay = directionSign > 0 ? stayAnchorX + 5 : stayAnchorX - 5 - insLen;
        const insXBrk = directionSign > 0 ? bracketAnchorX + 5 : bracketAnchorX - 5 - insLen;
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1;
        ctx.fillRect(insXStay, stayAnchorY - 2.5, insLen, 5);
        ctx.strokeRect(insXStay, stayAnchorY - 2.5, insLen, 5);
        ctx.fillRect(insXBrk, bracketAnchorY - 4.5, insLen, 5);
        ctx.strokeRect(insXBrk, bracketAnchorY - 4.5, insLen, 5);

        // Catenary & 25kV Contact Wire Glow Nodes
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(trackCenterX, tipY + 2, 2.8, 0, Math.PI * 2);
        ctx.fill();

        const pulseOffset = isPrimary ? 0 : Math.PI * 0.6;
        const pulseR = 6 + Math.sin(simTime * 4.2 + pulseOffset) * 2.2;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.beginPath();
        ctx.arc(trackCenterX, contactWireY, pulseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(trackCenterX, contactWireY, 3.6, 0, Math.PI * 2);
        ctx.fill();

        return { topX, topY, visualRad, contactWireY, catenaryWireY };
    }

    function drawFrame() {
        syncCanvasResolution();
        simTime += 0.025;

        // Live dynamic wind / IMU micro-oscillation around user's selected angle
        const liveSwayA = (liveSimEnabled && !isDragging)
            ? Math.sin(simTime * 1.35) * 0.14 + Math.sin(simTime * 3.4) * 0.025
            : 0;
        const activeTiltA = Math.max(-2.5, Math.min(2.5, baseTiltDeg + liveSwayA));
        const deflectionMm = updateReadouts(activeTiltA);

        // Secondary adjacent mast subtle opposite wind sway
        const activeTiltB = liveSimEnabled
            ? -0.18 + Math.sin(simTime * 1.15 + 1.2) * 0.08
            : -0.18;

        const w = viewW;
        const h = viewH;
        ctx.clearRect(0, 0, w, h);

        // Unified 1:1 scale across double-track corridor
        const railY = h - 46;
        const maxDisplayMeters = Math.max(8.2, mastHeightM + 1.5);
        const pxPerM = (railY - 42) / maxDisplayMeters;

        // Symmetric Double-Track Corridor: Mast A --2.8m-- UP Track --4.4m-- DN Track --2.8m-- Mast B
        const midX = w * 0.53;
        const trackHalfSepM = 2.2;
        const implantationM = 2.8;
        const track1X = midX - trackHalfSepM * pxPerM;
        const track2X = midX + trackHalfSepM * pxPerM;
        const baseX1 = track1X - implantationM * pxPerM;
        const baseX2 = track2X + implantationM * pxPerM;

        // Subtle dual ambient lighting behind corridor
        const bgGrad = ctx.createRadialGradient(midX, railY - 130, 20, midX, railY - 130, 360);
        bgGrad.addColorStop(0, 'rgba(30, 58, 138, 0.18)');
        bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0)');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Engineering Grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        const gridStep = Math.max(24, Math.min(34, pxPerM));
        for (let x = midX % gridStep; x < w; x += gridStep) {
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

        // Height Scale Ticks along far-left margin (0m, 2m, 4m, 6m...)
        ctx.save();
        ctx.font = '9px JetBrains Mono, monospace';
        ctx.fillStyle = 'rgba(100, 116, 139, 0.65)';
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
        for (let m = 2; m <= Math.floor(maxDisplayMeters); m += 2) {
            const ty = railY - m * pxPerM;
            ctx.beginPath();
            ctx.moveTo(10, ty);
            ctx.lineTo(18, ty);
            ctx.stroke();
            ctx.fillText(`${m}m`, 22, ty + 3);
        }
        ctx.restore();

        // Ground / Ballast Bed
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(0, railY, w, h - railY);

        // Ballast + Concrete Sleepers + 1.676m Broad-Gauge Rails for BOTH Tracks
        const sleeperW = 2.55 * pxPerM;
        const halfGaugePx = (1.676 * pxPerM) / 2;
        [track1X, track2X].forEach((tx) => {
            ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
            ctx.beginPath();
            ctx.moveTo(tx - sleeperW * 0.72, railY);
            ctx.lineTo(tx - sleeperW * 0.56, railY - 7);
            ctx.lineTo(tx + sleeperW * 0.56, railY - 7);
            ctx.lineTo(tx + sleeperW * 0.72, railY);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#475569';
            ctx.fillRect(tx - sleeperW / 2, railY - 10, sleeperW, 6);

            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(tx - halfGaugePx - 3, railY - 19, 6, 9);
            ctx.fillRect(tx + halfGaugePx - 3, railY - 19, 6, 9);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(tx - halfGaugePx - 4.5, railY - 12, 9, 2);
            ctx.fillRect(tx + halfGaugePx - 4.5, railY - 12, 9, 2);

            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(tx, railY);
            ctx.lineTo(tx, railY - 6.6 * pxPerM);
            ctx.stroke();
            ctx.restore();
        });

        // Rail Level Datum Line
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(16, railY);
        ctx.lineTo(w - 16, railY);
        ctx.stroke();

        const mastPxH = mastHeightM * pxPerM;
        const muffW = Math.max(22, 0.65 * pxPerM);
        const muffH = Math.max(11, 0.35 * pxPerM);

        // Draw Mast B (Right / DN Line) first
        const mastB = drawMastAndCantilever({
            baseX: baseX2,
            railY,
            mastPxH,
            pxPerM,
            tiltDeg: activeTiltB,
            trackCenterX: track2X,
            directionSign: -1,
            muffW,
            muffH,
            isPrimary: false,
            simTime
        });

        // Subtle green vertical reference on Mast B
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(76, 175, 80, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(baseX2, railY);
        ctx.lineTo(baseX2, Math.max(20, railY - mastPxH - 12));
        ctx.stroke();
        ctx.restore();

        // Subtle red centerline on Mast B
        ctx.strokeStyle = 'rgba(244, 67, 54, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(baseX2, railY);
        ctx.lineTo(mastB.topX, mastB.topY);
        ctx.stroke();

        // Draw Mast A (Left / UP Line - Active Sensor + Photo Measured Mast)
        const mastA = drawMastAndCantilever({
            baseX: baseX1,
            railY,
            mastPxH,
            pxPerM,
            tiltDeg: activeTiltA,
            trackCenterX: track1X,
            directionSign: 1,
            muffW,
            muffH,
            isPrimary: true,
            simTime
        });

        // True Vertical GREEN dashed reference line on Mast A (DrawingOverlayView.java #4CAF50)
        const topRefY = railY - mastPxH;
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = '#4CAF50';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(baseX1, railY);
        ctx.lineTo(baseX1, Math.max(18, topRefY - 18));
        ctx.stroke();
        ctx.restore();

        // Animated laser scan dot along Mast A green vertical line
        const scanProgress = (simTime * 0.45) % 1;
        const scanY = railY - scanProgress * mastPxH;
        ctx.fillStyle = 'rgba(76, 175, 80, 0.95)';
        ctx.beginPath();
        ctx.arc(baseX1, scanY, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Solid RED Mast A Axis Line (DrawingOverlayView.java #F44336)
        ctx.strokeStyle = '#F44336';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(baseX1, railY);
        ctx.lineTo(mastA.topX, mastA.topY);
        ctx.stroke();

        // Cyan Deflection Offset Line at Mast A Top
        if (Math.abs(mastA.topX - baseX1) > 2) {
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(baseX1, mastA.topY);
            ctx.lineTo(mastA.topX, mastA.topY);
            ctx.stroke();
        }

        // YELLOW Angle Arc at Mast A Base (DrawingOverlayView.java #FFFF00)
        if (Math.abs(activeTiltA) >= 0.04) {
            const arcRadius = Math.min(82, mastPxH * 0.38);
            const startAngle = -Math.PI / 2;
            const endAngle = startAngle + mastA.visualRad;
            ctx.strokeStyle = '#FFFF00';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(baseX1, railY, arcRadius, Math.min(startAngle, endAngle), Math.max(startAngle, endAngle));
            ctx.stroke();

            ctx.save();
            ctx.font = 'bold 11px JetBrains Mono, monospace';
            ctx.fillStyle = '#FFFF00';
            ctx.textAlign = activeTiltA >= 0 ? 'left' : 'right';
            const angleLabelX = activeTiltA >= 0 ? baseX1 + 14 : baseX1 - 14;
            ctx.fillText(`θ = ${Math.abs(activeTiltA).toFixed(2)}°`, angleLabelX, railY - arcRadius - 8);
            ctx.restore();
        }

        // Mast A Base & Top Photogrammetry Markers
        [
            { x: baseX1, y: railY },
            { x: mastA.topX, y: mastA.topY }
        ].forEach((pt, idx) => {
            if (idx === 1) {
                const ringR = 8.5 + Math.sin(simTime * 4) * 1.8;
                ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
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

        // Clean Pill Badges (zero overlap with cantilever or lines!)
        drawPill(mastA.topX, Math.max(18, mastA.topY - 22), `Δ = ${deflectionMm.toFixed(2)} mm`, '#67e8f9', 'rgba(34, 211, 238, 0.45)');
        drawPill(baseX1 - 68, Math.max(40, topRefY + 14), 'TRUE VERTICAL', '#4ade80', 'rgba(74, 222, 128, 0.35)');
        drawPill(baseX2 + 58, Math.max(24, mastB.topY + 12), `MAST B ${Math.abs(activeTiltB).toFixed(2)}°`, '#cbd5e1', 'rgba(148, 163, 184, 0.3)');

        // Centered 25kV OHE Label between both contact wires
        drawPill(midX, Math.min(mastA.contactWireY, mastB.contactWireY) + 22, '25kV OHE CORRIDOR', '#7dd3fc', 'rgba(56, 189, 248, 0.35)');

        // Well-spaced Bottom Axis Labels (zero overlap!)
        ctx.save();
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText('MAST A (UP)', baseX1, railY + 23);
        ctx.fillText('UP TRACK', track1X, railY + 23);
        ctx.fillText('DN TRACK', track2X, railY + 23);
        ctx.fillText('MAST B (DN)', baseX2, railY + 23);
        ctx.restore();

        // Compact Live IMU Telemetry HUD in Top-Left
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1;
        ctx.fillRect(14, 14, 192, 42);
        ctx.strokeRect(14, 14, 192, 42);
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`MAST H: ${mastHeightM.toFixed(1)} m  |  IMP: 2.8m`, 22, 31);
        ctx.fillStyle = liveSimEnabled ? '#34d399' : '#cbd5e1';
        ctx.fillText(liveSimEnabled ? 'IMU STREAM: LIVE' : 'IMU STREAM: PAUSED', 22, 47);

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
