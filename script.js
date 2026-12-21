/* ========================================================================
   KTH FORMULA STUDENT · Mockup 6
   Scroll-triggered reveals + animated number counters + marquee pausing.
   ======================================================================== */

// Use the matching first frame and reselect the video if the layout switches.
const heroVideo = document.querySelector('.hero__video');
if (heroVideo) {
  const mobileVideo = window.matchMedia('(max-width: 1000px)');
  const setPoster = () => {
    heroVideo.poster = mobileVideo.matches ? 'hero-mobile-poster.webp' : 'hero-poster.webp';
  };
  setPoster();
  mobileVideo.addEventListener('change', () => {
    setPoster();
    heroVideo.load();
  });
}

// The campaign strip appears on the homepage only.
const appeal = document.querySelector('.appeal');
if (appeal) {
  const dismissal = 'kthfs-break-in-appeal-dismissed';
  try { appeal.hidden = sessionStorage.getItem(dismissal) === 'yes'; } catch {}
  appeal.querySelector('.appeal__close').addEventListener('click', () => {
    appeal.hidden = true;
    try { sessionStorage.setItem(dismissal, 'yes'); } catch {}
  });
  new ResizeObserver(() => {
    appeal.parentElement.style.setProperty('--appeal-height', appeal.offsetHeight + 'px');
  }).observe(appeal);
}

// ---------- Nav: shadow on scroll ----------
const nav = document.getElementById('anav');
const onScroll = () => {
  if (!nav) return;
  nav.classList.toggle('is-scrolled', window.scrollY > 20);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Nav: hamburger menu ----------
const navToggle = document.querySelector('.anav__toggle');
const navLinks = document.querySelector('.anav__links');
if (navToggle && navLinks && nav) {
  const mobileNav = window.matchMedia('(max-width: 1000px)');
  const pageContent = document.querySelectorAll('body > main, body > footer');
  const shade = document.createElement('div');
  shade.className = 'anav__shade';
  shade.setAttribute('aria-hidden', 'true');
  nav.after(shade);
  navLinks.setAttribute('aria-label', 'Main');
  const updateMenuLabel = () => {
    navToggle.setAttribute('aria-label', nav.classList.contains('is-open') ? 'Close menu' : 'Open menu');
  };
  updateMenuLabel();
  const closeNav = (restoreFocus = false) => {
    if (restoreFocus) navToggle.focus();
    nav.classList.remove('is-open');
    navLinks.inert = mobileNav.matches;
    updateMenuLabel();
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-nav-open');
    pageContent.forEach((element) => { element.inert = false; });
  };
  const openNav = () => {
    nav.classList.add('is-open');
    navLinks.inert = false;
    updateMenuLabel();
    navLinks.scrollTop = 0;
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-nav-open');
    pageContent.forEach((element) => { element.inert = true; });
    navLinks.querySelector('a').focus({ preventScroll: true });
  };
  navLinks.inert = mobileNav.matches;
  shade.addEventListener('click', () => closeNav(true));
  nav.addEventListener('click', (event) => {
    if (event.target === nav && nav.classList.contains('is-open')) closeNav(true);
  });
  navToggle.addEventListener('click', () => {
    nav.classList.contains('is-open') ? closeNav(true) : openNav();
  });
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobileNav.matches) closeNav(true);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (!nav.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeNav(true);
    if (e.key !== 'Tab') return;

    const first = nav.querySelector('.anav__brand');
    const focused = document.activeElement;
    if (e.shiftKey && focused === first) {
      e.preventDefault();
      navToggle.focus();
    } else if (!e.shiftKey && focused === navToggle) {
      e.preventDefault();
      first.focus();
    }
  });
  mobileNav.addEventListener('change', () => {
    const restoreFocus = mobileNav.matches && navLinks.contains(document.activeElement);
    closeNav(restoreFocus);
  });
}

