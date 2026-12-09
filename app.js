const params = new URLSearchParams(window.location.search);
const isScreenshotMode = params.get('screenshot') === '1';
const forcedReducedMotion = params.get('reducedMotion') === '1';
const prefersReducedMotion = forcedReducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

const spacer = document.getElementById('scroll-spacer');
const loader = document.getElementById('stage-loader');
const header = document.getElementById('site-header');
const brandHome = document.getElementById('brand-home');

const scenes = {
    s1: document.getElementById('scene-1'),
    sh: document.getElementById('scene-highlights'),
    s2: document.getElementById('scene-2'),
    s3: document.getElementById('scene-3'),
    s4: document.getElementById('scene-4'),
    s5: document.getElementById('scene-5'),
    s6: document.getElementById('scene-6'),
    s7: document.getElementById('scene-7'),
    s8: document.getElementById('scene-8')
};

const beats = {
    bh: document.getElementById('beat-highlights'),
    b2a: document.getElementById('beat-2a'),
    b2b: document.getElementById('beat-2b'),
    b3a: document.getElementById('beat-3a'),
    b3b: document.getElementById('beat-3b'),
    b4a: document.getElementById('beat-4a'),
    b4b: document.getElementById('beat-4b'),
    b5a: document.getElementById('beat-5a'),
    b5b: document.getElementById('beat-5b'),
    b6: document.getElementById('beat-6'),
    b7a: document.getElementById('beat-7a'),
    b7b: document.getElementById('beat-7b'),
    bStack: document.getElementById('beat-stack'),
    b8: document.getElementById('beat-8')
};

const transitions = {
    t1: document.getElementById('transition-1'),
    t2: document.getElementById('transition-2'),
    t3: document.getElementById('transition-3'),
    t4: document.getElementById('transition-4')
};

const coverTitleLayer = document.getElementById('cover-title-layer');

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const norm = (p, start, end) => clamp((p - start) / (end - start));
const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

let pointerX = 0;
let pointerY = 0;
let targetPointerX = 0;
let targetPointerY = 0;

