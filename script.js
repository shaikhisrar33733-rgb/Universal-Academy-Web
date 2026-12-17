document.addEventListener('DOMContentLoaded', () => {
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

  const setMenuState = (open) => {
    if (!hamburgerBtn || !mobileMenu) return;
    hamburgerBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
  };

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!isExpanded);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenuState(false);
    });
  }

  /* -------------------------------------------------------
     3. Explore Course -> Pre-select Course in Enquiry Form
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
     4. Results Filter Tabs & View All Toggle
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
     5. Testimonials Slider
     ------------------------------------------------------- */
  const slides = Array.from(document.querySelectorAll('.testimonial-card'));
  const dotsContainer = document.getElementById('slider-dots');
  const prevBtn = document.getElementById('prev-testimonial');
  const nextBtn = document.getElementById('next-testimonial');
  let currentSlide = 0;

  const renderSlide = (index) => {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === currentSlide);
    });
    if (dotsContainer) {
      dotsContainer.querySelectorAll('.slider-dot').forEach((dot, i) => {
        dot.classList.toggle('is-active', i === currentSlide);
        dot.setAttribute('aria-current', i === currentSlide ? 'true' : 'false');
      });
    }
  };

  if (slides.length && dotsContainer) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
      dot.addEventListener('click', () => renderSlide(i));
      dotsContainer.appendChild(dot);
    });
    renderSlide(0);
  }

  if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentSlide + 1));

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
     7. Admission Enquiry Form (Client-side Validation Only)
     ------------------------------------------------------- */
  const enquiryForm = document.getElementById('enquiry-form');
  const formNotice = document.getElementById('form-notice');

  if (enquiryForm && formNotice) {
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }
      formNotice.textContent =
        'All required fields are valid. No backend endpoint is connected in this static homepage preview.';
      formNotice.hidden = false;
    });
  }
});
