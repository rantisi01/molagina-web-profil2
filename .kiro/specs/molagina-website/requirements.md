# Requirements Document

## Introduction

MOLAGINA is a 3-floor wellness complex located in Makassar, South Sulawesi, Indonesia. This document defines the requirements for a production-ready single-page website that serves as a profile and service catalog for the complex. The website showcases three distinct floors — a healthy café, a fitness studio, and a combat training facility — unified under one brand. All call-to-action interactions route users to WhatsApp with pre-filled messages. The site has zero e-commerce functionality.

## Glossary

- **Website**: The single-page MOLAGINA profile and service catalog website
- **Navigation_Bar**: The sticky top navigation component that remains visible during scrolling
- **Hero_Section**: The full-viewport introductory section with video background
- **Floor_Section**: A content section dedicated to one of the three floors (Café, Studio, Fight Club)
- **CTA_Button**: A call-to-action button that routes users to WhatsApp
- **WA_Link_Generator**: The JavaScript function that constructs WhatsApp URLs with pre-filled messages
- **Intersection_Observer**: The browser API used to detect element visibility for scroll-based interactions
- **Hamburger_Menu**: The mobile navigation toggle button that reveals the navigation links
- **Catalog_Grid**: A responsive grid layout displaying menu items or service listings
- **Design_System**: The defined set of colors, typography, and spacing rules for the website
- **Responsive_Layout**: The adaptive layout system supporting mobile (320-767px), tablet (768-1023px), and desktop (1024px+) viewports
- **Lazy_Loading**: The technique of deferring image loading until elements approach the viewport

## Requirements

### Requirement 1: Page Structure and Semantic Markup

**User Story:** As a visitor, I want the website to use proper semantic HTML5 structure, so that the content is accessible and well-organized.

#### Acceptance Criteria

1. THE Website SHALL render as a single-page application with sections for Navigation, Hero, About, Café, Studio, Fight Club, Testimonials, Contact, and Footer
2. THE Website SHALL use semantic HTML5 elements including header, nav, main, section, article, and footer
3. THE Website SHALL include ARIA labels on all interactive elements and alt text on all images
4. THE Website SHALL include meta tags for description, viewport, Open Graph properties, and JSON-LD structured data schema markup
5. THE Website SHALL use only vanilla HTML5, CSS3, and JavaScript with no frameworks or build tools

### Requirement 2: Design System Implementation

**User Story:** As a brand stakeholder, I want the website to follow a consistent design system, so that the visual identity is cohesive across all sections.

#### Acceptance Criteria

