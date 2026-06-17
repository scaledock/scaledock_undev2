import { stripPII, sanitizeForAI } from '../sanitize-for-ai';

describe('stripPII', () => {
  it('redacts PAN numbers', () => {
    expect(stripPII('My PAN is ABCDE1234F')).toBe('My PAN is [PAN_REDACTED]');
  });
  it('redacts GSTIN numbers', () => {
    expect(stripPII('GSTIN: 29ABCDE1234F1Z5')).toBe('GSTIN: [GSTIN_REDACTED]');
  });
  it('redacts Aadhaar numbers', () => {
    expect(stripPII('Aadhaar is 1234 5678 9012')).toBe('Aadhaar is [AADHAAR_REDACTED]');
    expect(stripPII('Aadhaar: 123456789012')).toBe('Aadhaar: [AADHAAR_REDACTED]');
  });
  it('redacts IFSC codes', () => {
    expect(stripPII('IFSC HDFC0001234 is mine')).toBe('IFSC [IFSC_REDACTED] is mine');
  });
  it('redacts Indian mobile numbers', () => {
    expect(stripPII('Call +91 9876543210')).toBe('Call [PHONE_REDACTED]');
    expect(stripPII('Call 9876543210')).toBe('Call [PHONE_REDACTED]');
    expect(stripPII('Call +91-9876543210')).toBe('Call [PHONE_REDACTED]');
  });
  it('redacts emails', () => {
    expect(stripPII('Email test@example.com for info')).toBe('Email [EMAIL_REDACTED] for info');
  });
  it('redacts bank accounts', () => {
    expect(stripPII('Acct 123456789012345')).toBe('Acct [ACCOUNT_REDACTED]');
  });
});

describe('sanitizeForAI', () => {
  it('redacts deep object properties', () => {
    const payload = {
      user: {
        email: 'user@test.com',
        phone: '+919876543210'
      },
      messages: ['My PAN is ABCDE1234F', { bank: '123456789' }]
    };
    const expected = {
      user: {
        email: '[EMAIL_REDACTED]',
        phone: '[PHONE_REDACTED]'
      },
      messages: ['My PAN is [PAN_REDACTED]', { bank: '[ACCOUNT_REDACTED]' }]
    };
    expect(sanitizeForAI(payload)).toEqual(expected);
  });
});
