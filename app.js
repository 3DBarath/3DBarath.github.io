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
    s2: document.getElementById('scene-2'),
    s3: document.getElementById('scene-3'),
    s4: document.getElementById('scene-4'),
    s5: document.getElementById('scene-5'),
    s6: document.getElementById('scene-6'),
    s7: document.getElementById('scene-7'),
    s8: document.getElementById('scene-8')
};

const beats = {
    b2: document.getElementById('beat-2'),
    b3: document.getElementById('beat-3'),
    b4: document.getElementById('beat-4'),
    b5: document.getElementById('beat-5'),
    b6: document.getElementById('beat-6'),
    b7: document.getElementById('beat-7'),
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

function setLayerTransform(el, tx, ty, scale = 1, blurPx = 0) {
    if (!el) return;
    el.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`;
    if (blurPx > 0.15 && !prefersReducedMotion) {
        el.style.filter = `blur(${blurPx.toFixed(2)}px)`;
    } else if (el.style.filter && el.style.filter !== 'none') {
        el.style.filter = 'none';
    }
}

function setSceneVisibility(group, active, clipPath = 'none') {
    if (!group) return;
    if (active) {
        group.classList.add('is-active');
        group.style.clipPath = clipPath;
    } else {
        group.classList.remove('is-active');
        group.style.clipPath = 'none';
        group.querySelectorAll('.layer-img').forEach((img) => {
            img.style.willChange = 'auto';
            if (img.style.filter && img.style.filter !== 'none') {
                img.style.filter = 'none';
            }
        });
    }
}

function updateBeatVisibility(beatEl, opacity, tyPx = 0) {
    if (!beatEl) return;
    if (opacity <= 0.01) {
        beatEl.classList.remove('is-active');
        beatEl.style.opacity = '0';
    } else {
        beatEl.classList.add('is-active');
        beatEl.style.opacity = opacity.toFixed(3);
        const isCentered = beatEl.classList.contains('beat-center-top') && window.innerWidth >= 768;
        const baseTx = isCentered ? '-50%' : '0px';
        beatEl.style.transform = `translate3d(${baseTx}, ${tyPx.toFixed(1)}px, 0)`;
    }
}

function beatOpacityCurve(p, start, end) {
    if (p < start || p > end) return 0;
    const fadeInEnd = start + 0.022;
    const fadeOutStart = end - 0.022;
    if (p < fadeInEnd) return easeInOut(norm(p, start, fadeInEnd));
    if (p > fadeOutStart) return 1 - easeInOut(norm(p, fadeOutStart, end));
    return 1;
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
        zScene.style.willChange = 'transform';
        const sx = (config.scenePanX || 0) + motion * (config.sceneDriftX || -1.8) + px * -0.45;
        const sy = (config.scenePanY || 0) + motion * (config.sceneDriftY || -0.8) + py * -0.35;
        setLayerTransform(zScene, sx, sy, config.sceneScale || 1.08);
    }

    if (zMid) {
        zMid.style.willChange = 'transform';
        const mx = motion * (config.midDriftX || -4.5) + px * 0.9;
        const my = Math.max(0, motion * (config.midDriftY || 3.2)) + py * 0.6;
        setLayerTransform(zMid, mx, my, 1.04);
    }

    if (zNear) {
        zNear.style.willChange = 'transform';
        const nx = motion * (config.nearDriftX || -9.5) + px * 1.9;
        const ny = motion * (config.nearDriftY || 4.8) + py * 1.2;
        setLayerTransform(zNear, nx, ny, config.nearScale || 1.05);
    }
}

function renderAt(p) {
    const currentP = clamp(p, 0, 1);

    const showHeader = currentP > 0.02;
    header.classList.toggle('is-visible', showHeader);
    header.inert = !showHeader;

    // Scene 1: Cover (0.00 - 0.13)
    const s1Active = currentP <= 0.13;
    setSceneVisibility(scenes.s1, s1Active);
    if (s1Active) {
        renderScenePlanes(scenes.s1, norm(currentP, 0.00, 0.10), {
            sceneDriftX: -1.5,
            midDriftX: -4.0,
            nearDriftX: 10.0,
            nearDriftY: 4.5
        });
        if (coverTitleLayer) {
            const titleFade = 1 - easeInOut(norm(currentP, 0.055, 0.10));
            const titleTy = prefersReducedMotion ? 0 : norm(currentP, 0.00, 0.10) * -18;
            coverTitleLayer.style.opacity = titleFade.toFixed(3);
            coverTitleLayer.style.transform = `translate3d(0, ${titleTy.toFixed(1)}px, 0)`;
        }
    }

    // Transition 1: Sage Column Wipe (0.09 - 0.13)
    const t1Active = currentP > 0.09 && currentP < 0.13;
    if (transitions.t1) {
        transitions.t1.classList.toggle('is-active', t1Active);
        if (t1Active) {
            const colTx = (0.5 - easeInOut(norm(currentP, 0.09, 0.13))) * 115;
            setLayerTransform(transitions.t1.querySelector('img'), colTx, 0, 1.06);
        }
    }

    // Scene 2: GCES Hostel (0.11 - 0.26)
    const s2Active = currentP >= 0.11 && currentP <= 0.26;
    if (s2Active) {
        const s2Clip = currentP < 0.13
            ? `inset(0 0 0 ${(100 - easeInOut(norm(currentP, 0.11, 0.13)) * 100).toFixed(2)}%)`
            : 'none';
        setSceneVisibility(scenes.s2, true, s2Clip);
        renderScenePlanes(scenes.s2, norm(currentP, 0.13, 0.23), {
            sceneDriftX: -2.0,
            midDriftX: 4.2,
            nearDriftX: 8.5
        });
    } else {
        setSceneVisibility(scenes.s2, false);
    }
    const b2Op = beatOpacityCurve(currentP, 0.13, 0.24);
    updateBeatVisibility(beats.b2, b2Op, prefersReducedMotion ? 0 : (1 - b2Op) * 14);

    // Transition 2: Amber Horizontal Band (0.23 - 0.27)
    const t2Active = currentP > 0.23 && currentP < 0.27;
    if (transitions.t2) {
        transitions.t2.classList.toggle('is-active', t2Active);
        if (t2Active) {
            const beamTy = (0.5 - easeInOut(norm(currentP, 0.23, 0.27))) * 125;
            setLayerTransform(transitions.t2.querySelector('img'), 0, beamTy, 1.06);
        }
    }

    // Scene 3: ConnectLnx (0.25 - 0.39)
    const s3Active = currentP >= 0.25 && currentP <= 0.39;
    if (s3Active) {
        const s3Clip = currentP < 0.27
            ? `inset(${(100 - easeInOut(norm(currentP, 0.25, 0.27)) * 100).toFixed(2)}% 0 0 0)`
            : 'none';
        setSceneVisibility(scenes.s3, true, s3Clip);
        renderScenePlanes(scenes.s3, norm(currentP, 0.27, 0.36), {
            sceneDriftX: -2.2,
            midDriftX: 4.5,
            nearDriftX: 9.0
        });
    } else {
        setSceneVisibility(scenes.s3, false);
    }
    const b3Op = beatOpacityCurve(currentP, 0.27, 0.37);
    updateBeatVisibility(beats.b3, b3Op, prefersReducedMotion ? 0 : (1 - b3Op) * 14);

    // Transition 3: Symmetrical Parting Doors (0.36 - 0.40)
    const t3Active = currentP > 0.36 && currentP < 0.40;
    if (transitions.t3) {
        transitions.t3.classList.toggle('is-active', t3Active);
        if (t3Active) {
            const t3Norm = norm(currentP, 0.36, 0.40);
            const closedness = t3Norm < 0.5 ? easeInOut(t3Norm * 2) : easeInOut((1 - t3Norm) * 2);
            const openOffset = (1 - closedness) * 56;
            setLayerTransform(transitions.t3.querySelector('.door-left'), -openOffset, 0, 1.04);
            setLayerTransform(transitions.t3.querySelector('.door-right'), openOffset, 0, 1.04);
        }
    }

    // Scene 4: Smart Expense Tracker (0.38 - 0.52)
    const s4Active = currentP >= 0.38 && currentP <= 0.52;
    if (s4Active) {
        setSceneVisibility(scenes.s4, true);
        renderScenePlanes(scenes.s4, norm(currentP, 0.40, 0.49), {
            sceneDriftX: 2.0,
            midDriftX: -4.2,
            nearDriftX: -8.8
        });
    } else {
        setSceneVisibility(scenes.s4, false);
    }
    const b4Op = beatOpacityCurve(currentP, 0.40, 0.50);
    updateBeatVisibility(beats.b4, b4Op, prefersReducedMotion ? 0 : (1 - b4Op) * 14);

    // Scene 5: Aztrox Release CLI (0.49 - 0.65, clean upward pan)
    const s5Active = currentP >= 0.49 && currentP <= 0.65;
    if (s5Active) {
        const s5Clip = currentP < 0.52
            ? `inset(${(100 - easeInOut(norm(currentP, 0.49, 0.52)) * 100).toFixed(2)}% 0 0 0)`
            : 'none';
        setSceneVisibility(scenes.s5, true, s5Clip);
        renderScenePlanes(scenes.s5, norm(currentP, 0.52, 0.62), {
            sceneDriftX: -2.0,
            midDriftX: 4.0,
            nearDriftX: 8.5
        });
    } else {
        setSceneVisibility(scenes.s5, false);
    }
    const b5Op = beatOpacityCurve(currentP, 0.52, 0.63);
    updateBeatVisibility(beats.b5, b5Op, prefersReducedMotion ? 0 : (1 - b5Op) * 14);

    // Transition 4: M3 Rounded Aperture Zoom (0.62 - 0.66)
    const t4Active = currentP > 0.62 && currentP < 0.66;
    if (transitions.t4) {
        transitions.t4.classList.toggle('is-active', t4Active);
        if (t4Active) {
            const t4Norm = easeInOut(norm(currentP, 0.62, 0.66));
            const apScale = 1.0 + t4Norm * 1.45;
            const apBlur = t4Norm > 0.45 ? (t4Norm - 0.45) * 8 : 0;
            setLayerTransform(transitions.t4.querySelector('img'), 0, 0, apScale, apBlur);
        }
    }

    // Scene 6: Two-Player Games & Stockfish (0.64 - 0.78)
    const s6Active = currentP >= 0.64 && currentP <= 0.78;
    if (s6Active) {
        scenes.s6.style.opacity = (currentP < 0.66 ? easeInOut(norm(currentP, 0.64, 0.66)) : 1).toFixed(3);
        setSceneVisibility(scenes.s6, true);
        renderScenePlanes(scenes.s6, norm(currentP, 0.66, 0.75), {
            sceneDriftX: 2.0,
            midDriftX: -4.0,
            nearDriftX: -8.5
        });
    } else {
        setSceneVisibility(scenes.s6, false);
    }
    const b6Op = beatOpacityCurve(currentP, 0.66, 0.76);
    updateBeatVisibility(beats.b6, b6Op, prefersReducedMotion ? 0 : (1 - b6Op) * 14);

    // Scene 7: Thinkster Math QA & XSum Research (0.75 - 0.91)
    const s7Active = currentP >= 0.75 && currentP <= 0.91;
    if (s7Active) {
        const s7Clip = currentP < 0.78
            ? `inset(0 ${(100 - easeInOut(norm(currentP, 0.75, 0.78)) * 100).toFixed(2)}% 0 0)`
            : 'none';
        setSceneVisibility(scenes.s7, true, s7Clip);
        renderScenePlanes(scenes.s7, norm(currentP, 0.78, 0.89), {
            sceneDriftX: -1.8,
            midDriftX: 4.0,
            nearDriftX: 8.2
        });
    } else {
        setSceneVisibility(scenes.s7, false);
    }
    const b7Op = beatOpacityCurve(currentP, 0.78, 0.89);
    updateBeatVisibility(beats.b7, b7Op, prefersReducedMotion ? 0 : (1 - b7Op) * 14);

    // Scene 8: Finale & Stack (0.89 - 1.00)
    const s8Active = currentP >= 0.89;
    if (s8Active) {
        const s8Clip = currentP < 0.93
            ? `inset(${((1 - easeInOut(norm(currentP, 0.89, 0.93))) * 100).toFixed(2)}% 0 0 0)`
            : 'none';
        setSceneVisibility(scenes.s8, true, s8Clip);
        renderScenePlanes(scenes.s8, norm(currentP, 0.93, 1.00), {
            sceneDriftX: 0,
            sceneDriftY: -1.2,
            midDriftX: 0,
            midDriftY: 2.8,
            nearDriftX: 0,
            nearDriftY: 5.5
        });
    } else {
        setSceneVisibility(scenes.s8, false);
    }
    const b8Op = currentP < 0.925 ? 0 : easeInOut(norm(currentP, 0.925, 0.95));
    updateBeatVisibility(beats.b8, b8Op, prefersReducedMotion ? 0 : (1 - b8Op) * 12);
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
        '#scene-1.is-active #cover-title-layer .cover-chip',
        '#site-header.is-visible .brand-anchor span',
        '#site-header.is-visible .m3-pill-btn > span:first-child',
        '.story-beat.is-active .beat-headline',
        '.story-beat.is-active .beat-body',
        '.story-beat.is-active .beat-spec-row',
        '.story-beat.is-active .stack-pill',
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

    function tick() {
        pointerX += (targetPointerX - pointerX) * 0.08;
        pointerY += (targetPointerY - pointerY) * 0.08;
        renderAt(getScrollProgress());
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

init();
