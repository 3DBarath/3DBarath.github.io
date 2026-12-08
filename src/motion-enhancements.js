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
    initScrollChoreography(motionLib);
  }

  if (typeof animeLib === 'function') {
    initHeroKpiCounters(animeLib);
    initResearchChartAnimation(animeLib);
  }

  if (typeof OlaLib === 'function') {
    initHeroSpecimenTilt(OlaLib);
  }
}

function initSpringInteractions({ animate, inView }) {
  const easeJelly = [0.34, 1.35, 0.64, 1];
  const easeSettle = [0.16, 1, 0.3, 1];

  const heroWave = document.querySelector('#hero .m3-hero-wave');
  if (heroWave) {
    animate(
      heroWave,
      { transform: ['translateX(24px) scale(0.97)', 'translateX(0px) scale(1)'] },
      { duration: 0.75, easing: easeSettle }
    );
  }

  const heroPhone = document.querySelector('#hero .hardware-phone');
  if (heroPhone) {
    animate(
      heroPhone,
      { transform: ['translateY(14px) scale(0.975)', 'translateY(0px) scale(1)'] },
      { duration: 0.65, easing: easeSettle }
    );
  }

  const heroBadge = document.querySelector('#hero .m3-hero-live-badge');
  if (heroBadge) {
    animate(
      heroBadge,
      { transform: ['rotate(-9deg) scale(0.9)', 'rotate(-4deg) scale(1)'] },
      { duration: 0.55, delay: 0.14, easing: easeJelly }
    );
  }

  document.querySelectorAll('.btn-primary, .btn-outline, .segmented-tab, .m3-pill-btn').forEach((el) => {
    el.addEventListener('pointerdown', () => {
      animate(el, { scale: 0.96 }, { duration: 0.12 });
    });
    const release = () => {
      animate(el, { scale: 1 }, { duration: 0.32, easing: easeJelly });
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
        { duration: 0.28, easing: easeJelly }
      );
    });
    btn.addEventListener('pointerleave', () => {
      animate(
        arrow,
        { transform: 'translateX(0px) scale(1)' },
        { duration: 0.24, easing: easeSettle }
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
          { duration: 0.45, easing: easeJelly }
        );
      },
      { amount: 0.12 }
    );
  }

  // Staggered spring reveal for Stack & Education columns (always visible by default)
  const stackCols = document.querySelectorAll('#stack .grid > div');
  if (stackCols.length && typeof inView === 'function') {
    inView('#stack', () => {
      stackCols.forEach((col, i) => {
        animate(
          col,
          { transform: ['translateY(10px)', 'translateY(0px)'] },
          { duration: 0.45, delay: i * 0.06, easing: easeSettle }
        );
      });
    }, { amount: 0.1 });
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
  const stage = document.querySelector('#hero .lg\\:col-span-5');
  const device = document.querySelector('#hero .hardware-phone');
  const plate = document.querySelector('#hero .m3-hero-live-badge');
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
      plate.style.transform = `rotate(-4deg) translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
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

function initScrollChoreography({ animate, inView, scroll }) {
  const easeJelly = [0.34, 1.35, 0.64, 1];
  const easeSettle = [0.16, 1, 0.3, 1];

  const heroCopy = document.querySelectorAll('#hero .lg\\:col-span-7 > *');
  if (heroCopy.length) {
    heroCopy.forEach((el, idx) => {
      animate(
        el,
        { opacity: [0.2, 1], transform: ['translateY(12px)', 'translateY(0px)'] },
        { duration: 0.48, delay: idx * 0.06, easing: easeSettle }
      );
    });
  }

  const heroSection = document.querySelector('#hero');
  const heroWave = document.querySelector('#hero .m3-hero-wave');
  if (heroSection && heroWave && typeof scroll === 'function') {
    scroll(
      animate(heroWave, { transform: ['translateY(0px)', 'translateY(42px)'] }, { easing: 'linear' }),
      { target: heroSection, offset: ['start start', 'end start'] }
    );
  }

  if (typeof inView === 'function') {
    const expItems = document.querySelectorAll('#experience .space-y-8 > div, #experience article');
    if (expItems.length) {
      inView(
        '#experience',
        () => {
          expItems.forEach((item, idx) => {
            animate(
              item,
              { opacity: [0.35, 1], transform: ['translateX(-12px)', 'translateX(0px)'] },
              { duration: 0.46, delay: idx * 0.07, easing: easeSettle }
            );
          });
        },
        { amount: 0.12 }
      );
    }

    const stackPills = document.querySelectorAll('#stack .flex-wrap > span');
    if (stackPills.length) {
      inView(
        '#stack',
        () => {
          stackPills.forEach((pill, idx) => {
            animate(
              pill,
              { opacity: [0.25, 1], transform: ['scale(0.9)', 'scale(1)'] },
              { duration: 0.36, delay: Math.min(idx * 0.02, 0.4), easing: easeJelly }
            );
          });
        },
        { amount: 0.12 }
      );
    }

    const contactEls = document.querySelectorAll('#contact h2, #contact p, #contact .m3-pill-btn');
    if (contactEls.length) {
      inView(
        '#contact',
        () => {
          contactEls.forEach((el, idx) => {
            animate(
              el,
              { opacity: [0.25, 1], transform: ['translateY(14px)', 'translateY(0px)'] },
              { duration: 0.48, delay: idx * 0.07, easing: easeJelly }
            );
          });
        },
        { amount: 0.18 }
      );
    }
  }
}