1. THE Design_System SHALL define CSS custom properties for colors: --navy (#0D3356), --offwhite (#F2F4F5), --black (#000000), --pink (#FF007F), --green-cta (#25D366), and --white (#FFFFFF)
2. THE Design_System SHALL use Google Fonts "DM Serif Display" for headlines and "DM Sans" for body text
3. THE Design_System SHALL apply per-floor color rules: Café sections use offwhite background with navy text, Studio sections use navy background with white text, and Fight Club sections use black background with pink accents
4. THE Design_System SHALL use a spacing scale of 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px, 96px, and 128px

### Requirement 3: Sticky Navigation

**User Story:** As a visitor, I want a persistent navigation bar, so that I can quickly jump to any section of the website.

#### Acceptance Criteria

1. THE Navigation_Bar SHALL remain fixed at the top of the viewport during scrolling
2. WHEN the page is at the top, THE Navigation_Bar SHALL display with a transparent background
3. WHEN the user scrolls down, THE Navigation_Bar SHALL transition to a blurred navy background
4. THE Intersection_Observer SHALL highlight the active navigation link corresponding to the currently visible section
5. WHEN a navigation link is clicked, THE Website SHALL smooth-scroll to the target section with an offset accounting for the Navigation_Bar height

### Requirement 4: Hero Section

**User Story:** As a visitor, I want an impactful first impression, so that I understand the brand identity immediately upon landing.

#### Acceptance Criteria

1. THE Hero_Section SHALL occupy 100% of the viewport height (100vh)
2. THE Hero_Section SHALL display a video background with a dark overlay
3. WHEN the Hero_Section loads, THE Website SHALL animate the content with a fade-in effect
4. THE Hero_Section SHALL include CTA_Buttons that route to WhatsApp

### Requirement 5: About and Concept Section

**User Story:** As a visitor, I want to understand the MOLAGINA concept, so that I know what the wellness complex offers.

#### Acceptance Criteria

1. THE Website SHALL display the About section in a 2-column layout on desktop viewports
2. THE Website SHALL include a building infographic rendered in pure CSS showing the 3-floor concept

### Requirement 6: Café Floor Section (Floor 1)

**User Story:** As a visitor, I want to browse the café menu, so that I can decide what to order via WhatsApp.

#### Acceptance Criteria

1. THE Floor_Section SHALL display a Catalog_Grid with 6 menu items for the Café
2. WHEN a visitor clicks an order button on a menu item, THE WA_Link_Generator SHALL open WhatsApp with a pre-filled message referencing the selected menu item
3. THE Floor_Section SHALL apply offwhite background with navy text per the Design_System color rules

### Requirement 7: Studio Floor Section (Floor 2)

**User Story:** As a visitor, I want to view available fitness classes, so that I can book a session or free trial via WhatsApp.

#### Acceptance Criteria

1. THE Floor_Section SHALL display 8 class listings for the Studio
2. THE Floor_Section SHALL include a free trial banner with a CTA_Button
3. THE Floor_Section SHALL include an instructor spotlight subsection
4. WHEN a visitor clicks a class booking or free trial button, THE WA_Link_Generator SHALL open WhatsApp with a pre-filled message for the selected action
5. THE Floor_Section SHALL apply navy background with white text per the Design_System color rules

### Requirement 8: Fight Club Floor Section (Floor 3)

**User Story:** As a visitor, I want to see combat training packages and facilities, so that I can choose a membership via WhatsApp.

#### Acceptance Criteria

1. THE Floor_Section SHALL display 3 pricing packages for the Fight Club
2. THE Floor_Section SHALL include a facilities grid showcasing available equipment and spaces
3. WHEN a visitor clicks a package selection button, THE WA_Link_Generator SHALL open WhatsApp with a pre-filled message referencing the selected package
4. THE Floor_Section SHALL apply black background with pink accents per the Design_System color rules

### Requirement 9: Testimonials and Social Proof Section

**User Story:** As a visitor, I want to see reviews and social media presence, so that I can trust the quality of services offered.

#### Acceptance Criteria

1. THE Website SHALL display 4 testimonial entries in the Testimonials section
2. THE Website SHALL include an Instagram strip linking to the three floor-specific Instagram accounts (@molaginaclub, @molagina.studio, @molaginafightclub)

### Requirement 10: Contact and Location Section

**User Story:** As a visitor, I want to find contact information and location details, so that I can reach or visit MOLAGINA.

#### Acceptance Criteria

1. THE Website SHALL display separate WhatsApp CTA_Buttons for each floor (Café, Studio, Fight Club)
2. THE Website SHALL embed a Google Maps component showing the MOLAGINA location in Makassar
3. WHEN a visitor clicks a floor-specific WhatsApp button, THE WA_Link_Generator SHALL open WhatsApp with a pre-filled contact message for that floor

### Requirement 11: Footer

**User Story:** As a visitor, I want a footer with essential links and information, so that I can access secondary navigation and legal information.

#### Acceptance Criteria

1. THE Website SHALL display a footer containing navigation links, social media links, and copyright information

### Requirement 12: WhatsApp Integration

**User Story:** As a business owner, I want all CTAs to route to WhatsApp with contextual pre-filled messages, so that I receive inquiries with relevant context.

#### Acceptance Criteria

1. THE WA_Link_Generator SHALL construct WhatsApp URLs using the format https://wa.me/{number}?text={encoded_message}
2. THE WA_Link_Generator SHALL generate pre-filled messages in Indonesian language
3. THE WA_Link_Generator SHALL use different message templates based on the trigger context (menu item order, class booking, free trial request, package inquiry, general contact)
4. WHEN a CTA_Button is clicked, THE WA_Link_Generator SHALL open the constructed WhatsApp link in a new browser tab

### Requirement 13: Responsive Layout

**User Story:** As a visitor on any device, I want the website to adapt to my screen size, so that I have an optimal viewing experience.

#### Acceptance Criteria

1. WHILE the viewport width is between 320px and 767px, THE Responsive_Layout SHALL display content in a single column with the Hamburger_Menu replacing the desktop navigation
2. WHILE the viewport width is between 768px and 1023px, THE Responsive_Layout SHALL display content in a 2-column grid where applicable
3. WHILE the viewport width is 1024px or greater, THE Responsive_Layout SHALL display the full desktop layout with a maximum content width of 1200px

### Requirement 14: Mobile Navigation

**User Story:** As a mobile visitor, I want a hamburger menu, so that I can access navigation without it consuming screen space.

#### Acceptance Criteria

1. WHILE the viewport width is below 768px, THE Navigation_Bar SHALL display a Hamburger_Menu toggle instead of inline navigation links
2. WHEN the Hamburger_Menu is activated, THE Navigation_Bar SHALL reveal the full navigation link list
3. WHEN a navigation link is selected from the Hamburger_Menu, THE Navigation_Bar SHALL close the menu and smooth-scroll to the target section

### Requirement 15: Scroll Animations and Interactions

**User Story:** As a visitor, I want smooth animations as I scroll, so that the browsing experience feels polished and engaging.

#### Acceptance Criteria

1. THE Intersection_Observer SHALL trigger fade-in or slide-in animations on elements as they enter the viewport
2. THE Website SHALL implement smooth scrolling behavior for all internal anchor navigation

### Requirement 16: Performance Optimization

**User Story:** As a visitor, I want the website to load quickly, so that I do not abandon the page due to slow performance.

#### Acceptance Criteria

1. THE Website SHALL implement Lazy_Loading for all images below the fold
2. THE Website SHALL serve images in WebP format
3. THE Website SHALL include preconnect hints for Google Fonts domains
4. THE Website SHALL target a Lighthouse performance score above 85 on mobile devices

### Requirement 17: SEO and Discoverability

**User Story:** As a business owner, I want the website to be discoverable by search engines, so that potential customers can find MOLAGINA online.

#### Acceptance Criteria

1. THE Website SHALL include a descriptive meta title and meta description
2. THE Website SHALL include Open Graph meta tags for social media sharing
3. THE Website SHALL include JSON-LD structured data for local business schema
4. THE Website SHALL use semantic heading hierarchy (h1 through h6) throughout all sections

### Requirement 18: File Structure

**User Story:** As a developer, I want a clean and maintainable file structure, so that the codebase is easy to navigate and update.

#### Acceptance Criteria

1. THE Website SHALL organize source files as: index.html at root, css/style.css for styles, js/main.js for scripts, and assets/ directory for media files
2. THE Website SHALL load no external CSS libraries or JavaScript frameworks