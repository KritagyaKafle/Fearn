const CACHE_KEY = 'fearn-rates-cache';
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

interface RatesCache {
  timestamp: number;
  rates: Record<string, number>;
  base: string;
}

export const CURRENCIES = [
  { code: 'USD', name: 'US Dollar',          symbol: '$'  },
  { code: 'EUR', name: 'Euro',               symbol: '€'  },
  { code: 'GBP', name: 'British Pound',      symbol: '£'  },
  { code: 'CAD', name: 'Canadian Dollar',    symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar',  symbol: 'A$' },
  { code: 'JPY', name: 'Japanese Yen',       symbol: '¥'  },
  { code: 'INR', name: 'Indian Rupee',       symbol: '₹'  },
  { code: 'NPR', name: 'Nepalese Rupee',     symbol: 'Rs.'},
  { code: 'CNY', name: 'Chinese Yuan',       symbol: '¥'  },
  { code: 'CHF', name: 'Swiss Franc',        symbol: 'CHF'},
  { code: 'SGD', name: 'Singapore Dollar',   symbol: 'S$' },
  { code: 'AED', name: 'UAE Dirham',         symbol: 'AED'},
  { code: 'KRW', name: 'South Korean Won',   symbol: '₩'  },
  { code: 'BRL', name: 'Brazilian Real',     symbol: 'R$' },
  { code: 'MXN', name: 'Mexican Peso',       symbol: 'MX$'},
] as const;

export type CurrencyCode = typeof CURRENCIES[number]['code'];

export function getCurrencySymbol(code: string): string {
  return CURRENCIES.find(c => c.code === code)?.symbol ?? code;
}

async function fetchRates(base: string): Promise<any> {
  const urls = [
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${base}.json`,
    `https://latest.currency-api.pages.dev/v1/currencies/${base}.json`,
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch { /* try next */ }
  }
  throw new Error('All rate sources failed');
}

export async function getExchangeRates(baseCurrency: string): Promise<Record<string, number>> {
  const base = baseCurrency.toLowerCase();
  
  // 1. Check local cache
  try {
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      const parsed: RatesCache = JSON.parse(cachedData);
      if (parsed.base === base && (Date.now() - parsed.timestamp) < CACHE_TTL_MS) {
        return parsed.rates;
      }
    }
  } catch (e) {
    console.error("Cache read failed", e);
  }

  // 2. Fetch live rates if cache invalid/expired
  try {
    const data = await fetchRates(base);
    const rates = data[base];
    
    // Convert keys to uppercase for easier lookup
    const upperRates: Record<string, number> = {};
    for (const [key, value] of Object.entries(rates)) {
      upperRates[key.toUpperCase()] = value as number;
    }

    // 3. Save to cache
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      timestamp: Date.now(),
      base: base,
      rates: upperRates
    }));

    return upperRates;
  } catch (error) {
    console.error("Failed to fetch rates, falling back to cache if available", error);
    
    // Fallback to stale cache if network fails
    const staleData = localStorage.getItem(CACHE_KEY);
    if (staleData) {
      const parsed: RatesCache = JSON.parse(staleData);
      if (parsed.base === base) {
        return parsed.rates;
      }
    }
    
    // Absolute fallback: 1:1 ratio
    return { [baseCurrency.toUpperCase()]: 1 };
  }
}

export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number> // rates relative to baseCurrency
): number {
  if (!fromCurrency || !toCurrency) return amount;
  if (fromCurrency === toCurrency) return amount;
  
  const fromRate = rates[fromCurrency.toUpperCase()];
  const toRate = rates[toCurrency.toUpperCase()];
  
  if (!fromRate) return amount; // fallback if missing
  if (!toRate) return amount / fromRate; // if toCurrency is base, its rate is implicitly 1
  
  return (amount / fromRate) * toRate;
}
