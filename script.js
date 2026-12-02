document.addEventListener('DOMContentLoaded', () => {
  const floatingNav = document.getElementById('floatingNav');
  const heroSection = document.getElementById('trang-chu');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks = document.querySelectorAll('[data-nav]');
  const sections = document.querySelectorAll('section[id], footer[id]');
  const scrollProgress = document.getElementById('scrollProgress');
  const spotlightCard = document.getElementById('spotlightCard');

  if (window.self !== window.top) {
    document.documentElement.classList.add('is-embedded');
  }

  // Smooth scroll for internal anchor links (safe inside sandboxed iframes like Google Sites)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Toggle mobile navigation drawer
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Top scroll progress bar + floating sticky navigation
  const updateScrollUI = () => {
    if (scrollProgress) {
      if (window.innerHeight > 1400) {
        scrollProgress.style.width = '0%';
      } else {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        scrollProgress.style.width = `${pct}%`;
      }
    }

    if (floatingNav && heroSection) {
      if (window.innerHeight > 1400) {
        floatingNav.classList.remove('is-visible');
        return;
      }
      const heroBottom = heroSection.getBoundingClientRect().bottom;
      floatingNav.classList.toggle('is-visible', heroBottom < 180);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Highlight active navigation link based on scroll position
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
    });
  };

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0.05,
      }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Interactive Spotlight Reveal Card (click/tap toggle for touch + keyboard support)
  if (spotlightCard) {
    const toggleSpotlight = () => {
      const revealed = spotlightCard.classList.toggle('is-revealed');
      spotlightCard.setAttribute('aria-expanded', String(revealed));
    };

    spotlightCard.addEventListener('click', toggleSpotlight);
    spotlightCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleSpotlight();
      }
    });
  }

  // Subtle Hero Banner mouse-follow glow parallax
  const heroRight = document.querySelector('.hero-right');
  const heroGlow = document.querySelector('.hero-right__violet-glow');
  if (heroRight && heroGlow && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroRight.addEventListener('mousemove', (e) => {
      const rect = heroRight.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 32;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 32;
      heroGlow.style.transform = `translate(${x}px, ${y}px)`;
    });
    heroRight.addEventListener('mouseleave', () => {
      heroGlow.style.transform = '';
    });
  }

  // Staggered Scroll-Reveal animations for cards and content blocks
  const revealTargets = document.querySelectorAll(
    '.spotlight-card, .sub-panel, .exp-card, .pipeline-step, .media-card, .philosophy-card, .contact-banner'
  );
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stretchedEmbed = window.innerHeight > 1400;

  if (!reducedMotion && !stretchedEmbed && 'IntersectionObserver' in window) {
    revealTargets.forEach((el, idx) => {
      el.classList.add('reveal-on-scroll');
      el.style.setProperty('--reveal-delay', `${(idx % 4) * 55}ms`);
    });

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.05,
      }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    // Ensure elements already near top animate in smoothly after first paint
    setTimeout(() => {
      revealTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.classList.add('is-visible');
        }
      });
    }, 80);
  }

  // Copy contact details with iframe-safe fallback
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to execCommand fallback inside sandboxed iframes
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;

      const ok = await copyText(text);
      if (ok) {
        const original = btn.textContent;
        btn.textContent = 'Đã chép';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1800);
      } else {
        const range = document.createRange();
        const siblingLink = btn.previousElementSibling;
        if (siblingLink) {
          range.selectNodeContents(siblingLink);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    });
  });

  // Lightbox image preview for project screenshots
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');

  if (lightbox && lightboxImg && lightboxCaption) {
    const closeLightbox = () => {
      lightbox.classList.remove('is-open', 'is-stretched');
      lightbox.style.removeProperty('--lightbox-offset');
      lightbox.setAttribute('aria-hidden', 'true');
    };

    document.querySelectorAll('[data-lightbox-img]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const src = trigger.getAttribute('data-lightbox-img');
        const cap = trigger.getAttribute('data-lightbox-caption') || '';
        if (!src) return;

        // Keep lightbox visible near the clicked card when embedded in a tall stretched iframe
        if (window.innerHeight > 1400) {
          const rect = trigger.getBoundingClientRect();
          const offset = Math.max(24, rect.top - 120);
          lightbox.style.setProperty('--lightbox-offset', `${offset}px`);
          lightbox.classList.add('is-stretched');
        } else {
          lightbox.classList.remove('is-stretched');
        }

        lightboxImg.src = src;
        lightboxImg.alt = cap;
        lightboxCaption.textContent = cap;
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
      });
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }
});
