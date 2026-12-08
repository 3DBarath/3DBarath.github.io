/**
 * Motion & Physics Enhancements
 * Integrates:
 *   - motiondivision/motion (spring-physics UI & scroll choreography)
 *   - juliangarnier/anime (SVG research chart & KPI counter animations)
 *   - franciscop/ola (real-time damped 3D pointer tilt on Hero Specimen Stage)
 */

export async function initMotionEnhancements() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const [motionRes, animeRes, olaRes] = await Promise.allSettled([
    import('https://cdn.jsdelivr.net/npm/motion@11.11.17/+esm'),
    import('https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js'),
    import('https://cdn.jsdelivr.net/npm/ola@1.1.1/+esm'),
  ]);

  const motionLib = motionRes.status === 'fulfilled' ? motionRes.value : null;
  const animeLib = animeRes.status === 'fulfilled' ? (animeRes.value.default || animeRes.value) : null;
  const OlaLib = olaRes.status === 'fulfilled' ? (olaRes.value.default || olaRes.value) : null;

  if (motionLib?.animate) {
    initSpringInteractions(motionLib);
  }

  if (typeof animeLib === 'function') {
    initHeroKpiCounters(animeLib);
    initResearchChartAnimation(animeLib);
  }

  if (typeof OlaLib === 'function') {
    initHeroSpecimenTilt(OlaLib);
  }
}

function initSpringInteractions({ animate, inView, spring }) {
  const heroStage = document.querySelector('.hero-specimen-stage');
  if (heroStage) {
    animate(
      heroStage,
      { opacity: [0, 1], transform: ['translateY(18px) scale(0.985)', 'translateY(0px) scale(1)'] },
      { duration: 0.75, easing: spring({ stiffness: 220, damping: 24, mass: 0.9 }) }
    );
  }

  document.querySelectorAll('.btn-primary, .btn-outline, .segmented-tab, .m3-pill-btn').forEach((el) => {
    el.addEventListener('pointerdown', () => {
      animate(el, { scale: 0.96 }, { duration: 0.12 });
    });
    const release = () => {
      animate(el, { scale: 1 }, { easing: spring({ stiffness: 420, damping: 22 }) });
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
  });

  document.querySelectorAll('.m3-pill-btn').forEach((btn) => {
    const arrow = btn.querySelector('.m3-pill-arrow');
    if (!arrow) return;
    btn.addEventListener('pointerenter', () => {
      animate(
        arrow,
        { transform: 'translateX(3px) scale(1.08)' },
        { easing: spring({ stiffness: 380, damping: 18 }) }
      );
    });
    btn.addEventListener('pointerleave', () => {
      animate(
        arrow,
        { transform: 'translateX(0px) scale(1)' },
        { easing: spring({ stiffness: 340, damping: 22 }) }
      );
    });
  });

  document.querySelectorAll('.m3-blob').forEach((blob, idx) => {
    const offset = idx % 2 === 0 ? 1 : -1;
    animate(
      blob,
      {
        transform: [
          'translate3d(0px, 0px, 0px) scale(1)',
          `translate3d(${offset * 8}px, -10px, 0px) scale(1.03)`,
          'translate3d(0px, 0px, 0px) scale(1)',
        ],
      },
      {
        duration: 7 + idx * 1.4,
        repeat: Infinity,
        easing: 'ease-in-out',
      }
    );
  });

  const m3Cards = document.querySelectorAll('.m3-card');
  if (m3Cards.length && typeof inView === 'function') {
    inView(
      '.m3-card',
      (info) => {
        const target = info.target || info;
        animate(
          target,
          { opacity: [0.4, 1], transform: ['translateY(14px) scale(0.985)', 'translateY(0px) scale(1)'] },
          { easing: spring({ stiffness: 240, damping: 22 }) }
        );
      },
      { amount: 0.12 }
    );
  }

  // Staggered spring reveal for Stack & Education columns
  const stackCols = document.querySelectorAll('#stack .grid > div');
  if (stackCols.length && typeof inView === 'function') {
    stackCols.forEach((col) => {
      col.style.opacity = '0';
    });
    inView('#stack', () => {
      stackCols.forEach((col, i) => {
        animate(
          col,
          { opacity: [0, 1], transform: ['translateY(16px)', 'translateY(0px)'] },
          { delay: i * 0.07, easing: spring({ stiffness: 260, damping: 24 }) }
        );
      });
    }, { amount: 0.15 });
  }
}

function initHeroKpiCounters(anime) {
  const heroStrip = document.querySelector('#hero .border-y.border-hairline');
  if (!heroStrip) return;

  const metricEls = heroStrip.querySelectorAll('.font-display.font-bold');
  metricEls.forEach((el) => {
    const raw = el.textContent.trim();
    if (raw === '1,200') {
      const state = { val: 0 };
      anime({
        targets: state,
        val: 1200,
        round: 1,
        duration: 1100,
        easing: 'easeOutExpo',
        update: () => {
          el.textContent = state.val.toLocaleString('en-US');
        },
      });
    } else if (raw === '37.7%') {
      const state = { val: 0 };
      anime({
        targets: state,
        val: 37.7,
        duration: 1200,
        easing: 'easeOutExpo',
        update: () => {
          el.textContent = `${state.val.toFixed(1)}%`;
        },
      });
    } else if (raw === '9 Products') {
      const state = { val: 0 };
      anime({
        targets: state,
        val: 9,
        round: 1,
        duration: 900,
        easing: 'easeOutExpo',
        update: () => {
          el.textContent = `${state.val} Products`;
        },
      });
    }
  });
}

function initResearchChartAnimation(anime) {
  const researchSvg = document.querySelector('#research svg');
  if (!researchSvg || !('IntersectionObserver' in window)) return;

  const rects = Array.from(researchSvg.querySelectorAll('rect[rx="3"]'));
  if (!rects.length) return;

  // Snapshot target geometry from HTML attributes before collapsing to baseline y=174
  const targets = rects.map((rect) => ({
    el: rect,
    y: Number(rect.getAttribute('y') || 174),
    height: Number(rect.getAttribute('height') || 0),
  }));

  targets.forEach(({ el }) => {
    el.setAttribute('y', '174');
    el.setAttribute('height', '0');
  });

  const thresholdLines = Array.from(researchSvg.querySelectorAll('line[stroke-dasharray]'));
  thresholdLines.forEach((line) => {
    line.style.opacity = '0';
  });

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();

      anime({
        targets: targets.map((t) => t.el),
        y: (_el, i) => targets[i].y,
        height: (_el, i) => targets[i].height,
        duration: 680,
        delay: anime.stagger(38),
        easing: 'easeOutQuart',
      });

      if (thresholdLines.length) {
        anime({
          targets: thresholdLines,
          opacity: [0, 1],
          duration: 500,
          delay: 520,
          easing: 'easeOutQuad',
        });
      }
    },
    { threshold: 0.25 }
  );

  observer.observe(researchSvg);
}

