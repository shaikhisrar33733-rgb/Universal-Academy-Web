document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    document.documentElement.classList.add('js-animations');
  }

  /* -------------------------------------------------------
     0. Mandatory Automatic Admission Enquiry Popup Modal
     ------------------------------------------------------- */
  const MODAL_DISMISSED_KEY = 'ua_admission_popup_dismissed';
  const admissionModal = document.getElementById('admission-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalForm = document.getElementById('modal-enquiry-form');
  const modalNotice = document.getElementById('modal-form-notice');

  const openAdmissionModal = () => {
    if (!admissionModal) return;
    admissionModal.classList.remove('is-closing');
    admissionModal.hidden = false;
    document.body.classList.add('modal-open');
    const firstInput = admissionModal.querySelector('input');
    if (firstInput) firstInput.focus();
  };

  const closeAdmissionModal = () => {
    if (!admissionModal || admissionModal.hidden) return;
    try {
      sessionStorage.setItem(MODAL_DISMISSED_KEY, '1');
    } catch (_) {
      // Ignore storage errors in restricted browsing modes
    }

    if (prefersReducedMotion) {
      admissionModal.hidden = true;
      document.body.classList.remove('modal-open');
      return;
    }

    admissionModal.classList.add('is-closing');
    window.setTimeout(() => {
      admissionModal.hidden = true;
      admissionModal.classList.remove('is-closing');
      document.body.classList.remove('modal-open');
    }, 180);
  };

  // Show automatically on homepage load unless already dismissed in this session
  let wasDismissed = false;
  try {
    wasDismissed = sessionStorage.getItem(MODAL_DISMISSED_KEY) === '1';
  } catch (_) {
    wasDismissed = false;
  }
  if (!wasDismissed) {
    openAdmissionModal();
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeAdmissionModal);
  }

  if (admissionModal) {
    admissionModal.addEventListener('click', (e) => {
      if (e.target === admissionModal) {
        closeAdmissionModal();
      }
    });
  }

  document.querySelectorAll('.open-admission-modal').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      setMenuState(false);
      openAdmissionModal();
    });
  });

  /* -------------------------------------------------------
     1. Sticky Header Scroll Shadow
     ------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const handleScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* -------------------------------------------------------
     2. Mobile Hamburger Menu
     ------------------------------------------------------- */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuState(open) {
    if (!hamburgerBtn || !mobileMenu) return;
    hamburgerBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
  }

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!isExpanded);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAdmissionModal();
      setMenuState(false);
    }
  });

  /* -------------------------------------------------------
     3. Hero Banner Image Slider
     ------------------------------------------------------- */
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const heroDotsContainer = document.getElementById('hero-dots');
  const heroPrevBtn = document.getElementById('hero-prev');
  const heroNextBtn = document.getElementById('hero-next');
  const heroSliderEl = document.getElementById('home');
  let heroIndex = 0;
  let heroTimer = null;

  const renderHeroSlide = (index) => {
    if (!heroSlides.length) return;
    heroIndex = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === heroIndex);
    });
    if (heroDotsContainer) {
      heroDotsContainer.querySelectorAll('.hero-dot').forEach((dot, i) => {
        dot.classList.toggle('is-active', i === heroIndex);
        dot.setAttribute('aria-current', i === heroIndex ? 'true' : 'false');
      });
    }
  };

  const startHeroAutoplay = () => {
    if (heroSlides.length <= 1) return;
    stopHeroAutoplay();
    heroTimer = window.setInterval(() => renderHeroSlide(heroIndex + 1), 6000);
  };

  const stopHeroAutoplay = () => {
    if (heroTimer) {
      window.clearInterval(heroTimer);
      heroTimer = null;
    }
  };

  if (heroSlides.length && heroDotsContainer) {
    heroSlides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-dot';
      dot.setAttribute('aria-label', `Go to hero slide ${i + 1}`);
      dot.addEventListener('click', () => {
        renderHeroSlide(i);
        startHeroAutoplay();
      });
      heroDotsContainer.appendChild(dot);
    });
    renderHeroSlide(0);
    startHeroAutoplay();
  }

  if (heroPrevBtn) {
    heroPrevBtn.addEventListener('click', () => {
      renderHeroSlide(heroIndex - 1);
      startHeroAutoplay();
    });
  }

  if (heroNextBtn) {
    heroNextBtn.addEventListener('click', () => {
      renderHeroSlide(heroIndex + 1);
      startHeroAutoplay();
    });
  }

  if (heroSliderEl) {
    heroSliderEl.addEventListener('mouseenter', stopHeroAutoplay);
    heroSliderEl.addEventListener('mouseleave', startHeroAutoplay);
  }

  /* -------------------------------------------------------
     4. Explore Course -> Pre-select Course in Enquiry Form
     ------------------------------------------------------- */
  const courseSelect = document.getElementById('course-select');
  document.querySelectorAll('.course-explore-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const courseName = btn.getAttribute('data-course');
      if (courseSelect && courseName) {
        courseSelect.value = courseName;
      }
    });
  });

  /* -------------------------------------------------------
     5. Results Filter Tabs & View All Toggle
     ------------------------------------------------------- */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const resultCards = document.querySelectorAll('.result-card');
  const toggleResultsBtn = document.getElementById('toggle-results-btn');
  let showingAllResults = false;

  const applyResultsFilter = (filter) => {
    resultCards.forEach((card) => {
      const category = card.getAttribute('data-category');
      const isExtra = card.classList.contains('result-card--extra');
      const matchesFilter = filter === 'all' || category === filter;
      const shouldShow = matchesFilter && (showingAllResults || !isExtra || filter !== 'all');
      card.hidden = !shouldShow;
    });
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      applyResultsFilter(tab.getAttribute('data-filter'));
    });
  });

  if (toggleResultsBtn) {
    toggleResultsBtn.addEventListener('click', () => {
      showingAllResults = !showingAllResults;
      toggleResultsBtn.textContent = showingAllResults ? 'Show Fewer Results' : 'View All Results';
      const activeTab = document.querySelector('.filter-tab.is-active');
      applyResultsFilter(activeTab ? activeTab.getAttribute('data-filter') : 'all');
    });
  }

  /* -------------------------------------------------------
     6. FAQ Accordion
     ------------------------------------------------------- */
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      faqQuestions.forEach((otherBtn) => {
        otherBtn.setAttribute('aria-expanded', 'false');
        const otherAnswer = otherBtn.nextElementSibling;
        if (otherAnswer) otherAnswer.hidden = true;
      });

      if (!isExpanded) {
        btn.setAttribute('aria-expanded', 'true');
        const answer = btn.nextElementSibling;
        if (answer) answer.hidden = false;
      }
    });
  });

  /* -------------------------------------------------------
     7. Shared Enquiry Form Validation (Popup + Page Form)
     ------------------------------------------------------- */
  const attachEnquiryHandler = (formEl, noticeEl) => {
    if (!formEl || !noticeEl) return;
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!formEl.checkValidity()) {
        formEl.reportValidity();
        return;
      }
      noticeEl.textContent =
        'All required fields are valid. No backend endpoint is connected in this static homepage preview.';
      noticeEl.hidden = false;
    });
  };

  attachEnquiryHandler(document.getElementById('enquiry-form'), document.getElementById('form-notice'));
  attachEnquiryHandler(modalForm, modalNotice);

  /* -------------------------------------------------------
     8. Scroll Reveal Animations (Intersection Observer)
     ------------------------------------------------------- */
  const singleRevealTargets = document.querySelectorAll(
    '.section-header, .about-summary, .stats-card, .cta-banner__inner, .enquiry-wrapper'
  );
  singleRevealTargets.forEach((el) => el.classList.add('reveal'));

  const staggeredGroups = [
    '.features-grid .feature-card',
    '.courses-grid .course-card',
    '.results-grid .result-card',
    '.branches-grid .branch-card',
    '.steps-grid .step-card',
    '.events-grid .event-card',
    '.gallery-grid .gallery-item',
    '.videos-grid .video-card',
    '.faq-list .faq-item'
  ];

  staggeredGroups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((card, index) => {
      card.classList.add('reveal');
      card.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 70}ms`);
    });
  });

  const revealElements = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  }

  /* -------------------------------------------------------
     9. Statistics Counter Animation (Runs Once on View)
     ------------------------------------------------------- */
  const statsCard = document.querySelector('.stats-card');
  const animateStatValues = () => {
    document.querySelectorAll('.stat-item__value').forEach((el) => {
      const original = el.textContent.trim();
      const match = original.match(/^([^\d]*)(\d+)(.*)$/);
      if (!match || prefersReducedMotion) return;

      const [, prefix, numStr, suffix] = match;
      const target = parseInt(numStr, 10);
      const duration = 1200;
      const startTime = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = `${prefix}${current}${suffix}`;
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        } else {
          el.textContent = original;
        }
      };

      window.requestAnimationFrame(tick);
    });
  };

  if (statsCard && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStatValues();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    statsObserver.observe(statsCard);
  }
});