// ---------- Hero aurora (cursor-tracked gradient blobs) ----------
const ahero = document.getElementById('ahero');
if (ahero && !matchMedia('(hover: none)').matches) {
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0, active = false;
  const onMove = (e) => {
    const rect = ahero.getBoundingClientRect();
    targetX = e.clientX - (rect.left + rect.width / 2);
    targetY = e.clientY - (rect.top + rect.height / 2);
    if (!active) { active = true; requestAnimationFrame(tick); }
  };
  const tick = () => {
    currentX += (targetX - currentX) * 0.07;
    currentY += (targetY - currentY) * 0.07;
    ahero.style.setProperty('--mx', currentX.toFixed(1) + 'px');
    ahero.style.setProperty('--my', currentY.toFixed(1) + 'px');
    if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
      requestAnimationFrame(tick);
    } else {
      active = false;
    }
  };
  window.addEventListener('mousemove', onMove, { passive: true });

  const aheroObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        ahero.querySelectorAll('.ahero__blob').forEach((b) => {
          b.style.animationPlayState = e.isIntersecting ? 'running' : 'paused';
        });
      });
    },
    { threshold: 0 }
  );
  aheroObs.observe(ahero);
}

// ---------- Optional photos: progressive enhancement ----------
// If the configured image actually exists, swap it in (secondary hero
// background, or a car archive photo). If it 404s, the existing aurora
// hero / text placeholder is left exactly as it is — no broken icons.
const tryLoadImage = (src, onLoad) => {
  if (!src) return;
  const img = new Image();
  img.onload = () => onLoad(src);
  img.src = src;
};

document.querySelectorAll('.ahero[data-hero-photo]').forEach((hero) => {
  const mobile = window.matchMedia('(max-width: 1000px)');
  const photoSource = () => mobile.matches && hero.dataset.mobilePhoto
    ? hero.dataset.mobilePhoto : hero.dataset.heroPhoto;
  const setPhoto = () => {
    tryLoadImage(photoSource(), (src) => {
      if (src !== photoSource()) return;
      hero.style.setProperty('--hero-photo', 'url("' + src + '")');
      hero.classList.add('has-hero-photo');
    });
  };
  setPhoto();
  if (hero.dataset.mobilePhoto) mobile.addEventListener('change', setPhoto);
});

document.querySelectorAll('[data-car-photo]').forEach((box) => {
  tryLoadImage(box.dataset.carPhoto, (src) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.loading = 'lazy';
    box.textContent = '';
    box.appendChild(img);
    box.classList.add('has-photo');
  });
});

// ---------- Fade-in observer ----------
const fadeIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-shown');
      fadeIO.unobserve(e.target);
    });
  },
  { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.fade-in').forEach((el) => fadeIO.observe(el));

// Also observe the vision title and signature so their nested
// highlight-bar / rule-draw animations fire independently.
document
  .querySelectorAll('.vision__title, .vision__sig')
  .forEach((el) => {
    const extraIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-shown');
          extraIO.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );
    extraIO.observe(el);
  });

// ---------- SVG stroke draw-in on scroll ----------
const drawObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e, i) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      try {
        const len = el.getTotalLength ? el.getTotalLength() : 2000;
        el.style.strokeDasharray = len;
        el.style.strokeDashoffset = len;
        void el.getBoundingClientRect();
        el.style.transition = `stroke-dashoffset 1.8s cubic-bezier(0.65,0,0.35,1) ${i * 0.08}s`;
        el.style.strokeDashoffset = 0;
      } catch (_) {
        el.classList.add('is-drawn');
      }
      drawObs.unobserve(el);
    });
  },
  { threshold: 0.2 }
);
document.querySelectorAll('.draw-in').forEach((el) => drawObs.observe(el));

// ---------- Animated number counters ----------
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const countObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      if (!Number.isFinite(target)) return;
      const duration = 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        el.textContent = Math.round(easeOut(p) * target).toString();
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  },
  { threshold: 0.5 }
);
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('[data-count]').forEach((el) => countObs.observe(el));
}

// ---------- Team filter (Team page) ----------
const filterBtns = document.querySelectorAll('.afilter');
if (filterBtns.length) {
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const target = btn.dataset.filter;
      document.querySelectorAll('.adir').forEach((dir) => {
        if (target === 'all') {
          dir.style.display = '';
        } else {
          dir.style.display = dir.dataset.dept === target ? '' : 'none';
        }
      });
    });
  });
}

// ---------- Horizontal strip prev/next buttons ----------
document.querySelectorAll('.strip').forEach((strip) => {
  const scroller = strip.querySelector('.strip__scroller');
  if (!scroller) return;
  strip.querySelectorAll('.strip__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const first = scroller.querySelector('.strip__shot');
      if (!first) return;
      const step = first.getBoundingClientRect().width + 20;
      scroller.scrollBy({ left: btn.dataset.dir === 'next' ? step : -step, behavior: 'smooth' });
    });
  });
});

