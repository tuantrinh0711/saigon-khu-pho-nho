import { describe, expect, it } from 'vitest';
import { formatMessage, formatNumber, initializeLocale, isLaunchLocale, setLocale } from '../../src/localization/text';
import { pseudoLocalize } from '../../src/localization/pseudolocalize';

describe('localization foundation', () => {
  it('uses English fallback for unsupported browser or saved locales', () => {
    const storage = { getItem: () => 'ja-JP' };
    expect(initializeLocale(storage, 'vi-VN')).toBe('en');
    expect(isLaunchLocale('vi')).toBe(false);
    expect(setLocale('ar')).toBe(false);
  });

  it('formats interpolation and plural/select messages with Intl', () => {
    expect(formatMessage('Hello {name}', { name: 'Mai' })).toBe('Hello Mai');
    expect(formatMessage('{count, plural, one {# stop} other {# stops}}', { count: 2 }, 'en')).toBe('2 stops');
    expect(formatMessage('{gender, select, female {She} other {They}} arrived', { gender: 'female' })).toBe('She arrived');
    expect(formatMessage('{n, number, integer}', { n: 3.7 }, 'en')).toBe('4');
  });

  it('supports pseudo-localization and Intl number formatting', () => {
    expect(pseudoLocalize('Settings').length).toBeGreaterThan('Settings'.length);
    expect(formatNumber(1234, 'en')).toBe('1,234');
  });
});
