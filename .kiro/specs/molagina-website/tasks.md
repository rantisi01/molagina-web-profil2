# Implementation Plan: MOLAGINA Website

## Overview

This plan implements a single-page profile website for MOLAGINA using vanilla HTML5, CSS3, and JavaScript. The implementation proceeds from foundational structure (HTML skeleton, CSS design system) through section-by-section content, then JavaScript interactivity, and finally integration and optimization. Each task builds incrementally on the previous, ensuring no orphaned code.

## Tasks

- [x] 1. Set up project structure and design system foundation
  - [x] 1.1 Create file structure and HTML skeleton
    - Create `index.html` with semantic HTML5 structure including `header`, `nav`, `main`, `section` (hero, about, cafe, studio, fightclub, testimonials, contact), and `footer`
    - Add meta tags for viewport, description, Open Graph properties
    - Add JSON-LD structured data for HealthAndBeautyBusiness schema
    - Add preconnect hints for Google Fonts
    - Link `css/style.css` and `js/main.js`
    - Create empty `css/style.css`, `js/main.js`, and `assets/images/` directory
    - _Requirements: 1.1, 1.2, 1.4, 1.5, 17.1, 17.2, 17.3, 18.1, 18.2_

  - [x] 1.2 Implement CSS design system and base styles
    - Define CSS custom properties (design tokens) for colors, typography, and spacing scale
    - Add CSS reset/normalize base styles
    - Define Google Fonts import for DM Serif Display and DM Sans
    - Create layout utility classes (container with max-width 1200px, grid helpers)
    - Define responsive breakpoints (768px, 1024px)
    - Define animation keyframes and `.visible` transition classes for scroll animations
    - _Requirements: 2.1, 2.2, 2.4, 13.1, 13.2, 13.3, 16.3_

- [x] 2. Implement navigation and hero section
  - [x] 2.1 Build sticky navigation bar with hamburger menu
    - Create `nav` inside `header` with logo and navigation links (Home, About, Café, Studio, Fight Club, Testimonials, Contact)
    - Style nav as fixed/sticky with transparent background, transitioning to blurred navy on scroll
    - Implement hamburger menu icon for mobile (below 768px) with `.nav-open` toggle class
    - Add ARIA labels on hamburger button and nav landmark
    - Style mobile menu overlay and desktop inline nav
    - _Requirements: 3.1, 3.2, 3.3, 14.1, 14.2, 1.3_

  - [x] 2.2 Build hero section with video background
    - Create full-viewport (100vh) hero section with `<video>` element and poster fallback
    - Add dark overlay via `::after` pseudo-element
    - Add headline, tagline, and CTA buttons with `data-wa-*` attributes
    - Style hero content with fade-in animation on load
    - Add ARIA labels on CTA buttons
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 1.3_

- [ ] 3. Implement content sections (About, Café, Studio)
  - [x] 3.1 Build About and Concept section
    - Create 2-column grid layout (stacks on mobile)
    - Build pure CSS building infographic showing 3-floor concept with color-coded floor labels
    - Add `data-animate` attributes for scroll animation
    - _Requirements: 5.1, 5.2, 15.1_

  - [x] 3.2 Build Café floor section (Floor 1)
    - Create section with offwhite background and navy text
    - Build 6-item catalog grid (1 col mobile, 2 col tablet, 3 col desktop)
    - Each card: `<picture>` with WebP/JPEG, item name, description, price, order CTA button
    - Add `data-wa-phone`, `data-wa-template="menu_order"`, `data-wa-context` attributes on CTA buttons
    - Add `loading="lazy"` on images, alt text on all images, ARIA labels on buttons
    - _Requirements: 6.1, 6.2, 6.3, 2.3, 12.3, 16.1, 16.2, 1.3_

  - [x] 3.3 Build Studio floor section (Floor 2)
    - Create section with navy background and white text
    - Build 8 class listing cards (1/2/4 columns across breakpoints)
    - Add free trial banner with prominent CTA button (`data-wa-template="free_trial"`)
    - Add instructor spotlight subsection with photo and bio
    - Add `data-wa-template="class_booking"` and `data-wa-context` on class booking buttons
    - Add lazy loading, alt text, and ARIA labels
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 2.3, 12.3, 16.1, 1.3_

- [ ] 4. Implement remaining content sections
  - [x] 4.1 Build Fight Club floor section (Floor 3)
    - Create section with black background and pink accents
    - Build 3 pricing package cards (1/1/3 columns across breakpoints)
    - Build facilities grid with icons/images
    - Add `data-wa-template="package_inquiry"` and `data-wa-context` on package buttons
    - Add lazy loading, alt text, and ARIA labels
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 2.3, 12.3, 16.1, 1.3_

  - [x] 4.2 Build Testimonials and Social Proof section
    - Create 4 testimonial cards in a responsive grid
    - Add Instagram strip with links to @molaginaclub, @molagina.studio, @molaginafightclub
    - Add `data-animate` attributes for scroll animations
    - _Requirements: 9.1, 9.2, 15.1_

  - [x] 4.3 Build Contact and Location section
    - Create 3 WhatsApp CTA buttons (one per floor) with `data-wa-template="general_contact"` and `data-wa-context`
    - Embed Google Maps iframe showing MOLAGINA location in Makassar
    - Add ARIA labels on all CTA buttons
    - _Requirements: 10.1, 10.2, 10.3, 1.3_

  - [x] 4.4 Build Footer
    - Create footer with navigation links, social media icon links, and copyright text
    - Style footer with appropriate spacing and layout
    - _Requirements: 11.1_