// ---------- FAQ accordion (About page) ----------
document.querySelectorAll('.afaq__list').forEach((list) => {
  const sections = Array.from(list.querySelectorAll('.afaq__q'), (button) => ({
    button,
    panel: document.getElementById(button.getAttribute('aria-controls')),
  })).filter(({ panel }) => panel);

  const setExpanded = ({ button, panel }, expanded) => {
    button.setAttribute('aria-expanded', String(expanded));
    panel.toggleAttribute('inert', !expanded);
  };

  sections.forEach((section) => {
    setExpanded(section, false);
    section.button.addEventListener('click', () => {
      const open = section.button.getAttribute('aria-expanded') === 'true';
      sections.forEach((entry) => setExpanded(entry, entry === section && !open));
    });
  });
  list.classList.add('is-enhanced');
});

// ---------- YouTube lite embed (click thumbnail → load iframe) ----------
document.querySelectorAll('[data-video]').forEach((el) => {
  const activate = () => {
    if (el.classList.contains('is-playing')) return;
    const id = el.dataset.video;
    const start = parseInt(el.dataset.videoStart, 10);
    const params = new URLSearchParams({
      autoplay: '1',
      rel: '0',
      playsinline: '1',
      modestbranding: '1',
    });
    if (Number.isFinite(start) && start > 0) params.set('start', String(start));
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params.toString()}`;
    iframe.title = 'KTH Formula Student documentary';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    el.appendChild(iframe);
    el.classList.add('is-playing');
  };
  el.addEventListener('click', activate);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
  });
});

// ---------- Pause the partners marquee when offscreen ----------
const marObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      e.target.style.animationPlayState = e.isIntersecting ? 'running' : 'paused';
    });
  },
  { threshold: 0 }
);
document.querySelectorAll('.apart__track').forEach((track) => {
  marObs.observe(track);
  const banner = track.closest('.apart__marq');
  if (!banner || !track.getAnimations) return;
  // Change playback speed without reinterpreting elapsed time as a new position.
  const speed = rate => {
    const slide = track.getAnimations().find(a => a.animationName === 'aPartSlide');
    slide?.updatePlaybackRate?.(rate);
  };
  banner.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') speed(0.5);
  });
  banner.addEventListener('pointerleave', () => speed(1));
  banner.addEventListener('pointercancel', () => speed(1));
});

// ---------- Horizontal carousel (shared: team photos, Instagram feed) ----------
document.querySelectorAll('.acarousel').forEach((carousel) => {
  const viewport = carousel.querySelector('.acarousel__viewport');
  const track = carousel.querySelector('.acarousel__track');
  const slides = Array.from(carousel.querySelectorAll('.acarousel__slide'));
  const prevBtn = carousel.querySelector('.acarousel__btn--prev');
  const nextBtn = carousel.querySelector('.acarousel__btn--next');
  const curEl = carousel.querySelector('.acarousel__counter-cur');
  const totalEl = carousel.querySelector('.acarousel__counter-total');
  const progressBar = carousel.querySelector('.acarousel__progress-bar');
  if (!viewport || !track || !slides.length) return;

  if (totalEl) totalEl.textContent = String(slides.length).padStart(2, '0');

  const slideStep = () => {
    if (slides.length < 2) return viewport.clientWidth;
    return slides[1].offsetLeft - slides[0].offsetLeft; // slide width + gap
  };

  const maxScroll = () => viewport.scrollWidth - viewport.clientWidth;

  const update = () => {
    const step = slideStep() || 1;
    const idx = Math.round(viewport.scrollLeft / step);
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    if (curEl) curEl.textContent = String(clamped + 1).padStart(2, '0');
    if (progressBar) {
      const pct = maxScroll() > 0 ? (viewport.scrollLeft / maxScroll()) * 100 : 100;
      progressBar.style.width = Math.max(5, Math.min(100, pct)) + '%';
    }
    if (prevBtn) prevBtn.toggleAttribute('disabled', viewport.scrollLeft <= 1);
    if (nextBtn) nextBtn.toggleAttribute('disabled', viewport.scrollLeft >= maxScroll() - 1);
  };

  const scrollBySlides = (dir) => {
    viewport.scrollBy({ left: dir * slideStep(), behavior: 'smooth' });
  };

  prevBtn && prevBtn.addEventListener('click', () => scrollBySlides(-1));
  nextBtn && nextBtn.addEventListener('click', () => scrollBySlides(1));

  let scrollRaf = 0;
  viewport.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      update();
    });
  });

  window.addEventListener('resize', () => requestAnimationFrame(update));

  update();
});

// ========================================================
// ANIMATION LAYER (reveal variants, scroll-progress, tilt,
// magnetic buttons, hero spotlight, back-to-top, auto-decorate)
// ========================================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

(() => {
  if (prefersReducedMotion) return;

  // ---- Auto-decorate: tag common elements with reveal classes ----
  const autoReveal = (selector, variant, staggered) => {
    document.querySelectorAll(selector).forEach((el) => {
      if (
        el.classList.contains('fade-in') ||
        el.classList.contains('reveal') ||
        el.classList.contains('reveal-up') ||
        el.classList.contains('reveal-down') ||
        el.classList.contains('reveal-left') ||
        el.classList.contains('reveal-right') ||
        el.classList.contains('reveal-zoom') ||
        el.classList.contains('reveal-blur') ||
        el.classList.contains('reveal-clip')
      ) return;
      el.classList.add(variant);
    });
    if (staggered) {
      document.querySelectorAll(staggered).forEach((parent) => {
        if (!parent.classList.contains('stagger')) parent.classList.add('stagger');
      });
    }
  };

  autoReveal('.pillars__grid > .pillar',   'reveal-up',   '.pillars__grid');
  autoReveal('.vnums__grid > .vnums__cell','reveal-zoom', '.vnums__grid');
  autoReveal('.ahall__grid > .hcar',       'reveal-up',   '.ahall__grid');
  autoReveal('.acarousel--ig .acarousel__slide', 'reveal-up', '.acarousel--ig .acarousel__track');
  autoReveal('.jwhy__grid > .jwhy__card',  'reveal-up',   '.jwhy__grid');
  autoReveal('.jwork__grid > .jwork__card','reveal-up',   '.jwork__grid');
  autoReveal('.jseason__steps > .jseason__step', 'reveal-up', '.jseason__steps');
  autoReveal('.jfit__list > li',           'reveal-up',   '.jfit__list');
  autoReveal('.jfaq__list > .jfaq__item',  'reveal-up',   '.jfaq__list');
  autoReveal('.ajoin__side > .ajoin__card','reveal-right', '.ajoin__side');
  autoReveal('.ajoin__points > li',        'reveal-left', '.ajoin__points');
  autoReveal('.carlist__grid > .carcard',  'reveal-up',   '.carlist__grid');
  autoReveal('.carfeature__card',          'reveal-zoom');
  autoReveal('.strip__scroller > .strip__shot', 'reveal-up', '.strip__scroller');
  autoReveal('.agallery__grid > .agallery__shot', 'reveal-clip', '.agallery__grid');
  autoReveal('.adirs__stack > .adir',      'reveal-up',   '.adirs__stack');
  autoReveal('.amem-grid > .amem',         'reveal-up',   '.amem-grid');
  autoReveal('.simplepart__grid > .ppartner', 'reveal-up','.simplepart__grid');

  // sections / headers / headings get a subtle reveal
  autoReveal('.vsh, .ash',                 'reveal-left');
  autoReveal('h2',                         'reveal');
  // Reveal individual archive cards only. The full single-column list
  // can be too tall to reach the observer threshold on a phone.
  autoReveal('.jwhy, .jfit, .jwork, .jseason, .ajoin, .jfaq, .carfeature', 'reveal');

  // Amber emphasis text shimmer
  document.querySelectorAll(
    '.vision__title em, .jwhy__card h3 em, .jwork__title em, .jseason__title em, .jfaq__title em, .afooter__title em'
  ).forEach((el) => el.classList.add('shimmer-text'));

  // Primary amber CTA buttons: pulse ring
  document.querySelectorAll('.afooter__cta .abtn--amber').forEach((el) => el.classList.add('glow-pulse'));

  // ---- Reveal observer ----
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-revealed');
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll(
    '.reveal, .reveal-up, .reveal-down, .reveal-left, .reveal-right, .reveal-zoom, .reveal-blur, .reveal-clip'
  ).forEach((el) => revealObs.observe(el));
})();

// ---- Scroll progress bar ----
(() => {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  const fill = document.createElement('div');
  fill.className = 'scroll-progress__bar';
  bar.appendChild(fill);
  document.body.appendChild(bar);

  let raf = 0;
  const update = () => {
    raf = 0;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
  };
  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });
  update();
})();

// ---- Back-to-top button ----
(() => {
  const btn = document.createElement('button');
  btn.className = 'to-top';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '↑';
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
  document.body.appendChild(btn);

  let raf = 0;
  const update = () => {
    raf = 0;
    btn.classList.toggle('is-visible', window.scrollY > 600);
  };
  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });
  update();
})();

// ---- Mouse tilt on cards ----
(() => {
  if (prefersReducedMotion) return;
  const selector = '.jwork__card, .jwhy__card, .pillar, .carcard, .carfeature__card, .hcar';
  document.querySelectorAll(selector).forEach((el) => {
    el.classList.add('tilt');
    let raf = 0;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const ry = (x - 0.5) * 7;
      const rx = (0.5 - y) * 6;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
          el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        });
      }
    };
    const onLeave = () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
  });
})();

// ---- Magnetic primary buttons ----
(() => {
  if (prefersReducedMotion) return;
  document.querySelectorAll('.abtn--amber, .abtn--xl').forEach((el) => {
    let raf = 0;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          el.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.22).toFixed(1)}px)`;
        });
      }
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();

