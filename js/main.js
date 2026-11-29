// MOLAGINA - Main JavaScript

/* ============================================
   NavigationController
   Manages sticky nav, active link highlighting,
   hamburger menu toggle, and smooth scrolling.
   ============================================ */
var NavigationController = (function () {
  'use strict';

  var header = null;
  var hamburger = null;
  var navLinks = null;
  var sections = null;
  var observer = null;

  /**
   * Initialize the NavigationController.
   * Sets up event listeners and Intersection Observer.
   */
  function init() {
    header = document.querySelector('.site-header');
    hamburger = document.getElementById('nav-hamburger');
    navLinks = document.querySelectorAll('.nav__link');
    sections = document.querySelectorAll('main > section[id]');

    if (!header) return;

    // Scroll event for nav background toggle
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Run on load in case page is already scrolled

    // Hamburger toggle
    if (hamburger) {
      hamburger.addEventListener('click', toggleHamburger);
    }

    // Nav link clicks: smooth scroll + close mobile menu
    navLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var targetId = link.getAttribute('href').replace('#', '');
        scrollToSection(targetId);
        closeHamburger();
      });
    });

    // Set up Intersection Observer for active link highlighting
    highlightActiveLink();
  }

  /**
   * Toggle transparent/blurred nav background at 50px scroll threshold.
   * Adds `.scrolled` class to `.site-header` when scrolled past 50px.
   */
  function handleScroll() {
    if (!header) return;
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  /**
   * Use Intersection Observer to highlight the active nav link
   * corresponding to the currently visible section.
   * Degrades gracefully if Intersection Observer is not supported.
   */
  function highlightActiveLink() {
    // Graceful degradation: if IntersectionObserver is not supported, skip
    if (!('IntersectionObserver' in window)) {
      console.warn('NavigationController: IntersectionObserver not supported. Active link highlighting disabled.');
      return;
    }

    if (!sections || sections.length === 0) return;

    var observerOptions = {
      root: null,
      rootMargin: '0px 0px -50% 0px',
      threshold: [0, 0.25, 0.5, 0.75, 1]
    };

    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRatio > 0) {
          setActiveLink(entry.target.id);
        }
      });
    }, observerOptions);

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /**
   * Set the active class on the nav link matching the given section ID.
   * Removes `.active` from all other nav links.
   * @param {string} sectionId - The ID of the currently visible section.
   */
  function setActiveLink(sectionId) {
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href').replace('#', '');
      if (href === sectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /**
   * Toggle the hamburger menu open/closed.
   * Adds/removes `.nav-open` class on the header.
   */
  function toggleHamburger() {
    if (!header || !hamburger) return;
    var isOpen = header.classList.toggle('nav-open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  }

  /**
   * Close the hamburger menu if it is open.
   */
  function closeHamburger() {
    if (!header || !hamburger) return;
    if (header.classList.contains('nav-open')) {
      header.classList.remove('nav-open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  }

  /**
   * Smooth scroll to a section by ID, accounting for nav height offset.
   * @param {string} sectionId - The ID of the target section.
   */
  function scrollToSection(sectionId) {
    var target = document.getElementById(sectionId);
    if (!target) {
      console.warn('NavigationController: Target section "' + sectionId + '" not found.');
      return;
    }

    var navHeight = header ? header.offsetHeight : 0;
    var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;

    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }

  // Public API
  return {
    init: init,
    handleScroll: handleScroll,
    highlightActiveLink: highlightActiveLink,
    toggleHamburger: toggleHamburger,
    scrollToSection: scrollToSection
  };
})();

// Initialize NavigationController on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function () {
  NavigationController.init();
});


/* ============================================
   WALinkGenerator - WhatsApp Deep Link Builder
   ============================================ */
const WALinkGenerator = (function () {
  'use strict';

  /**
   * Message templates in Indonesian language.
   * Each template has a message string with {placeholder} syntax
   * and a list of required context keys.
   */
  const WA_TEMPLATES = {
    free_trial: { message: 'Halo, saya ingin konsultasi gratis di MOLAGINA', requiredContext: [] },
    menu_order: {
      message: "Halo, saya ingin memesan {item} dari menu MOLAGINA CLUB",
      requiredContext: ["item"]
    },
    class_booking: {
      message: "Halo, saya ingin booking kelas {className} di MOLAGINA Studio",
      requiredContext: ["className"]
    },
    package_inquiry: {
      message: "Halo, saya ingin tanya tentang paket {packageName} di MOLAGINA Fight Club",
      requiredContext: ["packageName"]
    },
    general_contact: {
      message: "Halo, saya ingin bertanya tentang {floor} MOLAGINA",
      requiredContext: ["floor"]
    }
  };

  /**
   * Interpolates placeholders in a template message with context values.
   * Missing context keys are replaced with empty string and a warning is logged.
   *
   * @param {string} templateKey - Key from WA_TEMPLATES
   * @param {Object} context - Object with placeholder values
   * @returns {string} Interpolated message string
   */
  function getTemplate(templateKey, context) {
    var template;

    if (!WA_TEMPLATES[templateKey]) {
      console.warn('[WALinkGenerator] Invalid template key "' + templateKey + '", falling back to general_contact.');
      template = WA_TEMPLATES.general_contact;
    } else {
      template = WA_TEMPLATES[templateKey];
    }

    var message = template.message;
    var ctx = context || {};

    // Replace all {placeholder} tokens with context values
    message = message.replace(/\{(\w+)\}/g, function (match, key) {
      if (ctx[key] !== undefined && ctx[key] !== null) {
        return String(ctx[key]);
      }
      console.warn('[WALinkGenerator] Missing context key "' + key + '" for template "' + templateKey + '". Using empty string.');
      return '';
    });

    return message.replace(/\s{2,}/g, ' ').trim();
  }

  /**
   * URL-encodes a message string for use in wa.me links.
   *
   * @param {string} message - Plain text message
   * @returns {string} URI-encoded message
   */
  function encodeMessage(message) {
    return encodeURIComponent(message);
  }

  /**
   * Generates a full WhatsApp deep link URL.
   * Strips non-digit characters from phone number.
   * Falls back to general_contact for invalid template keys.
   *
   * @param {string} phoneNumber - Phone number (non-digits will be stripped)
   * @param {string} templateKey - Key from WA_TEMPLATES
   * @param {Object} context - Object with placeholder values
   * @returns {string|null} Full wa.me URL, or null if phone number is empty
   */
  function generate(phoneNumber, templateKey, context) {
    // Strip non-digit characters from phone number
    var cleanPhone = String(phoneNumber || '').replace(/\D/g, '');

    if (cleanPhone.length < 8 || cleanPhone.length > 15) {
      console.error('[WALinkGenerator] Empty phone number. Cannot generate WhatsApp link.');
      return null;
    }

    var message = getTemplate(templateKey, context);
    var encoded = encodeMessage(message);

    return 'https://wa.me/' + cleanPhone + '?text=' + encoded;
  }

  /**
   * Opens a URL in a new browser tab.
   * Does not open if url is falsy (e.g. null from failed generate).
   *
   * @param {string} url - The URL to open
   */
  function openLink(url) {
    if (!url) {
      console.error('[WALinkGenerator] No URL provided to openLink.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // Public API
  return {
    generate: generate,
    getTemplate: getTemplate,
    encodeMessage: encodeMessage,
    openLink: openLink
  };
})();

// Expose globally for use by CTA button wiring (task 6.4)
window.WALinkGenerator = WALinkGenerator;


/* ============================================
   ScrollAnimator - Scroll-triggered Animations
   ============================================ */
const ScrollAnimator = {
  observer: null,

  init() {
    // Graceful degradation: if IntersectionObserver is not supported,
    // make all animated elements visible immediately
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-animate]').forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    this.observer = new IntersectionObserver(
      this.handleIntersection.bind(this),
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    this.observeElements();
  },

  observeElements() {
    var elements = document.querySelectorAll('[data-animate]');
    elements.forEach(function (el) {
      this.observer.observe(el);
    }, this);
  },

  handleIntersection(entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Stop observing once visible (animation is one-time)
        this.observer.unobserve(entry.target);
      }
    }, this);
  }
};

// Initialize ScrollAnimator on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function () {
  ScrollAnimator.init();
});


