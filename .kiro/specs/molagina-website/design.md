# Design Document

## Overview

This design describes a single-page profile website for MOLAGINA, a 3-floor wellness complex in Makassar, Indonesia. The site is built with vanilla HTML5, CSS3, and JavaScript — no frameworks, no build tools. It serves as a service catalog and brand showcase, routing all user actions to WhatsApp with contextual pre-filled messages.

The architecture is intentionally simple: one HTML file, one CSS file, one JS file, and an assets directory. The JavaScript handles three concerns: navigation behavior (sticky nav, hamburger menu, smooth scroll), scroll-triggered animations via Intersection Observer, and WhatsApp link generation.

## Architecture

```mermaid
graph TD
    A[index.html] --> B[css/style.css]
    A --> C[js/main.js]
    A --> D[assets/]
    
    subgraph "HTML Sections"
        H1[header > nav]
        H2[section#hero]
        H3[section#about]
        H4[section#cafe]
        H5[section#studio]
        H6[section#fightclub]
        H7[section#testimonials]
        H8[section#contact]
        H9[footer]
    end
    
    subgraph "CSS Architecture"
        C1[CSS Custom Properties / Design Tokens]
        C2[Base & Reset Styles]
        C3[Layout Utilities]
        C4[Component Styles]
        C5[Section-Specific Styles]
        C6[Responsive Breakpoints]
        C7[Animations]
    end
    
    subgraph "JS Modules (single file)"
        J1[NavigationController]
        J2[ScrollAnimator]
        J3[WALinkGenerator]
    end
```

### File Structure

```
molagina-web-profil2/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
└── assets/
    ├── images/
    │   ├── hero-video.mp4
    │   ├── cafe/
    │   ├── studio/
    │   └── fightclub/
    └── fonts/ (optional fallback)
```

### Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | None (vanilla) | Requirement 18; minimal complexity for a static profile site |
| CSS methodology | Custom properties + BEM-like naming | Maintainability without preprocessor dependency |
| Animations | CSS transitions + Intersection Observer | Native performance, no library overhead |
| Font loading | Google Fonts with preconnect | Requirement 16.3; standard approach for web fonts |
| Image format | WebP with fallback | Requirement 16.2; best compression for photos |
| WhatsApp routing | `wa.me` deep links | Requirement 12.1; universal cross-platform support |

## Components and Interfaces

### 1. NavigationController

Manages the sticky navigation bar, active link highlighting, hamburger menu toggle, and smooth scrolling.

```javascript
// NavigationController interface
const NavigationController = {
  init(),                    // Set up event listeners and observers
  handleScroll(),            // Toggle transparent/blurred nav background
  highlightActiveLink(),     // Update active class based on visible section
  toggleHamburger(),         // Open/close mobile menu
  scrollToSection(sectionId) // Smooth scroll with nav offset
};
```

**Behavior:**
- On page load: nav is transparent
- On scroll > 50px: nav transitions to `backdrop-filter: blur(10px)` with navy background at 90% opacity
- Intersection Observer watches all `section` elements; the one with highest intersection ratio gets its nav link highlighted
- Hamburger click toggles a `.nav-open` class on the header
- Clicking a nav link (mobile or desktop) calls `scrollToSection()` which uses `window.scrollTo` with `behavior: 'smooth'` and subtracts nav height from target offset

### 2. ScrollAnimator

Uses Intersection Observer to trigger CSS animations on elements as they enter the viewport.

```javascript
// ScrollAnimator interface
const ScrollAnimator = {
  init(),                     // Create observer and observe target elements
  observeElements(),          // Query all [data-animate] elements
  handleIntersection(entries) // Add .visible class when element enters viewport
};
```

**Behavior:**
- Elements with `data-animate` attribute start with `opacity: 0` and a transform offset
- When intersection ratio exceeds threshold (0.15), the `.visible` class is added
- CSS transitions handle the actual animation (fade-in, slide-up, slide-in-left/right)
- Observer uses `{ threshold: 0.15, rootMargin: '0px 0px -50px 0px' }`

### 3. WALinkGenerator

Constructs WhatsApp deep links with pre-filled messages based on context.

```javascript
// WALinkGenerator interface
const WALinkGenerator = {
  generate(phoneNumber, templateKey, context), // Returns full wa.me URL
  getTemplate(templateKey, context),           // Returns message string
  encodeMessage(message),                      // URL-encodes the message
  openLink(url)                                // Opens in new tab
};
```

**Templates (Indonesian language):**

