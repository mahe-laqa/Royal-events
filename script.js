/* ==========================================================================
   ROYAL EVENTS — Main JavaScript
   Lightweight, accessible, beginner-friendly vanilla JavaScript
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. Sticky Header Shadow on Scroll
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  if (header) {
    const updateHeaderShadow = () => {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    updateHeaderShadow();
    window.addEventListener('scroll', updateHeaderShadow, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Responsive Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu-wrap');
  let navBackdrop = document.querySelector('.nav-backdrop');

  if (navToggle && navMenu) {
    if (!navBackdrop) {
      navBackdrop = document.createElement('div');
      navBackdrop.className = 'nav-backdrop';
      document.body.appendChild(navBackdrop);
    }

    const setMenuOpen = (isOpen) => {
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navMenu.classList.toggle('open', isOpen);
      navBackdrop.classList.toggle('open', isOpen);
      document.body.classList.toggle('nav-open', isOpen);
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      setMenuOpen(!isOpen);
    });

    navBackdrop.addEventListener('click', () => setMenuOpen(false));

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920 && navMenu.classList.contains('open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Gentle Scroll-Reveal Animations (respects prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealItems.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     4. Portfolio Category Filter & Lightbox Preview
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  if (filterButtons.length > 0 && portfolioItems.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        portfolioItems.forEach((item) => {
          const matches = filter === 'all' || item.dataset.category === filter;
          item.classList.toggle('hidden', !matches);
        });
      });
    });
  }

  const lightbox = document.getElementById('portfolioLightbox');
  if (lightbox) {
    const lightboxImg = lightbox.querySelector('.lightbox-img');
    const lightboxCat = lightbox.querySelector('.lightbox-cat');
    const lightboxTitle = lightbox.querySelector('.lightbox-title');
    const lightboxClose = lightbox.querySelector('.lightbox-close');

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      document.body.classList.remove('lightbox-open');
    };

    portfolioItems.forEach((item) => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        if (!img) return;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCat.textContent = item.dataset.label || '';
        lightboxTitle.textContent = item.dataset.title || '';
        lightbox.classList.add('open');
        document.body.classList.add('lightbox-open');
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Contact Form Front-End Validation (Demo Mode Only)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const eventType = document.getElementById('eventType');
    const message = document.getElementById('message');

    const setFieldError = (input, isInvalid) => {
      const group = input.closest('.form-group');
      if (group) {
        group.classList.toggle('invalid', isInvalid);
      }
      input.setAttribute('aria-invalid', String(isInvalid));
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+]?[\d\s()-]{7,20}$/;

    const validateField = (input) => {
      const val = input.value.trim();
      if (input === fullName) {
        const invalid = val.length < 2;
        setFieldError(input, invalid);
        return !invalid;
      }
      if (input === email) {
        const invalid = !emailRegex.test(val);
        setFieldError(input, invalid);
        return !invalid;
      }
      if (input === phone) {
        const invalid = !phoneRegex.test(val);
        setFieldError(input, invalid);
        return !invalid;
      }
      if (input === eventType) {
        const invalid = val === '';
        setFieldError(input, invalid);
        return !invalid;
      }
      if (input === message) {
        const invalid = val.length < 10;
        setFieldError(input, invalid);
        return !invalid;
      }
      return true;
    };

    [fullName, email, phone, eventType, message].forEach((field) => {
      if (!field) return;
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.form-group')?.classList.contains('invalid')) {
          validateField(field);
        }
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const validName = validateField(fullName);
      const validEmail = validateField(email);
      const validPhone = validateField(phone);
      const validType = validateField(eventType);
      const validMsg = validateField(message);

      if (validName && validEmail && validPhone && validType && validMsg) {
        if (formSuccess) {
          const submittedName = fullName.value.trim();
          const selectedEvent = eventType.options[eventType.selectedIndex].text;
          formSuccess.innerHTML = `
            <strong>Thank you, ${submittedName}! (Demo Preview)</strong>
            Your sample inquiry for <em>${selectedEvent}</em> passed validation.
            Please note this is a front-end demonstration form only — no message has been emailed or stored.
          `;
          formSuccess.classList.add('visible');
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        contactForm.reset();
      } else if (formSuccess) {
        formSuccess.classList.remove('visible');
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Hide Broken Images Cleanly to Reveal Luxury Gradient Fallback
     ------------------------------------------------------------------------ */
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.opacity = '0';
    });
  });

  /* ------------------------------------------------------------------------
     7. Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
