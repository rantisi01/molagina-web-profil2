/**
 * @jest-environment jsdom
 */

/**
 * Unit tests for NavigationController behavior.
 * Validates: Requirements 3.1, 3.2, 3.3, 3.5, 14.2, 14.3
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Load main.js source once
const mainJsPath = path.resolve(__dirname, '..', 'js', 'main.js');
const mainJsCode = fs.readFileSync(mainJsPath, 'utf-8');

/**
 * Executes main.js in a given context (window-like object).
 * Returns the NavigationController from that context.
 */
function loadMainJs(context) {
  const script = new vm.Script(mainJsCode, { filename: 'main.js' });
  script.runInNewContext(context);
  return context.NavigationController;
}

describe('NavigationController', () => {
  let NavigationController;

  beforeEach(() => {
    // Set up minimal DOM structure matching the site
    document.body.innerHTML = `
      <header class="site-header">
        <nav class="nav container" aria-label="Main navigation">
          <a href="#hero" class="nav__logo">MOLAGINA</a>
          <ul class="nav__list" id="nav-list">
            <li class="nav__item"><a href="#hero" class="nav__link">Home</a></li>
            <li class="nav__item"><a href="#about" class="nav__link">About</a></li>
            <li class="nav__item"><a href="#cafe" class="nav__link">Café</a></li>
            <li class="nav__item"><a href="#studio" class="nav__link">Studio</a></li>
            <li class="nav__item"><a href="#fightclub" class="nav__link">Fight Club</a></li>
            <li class="nav__item"><a href="#contact" class="nav__link">Contact</a></li>
          </ul>
          <button class="nav__hamburger" id="nav-hamburger" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="nav-list">
            <span class="nav__hamburger-line"></span>
            <span class="nav__hamburger-line"></span>
            <span class="nav__hamburger-line"></span>
          </button>
        </nav>
      </header>
      <main>
        <section id="hero" aria-label="Hero"><h1>Hero</h1></section>
        <section id="about" aria-label="About"><h2>About</h2></section>
        <section id="cafe" aria-label="Café"><h2>Café</h2></section>
        <section id="studio" aria-label="Studio"><h2>Studio</h2></section>
        <section id="fightclub" aria-label="Fight Club"><h2>Fight Club</h2></section>
        <section id="contact" aria-label="Contact"><h2>Contact</h2></section>
      </main>
    `;

    // Build a context that provides the globals main.js expects
    const context = {
      document: document,
      window: window,
      console: console,
      IntersectionObserver: class {
        constructor() {}
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    };

    // Provide IntersectionObserver on window so highlightActiveLink doesn't warn
    window.IntersectionObserver = context.IntersectionObserver;

    // Load main.js in an isolated context with access to jsdom globals
    NavigationController = loadMainJs(context);

    // Initialize the controller (sets up internal references)
    NavigationController.init();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    jest.restoreAllMocks();
  });

  describe('Nav background at scroll threshold (Requirements 3.2, 3.3)', () => {
    test('should NOT add .scrolled class when scrollY is 0', () => {
      Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
      NavigationController.handleScroll();

      const header = document.querySelector('.site-header');
      expect(header.classList.contains('scrolled')).toBe(false);
    });

    test('should NOT add .scrolled class when scrollY is exactly 50', () => {
      Object.defineProperty(window, 'scrollY', { value: 50, writable: true, configurable: true });
      NavigationController.handleScroll();

      const header = document.querySelector('.site-header');
      expect(header.classList.contains('scrolled')).toBe(false);
    });

    test('should add .scrolled class when scrollY exceeds 50', () => {
      Object.defineProperty(window, 'scrollY', { value: 51, writable: true, configurable: true });
      NavigationController.handleScroll();

      const header = document.querySelector('.site-header');
      expect(header.classList.contains('scrolled')).toBe(true);
    });

    test('should add .scrolled class when scrollY is well above threshold', () => {
      Object.defineProperty(window, 'scrollY', { value: 200, writable: true, configurable: true });
      NavigationController.handleScroll();

      const header = document.querySelector('.site-header');
      expect(header.classList.contains('scrolled')).toBe(true);
    });

    test('should remove .scrolled class when scrolling back to top', () => {
      const header = document.querySelector('.site-header');

      // Scroll down first
      Object.defineProperty(window, 'scrollY', { value: 100, writable: true, configurable: true });
      NavigationController.handleScroll();
      expect(header.classList.contains('scrolled')).toBe(true);

      // Scroll back to top
      Object.defineProperty(window, 'scrollY', { value: 10, writable: true, configurable: true });
      NavigationController.handleScroll();
      expect(header.classList.contains('scrolled')).toBe(false);
    });
  });

  describe('Hamburger toggle (Requirements 14.2, 14.3)', () => {
    test('should add .nav-open class on first toggle', () => {
      NavigationController.toggleHamburger();

      const header = document.querySelector('.site-header');
      expect(header.classList.contains('nav-open')).toBe(true);
    });

    test('should remove .nav-open class on second toggle', () => {
      NavigationController.toggleHamburger(); // open
      NavigationController.toggleHamburger(); // close

      const header = document.querySelector('.site-header');
      expect(header.classList.contains('nav-open')).toBe(false);
    });

    test('should set aria-expanded to "true" when menu opens', () => {
      NavigationController.toggleHamburger();

      const hamburger = document.getElementById('nav-hamburger');
      expect(hamburger.getAttribute('aria-expanded')).toBe('true');
    });

    test('should set aria-expanded to "false" when menu closes', () => {
      NavigationController.toggleHamburger(); // open
      NavigationController.toggleHamburger(); // close

      const hamburger = document.getElementById('nav-hamburger');
      expect(hamburger.getAttribute('aria-expanded')).toBe('false');
    });

    test('should toggle aria-expanded in sync with .nav-open class', () => {
      const header = document.querySelector('.site-header');
      const hamburger = document.getElementById('nav-hamburger');

      NavigationController.toggleHamburger();
      expect(header.classList.contains('nav-open')).toBe(true);
      expect(hamburger.getAttribute('aria-expanded')).toBe('true');

      NavigationController.toggleHamburger();
      expect(header.classList.contains('nav-open')).toBe(false);
      expect(hamburger.getAttribute('aria-expanded')).toBe('false');
    });
  });

  describe('Smooth scroll offset (Requirements 3.1, 3.5)', () => {
    beforeEach(() => {
      // Mock window.scrollTo
      window.scrollTo = jest.fn();

      // Mock header offsetHeight (nav height)
      const header = document.querySelector('.site-header');
      Object.defineProperty(header, 'offsetHeight', { value: 72, configurable: true });

      // Mock getBoundingClientRect for target sections
      const aboutSection = document.getElementById('about');
      aboutSection.getBoundingClientRect = () => ({
        top: 500, left: 0, right: 0, bottom: 0, width: 0, height: 0
      });

      // Mock window.pageYOffset
      Object.defineProperty(window, 'pageYOffset', { value: 100, writable: true, configurable: true });
    });

    test('should call window.scrollTo with smooth behavior', () => {
      NavigationController.scrollToSection('about');

      expect(window.scrollTo).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: 'smooth' })
      );
    });

    test('should calculate target position minus nav height', () => {
      // target.getBoundingClientRect().top = 500
      // window.pageYOffset = 100
      // navHeight = 72
      // Expected: 500 + 100 - 72 = 528
      NavigationController.scrollToSection('about');

      expect(window.scrollTo).toHaveBeenCalledWith({
        top: 528,
        behavior: 'smooth'
      });
    });

    test('should not call scrollTo for non-existent section', () => {
      NavigationController.scrollToSection('nonexistent');

      expect(window.scrollTo).not.toHaveBeenCalled();
    });

    test('should account for different nav heights', () => {
      const header = document.querySelector('.site-header');
      Object.defineProperty(header, 'offsetHeight', { value: 100, configurable: true });

      // Expected: 500 + 100 - 100 = 500
      NavigationController.scrollToSection('about');

      expect(window.scrollTo).toHaveBeenCalledWith({
        top: 500,
        behavior: 'smooth'
      });
    });
  });
});
