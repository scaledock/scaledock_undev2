export function stripPII(text: string): string {
  if (typeof text !== 'string') return text;

  let sanitized = text;

  // PAN: 5 letters, 4 digits, 1 letter
  sanitized = sanitized.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, '[PAN_REDACTED]');

  // GSTIN: 2 digits, 5 letters, 4 digits, 1 letter, 1 alphanumeric, Z, 1 alphanumeric
  sanitized = sanitized.replace(/\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]\b/g, '[GSTIN_REDACTED]');

  // Aadhaar: 12 digits, optional spaces
  sanitized = sanitized.replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[AADHAAR_REDACTED]');

  // IFSC: 4 letters, 0, 6 alphanumeric
  sanitized = sanitized.replace(/\b[A-Z]{4}0[A-Z0-9]{6}\b/g, '[IFSC_REDACTED]');

  // Indian Phone: optional +91, followed by 10 digits starting with 6-9
  sanitized = sanitized.replace(/\b(\+91[\s-]?)?[6-9]\d{9}\b/g, '[PHONE_REDACTED]');

  // Email
  sanitized = sanitized.replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, '[EMAIL_REDACTED]');

  // Bank account: 8 to 18 digits (run LAST to avoid interfering with previously missed patterns)
  sanitized = sanitized.replace(/\b\d{8,18}\b/g, '[ACCOUNT_REDACTED]');

  return sanitized;
}

export function sanitizeForAI(payload: unknown): unknown {
  if (typeof payload === 'string') {
    return stripPII(payload);
  }

  if (Array.isArray(payload)) {
    return payload.map(item => sanitizeForAI(item));
  }

  if (payload !== null && typeof payload === 'object') {
    const clone: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(payload)) {
      clone[key] = sanitizeForAI(value);
    }
    return clone;
  }

  return payload;
}