// ---- Hero spotlight follow (home only) ----
(() => {
  if (prefersReducedMotion) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty('--sx', (e.clientX - rect.left) + 'px');
    hero.style.setProperty('--sy', (e.clientY - rect.top) + 'px');
  });
})();

// ---- Parallax on hero titles (subtle) ----
(() => {
  if (prefersReducedMotion) return;
  const targets = document.querySelectorAll('.hero__content, .ahero__over');
  if (!targets.length) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    targets.forEach((t) => {
      t.style.transform = `translateY(${(y * -0.08).toFixed(1)}px)`;
    });
  };
  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });
})();

// ---- Count-up on carfeature specs (when visible) ----
(() => {
  if (prefersReducedMotion) return;
  const nums = document.querySelectorAll('.carfeature__specs dd');
  if (!nums.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const original = el.textContent;
      io.unobserve(el);
      const match = original.match(/^(\d[\d,]*(?:\.\d+)?)([^\d]*)$/);
      if (!match) return;
      const [, number, suffix] = match;
      const n = Number(number.replaceAll(',', ''));
      const decimals = (number.split('.')[1] || '').length;
      const format = new Intl.NumberFormat('en', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: number.includes(','),
      });
      const start = performance.now();
      const dur = 1400;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const v = easeOut(p) * n;
        el.textContent = p < 1 ? format.format(v) + suffix : original;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });
  nums.forEach((el) => io.observe(el));
})();

