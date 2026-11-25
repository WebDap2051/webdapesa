/* ==========================================================================
   Grupo Dapesa — Interaction & motion layer
   Vanilla JS, no dependencies.
   ========================================================================== */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const header = doc.querySelector('.site-header');
  const headerHeight = () => (header ? header.getBoundingClientRect().height : 88);

  /* ---------------------------------------------------------------- Utils */
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const easeOutExpo = t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

  /* ------------------------------------------------------------ Preloader */
  const preloader = doc.getElementById('preloader');
  const hero = doc.querySelector('.hero');
  const markReady = () => {
    doc.body.classList.add('is-ready');
    if (hero) hero.classList.add('is-ready');
    doc.querySelectorAll('.page-hero').forEach(el => el.classList.add('is-ready'));
  };

  if (preloader) {
    const bar = preloader.querySelector('.preloader__bar span');
    const pct = preloader.querySelector('[data-preloader-pct]');
    let progress = 0;
    let done = false;

    const paint = value => {
      progress = clamp(value, 0, 100);
      if (bar) bar.style.transform = `scaleX(${progress / 100})`;
      if (pct) pct.textContent = String(Math.round(progress)).padStart(3, '0');
    };

    const ticker = window.setInterval(() => {
      paint(progress + Math.random() * 16 + 4);
      if (progress >= 92) window.clearInterval(ticker);
    }, 110);

    const finish = () => {
      if (done) return;
      done = true;
      window.clearInterval(ticker);
      paint(100);
      window.setTimeout(() => {
        preloader.classList.add('is-done');
        markReady();
        window.setTimeout(() => preloader.remove(), 800);
      }, 260);
    };

    window.addEventListener('load', finish, { once: true });
    window.setTimeout(finish, 2400);
    if (reduceMotion) finish();
  } else {
    markReady();
  }

  /* ------------------------------------------------------ Hero title split */
  const heroTitle = doc.querySelector('.hero__title');
  if (heroTitle && !reduceMotion) {
    const buildWord = (node, className) => {
      const word = doc.createElement('span');
      word.className = 'word';
      const inner = doc.createElement('i');
      if (className) inner.className = className;
      inner.textContent = node.textContent;
      word.appendChild(inner);
      return word;
    };

    const fragment = doc.createDocumentFragment();
    let index = 0;

    Array.from(heroTitle.childNodes).forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach(chunk => {
          if (!chunk.trim()) {
            fragment.appendChild(doc.createTextNode(' '));
            return;
          }
          const word = buildWord({ textContent: chunk });
          word.style.setProperty('--i', index++);
          fragment.appendChild(word);
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const word = buildWord(node, node.className);
        word.style.setProperty('--i', index++);
        fragment.appendChild(word);
      }
    });

    heroTitle.textContent = '';
    heroTitle.appendChild(fragment);
  }

  /* --------------------------------------------------------- Scroll effects */
  const progressBar = doc.querySelector('.scroll-progress span');
  const toTop = doc.querySelector('.to-top');
  const parallaxItems = Array.from(doc.querySelectorAll('[data-parallax]'));
  let ticking = false;

  const applyScroll = () => {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;
    const docHeight = doc.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle('is-scrolled', y > 18);
    if (progressBar) progressBar.style.transform = `scaleX(${docHeight > 0 ? clamp(y / docHeight, 0, 1) : 0})`;
    if (toTop) toTop.classList.toggle('is-visible', y > 680);

    if (!reduceMotion) {
      const vh = window.innerHeight;
      parallaxItems.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const speed = parseFloat(el.dataset.parallax) || 0.12;
        const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    }
  };

  const requestScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(applyScroll);
    }
  };

  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll, { passive: true });
  applyScroll();

  /* ----------------------------------------------------------- Hero pointer */
  if (hero && finePointer && !reduceMotion) {
    const spot = hero.querySelector('.hero__spot');
    if (spot) {
      hero.addEventListener('pointermove', event => {
        const rect = hero.getBoundingClientRect();
        spot.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
        spot.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
      }, { passive: true });
    }
  }

  /* --------------------------------------------------------------- Reveals */
  const revealTargets = Array.from(doc.querySelectorAll('[data-reveal]'));
  const staggerBlocks = Array.from(doc.querySelectorAll('[data-stagger]'));

  staggerBlocks.forEach(block => {
    Array.from(block.children).forEach((child, i) => {
      child.style.setProperty('--d', `${Math.min(i * 0.09, 0.55)}s`);
    });
  });

  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealTargets.forEach(el => observer.observe(el));
    staggerBlocks.forEach(el => observer.observe(el));

    // Failsafe: never leave content hidden.
    window.setTimeout(() => {
      revealTargets.forEach(el => el.classList.add('is-in'));
      staggerBlocks.forEach(el => el.classList.add('is-in'));
    }, 4200);
  } else {
    revealTargets.forEach(el => el.classList.add('is-in'));
    staggerBlocks.forEach(el => el.classList.add('is-in'));
  }

  /* --------------------------------------------------------------- Counters */
  const counters = Array.from(doc.querySelectorAll('[data-count]'));
  if (counters.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const countObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseFloat(el.dataset.count) || 0;
          const duration = 1500;
          const start = performance.now();

          const frame = now => {
            const t = clamp((now - start) / duration, 0, 1);
            el.textContent = String(Math.round(easeOutExpo(t) * target));
            if (t < 1) window.requestAnimationFrame(frame);
          };
          window.requestAnimationFrame(frame);
          obs.unobserve(el);
        });
      }, { threshold: 0.6 });
      counters.forEach(el => countObserver.observe(el));
    } else {
      counters.forEach(el => { el.textContent = el.dataset.count; });
    }
  }

  /* -------------------------------------------------------- Mobile drawer */
  const toggle = doc.querySelector('.menu-toggle');
  const mobileNav = doc.getElementById('mobile-nav');

  const setMenu = open => {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
    doc.body.classList.toggle('is-locked', open);
    doc.body.classList.toggle('menu-open', open);
  };

  on(toggle, 'click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  mobileNav && mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });
  doc.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) setMenu(false);
  });

  /* ---------------------------------------------------------- Anchor scroll */
  doc.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const targetId = anchor.getAttribute('href');
      const target = targetId && doc.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight() - 16;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', targetId);
    });
  });

  /* ------------------------------------------------------------- Back to top */
  on(toTop, 'click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* -------------------------------------------------------- Magnetic buttons */
  if (finePointer && !reduceMotion) {
    doc.querySelectorAll('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', event => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------ Card pointers */
  if (finePointer && !reduceMotion) {
    doc.querySelectorAll('.svc-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--tx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--ty', `${event.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  /* ----------------------------------------------------------- Gallery + lightbox */
  const galleryItems = Array.from(doc.querySelectorAll('[data-lightbox]'));
  const lightbox = doc.getElementById('lightbox');

  if (lightbox && galleryItems.length) {
    const lightboxImg = lightbox.querySelector('[data-lightbox-img]');
    const lightboxCap = lightbox.querySelector('[data-lightbox-cap]');
    const lightboxCount = lightbox.querySelector('[data-lightbox-count]');
    const btnClose = lightbox.querySelector('.lightbox__close');
    const btnPrev = lightbox.querySelector('.lightbox__nav--prev');
    const btnNext = lightbox.querySelector('.lightbox__nav--next');
    let current = 0;
    let lastFocused = null;

    const render = index => {
      const item = galleryItems[index];
      if (!item) return;
      current = (index + galleryItems.length) % galleryItems.length;
      const full = item.dataset.lightbox;
      const caption = item.dataset.caption || '';
      lightboxImg.src = full;
      lightboxImg.alt = caption;
      if (lightboxCap) lightboxCap.textContent = caption;
      if (lightboxCount) lightboxCount.textContent = `${String(current + 1).padStart(2, '0')} / ${String(galleryItems.length).padStart(2, '0')}`;
    };

    const open = index => {
      lastFocused = doc.activeElement;
      render(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      doc.body.classList.add('is-locked');
      window.setTimeout(() => btnClose && btnClose.focus(), 120);
    };

    const close = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      doc.body.classList.remove('is-locked');
      lightboxImg.removeAttribute('src');
      if (lastFocused) lastFocused.focus();
    };

    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => open(index));
    });

    on(btnClose, 'click', close);
    on(btnPrev, 'click', () => render(current - 1));
    on(btnNext, 'click', () => render(current + 1));
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) close();
    });
    doc.addEventListener('keydown', event => {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') render(current - 1);
      if (event.key === 'ArrowRight') render(current + 1);
    });
  }

  /* ---------------------------------------------------------------- Form */
  const form = doc.getElementById('quoteForm');
  if (form) {
    const statusEl = form.querySelector('.form-status');
    const submitBtn = form.querySelector('button[type="submit"]');
    const success = doc.getElementById('formSuccess');
    const waLink = success && success.querySelector('[data-success-wa]');
    const mailLink = success && success.querySelector('[data-success-mail]');

    const fields = {
      name: form.querySelector('#f-name'),
      phone: form.querySelector('#f-phone'),
      email: form.querySelector('#f-email'),
      service: form.querySelector('#f-service'),
      message: form.querySelector('#f-message')
    };

    const setError = (input, message) => {
      const field = input.closest('.field');
      const errorEl = field && field.querySelector('.field__error');
      if (field) field.classList.add('is-error');
      if (errorEl) errorEl.textContent = message;
      input.setAttribute('aria-invalid', 'true');
    };

    const clearError = input => {
      const field = input.closest('.field');
      if (field) field.classList.remove('is-error');
      input.removeAttribute('aria-invalid');
    };

    Object.values(fields).forEach(input => {
      if (!input) return;
      input.addEventListener('input', () => clearError(input));
      input.addEventListener('change', () => clearError(input));
    });

    const validate = () => {
      let firstInvalid = null;
      const fail = (input, message) => {
        setError(input, message);
        if (!firstInvalid) firstInvalid = input;
      };

      if (!fields.name.value.trim() || fields.name.value.trim().length < 2) {
        fail(fields.name, 'Ingrese su nombre completo.');
      }
      const phoneDigits = fields.phone.value.replace(/\D/g, '');
      if (phoneDigits.length < 7) {
        fail(fields.phone, 'Ingrese un teléfono válido (mínimo 7 dígitos).');
      }
      if (fields.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.value.trim())) {
        fail(fields.email, 'Ingrese un correo electrónico válido.');
      }
      if (!fields.message.value.trim() || fields.message.value.trim().length < 5) {
        fail(fields.message, 'Cuéntenos brevemente qué servicio necesita.');
      }

      return firstInvalid;
    };

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (statusEl) { statusEl.textContent = ''; statusEl.classList.remove('is-ok'); }

      const invalid = validate();
      if (invalid) {
        if (statusEl) statusEl.textContent = 'Revise los campos marcados para continuar.';
        invalid.focus({ preventScroll: false });
        return;
      }

      const data = {
        name: fields.name.value.trim(),
        phone: fields.phone.value.trim(),
        email: fields.email.value.trim(),
        service: fields.service.value.trim(),
        message: fields.message.value.trim()
      };

      const lines = [
        'Hola Grupo Dapesa, deseo solicitar una cotización.',
        '',
        `Nombre: ${data.name}`,
        `Teléfono: ${data.phone}`,
        data.email ? `Correo: ${data.email}` : null,
        data.service ? `Servicio: ${data.service}` : null,
        '',
        `Mensaje: ${data.message}`
      ].filter(Boolean);

      const waUrl = `https://wa.me/593939865074?text=${encodeURIComponent(lines.join('\n'))}`;
      const mailUrl = `mailto:ventas@grupodapesa.com?subject=${encodeURIComponent('Solicitud de cotización — ' + data.name)}&body=${encodeURIComponent(lines.join('\n'))}`;

      if (waLink) waLink.href = waUrl;
      if (mailLink) mailLink.href = mailUrl;

      // Opened synchronously inside the submit gesture so popup blockers allow it.
      const popup = window.open(waUrl, '_blank');
      if (popup) popup.opener = null;

      if (submitBtn) submitBtn.classList.add('is-loading');
      if (statusEl) statusEl.textContent = 'Preparando su solicitud…';

      window.setTimeout(() => {
        if (submitBtn) submitBtn.classList.remove('is-loading');

        if (success) {
          success.classList.add('is-visible');
          success.setAttribute('aria-hidden', 'false');
          const firstBtn = success.querySelector('a, button');
          if (firstBtn) firstBtn.focus({ preventScroll: true });
        } else if (!popup) {
          window.location.href = mailUrl;
        }

        if (statusEl) {
          statusEl.textContent = popup
            ? 'Solicitud lista. Continúe la conversación en WhatsApp.'
            : 'Se abrió su cliente de correo con la solicitud.';
          statusEl.classList.add('is-ok');
        }
        form.reset();
      }, 750);
    });

    const closeSuccess = success && success.querySelector('[data-success-close]');
    on(closeSuccess, 'click', () => {
      success.classList.remove('is-visible');
      success.setAttribute('aria-hidden', 'true');
      if (statusEl) statusEl.textContent = '';
      const firstField = fields.name;
      if (firstField) firstField.focus({ preventScroll: true });
    });
  }

  /* --------------------------------------------------- Section links active */
  const sectionLinks = Array.from(doc.querySelectorAll('[data-scrollspy]'));
  if (sectionLinks.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        sectionLinks.forEach(link => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });

    doc.querySelectorAll('section[id]').forEach(section => spy.observe(section));
  }

  /* ---------------------------------------------------------------- FAQ */
  const faqItems = Array.from(doc.querySelectorAll('.faq-item'));
  faqItems.forEach(item => {
    const button = item.querySelector('.faq-q button');
    if (!button) return;
    button.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach(other => {
        other.classList.remove('is-open');
        const otherButton = other.querySelector('.faq-q button');
        if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', willOpen);
      button.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* --------------------------------------------------------- Image fallback */
  doc.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      img.style.opacity = '0';
      const parent = img.parentElement;
      if (parent) parent.style.background = 'linear-gradient(135deg,#0b2059,#17a7e0)';
    }, { once: true });
  });
})();
