/**
 * Indian Rupee (INR) Formatting Utilities
 */

export function formatINR(amount: number, options?: { compact?: boolean; showSymbol?: boolean }): string {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';

  const { compact = false, showSymbol = true } = options || {};
  const symbol = showSymbol ? '₹' : '';

  // Compact representation (Lakhs / Crores)
  if (compact) {
    if (amount >= 10000000) {
      const cr = amount / 10000000;
      return `${symbol}${cr.toFixed(2).replace(/\.00$/, '')} Cr`;
    }
    if (amount >= 100000) {
      const lakh = amount / 100000;
      return `${symbol}${lakh.toFixed(2).replace(/\.00$/, '')} Lakh`;
    }
    if (amount >= 1000) {
      return `${symbol}${(amount / 1000).toFixed(0)}k`;
    }
    return `${symbol}${amount.toLocaleString('en-IN')}`;
  }

  // Standard Indian comma grouping formatting
  return `${symbol}${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

export function formatINRLakh(amount: number): string {
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${cr.toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `₹${lakh.toFixed(2).replace(/\.00$/, '')} Lakh`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}
