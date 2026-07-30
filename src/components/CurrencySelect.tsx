import { CURRENCIES } from '../services/currency';

interface CurrencySelectProps {
  value: string;
  onChange: (code: string) => void;
  className?: string;
}

export function CurrencySelect({ value, onChange, className }: CurrencySelectProps) {
  return (
    <select 
      value={value || ''} 
      onChange={e => onChange(e.target.value)} 
      className={className}
      style={{ backgroundColor: 'inherit' }}
    >
      <option value="" disabled>Select currency</option>
      {CURRENCIES.map(c => (
        <option key={c.code} value={c.code} className="bg-surface text-on-surface">
          {c.code} — {c.name}
        </option>
      ))}
    </select>
  );
}