if (!isCoarsePointer && !prefersReducedMotion && !isScreenshotMode) {
    window.addEventListener('pointermove', (e) => {
        targetPointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetPointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
}

document.querySelectorAll('.layer-img').forEach((img) => {
    img.addEventListener('error', () => {
        img.style.display = 'none';
    });
});

function setLayerTransform(el, tx, ty, scale = 1) {
    if (!el) return;
    el.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`;
}

function setSceneMorph(group, active, opacity = 1, txPct = 0, tyPct = 0, scale = 1) {
    if (!group) return;
    if (!active || opacity <= 0.005) {
        group.classList.remove('is-active');
        group.style.opacity = '0';
        group.style.transform = 'none';
        return;
    }
    group.classList.add('is-active');
    group.style.opacity = opacity.toFixed(3);
    if (prefersReducedMotion) {
        group.style.transform = 'none';
    } else {
        group.style.transform = `translate3d(${txPct.toFixed(2)}%, ${tyPct.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`;
    }
}

function updateBeatMorph(beatEl, p, start, end, isFinal = false) {
    if (!beatEl) return;
    const edge = 0.018;
    if (p < start || (!isFinal && p > end)) {
        beatEl.classList.remove('is-active');
        beatEl.style.opacity = '0';
        return;
    }
    let op = 1;
    let tyPx = 0;
    let sc = 1;
    if (p < start + edge) {
        const t = easeInOut(norm(p, start, start + edge));
        op = t;
        tyPx = prefersReducedMotion ? 0 : (1 - t) * 34;
        sc = prefersReducedMotion ? 1 : 0.975 + t * 0.025;
    } else if (!isFinal && p > end - edge) {
        const t = easeInOut(norm(p, end - edge, end));
        op = 1 - t;
        tyPx = prefersReducedMotion ? 0 : -t * 34;
        sc = prefersReducedMotion ? 1 : 1 + t * 0.018;
    }
    beatEl.classList.add('is-active');
    beatEl.style.opacity = op.toFixed(3);
    const isCentered = beatEl.classList.contains('beat-center-top') && window.innerWidth >= 768;
    const isCenteredV = (beatEl.classList.contains('beat-finale') || beatEl.classList.contains('beat-stack-stage')) && window.innerWidth >= 768;
    const baseTx = isCentered ? '-50%' : '0px';
    const baseTy = isCenteredV ? `calc(-50% + ${tyPx.toFixed(1)}px)` : `${tyPx.toFixed(1)}px`;
    beatEl.style.transform = `translate3d(${baseTx}, ${baseTy}, 0) scale(${sc.toFixed(4)})`;
}

function sceneMorphWindow(p, start, end, enterDirX = 0, enterDirY = 0, exitDirX = 0, exitDirY = 0, isFirst = false, isFinal = false) {
    const fade = 0.025;
    if ((!isFirst && p < start) || (!isFinal && p > end)) {
        return { active: false, op: 0, tx: 0, ty: 0, sc: 1 };
    }
    if (!isFirst && p < start + fade) {
        const t = easeInOut(norm(p, start, start + fade));
        return { active: true, op: t, tx: (1 - t) * enterDirX, ty: (1 - t) * enterDirY, sc: 0.97 + t * 0.03 };
    }
    if (!isFinal && p > end - fade) {
        const t = easeInOut(norm(p, end - fade, end));
        return { active: true, op: 1 - t, tx: t * exitDirX, ty: t * exitDirY, sc: 1 + t * 0.025 };
    }
    return { active: true, op: 1, tx: 0, ty: 0, sc: 1 };
}

function renderScenePlanes(sceneEl, localP, config) {
    if (!sceneEl) return;
    const zScene = sceneEl.querySelector('.z-scene');
    const zMid = sceneEl.querySelector('.z-mid');
    const zNear = sceneEl.querySelector('.z-near');

    const px = prefersReducedMotion ? 0 : pointerX;
    const py = prefersReducedMotion ? 0 : pointerY;
    const motion = prefersReducedMotion ? 0 : (localP - 0.5);

    if (zScene) {
        const sx = (config.scenePanX || 0) + motion * (config.sceneDriftX || -1.8) + px * -0.45;
        const sy = (config.scenePanY || 0) + motion * (config.sceneDriftY || -0.8) + py * -0.35;
        setLayerTransform(zScene, sx, sy, config.sceneScale || 1.08);
    }

    if (zMid) {
        const mx = motion * (config.midDriftX || -4.5) + px * 0.9;
        const my = Math.max(0, motion * (config.midDriftY || 3.2)) + py * 0.6;
        setLayerTransform(zMid, mx, my, 1.04);

        const swapBox = zMid.querySelector('.phone-frame-swap');
        if (swapBox) {
            const screens = Array.from(swapBox.querySelectorAll('.swap-screen'));
            const pills = Array.from(swapBox.querySelectorAll('.carousel-pill'));
            const sCount = screens.length;
            if (sCount >= 2) {
                const activeIdx = Math.min(sCount - 1, Math.floor(clamp(localP, 0, 0.9999) * sCount));
                screens.forEach((img, i) => img.classList.toggle('is-active', i === activeIdx));
                pills.forEach((pill, i) => pill.classList.toggle('is-active', i === activeIdx));
            }
        }

        const carousel = zMid.querySelector('.phone-carousel:not(.phone-frame-swap)');
        if (carousel) {
            const phones = Array.from(carousel.querySelectorAll('.parallax-phone'));
            const pills = Array.from(carousel.querySelectorAll('.carousel-pill'));
            const n = phones.length;
            if (n >= 2) {
                const raw = clamp(localP, 0, 1) * (n - 1);
                const baseIdx = Math.min(n - 2, Math.floor(raw));
                const segT = easeInOut(norm(raw - baseIdx, 0.35, 0.65));
                const continuous = baseIdx + segT;
                const activeIdx = Math.round(continuous);
                pills.forEach((pill, i) => pill.classList.toggle('is-active', i === activeIdx));

                phones.forEach((phone, i) => {
                    if (n >= 3) {
                        const angle = (i * (2 * Math.PI) / n) - continuous * ((2 * Math.PI) / n);
                        const depth = Math.cos(angle);
                        const tx = Math.sin(angle) * 88;
                        const ty = (1 - depth) * 14;
                        const rotZ = Math.sin(angle) * 9.5;
                        const sc = 0.89 + depth * 0.11;
                        const bright = 0.88 + ((depth + 1) / 2) * 0.12;
                        const blurPx = prefersReducedMotion ? 0 : clamp((0.55 - depth) / 1.05, 0, 1) * 1.6;
                        phone.style.zIndex = String(Math.round((depth + 1) * 10));
                        phone.style.opacity = '1';
                        phone.style.filter = depth < 0.92
                            ? `brightness(${bright.toFixed(3)})${blurPx > 0.05 ? ` blur(${blurPx.toFixed(2)}px)` : ''}`
                            : 'none';
                        phone.style.transform = `translate3d(${tx.toFixed(1)}%, ${ty.toFixed(1)}px, 0) rotate(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
                    } else {
                        const rel = i - continuous;
                        const absRel = Math.abs(rel);
                        const tx = rel * 72;
                        const ty = absRel * 16;
                        const rotZ = rel * 8.5;
                        const sc = 1 - Math.min(1, absRel) * 0.13;
                        const bright = 1 - Math.min(1, absRel) * 0.12;
                        const blurPx = prefersReducedMotion ? 0 : clamp((absRel - 0.35) / 0.65, 0, 1) * 1.6;
                        phone.style.zIndex = String(10 - Math.round(absRel * 3));
                        phone.style.opacity = '1';
                        phone.style.filter = absRel > 0.05
                            ? `brightness(${bright.toFixed(3)})${blurPx > 0.05 ? ` blur(${blurPx.toFixed(2)}px)` : ''}`
                            : 'none';
                        phone.style.transform = `translate3d(${tx.toFixed(1)}%, ${ty.toFixed(1)}px, 0) rotate(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
                    }
                });
            }
        }
    }

    if (zNear) {
        const nx = motion * (config.nearDriftX || -9.5) + px * 1.9;
        const ny = motion * (config.nearDriftY || 4.8) + py * 1.2;
        setLayerTransform(zNear, nx, ny, config.nearScale || 1.05);
    }
}

function renderAt(p) {
    const currentP = clamp(p, 0, 1);

    const showHeader = currentP > 0.015;
    header.classList.toggle('is-visible', showHeader);
    header.inert = !showHeader;

    // Stage 1: Cover (0.00 - 0.095)
    const m1 = sceneMorphWindow(currentP, 0.00, 0.095, 0, 0, -4, -3, true, false);
    setSceneMorph(scenes.s1, m1.active, m1.op, m1.tx, m1.ty, m1.sc);
    if (m1.active) {
        renderScenePlanes(scenes.s1, norm(currentP, 0.00, 0.08), {
            sceneDriftX: -1.5,
            midDriftX: -4.0,
            nearDriftX: 10.0,
            nearDriftY: 4.5
        });
        if (coverTitleLayer) {
            const titleFade = 1 - easeInOut(norm(currentP, 0.045, 0.08));
            const titleTy = prefersReducedMotion ? 0 : norm(currentP, 0.00, 0.08) * -28;
            coverTitleLayer.style.opacity = titleFade.toFixed(3);
            coverTitleLayer.style.transform = `translate3d(0, ${titleTy.toFixed(1)}px, 0)`;
        }
    }

    // Transition 1: Sage Column Wipe (0.065 - 0.095)
    const t1Active = currentP > 0.065 && currentP < 0.095;
    if (transitions.t1) {
        transitions.t1.classList.toggle('is-active', t1Active);
        if (t1Active) {
            const colTx = (0.5 - easeInOut(norm(currentP, 0.065, 0.095))) * 115;
            setLayerTransform(transitions.t1.querySelector('img'), colTx, 0, 1.06);
        }
    }

    // Stage 2: Production Highlights (0.075 - 0.165)
    const mh = sceneMorphWindow(currentP, 0.075, 0.165, 4, 2, -4, -2);
    setSceneMorph(scenes.sh, mh.active, mh.op, mh.tx, mh.ty, mh.sc);
    if (mh.active) {
        renderScenePlanes(scenes.sh, norm(currentP, 0.085, 0.155), {
            sceneDriftX: 1.6,
            nearDriftX: -7.5
        });
    }
    updateBeatMorph(beats.bh, currentP, 0.085, 0.15);

    // Stages 3 & 4: GCES Hostel (0.14 - 0.31)
    const m2 = sceneMorphWindow(currentP, 0.14, 0.31, 5, 2, -5, -2);
    setSceneMorph(scenes.s2, m2.active, m2.op, m2.tx, m2.ty, m2.sc);
    if (m2.active) {
        renderScenePlanes(scenes.s2, norm(currentP, 0.15, 0.29), {
            sceneDriftX: -2.0,
            midDriftX: 4.2,
            nearDriftX: 8.5
        });
    }
    updateBeatMorph(beats.b2a, currentP, 0.15, 0.22);
    updateBeatMorph(beats.b2b, currentP, 0.22, 0.295);

    // Transition 2: Amber Horizontal Band (0.285 - 0.315)
    const t2Active = currentP > 0.285 && currentP < 0.315;
    if (transitions.t2) {
        transitions.t2.classList.toggle('is-active', t2Active);
        if (t2Active) {
            const beamTy = (0.5 - easeInOut(norm(currentP, 0.285, 0.315))) * 125;
            setLayerTransform(transitions.t2.querySelector('img'), 0, beamTy, 1.06);
        }
    }

    // Stages 5 & 6: ConnectLnx (0.29 - 0.46)
    const m3 = sceneMorphWindow(currentP, 0.29, 0.46, 0, 5, 0, -5);
    setSceneMorph(scenes.s3, m3.active, m3.op, m3.tx, m3.ty, m3.sc);
    if (m3.active) {
        renderScenePlanes(scenes.s3, norm(currentP, 0.30, 0.445), {
            sceneDriftX: -2.2,
            midDriftX: 4.5,
            nearDriftX: 9.0
        });
    }
    updateBeatMorph(beats.b3a, currentP, 0.30, 0.37);
    updateBeatMorph(beats.b3b, currentP, 0.37, 0.445);

    // Transition 3: Symmetrical Parting Doors (0.435 - 0.465)
    const t3Active = currentP > 0.435 && currentP < 0.465;
    if (transitions.t3) {
        transitions.t3.classList.toggle('is-active', t3Active);
        if (t3Active) {
            const t3Norm = norm(currentP, 0.435, 0.465);
            const closedness = t3Norm < 0.5 ? easeInOut(t3Norm * 2) : easeInOut((1 - t3Norm) * 2);
            const openOffset = (1 - closedness) * 56;
            setLayerTransform(transitions.t3.querySelector('.door-left'), -openOffset, 0, 1.04);
            setLayerTransform(transitions.t3.querySelector('.door-right'), openOffset, 0, 1.04);
        }
    }

    // Stages 7 & 8: Smart Expense Tracker (0.44 - 0.60)
    const m4 = sceneMorphWindow(currentP, 0.44, 0.60, -5, 2, 5, -2);
    setSceneMorph(scenes.s4, m4.active, m4.op, m4.tx, m4.ty, m4.sc);
    if (m4.active) {
        renderScenePlanes(scenes.s4, norm(currentP, 0.45, 0.59), {
            sceneDriftX: 2.0,
            midDriftX: -4.2,
            nearDriftX: -8.8
        });
    }
    updateBeatMorph(beats.b4a, currentP, 0.45, 0.52);
    updateBeatMorph(beats.b4b, currentP, 0.52, 0.59);

    // Stages 9 & 10: Aztrox Release CLI (0.58 - 0.735)
    const m5 = sceneMorphWindow(currentP, 0.58, 0.735, 0, 5, 0, -5);
    setSceneMorph(scenes.s5, m5.active, m5.op, m5.tx, m5.ty, m5.sc);
    if (m5.active) {
        renderScenePlanes(scenes.s5, norm(currentP, 0.59, 0.72), {
            sceneDriftX: -2.0,
            midDriftX: 4.0,
            nearDriftX: 8.5
        });
    }
    updateBeatMorph(beats.b5a, currentP, 0.59, 0.655);
    updateBeatMorph(beats.b5b, currentP, 0.655, 0.72);

    // Transition 4: M3 Rounded Aperture Zoom (0.71 - 0.74)
    const t4Active = currentP > 0.71 && currentP < 0.74;
    if (transitions.t4) {
        transitions.t4.classList.toggle('is-active', t4Active);
        if (t4Active) {
            const t4Norm = easeInOut(norm(currentP, 0.71, 0.74));
            const apScale = 1.0 + t4Norm * 1.35;
            setLayerTransform(transitions.t4.querySelector('img'), 0, 0, apScale);
        }
    }

    // Stage 11: Two-Player Games & Stockfish (0.72 - 0.805)
    const m6 = sceneMorphWindow(currentP, 0.72, 0.805, -4, 2, 4, -2);
    setSceneMorph(scenes.s6, m6.active, m6.op, m6.tx, m6.ty, m6.sc);
    if (m6.active) {
        renderScenePlanes(scenes.s6, norm(currentP, 0.73, 0.79), {
            sceneDriftX: 2.0,
            midDriftX: -4.0,
            nearDriftX: -8.5
        });
    }
    updateBeatMorph(beats.b6, currentP, 0.73, 0.795);

    // Stages 12 & 13: Thinkster Math QA & XSum Research (0.785 - 0.91)
    const m7 = sceneMorphWindow(currentP, 0.785, 0.91, 5, 2, -5, -2);
    setSceneMorph(scenes.s7, m7.active, m7.op, m7.tx, m7.ty, m7.sc);
    if (m7.active) {
        renderScenePlanes(scenes.s7, norm(currentP, 0.79, 0.90), {
            sceneDriftX: -1.8,
            midDriftX: 4.0,
            nearDriftX: 8.2
        });
    }
    updateBeatMorph(beats.b7a, currentP, 0.79, 0.845);
    updateBeatMorph(beats.b7b, currentP, 0.845, 0.90);

    // Stages 14 & 15: Stack & Education -> Contact & Finale (0.895 - 1.00)
    const m8 = sceneMorphWindow(currentP, 0.895, 1.00, 0, 5, 0, 0, false, true);
    setSceneMorph(scenes.s8, m8.active, m8.op, m8.tx, m8.ty, m8.sc);
    if (m8.active) {
        renderScenePlanes(scenes.s8, norm(currentP, 0.90, 1.00), {
            sceneDriftX: 0,
            sceneDriftY: -1.2,
            midDriftX: 0,
            midDriftY: 2.8,
            nearDriftX: 0,
            nearDriftY: 5.5
        });
    }
    updateBeatMorph(beats.bStack, currentP, 0.90, 0.955);
    updateBeatMorph(beats.b8, currentP, 0.955, 1.00, true);
}

function getScrollProgress() {
    const maxScroll = Math.max(1, spacer.scrollHeight - window.innerHeight);
    return clamp(window.scrollY / maxScroll, 0, 1);
}

function collectQATextBoxes() {
    const boxes = [];
    const selectors = [
        '#scene-1.is-active #cover-title-layer .cover-title',
        '#scene-1.is-active #cover-title-layer .cover-subtitle',
        '#scene-1.is-active #cover-title-layer .cover-stat strong',
        '#scene-1.is-active #cover-title-layer .cover-stat span',
        '#site-header.is-visible .brand-anchor span',
        '#site-header.is-visible .m3-pill-btn > span:first-child',
        '.story-beat.is-active .beat-kicker',
        '.story-beat.is-active .beat-headline',
        '.story-beat.is-active .beat-body',
        '.story-beat.is-active .beat-spec-row',
        '.story-beat.is-active .highlight-card strong',
        '.story-beat.is-active .highlight-card span',
        '.story-beat.is-active .stack-group span',
        '.story-beat.is-active .stack-group strong',
        '.story-beat.is-active .m3-pill-btn > span:first-child'
    ];
    document.querySelectorAll(selectors.join(', ')).forEach((el) => {
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        if (rect.width < 2 || rect.height < 2 || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.05) return;
        boxes.push({
            label: el.textContent.trim().slice(0, 42),
            color: style.color,
            fontSize: parseFloat(style.fontSize),
            fontWeight: style.fontWeight,
            x0: Math.round(rect.left),
            y0: Math.round(rect.top),
            x1: Math.round(rect.right),
            y1: Math.round(rect.bottom)
        });
    });
    window.__QA_TEXT_BOXES__ = boxes;
}

function wireDialogs() {
    document.querySelectorAll('[data-dialog]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const dlg = document.getElementById(trigger.dataset.dialog);
            if (dlg && typeof dlg.showModal === 'function') {
                dlg.showModal();
            }
        });
    });

    document.querySelectorAll('dialog.m3-dialog').forEach((dlg) => {
        dlg.querySelectorAll('.dialog-close').forEach((btn) => {
            btn.addEventListener('click', () => dlg.close());
        });
        dlg.addEventListener('click', (e) => {
            if (e.target === dlg) dlg.close();
        });
    });

    if (brandHome) {
        brandHome.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }
}

function waitForBeat0Images() {
    const beat0Imgs = Array.from(scenes.s1.querySelectorAll('img'));
    const checks = beat0Imgs.map((img) => new Promise((resolve) => {
        if (img.complete) {
            resolve();
            return;
        }
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
    }));
    const timeout = new Promise((resolve) => setTimeout(resolve, 4000));
    return Promise.race([Promise.all(checks), timeout]);
}

function warmDecodeOffscreen() {
    const offscreen = document.querySelectorAll('.scene-group:not(#scene-1) img, .transition-layer img');
    offscreen.forEach((img) => {
        if (typeof img.decode === 'function') {
            img.decode().catch(() => {});
        }
    });
}

async function init() {
    wireDialogs();

    if (isScreenshotMode) {
        loader.style.display = 'none';
        const pParam = parseFloat(params.get('p'));
        const targetP = Number.isFinite(pParam) ? clamp(pParam, 0, 1) : 0;
        renderAt(targetP);
        await waitForBeat0Images();
        await document.fonts.ready;
        renderAt(targetP);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                collectQATextBoxes();
                document.body.id = 'screenshot-ready';
            });
        });
        return;
    }

    await waitForBeat0Images();
    loader.classList.add('is-ready');
    warmDecodeOffscreen();

    const pParam = parseFloat(params.get('p'));
    if (Number.isFinite(pParam)) {
        const maxScroll = Math.max(1, spacer.scrollHeight - window.innerHeight);
        window.scrollTo(0, clamp(pParam, 0, 1) * maxScroll);
    }

    let lastP = -1;
    let lastPx = 0;
    let lastPy = 0;

    function tick() {
        pointerX += (targetPointerX - pointerX) * 0.08;
        pointerY += (targetPointerY - pointerY) * 0.08;
        const p = getScrollProgress();
        if (Math.abs(p - lastP) > 0.0001 || Math.abs(pointerX - lastPx) > 0.0005 || Math.abs(pointerY - lastPy) > 0.0005) {
            renderAt(p);
            lastP = p;
            lastPx = pointerX;
            lastPy = pointerY;
        }
        requestAnimationFrame(tick);
    }
    renderAt(getScrollProgress());
    requestAnimationFrame(tick);
}

init();
