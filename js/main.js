/**
 * AI ATOZ – Marketing & Business Development Partner Programme
 * Scroll Reveals, Animated Navigation, Workflow Filtering, FAQ Accordion & Form Validation
 */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /**
   * Backend Integration Point
   * Paste your Google Apps Script Web App URL (or other POST endpoint URL) below,
   * or set `window.AI_ATOZ_ENQUIRY_ENDPOINT` before loading this script.
   * When `null`, the form validates locally and shows a preview message.
   */
  const ENQUIRY_ENDPOINT =
    window.AI_ATOZ_ENQUIRY_ENDPOINT ||
    'https://script.google.com/macros/s/AKfycbz7amRaFJ_XmuiBdJcLoLo9l8Toq7daJgJc3gt30U5OISaDEIU7EpK465QwZrgZs3tA/exec';

  document.addEventListener('DOMContentLoaded', () => {
    initFooterYear();
    initHeroSlideshow();
    initScrollReveals();
    initHeaderScroll();
    initMobileMenu();
    initProcessFilter();
    initFaqAccordion();
    initEnquiryForm();
  });

  function initHeroSlideshow() {
    const slideshow = document.getElementById('hero-slideshow');
    if (!slideshow) return;

    const slides = Array.from(slideshow.querySelectorAll('.hero-slide'));
    const dots = Array.from(slideshow.querySelectorAll('.hero-slide-dot'));
    const prevBtn = slideshow.querySelector('.hero-slide-prev');
    const nextBtn = slideshow.querySelector('.hero-slide-next');
    const titleEl = document.getElementById('hero-slide-title');
    const subEl = document.getElementById('hero-slide-sub');

    if (slides.length < 2) return;

    let currentIndex = slides.findIndex((slide) => slide.classList.contains('is-active'));
    if (currentIndex < 0) currentIndex = 0;

    let autoTimer = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goToSlide(nextIndex) {
      currentIndex = (nextIndex + slides.length) % slides.length;

      slides.forEach((slide, idx) => {
        const active = idx === currentIndex;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });

      dots.forEach((dot, idx) => {
        const active = idx === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', String(active));
      });

      const activeSlide = slides[currentIndex];
      if (titleEl && activeSlide.dataset.title) {
        titleEl.textContent = activeSlide.dataset.title;
      }
      if (subEl && activeSlide.dataset.sub) {
        subEl.textContent = activeSlide.dataset.sub;
      }
    }

    function stopAutoPlay() {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function startAutoPlay() {
      if (prefersReducedMotion) return;
      stopAutoPlay();
      autoTimer = window.setInterval(() => {
        goToSlide(currentIndex + 1);
      }, 4500);
    }

    prevBtn?.addEventListener('click', () => {
      goToSlide(currentIndex - 1);
      startAutoPlay();
    });

    nextBtn?.addEventListener('click', () => {
      goToSlide(currentIndex + 1);
      startAutoPlay();
    });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const targetIndex = Number(dot.getAttribute('data-slide-index') || 0);
        goToSlide(targetIndex);
        startAutoPlay();
      });
    });

    slideshow.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        goToSlide(currentIndex - 1);
        startAutoPlay();
      } else if (event.key === 'ArrowRight') {
        goToSlide(currentIndex + 1);
        startAutoPlay();
      }
    });

    slideshow.addEventListener('mouseenter', stopAutoPlay);
    slideshow.addEventListener('mouseleave', startAutoPlay);
    slideshow.addEventListener('focusin', stopAutoPlay);
    slideshow.addEventListener('focusout', (event) => {
      if (!slideshow.contains(event.relatedTarget)) {
        startAutoPlay();
      }
    });

    goToSlide(currentIndex);
    startAutoPlay();
  }

  function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initScrollReveals() {
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!revealEls.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          const delay = Number(target.getAttribute('data-reveal-delay') || 0);
          if (delay > 0) {
            target.style.transitionDelay = `${delay}ms`;
          }
          target.classList.add('is-revealed');
          obs.unobserve(target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  function initHeaderScroll() {
    const header = document.querySelector('.site-header');
    const progressBar = document.getElementById('scroll-progress-bar');
    const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
    const sections = navLinks
      .map((link) => {
        const href = link.getAttribute('href');
        return href && href.startsWith('#') ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    let ticking = false;

    function updateScrollState() {
      ticking = false;
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      }

      if (progressBar) {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        progressBar.style.transform = `scaleX(${ratio})`;
      }

      const scrollPos = window.scrollY + 130;
      let activeId = '';
      for (const section of sections) {
        if (section.offsetTop <= scrollPos) {
          activeId = section.id;
        }
      }

      for (const link of navLinks) {
        const isMatch = link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('is-active', isMatch);
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollState);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollState();
  }

  function initMobileMenu() {
    const toggleBtn = document.querySelector('.mobile-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!toggleBtn || !drawer) return;

    function setMenuOpen(isOpen) {
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      if ('inert' in drawer) {
        drawer.inert = !isOpen;
      }
    }

    setMenuOpen(false);

    toggleBtn.addEventListener('click', () => {
      const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080 && drawer.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  function initProcessFilter() {
    const filterButtons = Array.from(document.querySelectorAll('[data-owner-filter]'));
    const stages = Array.from(document.querySelectorAll('.journey-stage'));
    if (!filterButtons.length || !stages.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-owner-filter');

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        stages.forEach((stage) => {
          const owner = stage.getAttribute('data-owner');
          const matches = filter === 'all' || owner === filter;
          stage.classList.toggle('is-dimmed', !matches);
        });
      });
    });
  }

  function initFaqAccordion() {
    const triggers = Array.from(document.querySelectorAll('.faq-trigger'));
    if (!triggers.length) return;

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        const targetId = trigger.getAttribute('aria-controls');
        const targetPanel = targetId ? document.getElementById(targetId) : null;

        triggers.forEach((other) => {
          if (other !== trigger) {
            other.setAttribute('aria-expanded', 'false');
            other.closest('.faq-item')?.classList.remove('is-open');
            const otherId = other.getAttribute('aria-controls');
            const otherPanel = otherId ? document.getElementById(otherId) : null;
            if (otherPanel) otherPanel.setAttribute('aria-hidden', 'true');
          }
        });

        const nextState = !isExpanded;
        trigger.setAttribute('aria-expanded', String(nextState));
        trigger.closest('.faq-item')?.classList.toggle('is-open', nextState);
        if (targetPanel) {
          targetPanel.setAttribute('aria-hidden', String(!nextState));
        }
      });
    });
  }

  function initEnquiryForm() {
    const form = document.getElementById('partner-enquiry-form');
    const statusPanel = document.getElementById('form-status-panel');
    if (!form || !statusPanel) return;

    const fields = {
      contactName: {
        el: document.getElementById('contact-name'),
        err: document.getElementById('error-contact-name'),
        validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter the contact person name.')
      },
      businessName: {
        el: document.getElementById('business-name'),
        err: document.getElementById('error-business-name'),
        validate: () => ''
      },
      mobileNumber: {
        el: document.getElementById('mobile-number'),
        err: document.getElementById('error-mobile-number'),
        validate: (val) => {
          const digits = val.replace(/\D/g, '');
          if (digits.length < 10 || digits.length > 15) {
            return 'Please enter a valid 10 to 15 digit mobile number.';
          }
          return '';
        }
      },
      emailAddress: {
        el: document.getElementById('email-address'),
        err: document.getElementById('error-email-address'),
        validate: (val) => {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          return emailPattern.test(val.trim()) ? '' : 'Please enter a valid email address.';
        }
      },
      city: {
        el: document.getElementById('city'),
        err: document.getElementById('error-city'),
        validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your city or town.')
      },
      businessType: {
        el: document.getElementById('business-type'),
        err: document.getElementById('error-business-type'),
        validate: (val) => (val ? '' : 'Please select your business type.')
      },
      preferredPlan: {
        el: document.getElementById('preferred-plan'),
        err: document.getElementById('error-preferred-plan'),
        validate: (val) => (val ? '' : 'Please select your preferred partner plan.')
      },
      consent: {
        el: document.getElementById('consent-checkbox'),
        err: document.getElementById('error-consent-checkbox'),
        validate: (_val, el) =>
          el.checked ? '' : 'Please confirm your consent so AI ATOZ can contact you regarding this programme.'
      }
    };

    function validateField(key) {
      const field = fields[key];
      if (!field || !field.el || !field.err) return true;
      const message = field.validate(field.el.value, field.el);
      field.err.textContent = message;
      field.el.closest('.form-group')?.classList.toggle('has-error', Boolean(message));
      return !message;
    }

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      if (!field.el) return;
      const eventName = field.el.tagName === 'SELECT' || field.el.type === 'checkbox' ? 'change' : 'input';
      field.el.addEventListener(eventName, () => {
        if (field.el.closest('.form-group')?.classList.contains('has-error')) {
          validateField(key);
        }
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      statusPanel.hidden = true;
      statusPanel.innerHTML = '';

      let firstInvalidEl = null;
      let allValid = true;

      for (const key of Object.keys(fields)) {
        const isValid = validateField(key);
        if (!isValid) {
          allValid = false;
          if (!firstInvalidEl) {
            firstInvalidEl = fields[key].el;
          }
        }
      }

      if (!allValid) {
        firstInvalidEl?.focus();
        return;
      }

      const payload = {
        contactName: fields.contactName.el.value.trim(),
        businessName: fields.businessName.el.value.trim(),
        mobileNumber: fields.mobileNumber.el.value.trim(),
        emailAddress: fields.emailAddress.el.value.trim(),
        city: fields.city.el.value.trim(),
        businessType: fields.businessType.el.value,
        preferredPlan: fields.preferredPlan.el.value,
        briefMessage: (document.getElementById('brief-message')?.value || '').trim(),
        consentGiven: fields.consent.el.checked,
        submittedAt: new Date().toISOString()
      };

      if (ENQUIRY_ENDPOINT) {
        await submitToConfiguredEndpoint(ENQUIRY_ENDPOINT, payload, form, statusPanel);
      } else {
        renderStaticPreviewStatus(payload, form, statusPanel);
      }
    });
  }

  function isAppsScriptEndpoint(endpoint) {
    try {
      const host = new URL(endpoint, window.location.href).hostname;
      return host === 'script.google.com' || host === 'script.googleusercontent.com';
    } catch {
      return false;
    }
  }

  async function submitToConfiguredEndpoint(endpoint, payload, form, statusPanel) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn?.querySelector('span') || submitBtn;
    if (submitBtn) {
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Submitting...';
    }

    const useTextPlain = isAppsScriptEndpoint(endpoint);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        // Apps Script Web Apps do not handle CORS OPTIONS preflight; text/plain avoids preflight
        headers: {
          'Content-Type': useTextPlain ? 'text/plain;charset=utf-8' : 'application/json'
        },
        body: JSON.stringify(payload),
        redirect: 'follow'
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const rawText = await response.text();
      if (rawText) {
        if (rawText.trim().startsWith('<')) {
          throw new Error('Endpoint returned HTML instead of JSON. Check Apps Script "Who has access: Anyone" setting.');
        }
        try {
          const result = JSON.parse(rawText);
          if (result && (result.status === 'error' || result.ok === false)) {
            throw new Error(result.message || 'Endpoint returned an error');
          }
        } catch (parseErr) {
          if (parseErr instanceof SyntaxError === false) {
            throw parseErr;
          }
        }
      }

      statusPanel.hidden = false;
      statusPanel.innerHTML = `
        <h4>Enquiry Submitted</h4>
        <p>Thank you! Your partner enquiry has been received. Our team will review your details and contact you shortly.</p>
      `;
      form.reset();
    } catch (err) {
      console.error('Partner enquiry submission error:', err);
      statusPanel.hidden = false;
      statusPanel.innerHTML = `
        <h4>Submission Error</h4>
        <p>Unable to submit your enquiry right now. Please try again later.</p>
      `;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Express Your Interest';
      }
    }
  }

  function renderStaticPreviewStatus(payload, form, statusPanel) {
    const summaryText = [
      `Contact Person: ${payload.contactName}`,
      payload.businessName ? `Business Name: ${payload.businessName}` : null,
      `Mobile Number: ${payload.mobileNumber}`,
      `Email: ${payload.emailAddress}`,
      `City: ${payload.city}`,
      `Business Type: ${payload.businessType}`,
      payload.preferredPlan ? `Preferred Partner Plan: ${payload.preferredPlan}` : null,
      payload.briefMessage ? `Message: ${payload.briefMessage}` : null
    ]
      .filter(Boolean)
      .join('\n');

    statusPanel.hidden = false;
    statusPanel.innerHTML = '';

    const heading = document.createElement('h4');
    heading.textContent = 'Enquiry Validated (Backend Integration Pending)';

    const info = document.createElement('p');
    info.textContent =
      'Your details passed validation. Because no live backend endpoint is configured on this static page yet, this enquiry has not been transmitted to AI ATOZ.';

    const summaryBox = document.createElement('div');
    summaryBox.className = 'form-status-summary';
    summaryBox.textContent = summaryText;

    const actions = document.createElement('div');
    actions.className = 'form-status-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-secondary btn-sm';
    copyBtn.textContent = 'Copy Enquiry Summary';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summaryText);
        copyBtn.textContent = 'Copied to Clipboard';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Enquiry Summary';
        }, 2200);
      } catch {
        copyBtn.textContent = 'Copy Unavailable';
      }
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-secondary btn-sm';
    resetBtn.textContent = 'Clear Form';
    resetBtn.addEventListener('click', () => {
      form.reset();
      statusPanel.hidden = true;
      statusPanel.innerHTML = '';
    });

    actions.append(copyBtn, resetBtn);
    statusPanel.append(heading, info, summaryBox, actions);
  }
})();