// ---------- Team page: scroll-spy for sticky team nav chips ----------
(() => {
  const teamNav = document.getElementById('ateamnav');
  if (!teamNav) return;

  const chips = Array.from(teamNav.querySelectorAll('.ateamnav__chip'));
  const sectionIds = chips.map((c) => c.getAttribute('href').slice(1));
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!sections.length) return;

  const chipById = new Map();
  chips.forEach((c) => chipById.set(c.getAttribute('href').slice(1), c));

  const setActive = (id) => {
    chips.forEach((c) => c.classList.remove('is-active'));
    const target = chipById.get(id);
    if (target) {
      target.classList.add('is-active');
      // keep the active chip in view inside the horizontal scroller
      const navInner = teamNav.querySelector('.ateamnav__inner');
      if (navInner) {
        const rect = target.getBoundingClientRect();
        const parentRect = navInner.getBoundingClientRect();
        if (rect.left < parentRect.left || rect.right > parentRect.right) {
          navInner.scrollTo({
            left: target.offsetLeft - navInner.clientWidth / 2 + target.clientWidth / 2,
            behavior: 'smooth',
          });
        }
      }
    }
  };

  // Keep the highlighted subgroup aligned with the visible heading,
  // even when the sticky controls wrap or the page jumps several sections.
  let current, frame = 0;
  const syncSection = () => {
    frame = 0;
    const edge = window.scrollY + teamNav.getBoundingClientRect().bottom + 56;
    let active = sections[0].id;
    for (const section of sections) {
      // The entrance animation moves the drawn heading 40px below its layout position.
      let top = 0;
      for (let node = section; node; node = node.offsetParent) top += node.offsetTop;
      if (top > edge) break;
      active = section.id;
    }
    if (active !== current) {
      current = active;
      setActive(active);
    }
  };
  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(syncSection);
  };
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  scheduleUpdate();

  // smooth scroll on chip click (CSS scroll-margin-top handles offset)
  chips.forEach((c) => {
    c.addEventListener('click', (e) => {
      const id = c.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      let top = 0;
      for (let node = target; node; node = node.offsetParent) top += node.offsetTop;
      top -= document.querySelector('.anav').offsetHeight + teamNav.offsetHeight + 18;
      window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      history.replaceState(null, '', '#' + id);
      current = id;
      setActive(id);
    });
  });
})();

