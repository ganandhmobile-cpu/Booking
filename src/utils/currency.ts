export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  INR: { symbol: '₹', rate: 1, label: 'INR (₹) - Indian Rupee' },
  USD: { symbol: '$', rate: 0.012, label: 'USD ($) - US Dollar' },
  EUR: { symbol: '€', rate: 0.011, label: 'EUR (€) - Euro' },
  GBP: { symbol: '£', rate: 0.0095, label: 'GBP (£) - British Pound' }
};

export function formatPrice(amountInINR: number, currency: CurrencyCode = 'INR'): string {
  const config = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
  const converted = amountInINR * config.rate;
  
  if (currency === 'INR') {
    return `₹${Math.round(amountInINR).toLocaleString('en-IN')}`;
  }
  
  return `${config.symbol}${converted.toFixed(currency === 'USD' || currency === 'EUR' || currency === 'GBP' ? 0 : 2)}`;
}

export const formatCurrency = formatPrice;