| Template Key | Context | Example Message |
|-------------|---------|-----------------|
| `menu_order` | `{ item: string }` | "Halo, saya ingin memesan {item} dari menu MOLAGINA Café" |
| `class_booking` | `{ className: string }` | "Halo, saya ingin booking kelas {className} di MOLAGINA Studio" |
| `free_trial` | `{}` | "Halo, saya tertarik dengan free trial di MOLAGINA Studio" |
| `package_inquiry` | `{ packageName: string }` | "Halo, saya ingin tanya tentang paket {packageName} di MOLAGINA Fight Club" |
| `general_contact` | `{ floor: string }` | "Halo, saya ingin bertanya tentang {floor} MOLAGINA" |

**Phone Numbers (per floor):**
- Café: configured via data attribute on CTA buttons
- Studio: configured via data attribute on CTA buttons
- Fight Club: configured via data attribute on CTA buttons

### 4. HTML Section Components

#### Hero Section
- Full viewport (`100vh`) with `<video>` background, dark overlay via `::after` pseudo-element
- Headline, tagline, and CTA buttons with fade-in animation on load

#### About Section
- 2-column layout on desktop (CSS Grid)
- Pure CSS building infographic using stacked `div` elements with floor labels and color coding

#### Café Section (Floor 1)
- 6-item catalog grid (CSS Grid: 1 col mobile, 2 col tablet, 3 col desktop)
- Each card: image, name, description, price, order CTA button
- `data-wa-template="menu_order"` and `data-wa-context` attributes on buttons

#### Studio Section (Floor 2)
- 8 class listing cards (CSS Grid: 1/2/4 columns across breakpoints)
- Free trial banner with prominent CTA
- Instructor spotlight subsection with photo and bio
- `data-wa-template="class_booking"` or `data-wa-template="free_trial"` on buttons

#### Fight Club Section (Floor 3)
- 3 pricing package cards (CSS Grid: 1/1/3 columns)
- Facilities grid with icons/images
- `data-wa-template="package_inquiry"` on buttons

#### Testimonials Section
- 4 testimonial cards in a grid
- Instagram strip with 3 account links (@molaginaclub, @molagina.studio, @molaginafightclub)

#### Contact Section
- 3 WhatsApp CTA buttons (one per floor)
- Embedded Google Maps iframe

#### Footer
- Navigation links, social media icons, copyright text

### 5. CSS Design System

```css
:root {
  /* Colors */
  --navy: #0D3356;
  --offwhite: #F2F4F5;
  --black: #000000;
  --pink: #FF007F;
  --green-cta: #25D366;
  --white: #FFFFFF;

  /* Typography */
  --font-heading: 'DM Serif Display', serif;
  --font-body: 'DM Sans', sans-serif;

  /* Spacing scale */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;
  --space-32: 128px;

  /* Navigation */
  --nav-height: 72px;
}
```

### 6. Responsive Breakpoints

```css
/* Mobile first: base styles for 320px+ */
/* Tablet: */
@media (min-width: 768px) { ... }
/* Desktop: */
@media (min-width: 1024px) { ... }
```

- Mobile (320-767px): single column, hamburger menu, stacked cards
- Tablet (768-1023px): 2-column grids, hamburger menu still active
- Desktop (1024px+): full layout, inline nav, max-width 1200px container

## Data Models

### WhatsApp Template Configuration

```javascript
/**
 * @typedef {Object} WATemplate
 * @property {string} key - Template identifier
 * @property {string} message - Message template with {placeholder} syntax
 * @property {string[]} requiredContext - List of required context keys
 */

const WA_TEMPLATES = {
  menu_order: {
    message: "Halo, saya ingin memesan {item} dari menu MOLAGINA Café",
    requiredContext: ["item"]
  },
  class_booking: {
    message: "Halo, saya ingin booking kelas {className} di MOLAGINA Studio",
    requiredContext: ["className"]
  },
  free_trial: {
    message: "Halo, saya tertarik dengan free trial di MOLAGINA Studio",
    requiredContext: []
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
```

### CTA Button Data Attributes

```html
<button
  class="cta-btn"
  data-wa-phone="628xxxxxxxxxx"
  data-wa-template="menu_order"
  data-wa-context='{"item": "Açaí Bowl"}'
  aria-label="Pesan Açaí Bowl via WhatsApp"
>
  Pesan Sekarang
</button>
```

### Navigation Section Map

```javascript
const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'cafe', label: 'Café' },
  { id: 'studio', label: 'Studio' },
  { id: 'fightclub', label: 'Fight Club' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' }
];
```

### SEO Structured Data