/* ============================================
   CTA Button Wiring
   Connects all [data-wa-template] buttons to
   WALinkGenerator for WhatsApp deep linking.
   ============================================ */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var ctaButtons = document.querySelectorAll('[data-wa-template]');
  var branchModal = document.getElementById('wa-branch-modal');
  var lastModalTrigger = null;
  var pendingWaMessage = '';
  var WA_BRANCHES = {
    makassar: { name: 'VidaView Makassar', phone: '6285825433582' },
    gowa: { name: 'MOLAGINA Gowa', phone: '6282345671170' }
  };

  function closeBranchModal() {
    if (!branchModal) return;
    branchModal.classList.remove('is-open');
    branchModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('wa-modal-open');
    if (lastModalTrigger) lastModalTrigger.focus();
  }

  function openBranchModal(trigger, message) {
    if (!branchModal) return;
    lastModalTrigger = trigger;
    pendingWaMessage = message;
    branchModal.classList.add('is-open');
    branchModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('wa-modal-open');
    var firstOption = branchModal.querySelector('[data-wa-branch]');
    if (firstOption) firstOption.focus();
  }

  ctaButtons.forEach(function (button) {
    button.addEventListener('click', function (event) {
      event.preventDefault();
      var templateKey = button.dataset.waTemplate || 'general_contact';
      var contextRaw = button.dataset.waContext || '{}';
      var context = {};
      try {
        context = JSON.parse(contextRaw);
      } catch (e) {
        console.warn('[CTA Wiring] Invalid JSON in data-wa-context:', contextRaw);
      }
      pendingWaMessage = WALinkGenerator.getTemplate(templateKey, context);
      openBranchModal(button, pendingWaMessage);
    });
  });

  if (branchModal) {
    branchModal.querySelectorAll('[data-wa-modal-close]').forEach(function (el) {
      el.addEventListener('click', closeBranchModal);
    });
    branchModal.querySelectorAll('[data-wa-branch]').forEach(function (option) {
      option.addEventListener('click', function () {
        var branch = WA_BRANCHES[option.dataset.waBranch];
        if (!branch || !pendingWaMessage) return;
        var message = 'Cabang: ' + branch.name + '\\n\\n' + pendingWaMessage;
        var url = 'https://wa.me/' + branch.phone + '?text=' + encodeURIComponent(message);
        closeBranchModal();
        WALinkGenerator.openLink(url);
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && branchModal.classList.contains('is-open')) closeBranchModal();
    });
  }
});


