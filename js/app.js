(() => {
  'use strict';

  // ── 1. Mobile Navigation Toggle ──────────────────────────────────
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    const mobileQuery = window.matchMedia('(max-width: 880px)');

    const syncNavForViewport = () => {
      if (mobileQuery.matches) {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        siteNav.hidden = !isOpen;
      } else {
        siteNav.hidden = false;
        navToggle.setAttribute('aria-expanded', 'false');
      }
    };

    const closeNav = () => {
      if (!mobileQuery.matches) return;
      navToggle.setAttribute('aria-expanded', 'false');
      siteNav.hidden = true;
    };

    navToggle.addEventListener('click', () => {
      const nextOpen = navToggle.getAttribute('aria-expanded') !== 'true';
      navToggle.setAttribute('aria-expanded', String(nextOpen));
      siteNav.hidden = !nextOpen;
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        closeNav();
        navToggle.focus();
      }
    });

    mobileQuery.addEventListener('change', syncNavForViewport);
    syncNavForViewport();
  }

  // ── 2. Top-Layer Lightbox Dialog ─────────────────────────────────
  const dialog = document.getElementById('lightbox');
  const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));

  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
  }

  async function closeTopLayer(el) {
    if (!el.open) return;
    if (!supportsTopLayerExit()) {
      el.setAttribute('data-closing', '');
      const animations = el.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 2000)),
        ]);
      }
      if (!el.hasAttribute('data-closing')) return;
      el.removeAttribute('data-closing');
    }
    el.close();
  }

  if (dialog && triggers.length > 0) {
    const imgEl = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');
    const captionEl = document.getElementById('lightbox-caption');
    const counterEl = document.getElementById('lightbox-counter');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const closeBtn = document.getElementById('lightbox-close');

    let currentIndex = 0;

    const showItem = (index) => {
      currentIndex = (index + triggers.length) % triggers.length;
      const item = triggers[currentIndex];
      const src = item.getAttribute('data-lightbox-src') || '';
      const title = item.getAttribute('data-lightbox-title') || '';
      const caption = item.getAttribute('data-lightbox-caption') || '';
      const alt = item.getAttribute('data-lightbox-alt') || title;
      const width = item.getAttribute('data-lightbox-width');
      const height = item.getAttribute('data-lightbox-height');

      imgEl.src = src;
      imgEl.alt = alt;
      if (width && height) {
        imgEl.width = Number(width);
        imgEl.height = Number(height);
      } else {
        imgEl.removeAttribute('width');
        imgEl.removeAttribute('height');
      }

      titleEl.textContent = title;
      captionEl.textContent = caption;
      counterEl.textContent = `${currentIndex + 1} / ${triggers.length}`;
    };

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => {
        dialog.removeAttribute('data-closing');
        showItem(index);
        if (!dialog.open) {
          dialog.showModal();
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => showItem(currentIndex - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => showItem(currentIndex + 1));
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeTopLayer(dialog));
    }

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeTopLayer(dialog);
    });

    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showItem(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showItem(currentIndex + 1);
      }
    });

    // Fallback for browsers without <dialog closedby="any"> support (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInsideDialog =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isInsideDialog) return;
        closeTopLayer(dialog);
      });
    }
  }

  // ── 3. Copy Studio Email Button ──────────────────────────────────
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-email-status');

  if (copyBtn && copyStatus) {
    let resetTimer;
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'info@2devsstudio.com';
      try {
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = 'Copied info@2devsstudio.com';
      } catch {
        copyStatus.textContent = email;
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyStatus.textContent = '';
      }, 3000);
    });
  }

  // ── 4. Scrollspy Navigation ──────────────────────────────────────
  if (siteNav) {
    const navAnchors = Array.from(siteNav.querySelectorAll('a[href^="#"]'));
    const sections = navAnchors
      .map((link) => {
        const id = link.getAttribute('href')?.slice(1);
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    if (navAnchors.length > 0 && sections.length > 0) {
      if (CSS.supports('scroll-target-group: auto')) {
        const syncAriaCurrent = () => {
          const currentLink = siteNav.querySelector('a:target-current');
          if (!currentLink) return;
          navAnchors.forEach((link) => {
            if (link === currentLink) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        };

        syncAriaCurrent();
        document.addEventListener('scrollend', syncAriaCurrent, { passive: true });
      } else {
        const setActiveLink = (activeId) => {
          navAnchors.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('target-current', isActive);
            if (isActive) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        };

        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                setActiveLink(entry.target.id);
              }
            }
          },
          { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
        );

        sections.forEach((section) => observer.observe(section));
      }
    }
  }
})();
