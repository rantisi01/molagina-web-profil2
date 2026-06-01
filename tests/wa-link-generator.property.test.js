/**
 * Property-Based Test: URL format correctness
 * Feature: molagina-website, Property 1: URL format correctness
 *
 * Validates: Requirements 12.1
 *
 * For any valid phone number (digits only, 10-15 characters) and for any
 * non-empty message string, the WALinkGenerator SHALL produce a URL that
 * matches the pattern https://wa.me/{phoneNumber}?text={encodedMessage}
 * where the phone number appears unmodified and the text parameter contains
 * a valid URI-encoded string.
 */

const fc = require('fast-check');
const WALinkGenerator = require('../js/wa-link-generator.module');

describe('Feature: molagina-website, Property 1: URL format correctness', () => {
  // Generator for random digit strings of length 10-15
  const phoneNumberArb = fc.stringOf(
    fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9'),
    { minLength: 10, maxLength: 15 }
  );

  // Generator for random Unicode message strings (non-empty)
  const messageArb = fc.unicodeString({ minLength: 1 });

  it('should produce a URL starting with https://wa.me/', () => {
    fc.assert(
      fc.property(phoneNumberArb, messageArb, (phone, message) => {
        // Use general_contact template with the message as the floor context
        const url = WALinkGenerator.generate(phone, 'general_contact', { floor: message });

        expect(url).not.toBeNull();
        expect(url.startsWith('https://wa.me/')).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should contain the phone number unmodified in the URL path', () => {
    fc.assert(
      fc.property(phoneNumberArb, messageArb, (phone, message) => {
        const url = WALinkGenerator.generate(phone, 'general_contact', { floor: message });

        // The phone number should appear right after https://wa.me/
        const urlPath = url.split('?')[0];
        expect(urlPath).toBe('https://wa.me/' + phone);
      }),
      { numRuns: 100 }
    );
  });

  it('should contain ?text= parameter in the URL', () => {
    fc.assert(
      fc.property(phoneNumberArb, messageArb, (phone, message) => {
        const url = WALinkGenerator.generate(phone, 'general_contact', { floor: message });

        expect(url).toContain('?text=');
      }),
      { numRuns: 100 }
    );
  });

  it('should have a valid URI-encoded text parameter (decodeURIComponent does not throw)', () => {
    fc.assert(
      fc.property(phoneNumberArb, messageArb, (phone, message) => {
        const url = WALinkGenerator.generate(phone, 'general_contact', { floor: message });

        // Extract the text parameter value
        const textParam = url.split('?text=')[1];
        expect(textParam).toBeDefined();

        // decodeURIComponent should not throw for valid URI-encoded strings
        expect(() => decodeURIComponent(textParam)).not.toThrow();
      }),
      { numRuns: 100 }
    );
  });

  it('should match the full pattern https://wa.me/{phoneNumber}?text={encodedMessage}', () => {
    fc.assert(
      fc.property(phoneNumberArb, messageArb, (phone, message) => {
        const url = WALinkGenerator.generate(phone, 'general_contact', { floor: message });

        // Verify full URL pattern
        const pattern = /^https:\/\/wa\.me\/\d{10,15}\?text=.+$/;
        expect(url).toMatch(pattern);

        // Verify the phone number in the URL is exactly the input phone
        const extractedPhone = url.match(/^https:\/\/wa\.me\/(\d+)\?text=/)[1];
        expect(extractedPhone).toBe(phone);
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Property-Based Test: Template interpolation completeness
 * Feature: molagina-website, Property 2: Template interpolation completeness
 *
 * **Validates: Requirements 6.2, 7.4, 8.3, 10.3, 12.3**
 *
 * For any valid template key and for any context object containing all required
 * context keys with non-empty string values, the generated message SHALL contain
 * each context value embedded within the message text, and the resulting message
 * SHALL NOT contain any unresolved {placeholder} tokens.
 */

describe('Feature: molagina-website, Property 2: Template interpolation completeness', () => {
  // Template key to required context keys mapping
  const TEMPLATE_CONTEXT_MAP = {
    menu_order: ['item'],
    class_booking: ['className'],
    free_trial: [],
    package_inquiry: ['packageName'],
    general_contact: ['floor']
  };

  // Generator for non-empty strings that do not contain {placeholder}-like patterns
  const safeContextString = fc.string({ minLength: 1, maxLength: 100 })
    .filter(s => s.trim().length > 0 && !/\{[a-zA-Z]+\}/.test(s));

  it('each context value appears in the generated message and no unresolved placeholders remain', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('menu_order', 'class_booking', 'free_trial', 'package_inquiry', 'general_contact'),
        safeContextString,
        (templateKey, contextValue) => {
          const requiredKeys = TEMPLATE_CONTEXT_MAP[templateKey];

          // Build context object with the random non-empty string for each required key
          const context = {};
          requiredKeys.forEach(key => {
            context[key] = contextValue;
          });

          // Generate the message
          const message = WALinkGenerator.getTemplate(templateKey, context);

          // Assert: each context value appears in the generated message
          requiredKeys.forEach(key => {
            expect(message).toContain(context[key]);
          });

          // Assert: no unresolved {placeholder} tokens remain in output
          expect(message).not.toMatch(/\{[a-zA-Z]+\}/);
        }
      ),
      { numRuns: 100 }
    );
  });
});


/**
 * Property-Based Test: Message encoding round-trip
 * Feature: molagina-website, Property 3: Message encoding round-trip
 *
 * **Validates: Requirements 12.1, 12.3**
 *
 * For any non-empty string message containing arbitrary Unicode characters
 * (including Indonesian characters, special characters, and whitespace),
 * encoding the message with encodeURIComponent and then decoding with
 * decodeURIComponent SHALL produce the original message unchanged.
 */

describe('Feature: molagina-website, Property 3: Message encoding round-trip', () => {
  it('encoding then decoding any Unicode string produces the original message', () => {
    fc.assert(
      fc.property(
        fc.fullUnicodeString({ minLength: 1 }),
        (message) => {
          const encoded = WALinkGenerator.encodeMessage(message);
          const decoded = decodeURIComponent(encoded);
          expect(decoded).toBe(message);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('encoding then decoding Indonesian characters preserves the original', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          'Halo, saya ingin memesan Açaí Bowl',
          'Kelas Muay Thai di MOLAGINA',
          'Paket latihan bulanan',
          'Café spesial hari ini',
          'Terima kasih banyak!',
          'Harga: Rp 50.000,-',
          'Jadwal: Senin\u2013Jumat',
          '\uD83D\uDCAA\uD83E\uDD4A\uD83C\uDFCB\uFE0F Latihan hari ini',
          'Menu: Nasi Goreng \uD83C\uDF5C & Jus Alpukat \uD83E\uDD51'
        ),
        (message) => {
          const encoded = WALinkGenerator.encodeMessage(message);
          const decoded = decodeURIComponent(encoded);
          expect(decoded).toBe(message);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('encoding then decoding emoji and special characters preserves the original', () => {
    fc.assert(
      fc.property(
        fc.fullUnicodeString({ minLength: 1 }),
        (message) => {
          const encoded = WALinkGenerator.encodeMessage(message);
          // Verify encoded is a valid URI component (decoding does not throw)
          expect(() => decodeURIComponent(encoded)).not.toThrow();
          // Verify round-trip identity
          const decoded = decodeURIComponent(encoded);
          expect(decoded).toBe(message);
        }
      ),
      { numRuns: 100 }
    );
  });
});