/* ============================================
   CarouselController - Auto-scroll + Manual Carousel
   ============================================ */
var CarouselController = (function () {
  'use strict';

  var track, slides, prevBtn, nextBtn, dotsContainer;
  var currentIndex = 0;
  var slidesPerView = 1;
  var autoPlayInterval = null;
  var autoPlayDelay = 4000; // 4 seconds

  function init() {
    var carousel = document.querySelector('.carousel');
    if (!carousel) return;

    track = carousel.querySelector('.carousel__track');
    if (!track) return;
    slides = Array.from(track.querySelectorAll('.carousel__slide'));
    prevBtn = carousel.querySelector('.carousel__btn--prev');
    nextBtn = carousel.querySelector('.carousel__btn--next');
    dotsContainer = carousel.closest('.cafe__menu-section').querySelector('.carousel__dots');

    if (!track || slides.length === 0) return;

    calculateSlidesPerView();
    createDots();
    updateCarousel();
    startAutoPlay();

    // Event listeners
    if (prevBtn) prevBtn.addEventListener('click', function () {
      goTo(currentIndex - 1);
      resetAutoPlay();
    });

    if (nextBtn) nextBtn.addEventListener('click', function () {
      goTo(currentIndex + 1);
      resetAutoPlay();
    });

    // Touch/swipe support
    var touchStartX = 0;
    var touchEndX = 0;

    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
      pauseAutoPlay();
    }, { passive: true });

    track.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
      resetAutoPlay();
    }, { passive: true });

    function handleSwipe() {
      var diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          goTo(currentIndex + 1);
        } else {
          goTo(currentIndex - 1);
        }
      }
    }

    // Recalculate on resize
    window.addEventListener('resize', debounce(function () {
      calculateSlidesPerView();
      createDots();
      updateCarousel();
    }, 250));

    // Pause on hover
    carousel.addEventListener('mouseenter', pauseAutoPlay);
    carousel.addEventListener('mouseleave', startAutoPlay);
  }

  function calculateSlidesPerView() {
    var width = window.innerWidth;
    if (width >= 1024) {
      slidesPerView = 3;
    } else if (width >= 768) {
      slidesPerView = 2;
    } else {
      slidesPerView = 1;
    }
  }

  function getMaxIndex() {
    return Math.max(0, slides.length - slidesPerView);
  }

  function goTo(index) {
    var max = getMaxIndex();
    if (index < 0) {
      currentIndex = max;
    } else if (index > max) {
      currentIndex = 0;
    } else {
      currentIndex = index;
    }
    updateCarousel();
  }

  function updateCarousel() {
    // Calculate offset based on slide width + gap
    if (!slides || !slides.length || !track) return;
    var slideEl = slides[0];
    var gap = parseInt(getComputedStyle(track).gap) || 16;
    var slideWidth = slideEl.offsetWidth + gap;
    var offset = currentIndex * slideWidth;

    track.style.transform = 'translateX(-' + offset + 'px)';

    // Update dots
    var dots = dotsContainer ? dotsContainer.querySelectorAll('.carousel__dot') : [];
    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === currentIndex);
    });

    // Update button states visually (optional: dim at edges)
    if (prevBtn) prevBtn.style.opacity = currentIndex === 0 ? '0.5' : '1';
    if (nextBtn) nextBtn.style.opacity = currentIndex === getMaxIndex() ? '0.5' : '1';
  }

  function createDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    var totalDots = getMaxIndex() + 1;

    for (var i = 0; i < totalDots; i++) {
      var dot = document.createElement('button');
      dot.className = 'carousel__dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.dataset.index = i;
      dot.addEventListener('click', function () {
        goTo(parseInt(this.dataset.index));
        resetAutoPlay();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function startAutoPlay() {
    pauseAutoPlay();
    autoPlayInterval = setInterval(function () {
      goTo(currentIndex + 1);
    }, autoPlayDelay);
  }

  function pauseAutoPlay() {
    if (autoPlayInterval) {
      clearInterval(autoPlayInterval);
      autoPlayInterval = null;
    }
  }

  function resetAutoPlay() {
    pauseAutoPlay();
    startAutoPlay();
  }

  function debounce(fn, delay) {
    var timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, delay);
    };
  }

  return {
    init: init
  };
})();

