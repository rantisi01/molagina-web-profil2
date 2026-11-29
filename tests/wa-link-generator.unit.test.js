/**
 * Unit tests for WALinkGenerator error handling
 * Validates: Requirements 12.1, 12.3
 */

'use strict';

const WALinkGenerator = require('../js/wa-link-generator.module');

describe('WALinkGenerator error handling', () => {
  test('invalid template key falls back to general_contact', () => {
    const result = WALinkGenerator.getTemplate('nonexistent_template', { floor: 'Café' });
    // Should use general_contact template which contains "MOLAGINA"
    expect(result).toContain('MOLAGINA');
    // Should interpolate the floor context value
    expect(result).toContain('Café');
    // Should match the general_contact message pattern
    expect(result).toContain('bertanya tentang');
  });

  test('missing context key uses empty string', () => {
    // menu_order requires 'item' but we pass empty context
    const result = WALinkGenerator.getTemplate('menu_order', {});
    // No unresolved {item} placeholder should remain
    expect(result).not.toMatch(/\{item\}/);
    // The template text should still be present
    expect(result).toContain('MOLAGINA CLUB');
  });

  test('rejects phone numbers outside WhatsApp-supported length', () => {
    expect(WALinkGenerator.generate('1234567', 'general_contact', { floor: 'Café' })).toBeNull();
    expect(WALinkGenerator.generate('1234567890123456', 'general_contact', { floor: 'Café' })).toBeNull();
  });

  test('empty phone number returns null', () => {
    const result = WALinkGenerator.generate('', 'general_contact', { floor: 'Café' });
    expect(result).toBeNull();
  });

  test('undefined phone number returns null', () => {
    const result = WALinkGenerator.generate(undefined, 'general_contact', { floor: 'Café' });
    expect(result).toBeNull();
  });

  test('non-digit characters are stripped from phone number', () => {
    const result = WALinkGenerator.generate('+62-812-3456-7890', 'general_contact', { floor: 'Café' });
    // URL should contain only digits in the phone number portion
    expect(result).toContain('wa.me/6281234567890');
    // Extract phone number from URL and verify no non-digit characters
    const phoneInUrl = result.split('wa.me/')[1].split('?')[0];
    expect(phoneInUrl).toMatch(/^\d+$/);
    expect(phoneInUrl).toBe('6281234567890');
  });
});