```json
{
  "@context": "https://schema.org",
  "@type": "HealthAndBeautyBusiness",
  "name": "MOLAGINA",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Makassar",
    "addressRegion": "South Sulawesi",
    "addressCountry": "ID"
  },
  "url": "https://molagina.com",
  "telephone": "+628xxxxxxxxxx",
  "openingHours": "Mo-Su 07:00-22:00",
  "department": [
    { "@type": "CafeOrCoffeeShop", "name": "MOLAGINA Café" },
    { "@type": "ExerciseGym", "name": "MOLAGINA Studio" },
    { "@type": "ExerciseGym", "name": "MOLAGINA Fight Club" }
  ]
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The WALinkGenerator is the primary pure-logic component in this website. It takes inputs (phone number, template key, context object) and produces a WhatsApp URL string. This is well-suited for property-based testing because the input space is large (any phone number, any context string) and universal properties must hold for all inputs.

### Property 1: URL format correctness

*For any* valid phone number (digits only, 10-15 characters) and *for any* non-empty message string, the WALinkGenerator SHALL produce a URL that matches the pattern `https://wa.me/{phoneNumber}?text={encodedMessage}` where the phone number appears unmodified and the text parameter contains a valid URI-encoded string.

**Validates: Requirements 12.1**

### Property 2: Template interpolation completeness

*For any* valid template key and *for any* context object containing all required context keys with non-empty string values, the generated message SHALL contain each context value (the item name, class name, package name, or floor name) embedded within the message text, and the resulting message SHALL NOT contain any unresolved `{placeholder}` tokens.

**Validates: Requirements 6.2, 7.4, 8.3, 10.3, 12.3**

### Property 3: Message encoding round-trip

*For any* non-empty string message containing arbitrary Unicode characters (including Indonesian characters, special characters, and whitespace), encoding the message with `encodeURIComponent` and then decoding with `decodeURIComponent` SHALL produce the original message unchanged.

**Validates: Requirements 12.1, 12.3**

## Error Handling

### WALinkGenerator Errors

| Scenario | Handling |
|----------|----------|
| Invalid template key | Log warning to console, fall back to `general_contact` template |
| Missing required context key | Log warning, use empty string for missing placeholder |
| Empty phone number | Do not open link, log error to console |
| Invalid phone number (non-digits) | Strip non-digit characters before constructing URL |

### Navigation Errors

| Scenario | Handling |
|----------|----------|
| Target section not found | No-op; do not scroll, log warning |
| Intersection Observer not supported | Degrade gracefully — no active link highlighting, no scroll animations |

### Media Loading Errors

| Scenario | Handling |
|----------|----------|
| Video fails to load | Show static poster image as fallback |
| Image fails to load | Show placeholder with alt text visible |
| Google Maps iframe fails | Show static map image with link to Google Maps |
| Google Fonts fail to load | CSS font stack falls back to system serif/sans-serif |

### Browser Compatibility

- Target: modern evergreen browsers (Chrome, Firefox, Safari, Edge — last 2 versions)
- Intersection Observer: supported in all targets; no polyfill needed
- `backdrop-filter`: supported in all targets; fallback to solid background for older browsers
- WebP: supported in all targets; `<picture>` element with JPEG fallback for edge cases

## Testing Strategy

### Unit Tests (Example-Based)

Unit tests verify specific structural and behavioral expectations:

- **HTML Structure**: Verify all required sections exist with correct semantic elements
- **Accessibility**: Verify ARIA labels on interactive elements, alt text on images
- **CSS Design Tokens**: Verify custom properties are defined with correct values
- **Navigation**: Verify sticky positioning, background transitions, hamburger toggle
- **Responsive Layout**: Verify breakpoint behavior at 320px, 768px, 1024px
- **SEO**: Verify meta tags, Open Graph, JSON-LD schema
- **WhatsApp Integration**: Verify CTA buttons have correct data attributes
- **Error Handling**: Verify fallback behavior for invalid inputs

### Property-Based Tests

Property tests verify universal correctness of the WALinkGenerator:

- **Library**: fast-check (JavaScript property-based testing library)
- **Minimum iterations**: 100 per property
- **Tag format**: `Feature: molagina-website, Property {N}: {description}`

| Property | What It Tests | Generator Strategy |
|----------|--------------|-------------------|
| Property 1: URL format | Output always matches wa.me URL pattern | Random digit strings (10-15 chars) × random Unicode strings |
| Property 2: Template interpolation | Context values appear in output, no unresolved placeholders | Random template keys × random non-empty strings for context values |
| Property 3: Encoding round-trip | encode then decode = identity | Random Unicode strings including Indonesian characters, emoji, special chars |

### Integration Tests

Integration tests verify behavior in a browser environment:

- **Tool**: Playwright or similar browser automation
- **Scope**: Navigation scroll behavior, Intersection Observer animations, responsive breakpoints, Google Maps embed, WhatsApp link opening (mock `window.open`)

### Performance Testing

- Run Lighthouse CI on the built page targeting score > 85 on mobile
- Verify lazy loading triggers correctly (images load only when approaching viewport)

### Manual Testing Checklist

- Visual review of all sections at mobile, tablet, and desktop widths
- WhatsApp deep links open correctly on iOS and Android
- Video background plays on desktop, shows poster on mobile (if autoplay blocked)
- Smooth scroll feels natural across all browsers
- Indonesian text renders correctly with proper diacritics
