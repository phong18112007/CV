document.addEventListener('DOMContentLoaded', () => {
  const floatingNav = document.getElementById('floatingNav');
  const heroSection = document.getElementById('trang-chu');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks = document.querySelectorAll('[data-nav]');
  const sections = document.querySelectorAll('section[id], footer[id]');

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

  // Show compact floating nav when scrolled past the top hero bar
  if (floatingNav && heroSection) {
    const toggleFloatingNav = () => {
      const heroBottom = heroSection.getBoundingClientRect().bottom;
      if (heroBottom < 180) {
        floatingNav.classList.add('is-visible');
      } else {
        floatingNav.classList.remove('is-visible');
      }
    };
    window.addEventListener('scroll', toggleFloatingNav, { passive: true });
    toggleFloatingNav();
  }

  // Highlight active navigation link based on scroll position
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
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

    sections.forEach((sec) => observer.observe(sec));
  }

  // Copy contact details with instant visual feedback
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        const original = btn.textContent;
        btn.textContent = 'Đã chép';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1800);
      } catch {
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
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxImg.src = '';
    };

    document.querySelectorAll('[data-lightbox-img]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const src = trigger.getAttribute('data-lightbox-img');
        const cap = trigger.getAttribute('data-lightbox-caption') || '';
        if (!src) return;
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
