import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { getExchangeRates, getCurrencySymbol } from '../services/currency';
import { formatDistanceToNow } from 'date-fns';

export function RateCard() {
  const settings = useStore(state => state.settings);
  const clients = useStore(state => state.clients);
  
  const [rates, setRates] = useState<Record<string, number>>({});
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const fetchRates = async () => {
    const newRates = await getExchangeRates(settings.baseCurrency);
    setRates(newRates);
    setLastUpdated(Date.now());
  };

  useEffect(() => {
    fetchRates();
  }, [settings.baseCurrency]);

  // Find currencies used by active clients
  const activeCurrencies = new Set(
    clients.filter(c => !c.isArchived).map(c => c.defaultCurrency)
  );
  activeCurrencies.delete(settings.baseCurrency);
  
  const displayCurrencies = Array.from(activeCurrencies);

  if (displayCurrencies.length === 0) return null; // No other currencies to compare

  return (
    <div className="bg-surface rounded-xl shadow-[0px_2px_10px_rgba(51,65,85,0.04)] border border-slate-200/70 hover:shadow-md transition-shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-primary">Live Rates</h3>
        <div className="flex items-center gap-2 text-xs text-on-surface-variant">
          {lastUpdated && <span>Updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}</span>}
          <button onClick={fetchRates} className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-surface-container-low text-primary">
            <span className="material-symbols-outlined text-[14px]">refresh</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {displayCurrencies.map(currency => {
          const rate = rates[currency.toUpperCase()];
          if (!rate) return null;
          // Remember: rate here means 1 baseCurrency = X currency. 
          // So if base = NPR, currency = USD, rate might be 0.0075.
          // Wait, if base is NPR, and we fetch fawazahmed0 for NPR, it gives how much of other currencies 1 NPR can buy.
          // e.g. 1 NPR = 0.0075 USD. So 1 USD = 1 / 0.0075 NPR.
          const oneUnitInBase = 1 / rate;

          return (
            <div key={currency} className="flex justify-between items-center text-sm">
              <span className="font-bold text-on-surface-variant">
                1 {currency}
              </span>
              <span className="font-bold text-primary">
                {getCurrencySymbol(settings.baseCurrency)}{oneUnitInBase.toFixed(2)} {settings.baseCurrency}
              </span>
            </div>
          );
        })}
      </div>
      
      <p className="text-[10px] text-on-surface-variant mt-4 uppercase tracking-wider font-bold">
        Based on your active client currencies
      </p>
    </div>
  );
}