function initHeroSpecimenTilt(Ola) {
  const stage = document.querySelector('.hero-specimen-stage');
  const device = document.querySelector('.hero-device-wrap');
  const plate = document.querySelector('.hero-glass-plate');
  if (!stage || !device) return;

  // Skip on touch-primary devices
  if (window.matchMedia('(hover: none)').matches) return;

  const pos = Ola({ rx: 0, ry: 0, px: 0, py: 0 }, 240);
  let rafId = null;
  let active = false;

  const render = () => {
    const rx = pos.rx;
    const ry = pos.ry;
    const px = pos.px;
    const py = pos.py;

    device.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    if (plate) {
      plate.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
    }

    const settled =
      !active &&
      Math.abs(rx) < 0.03 &&
      Math.abs(ry) < 0.03 &&
      Math.abs(px) < 0.03 &&
      Math.abs(py) < 0.03;

    if (settled) {
      device.style.transform = '';
      if (plate) plate.style.transform = '';
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(render);
  };

  const ensureLoop = () => {
    if (!rafId) {
      rafId = requestAnimationFrame(render);
    }
  };

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    active = true;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pos.rx = -ny * 7.5;
    pos.ry = nx * 9.0;
    pos.px = nx * -10;
    pos.py = ny * -8;
    ensureLoop();
  });

  stage.addEventListener('pointerleave', () => {
    active = false;
    pos.rx = 0;
    pos.ry = 0;
    pos.px = 0;
    pos.py = 0;
    ensureLoop();
  });
}