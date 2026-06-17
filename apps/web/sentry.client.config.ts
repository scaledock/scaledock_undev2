import * as Sentry from '@sentry/nextjs';

const stripSecrets = (text: string): string => {
  if (typeof text !== 'string') return text;
  let sanitized = text;
  sanitized = sanitized.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, '[PAN_REDACTED]');
  sanitized = sanitized.replace(/\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]\b/g, '[GSTIN_REDACTED]');
  sanitized = sanitized.replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[AADHAAR_REDACTED]');
  sanitized = sanitized.replace(/\b(\+91[\s-]?)?[6-9]\d{9}\b/g, '[PHONE_REDACTED]');
  sanitized = sanitized.replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, '[EMAIL_REDACTED]');
  sanitized = sanitized.replace(/(gsk_[A-Za-z0-9]{20,}|sk_(live|test)_[A-Za-z0-9]{20,}|[A-Za-z0-9-_]{40,})/g, '[SECRET_REDACTED]');
  return sanitized;
};

const sanitizeEvent = (obj: any): any => {
  if (typeof obj === 'string') return stripSecrets(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeEvent);
  if (obj !== null && typeof obj === 'object') {
    const clone: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (/api[Kk]ey|secret|token/i.test(key)) {
        clone[key] = '[REDACTED]';
      } else {
        clone[key] = sanitizeEvent(value);
      }
    }
    return clone;
  }
  return obj;
};

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN_CLIENT,
  tracesSampleRate: 1.0,
  debug: false,
  beforeSend(event) {
    return sanitizeEvent(event);
  },
});
