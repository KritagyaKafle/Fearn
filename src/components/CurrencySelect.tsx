import { CURRENCIES } from '../services/currency';

interface CurrencySelectProps {
  value: string;
  onChange: (code: string) => void;
  className?: string;
}

export function CurrencySelect({ value, onChange, className }: CurrencySelectProps) {
  // Use a stable random ID for the datalist to avoid SSR hydration mismatches or collisions
  const listId = "currencies-list";
  
  return (
    <>
      <input 
        type="text"
        list={listId}
        value={value} 
        onChange={e => onChange(e.target.value.toUpperCase())} 
        className={className}
        placeholder="e.g. USD"
        maxLength={3}
      />
      <datalist id={listId}>
        {CURRENCIES.map(c => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </datalist>
    </>
  );
}
