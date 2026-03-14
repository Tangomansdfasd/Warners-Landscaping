/* ============================================================
   WARNERS LANDSCAPING — MAIN JAVASCRIPT
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     UTILITY
  ---------------------------------------------------------- */
  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  /* ----------------------------------------------------------
     PRELOADER
  ---------------------------------------------------------- */
  const preloader = qs('#preloader');

  if (preloader) {
    const brandEl = qs('.preloader-brand', preloader);
    const line = qs('.preloader-line', preloader);

    // Split brand name into individual letter spans
    if (brandEl) {
      const text = brandEl.textContent.trim();
      brandEl.innerHTML = text.split('').map(ch =>
        `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`
      ).join('');

      const chars = qsa('span', brandEl);
      chars.forEach((span, i) => {
        setTimeout(() => {
          span.style.transform = 'translateY(0)';
          span.style.opacity = '1';
        }, 180 + i * 50);
      });

      // Extend gold line after letters finish
      setTimeout(() => {
        if (line) line.style.width = '160px';
      }, 180 + chars.length * 50 + 150);
    }

    // Fade preloader out at 2.2s, then trigger hero
    setTimeout(() => {
      preloader.classList.add('complete');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 1000);
      const hero = qs('.hero');
      if (hero) hero.classList.add('loaded');
    }, 2300);

  } else {
    // No preloader on inner pages — trigger hero immediately
    const hero = qs('.hero');
    if (hero) {
      requestAnimationFrame(() => {
        setTimeout(() => hero.classList.add('loaded'), 80);
      });
    }
  }

  /* ----------------------------------------------------------
     CUSTOM CURSOR
  ---------------------------------------------------------- */
  const cursorDot  = qs('.cursor-dot');
  const cursorRing = qs('.cursor-ring');
  const cursorLabel = qs('.cursor-label');

  if (cursorDot && cursorRing) {
    let mx = 0, my = 0;
    let rx = 0, ry = 0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.left = mx + 'px';
      cursorDot.style.top  = my + 'px';
    });

    (function animateRing() {
      rx += (mx - rx) * 0.11;
      ry += (my - ry) * 0.11;
      cursorRing.style.left = rx + 'px';
      cursorRing.style.top  = ry + 'px';
      requestAnimationFrame(animateRing);
    })();

    // Show/hide cursor on page enter/leave
    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity  = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity  = '1';
      cursorRing.style.opacity = '1';
    });

    // Hoverable elements → ring expands + gold
    function addHoverListeners(root) {
      qsa('a, button, .service-hover-item, .blog-card, input, textarea, .testimonial-dot, .back-to-top', root).forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursorRing.classList.add('is-hovered');
          cursorDot.style.transform = 'translate(-50%,-50%) scale(0.4)';
        });
        el.addEventListener('mouseleave', () => {
          cursorRing.classList.remove('is-hovered');
          cursorDot.style.transform = 'translate(-50%,-50%) scale(1)';
        });
      });

      // Image elements → ring grows with "View" label
      qsa('img, .blog-card-image, .about-image-wrap, .about-snippet-image', root).forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursorRing.classList.remove('is-hovered');
          cursorRing.classList.add('is-image');
          if (cursorLabel) cursorLabel.textContent = 'View';
        });
        el.addEventListener('mouseleave', () => {
          cursorRing.classList.remove('is-image');
        });
      });
    }

    addHoverListeners(document);
  }

  /* ----------------------------------------------------------
     NAVIGATION — SCROLL STYLE + ACTIVE LINK
  ---------------------------------------------------------- */
  const nav = qs('.nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mark active nav link
    const currentFile = location.pathname.split('/').pop() || 'index.html';
    qsa('.nav-links a', nav).forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentFile || (currentFile === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }

  /* ----------------------------------------------------------
     MOBILE NAV TOGGLE
  ---------------------------------------------------------- */
  const navToggle  = qs('.nav-toggle');
  const navOverlay = qs('.nav-overlay');

  if (navToggle && navOverlay) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.classList.toggle('open');
      navOverlay.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    qsa('a', navOverlay).forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navOverlay.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ----------------------------------------------------------
     INTERSECTION OBSERVER — GENERAL REVEAL
  ---------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  qsa('.reveal, .section-divider').forEach(el => revealObserver.observe(el));

  /* ----------------------------------------------------------
     IMAGE CURTAIN REVEAL
  ---------------------------------------------------------- */
  const curtainObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('revealed'), 80);
        curtainObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  // About/snippet image wraps (curtain is child)
  qsa('.about-image-wrap, .about-snippet-image').forEach(el => curtainObserver.observe(el));
  // Blog card curtains
  qsa('.blog-card-curtain').forEach(el => curtainObserver.observe(el));

  /* ----------------------------------------------------------
     SERVICES HOVER — BACKGROUND IMAGE SWAP
  ---------------------------------------------------------- */
  const serviceHoverItems = qsa('.service-hover-item');
  const serviceBgItems    = qsa('.services-hover-bg-item');

  if (serviceHoverItems.length && serviceBgItems.length) {
    // Activate first bg on load
    if (serviceBgItems[0]) serviceBgItems[0].classList.add('active');

    serviceHoverItems.forEach((item, i) => {
      item.addEventListener('mouseenter', () => {
        serviceBgItems.forEach(bg => bg.classList.remove('active'));
        if (serviceBgItems[i]) serviceBgItems[i].classList.add('active');
      });
    });

    const hoverSection = qs('.services-hover-section');
    if (hoverSection) {
      hoverSection.addEventListener('mouseleave', () => {
        serviceBgItems.forEach(bg => bg.classList.remove('active'));
        if (serviceBgItems[0]) serviceBgItems[0].classList.add('active');
      });
    }
  }

  /* ----------------------------------------------------------
     STATS COUNTER — SMOOTH COUNT-UP
  ---------------------------------------------------------- */
  const statsObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const dur    = 2200;
      const start  = performance.now();

      function tick(now) {
        const t  = Math.min((now - start) / dur, 1);
        const e  = 1 - Math.pow(1 - t, 3); // ease-out cubic
        el.textContent = Math.round(e * target);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      statsObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  qsa('.stat-number').forEach(el => statsObserver.observe(el));

  /* ----------------------------------------------------------
     TESTIMONIALS ROTATION
  ---------------------------------------------------------- */
  const testimonialItems  = qsa('.testimonial-item');
  const progressFill      = qs('.testimonial-progress-fill');
  const dots              = qsa('.testimonial-dot');
  const DURATION          = 6000;
  let   currentIdx        = 0;
  let   testimonialTimer  = null;

  function showTestimonial(idx) {
    testimonialItems.forEach((item, i) => {
      item.classList.toggle('active', i === idx);
    });
    dots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
    currentIdx = idx;

    // Reset + run progress bar
    if (progressFill) {
      progressFill.style.transition = 'none';
      progressFill.style.width = '0%';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        progressFill.style.transition = `width ${DURATION}ms linear`;
        progressFill.style.width = '100%';
      }));
    }
  }

  function advanceTestimonial() {
    showTestimonial((currentIdx + 1) % testimonialItems.length);
  }

  if (testimonialItems.length > 1) {
    showTestimonial(0);
    testimonialTimer = setInterval(advanceTestimonial, DURATION);

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        clearInterval(testimonialTimer);
        showTestimonial(i);
        testimonialTimer = setInterval(advanceTestimonial, DURATION);
      });
    });
  } else if (testimonialItems.length === 1) {
    testimonialItems[0].classList.add('active');
  }

  /* ----------------------------------------------------------
     BACK TO TOP
  ---------------------------------------------------------- */
  const backToTop = qs('.back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------
     CONTACT FORM — SIMULATED SUBMIT
  ---------------------------------------------------------- */
  const contactForm = qs('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const success = qs('.form-success');
      contactForm.style.opacity = '0';
      contactForm.style.transition = 'opacity 0.5s';
      setTimeout(() => {
        contactForm.style.display = 'none';
        if (success) { success.style.display = 'block'; }
      }, 500);
    });
  }

})();
