export interface AgencyData {
  clients?: any;
  leads?: any;
  projects?: any;
  revenue?: any;
  team?: any;
  [key: string]: any;
}

const PII_FIELDS = [
  'panNumber', 'pan_number', 'pan',
  'gstNumber', 'gst_number', 'gst',
  'phoneNumber', 'phone_number', 'phone', 'mobile',
  'email', 'emailAddress', 'email_address',
  'aadhaar', 'aadhaarNumber',
  'bankAccount', 'bank_account', 'ifsc',
  'address', 'personalAddress',
  'password', 'apiKey', 'api_key',
  'creditCard', 'cardNumber',
];

function stripPII(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(stripPII);
  }
  if (obj && typeof obj === 'object') {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (PII_FIELDS.some(pii => key.toLowerCase().includes(pii.toLowerCase()))) {
        continue; // skip this field entirely
      }
      cleaned[key] = stripPII(value);
    }
    return cleaned;
  }
  return obj;
}

export function sanitizeForAI(data: AgencyData): AgencyData {
  const sanitized = stripPII(data);
  
  // Additional: replace real client names with anonymized labels
  if (sanitized.clients && Array.isArray(sanitized.clients)) {
    sanitized.clients = sanitized.clients.map((client: any, index: number) => ({
      ...client,
      name: `Client ${index + 1}`, // anonymize real names
      contactPerson: undefined,
    }));
  }
  
  return sanitized;
}