// ============================================
// Instructor Carousel Controller
// ============================================
var InstructorCarousel = (function () {
  var track;
  var slides;
  var dotsContainer;
  var currentIndex = 0;
  var slidesPerView = 2;
  var autoPlayInterval = null;
  var autoPlayDelay = 5000;

  function init() {
    var carousel = document.querySelector('.instructor-carousel');
    if (!carousel) return;

    track = carousel.querySelector('.instructor-carousel__track');
    slides = Array.from(track.querySelectorAll('.instructor-card'));
    dotsContainer = carousel.querySelector('.instructor-carousel__dots');

    if (!track || slides.length === 0) return;

    calculateSlidesPerView();
    createDots();
    updateCarousel();
    startAutoPlay();

    // Touch/swipe support
    var touchStartX = 0;
    var touchEndX = 0;

    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
      pauseAutoPlay();
    }, { passive: true });

    track.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      var diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          goTo(currentIndex + slidesPerView);
        } else {
          goTo(currentIndex - slidesPerView);
        }
      }
      resetAutoPlay();
    }, { passive: true });

    // Recalculate on resize
    window.addEventListener('resize', debounce(function () {
      calculateSlidesPerView();
      createDots();
      if (currentIndex > getMaxIndex()) {
        currentIndex = getMaxIndex();
      }
      updateCarousel();
    }, 250));

    // Pause on hover
    carousel.addEventListener('mouseenter', pauseAutoPlay);
    carousel.addEventListener('mouseleave', startAutoPlay);
  }

  function calculateSlidesPerView() {
    var width = window.innerWidth;
    if (width >= 768) {
      slidesPerView = 4;
    } else {
      slidesPerView = 2;
    }
  }

  function getMaxIndex() {
    return Math.max(0, slides.length - slidesPerView);
  }

  function goTo(index) {
    var max = getMaxIndex();
    if (index < 0) {
      currentIndex = max;
    } else if (index > max) {
      currentIndex = 0;
    } else {
      currentIndex = index;
    }
    updateCarousel();
  }

  function updateCarousel() {
    var slideEl = slides[0];
    var gap = parseInt(getComputedStyle(track).gap) || 16;
    var slideWidth = slideEl.offsetWidth + gap;
    var offset = currentIndex * slideWidth;

    track.style.transform = 'translateX(-' + offset + 'px)';

    // Update dots
    if (dotsContainer) {
      var dots = dotsContainer.querySelectorAll('.instructor-carousel__dot');
      var activeDotIndex = Math.floor(currentIndex / slidesPerView);
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === activeDotIndex);
      });
    }
  }

  function createDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    var totalPages = Math.ceil(slides.length / slidesPerView);

    for (var i = 0; i < totalPages; i++) {
      var dot = document.createElement('button');
      dot.className = 'instructor-carousel__dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to page ' + (i + 1));
      dot.dataset.index = i;
      dot.addEventListener('click', function () {
        var pageIndex = parseInt(this.dataset.index);
        goTo(pageIndex * slidesPerView);
        resetAutoPlay();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function startAutoPlay() {
    pauseAutoPlay();
    autoPlayInterval = setInterval(function () {
      goTo(currentIndex + slidesPerView);
    }, autoPlayDelay);
  }

  function pauseAutoPlay() {
    if (autoPlayInterval) {
      clearInterval(autoPlayInterval);
      autoPlayInterval = null;
    }
  }

  function resetAutoPlay() {
    pauseAutoPlay();
    startAutoPlay();
  }

  function debounce(fn, delay) {
    var timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, delay);
    };
  }

  return {
    init: init
  };
})();

// Initialize CarouselController on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function () {
  CarouselController.init();
  InstructorCarousel.init();
});
