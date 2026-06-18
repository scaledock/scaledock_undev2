export function sanitizeError(error: unknown): { message: string; code?: string } {
  if (process.env.NODE_ENV !== 'production') {
    return {
      message: error instanceof Error ? error.message : String(error),
      code: (error as any)?.code || 'INTERNAL_SERVER_ERROR',
    };
  }

  const rawMsg = error instanceof Error ? error.message : String(error);
  let sanitizedMsg = rawMsg;

  // Genericize DB errors
  if (rawMsg.includes('db') || rawMsg.includes('postgres') || rawMsg.includes('relation') || rawMsg.includes('column') || rawMsg.includes('SQL')) {
    sanitizedMsg = 'Database error occurred';
  }

  // Strip file paths
  sanitizedMsg = sanitizedMsg.replace(/(?:\/data|\/home|\/var|\/Users|C:\\)[^\s]+/g, '[REDACTED_PATH]');

  // Regexes from sanitize-for-ai.ts (to avoid duplicating imports, defining inline)
  const piiRegexes = [
    /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, // PAN
    /\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g, // GST
    /\b[2-9]{1}[0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b/g, // Aadhaar
    /\b(?:(?:\+|0{0,2})91(\s*[-]\s*)?|[0]?)?[789]\d{9}\b/g, // Phone
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, // Email
    /(?:sk_live|sk_test|pk_live|pk_test|rzp_live|rzp_test)_[a-zA-Z0-9]+/g, // API Keys
  ];

  for (const regex of piiRegexes) {
    sanitizedMsg = sanitizedMsg.replace(regex, '[REDACTED_PII]');
  }

  return { message: sanitizedMsg };
}