- [x] 5. Checkpoint - Verify HTML and CSS completeness
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement JavaScript interactivity
  - [x] 6.1 Implement NavigationController in js/main.js
    - Implement `handleScroll()` to toggle transparent/blurred nav background at 50px threshold
    - Implement `highlightActiveLink()` using Intersection Observer on all sections
    - Implement `toggleHamburger()` to add/remove `.nav-open` class
    - Implement `scrollToSection(sectionId)` with smooth scroll and nav height offset
    - Close hamburger menu on link click (mobile)
    - Add graceful degradation if Intersection Observer is not supported
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 14.2, 14.3, 15.2_

  - [x] 6.2 Implement ScrollAnimator in js/main.js
    - Create Intersection Observer with `{ threshold: 0.15, rootMargin: '0px 0px -50px 0px' }`
    - Query all `[data-animate]` elements and observe them
    - Add `.visible` class when intersection threshold is met
    - Ensure elements start with `opacity: 0` and transform offset via CSS
    - Add graceful degradation if Intersection Observer is not supported
    - _Requirements: 15.1, 15.2_

  - [x] 6.3 Implement WALinkGenerator in js/main.js
    - Define `WA_TEMPLATES` object with all 5 message templates (Indonesian language)
    - Implement `generate(phoneNumber, templateKey, context)` returning full `wa.me` URL
    - Implement `getTemplate(templateKey, context)` with placeholder interpolation
    - Implement `encodeMessage(message)` using `encodeURIComponent`
    - Implement `openLink(url)` using `window.open` in new tab
    - Add error handling: invalid template key falls back to `general_contact`, missing context uses empty string, empty phone number logs error, non-digit phone characters are stripped
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

  - [x] 6.4 Wire CTA buttons to WALinkGenerator
    - Add click event listeners to all elements with `data-wa-template` attribute
    - On click, extract `data-wa-phone`, `data-wa-template`, and `data-wa-context` from the button
    - Call `WALinkGenerator.generate()` and `WALinkGenerator.openLink()` with extracted data
    - _Requirements: 6.2, 7.4, 8.3, 10.3, 12.4_

- [x] 7. Checkpoint - Verify JavaScript functionality
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Property-based tests and unit tests
  - [x] 8.1 Write property test for URL format correctness
    - **Property 1: URL format correctness**
    - Using fast-check, generate random digit strings (10-15 chars) and random Unicode message strings
    - Assert output matches `https://wa.me/{phoneNumber}?text={encodedMessage}` pattern
    - Assert phone number appears unmodified in URL
    - Assert text parameter is valid URI-encoded
    - **Validates: Requirements 12.1**

  - [x] 8.2 Write property test for template interpolation completeness
    - **Property 2: Template interpolation completeness**
    - Using fast-check, generate random template keys from valid set and random non-empty context strings
    - Assert each context value appears in the generated message
    - Assert no unresolved `{placeholder}` tokens remain in output
    - **Validates: Requirements 6.2, 7.4, 8.3, 10.3, 12.3**

  - [x] 8.3 Write property test for message encoding round-trip
    - **Property 3: Message encoding round-trip**
    - Using fast-check, generate random Unicode strings (including Indonesian characters, emoji, special chars)
    - Assert `decodeURIComponent(encodeURIComponent(message)) === message`
    - **Validates: Requirements 12.1, 12.3**

  - [x] 8.4 Write unit tests for WALinkGenerator error handling
    - Test invalid template key falls back to `general_contact`
    - Test missing context key uses empty string
    - Test empty phone number does not open link
    - Test non-digit characters are stripped from phone number
    - **Validates: Requirements 12.1, 12.3**

  - [x] 8.5 Write unit tests for NavigationController behavior
    - Test nav background changes at scroll threshold
    - Test hamburger toggle adds/removes `.nav-open` class
    - Test smooth scroll targets correct section offset
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.5, 14.2, 14.3**

- [ ] 9. Performance optimization and final polish
  - [x] 9.1 Implement performance optimizations
    - Verify all below-fold images have `loading="lazy"` attribute
    - Ensure all images use `<picture>` with WebP source and JPEG/PNG fallback
    - Add `preconnect` hints for `fonts.googleapis.com` and `fonts.gstatic.com`
    - Add video poster attribute for hero fallback
    - Verify semantic heading hierarchy (h1 through h6) is correct
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 17.4_

  - [x] 9.2 Add fallback handling for media and embeds
    - Add poster image fallback for video element
    - Add `onerror` handling or CSS fallback for broken images
    - Add static map image fallback for Google Maps iframe failure
    - Ensure CSS font stack falls back to system fonts if Google Fonts fail
    - Add `backdrop-filter` fallback (solid background) for older browsers
    - _Requirements: 16.1, 4.2_

- [x] 10. Final checkpoint - Full integration verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties of the WALinkGenerator
- Unit tests validate specific examples and edge cases
- The implementation uses vanilla HTML5, CSS3, and JavaScript with no frameworks (Requirement 18.2)
- All WhatsApp messages are in Indonesian language (Requirement 12.2)
- fast-check library is used for property-based testing

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.2", "3.1"] },
    { "id": 3, "tasks": ["3.2", "3.3", "4.1", "4.2"] },
    { "id": 4, "tasks": ["4.3", "4.4"] },
    { "id": 5, "tasks": ["6.1", "6.2", "6.3"] },
    { "id": 6, "tasks": ["6.4"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4", "8.5"] },
    { "id": 8, "tasks": ["9.1", "9.2"] }
  ]
}
```