// Desktop gallery shared by the homepage cars and the Cars archive.
(() => {
  const tiles = Array.from(document.querySelectorAll('.hcar:not(.hcar--archive), .carfeature__photo, .carcard'));
  if (!tiles.length || !window.HTMLDialogElement) return;
  const desktop = matchMedia('(min-width: 1001px)');
  const items = tiles.map(tile => {
    const home = tile.matches('.hcar');
    const card = tile.closest('.carfeature__card') || tile;
    const photo = card.querySelector('[data-car-photo],.hcar__photo');
    const name = card.querySelector('.carfeature__name,.carcard__name,.hcar__name').textContent.trim();
    const year = card.querySelector('.carfeature__year,.carcard__year,.hcar__year').textContent.trim();
    return {tile, home, photo, name, year, src:photo.dataset.carPhoto || photo.querySelector('img').src};
  });
  const modal = document.createElement('dialog');
  modal.className = 'car-view';
  modal.setAttribute('aria-labelledby','car-view-name');
  modal.innerHTML = `
    <button type="button" class="car-view__close" aria-label="Close photo" autofocus>×</button>
    <button type="button" class="car-view__prev" aria-label="Previous car">←</button>
    <figure>
      <img alt="">
      <figcaption aria-live="polite">
        <strong id="car-view-name"></strong>
        <span class="car-view__year"></span>
        <a>View on Cars page ↗</a>
      </figcaption>
    </figure>
    <button type="button" class="car-view__next" aria-label="Next car">→</button>`;
  document.body.append(modal);
  let index = 0;
  const image = modal.querySelector('img'), details = modal.querySelector('a');
  image.addEventListener('load', () => {
    image.classList.toggle('car-view__small', image.naturalWidth < 800);
  });
  function show(n) {
    const step = n < index ? -1 : 1;
    for (let i=0; i<items.length; i++) {
      const candidate = (n + i*step + items.length*2) % items.length;
      if (items[candidate].tile.classList.contains('car-enlarge')) {
        index = candidate;
        break;
      }
    }
    const {name,year,src,home,tile} = items[index];
    image.alt = name + ' race car';
    image.src = src;
    modal.querySelector('strong').textContent = name;
    modal.querySelector('.car-view__year').textContent = year;
    details.hidden = !home;
    if (home) details.setAttribute('href',tile.getAttribute('href'));
    if (!modal.open) modal.showModal();
  }
  modal.querySelector('.car-view__prev').onclick = () => show(index - 1);
  modal.querySelector('.car-view__next').onclick = () => show(index + 1);
  modal.querySelector('.car-view__close').onclick = () => modal.close();
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  const refresh = () => {
    if (!desktop.matches && modal.open) modal.close();
    items.forEach(({tile,home,photo,name}) => {
      const active = desktop.matches && (home || photo.classList.contains('has-photo'));
      tile.classList.toggle('car-enlarge',active);
      if (active) {
        tile.removeAttribute('aria-hidden');
        tile.setAttribute('aria-haspopup','dialog');
        tile.setAttribute('aria-label','Enlarge ' + name + ' photo');
        if (!home) { tile.tabIndex=0; tile.setAttribute('role','button'); }
      } else {
        tile.removeAttribute('aria-haspopup');
        tile.removeAttribute('aria-label');
        if (!home) { tile.removeAttribute('tabindex'); tile.removeAttribute('role'); }
        if (tile === photo) tile.setAttribute('aria-hidden','true');
      }
    });
  };
  items.forEach(({tile,home,photo}, i) => {
    if (!home) new MutationObserver(refresh).observe(photo,{attributeFilter:['class']});
    tile.addEventListener('click',e => {
      if (!tile.classList.contains('car-enlarge') || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(i);
    });
    if (!home) tile.addEventListener('keydown',e => {
      if (desktop.matches && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        tile.click();
      }
    });
  });
  desktop.addEventListener('change',refresh);
  refresh();
})();
