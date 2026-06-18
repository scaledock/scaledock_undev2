export function calculateGst(subtotal: number, supplierStateCode: string, recipientStateCode: string) {
  // GST rates can be complex, but let's assume a standard 18% for SaaS services
  const GST_RATE = 18;
  const isInterState = supplierStateCode !== recipientStateCode;

  const totalGst = (subtotal * GST_RATE) / 100;
  
  if (isInterState) {
    return {
      igst: totalGst,
      cgst: 0,
      sgst: 0,
      totalGst,
      totalAmount: subtotal + totalGst
    };
  } else {
    return {
      igst: 0,
      cgst: totalGst / 2,
      sgst: totalGst / 2,
      totalGst,
      totalAmount: subtotal + totalGst
    };
  }
}

export function amountToIndianWords(amount: number): string {
  // Basic implementation to convert numbers to Indian words
  // A complete robust implementation would be quite large, this covers most cases.
  const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
  const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  const num = Math.floor(amount);
  const fraction = Math.round((amount - num) * 100);

  if (num === 0) return 'Zero Rupees Only';

  let str = '';
  let n = num;

  if (n > 9999999) {
    str += a[Math.floor(n / 10000000)] + 'crore ';
    n %= 10000000;
  }
  if (n > 99999) {
    str += (n / 100000 >= 20 ? b[Math.floor(n / 1000000)] + ' ' + a[Math.floor(n / 100000) % 10] : a[Math.floor(n / 100000)]) + 'lakh ';
    n %= 100000;
  }
  if (n > 999) {
    str += (n / 1000 >= 20 ? b[Math.floor(n / 10000)] + ' ' + a[Math.floor(n / 1000) % 10] : a[Math.floor(n / 1000)]) + 'thousand ';
    n %= 1000;
  }
  if (n > 99) {
    str += a[Math.floor(n / 100)] + 'hundred ';
    n %= 100;
  }
  if (n > 0) {
    if (str !== '') str += 'and ';
    str += (n < 20) ? a[n] : b[Math.floor(n / 10)] + ' ' + a[n % 10];
  }

  str = str.trim() + ' Rupees';

  if (fraction > 0) {
    str += ' and ' + ((fraction < 20) ? a[fraction] : b[Math.floor(fraction / 10)] + ' ' + a[fraction % 10]).trim() + ' Paise';
  }
  return str + ' Only';
}

export function generateInvoiceNumber(prefix: string, sequence: number): string {
  const currentYear = new Date().getFullYear();
  const nextYear = (currentYear + 1).toString().slice(-2);
  return `${prefix}/${currentYear}-${nextYear}/${sequence.toString().padStart(4, '0')}`;
}
