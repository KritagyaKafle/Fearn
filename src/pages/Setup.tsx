import { useState } from 'react';
import { useStore } from '../store/useStore';
import { CurrencySelect } from '../components/CurrencySelect';
import { getCurrencySymbol } from '../services/currency';

export default function Setup() {
  const settings = useStore(state => state.settings);
  const updateSettings = useStore(state => state.updateSettings);
  
  const [currency, setCurrency] = useState(settings.baseCurrency);
  const [goal, setGoal] = useState(settings.monthlyGoal ? String(settings.monthlyGoal) : '');

  const handleComplete = () => {
    updateSettings({
      baseCurrency: currency,
      monthlyGoal: parseFloat(goal) || 10000,
      isSetupComplete: true
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-on-surface">
      <div className="bg-surface rounded-2xl shadow-[0px_8px_30px_rgba(51,65,85,0.08)] border border-slate-200/80 p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-primary mb-2">Welcome to Fearn</h1>
        <p className="text-on-surface-variant mb-8">Let's set up your personal earnings ledger.</p>

        <div className="space-y-6">
          <div>
            <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Base Currency</label>
            <CurrencySelect 
              value={currency} 
              onChange={setCurrency}
              className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary transition-colors"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Monthly Goal</label>
            <div className="relative">
              <span className="absolute left-0 top-2 text-on-surface-variant">{getCurrencySymbol(currency)}</span>
              <input 
                type="number" 
                value={goal}
                onChange={e => setGoal(e.target.value)}
                placeholder="0.00"
                className="w-full border-b border-outline-variant bg-transparent py-2 pl-6 outline-none focus:border-primary transition-colors"
              />
            </div>
            <p className="text-xs text-on-surface-variant mt-2">You can change this later in Settings.</p>
          </div>
        </div>

        <button 
          onClick={handleComplete}
          disabled={!goal}
          className="w-full bg-primary text-on-primary font-bold py-3 rounded-xl mt-8 shadow-md hover:shadow-lg hover:opacity-95 transition-all disabled:opacity-50"
        >
          Start Tracking
        </button>
      </div>
    </div>
  );
}
