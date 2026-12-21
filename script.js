(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // Mobile Navigation Dropdown (Interruptible CSS Transition)
  // =========================================================================
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  let closeTimer = null;

  function setMobileNavOpen(open) {
    if (!navToggle || !mobileNav) return;

    window.clearTimeout(closeTimer);
    navToggle.setAttribute('aria-expanded', String(open));

    if (open) {
      mobileNav.hidden = false;
      // Flush layout before toggling data-open so transition starts from closed state
      void mobileNav.offsetHeight;
      mobileNav.dataset.open = 'true';
    } else {
      mobileNav.dataset.open = 'false';
      if (prefersReducedMotion) {
        mobileNav.hidden = true;
      } else {
        closeTimer = window.setTimeout(function () {
          if (mobileNav.dataset.open === 'false') {
            mobileNav.hidden = true;
          }
        }, 210);
      }
    }
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileNavOpen(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileNavOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMobileNavOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        navToggle.getAttribute('aria-expanded') === 'true' &&
        !mobileNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMobileNavOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 760 && navToggle.getAttribute('aria-expanded') === 'true') {
        setMobileNavOpen(false);
      }
    });
  }

  // =========================================================================
  // Service Flyer Modal (Option A — Accessible, Interruptible Transition)
  // =========================================================================
  const flyerModal = document.getElementById('flyer-modal');
  const flyerOpenTriggers = Array.from(document.querySelectorAll('[data-open-flyer-modal]'));
  const flyerCloseTriggers = Array.from(document.querySelectorAll('[data-close-flyer-modal]'));
  let flyerCloseTimer = null;
  let lastFocusedElement = null;

  function setFlyerModalOpen(open) {
    if (!flyerModal) return;

    window.clearTimeout(flyerCloseTimer);

    if (open) {
      lastFocusedElement = document.activeElement;
      flyerModal.hidden = false;
      void flyerModal.offsetHeight;
      flyerModal.dataset.open = 'true';
      document.body.classList.add('modal-open');

      const closeBtn = flyerModal.querySelector('.flyer-modal__close');
      if (closeBtn) {
        closeBtn.focus({ preventScroll: true });
      }
    } else {
      flyerModal.dataset.open = 'false';
      document.body.classList.remove('modal-open');

      if (prefersReducedMotion) {
        flyerModal.hidden = true;
      } else {
        flyerCloseTimer = window.setTimeout(function () {
          if (flyerModal.dataset.open === 'false') {
            flyerModal.hidden = true;
          }
        }, 220);
      }

      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus({ preventScroll: true });
      }
    }
  }

  if (flyerModal) {
    flyerOpenTriggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setFlyerModalOpen(true);
      });
    });

    flyerCloseTriggers.forEach(function (el) {
      el.addEventListener('click', function () {
        setFlyerModalOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && flyerModal.dataset.open === 'true') {
        setFlyerModalOpen(false);
      }
    });

    // Optional deep link support (?modal=flyer)
    const params = new URLSearchParams(window.location.search);
    if (params.get('modal') === 'flyer') {
      setFlyerModalOpen(true);
    }
  }

  // =========================================================================
  // Marketing Scroll Reveals (Fire Once, Progressive Enhancement)
  // =========================================================================
  const revealTargets = Array.from(document.querySelectorAll('[data-reveal], [data-reveal-group]'));

  function revealElement(el) {
    el.setAttribute('data-visible', 'true');
    if (el.hasAttribute('data-reveal-group')) {
      window.setTimeout(function () {
        el.setAttribute('data-settled', 'true');
      }, 650);
    }
  }

  if (document.documentElement.classList.contains('js-motion') && revealTargets.length > 0) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              revealElement(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -60px 0px',
        }
      );

      revealTargets.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      revealTargets.forEach(revealElement);
    }
  }
})();
