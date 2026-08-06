import { useState, useEffect } from 'react';
import { useStore, generateId } from '../store/useStore';
import { CurrencySelect } from './CurrencySelect';
import { getCurrencySymbol, getExchangeRates, convertCurrency } from '../services/currency';

export function ModalOverlay({ onClose, children, title }: { onClose: () => void, children: React.ReactNode, title: string }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-[#0D1C2D]/40 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-surface japanese-bg w-full max-w-md rounded-t-2xl md:rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden animate-in slide-in-from-bottom-full md:slide-in-from-bottom-10 duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex items-center p-6 border-b border-surface-container-low gap-4 relative z-10">
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low transition-colors -ml-2">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-xl font-bold text-primary">{title}</h2>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export function LogPaymentModal({ onClose, prefillClientId }: { onClose: () => void, prefillClientId?: string }) {
  const allClients = useStore(state => state.clients);
  const clients = allClients.filter(c => !c.isArchived);
  const settings = useStore(state => state.settings);
  const addPayment = useStore(state => state.addPayment);
  const lastUsedClientId = useStore(state => state.lastUsedClientId);
  const setLastUsedClient = useStore(state => state.setLastUsedClient);
  
  const defaultClientId = prefillClientId || (clients.some(c => c.id === lastUsedClientId) ? lastUsedClientId : (clients.length > 0 ? clients[0].id : ''));
  
  const [clientId, setClientId] = useState(defaultClientId || '');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<'received' | 'pending'>('received');
  const [note, setNote] = useState('');
  
  const selectedClient = clients.find(c => c.id === clientId);
  const [currency, setCurrency] = useState(selectedClient?.defaultCurrency || settings.baseCurrency);
  const [rates, setRates] = useState<Record<string, number>>({});

  useEffect(() => {
    if (selectedClient) {
      setCurrency(selectedClient.defaultCurrency);
    }
  }, [clientId, selectedClient]);

  useEffect(() => {
    getExchangeRates(settings.baseCurrency).then(setRates);
  }, [settings.baseCurrency]);
  
  const handleSave = () => {
    if (!clientId || !amount) return;
    
    const parsedAmount = parseFloat(amount.replace(/,/g, ''));
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    const convertedAmount = convertCurrency(parsedAmount, currency, settings.baseCurrency, rates);

    addPayment({
      clientId,
      amount: parsedAmount,
      currency,
      convertedAmount,
      date: new Date().toISOString(),
      status,
      note
    });
    setLastUsedClient(clientId);
    onClose();
  };

  const rawPreview = parseFloat(amount.replace(/,/g, ''));
  const previewAmount = !isNaN(rawPreview) ? convertCurrency(rawPreview, currency, settings.baseCurrency, rates) : 0;

  return (
    <ModalOverlay title="Log payment" onClose={onClose}>
      <div className="space-y-6">
        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Client</label>
          <select 
            value={clientId}
            onChange={e => setClientId(e.target.value)}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
          >
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
            {clients.length === 0 && <option value="" disabled>No active clients</option>}
          </select>
        </div>
        
        <div className="flex gap-4">
          <div className="w-1/3">
            <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Currency</label>
            <CurrencySelect 
              value={currency}
              onChange={setCurrency}
              className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary font-bold text-primary"
            />
          </div>
          <div className="w-2/3">
            <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Amount</label>
            <div className="relative">
              <span className="absolute left-0 top-2 text-on-surface-variant text-xl font-bold">{getCurrencySymbol(currency)}</span>
              <input 
                autoFocus
                type="text" 
                inputMode="decimal"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full border-b border-outline-variant bg-transparent py-2 pl-6 outline-none focus:border-primary text-xl font-bold text-primary"
              />
            </div>
          </div>
        </div>

        {currency !== settings.baseCurrency && amount && (
          <p className="text-xs text-on-surface-variant mt-[-16px]">
            ≈ {getCurrencySymbol(settings.baseCurrency)} {previewAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        )}

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Status</label>
          <div className="flex bg-surface-container-low p-1 rounded-xl border border-slate-200/60 shadow-inner">
            <button 
              onClick={() => setStatus('received')}
              className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${status === 'received' ? 'bg-surface shadow-md border border-slate-200/80 text-primary' : 'text-on-surface-variant'}`}
            >
              Received
            </button>
            <button 
              onClick={() => setStatus('pending')}
              className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${status === 'pending' ? 'bg-surface shadow-md border border-slate-200/80 text-primary' : 'text-on-surface-variant'}`}
            >
              Pending
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Note (Optional)</label>
          <input 
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)} 
            placeholder="e.g. Logo design"
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
          />
        </div>

        <button 
          onClick={handleSave}
          disabled={!amount || !clientId}
          className="w-full bg-primary text-on-primary font-bold py-3 rounded-xl mt-4 shadow-md hover:shadow-lg hover:opacity-95 transition-all disabled:opacity-50"
        >
          Save Payment
        </button>
      </div>
    </ModalOverlay>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const settings = useStore(state => state.settings);
  const updateSettings = useStore(state => state.updateSettings);

  const handleSet = () => {
    // Already auto-saved, but gives the user a concrete action
    onClose();
  };

  return (
    <ModalOverlay title="Settings" onClose={onClose}>
      <div className="space-y-6">
        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Base Currency</label>
          <CurrencySelect 
            value={settings.baseCurrency}
            onChange={v => updateSettings({ baseCurrency: v })}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Monthly Goal</label>
          <div className="relative">
            <span className="absolute left-0 top-2 text-on-surface-variant">{getCurrencySymbol(settings.baseCurrency)}</span>
            <input 
              type="number" 
              value={settings.monthlyGoal} 
              onChange={e => updateSettings({ monthlyGoal: parseFloat(e.target.value) || 0 })}
              className="w-full border-b border-outline-variant bg-transparent py-2 pl-8 outline-none focus:border-primary" 
            />
          </div>
        </div>
        
        <div className="pt-4 border-t border-surface-container-low flex items-center justify-between">
          <button className="text-primary font-bold text-sm">Export Data (JSON)</button>
        </div>

        <button 
          onClick={handleSet}
          className="w-full bg-primary text-on-primary font-bold py-3 rounded-xl mt-4 shadow-md hover:shadow-lg hover:opacity-95 transition-all"
        >
          Set Settings
        </button>
      </div>
    </ModalOverlay>
  );
}

export function AddClientModal({ onClose, onAdd }: { onClose: () => void, onAdd: (client: any) => void }) {
  const settings = useStore(state => state.settings);
  const clientGroups = useStore(state => state.clientGroups);
  const addClientGroup = useStore(state => state.addClientGroup);
  const addPayment = useStore(state => state.addPayment);

  const [name, setName] = useState('');
  const [currency, setCurrency] = useState(settings.baseCurrency);
  const [group, setGroup] = useState('default');
  const [newGroupName, setNewGroupName] = useState('');
  const [notes, setNotes] = useState('');
  const [totalValue, setTotalValue] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  
  const [rates, setRates] = useState<Record<string, number>>({});

  useEffect(() => {
    getExchangeRates(settings.baseCurrency).then(setRates);
  }, [settings.baseCurrency]);

  const handleSave = () => {
    if (!name.trim()) return;
    
    let finalGroupId = group;
    if (group === 'new' && newGroupName.trim()) {
      const id = generateId();
      addClientGroup({ id, name: newGroupName.trim(), color: '#6E8FAF' });
      finalGroupId = id;
    }

    const clientId = generateId();
    const parsedTotalValue = parseFloat(totalValue.replace(/[^0-9.]/g, ''));
    onAdd({ 
      id: clientId, 
      name, 
      defaultCurrency: currency, 
      totalValue: !isNaN(parsedTotalValue) && parsedTotalValue > 0 ? parsedTotalValue : undefined,
      notes, 
      isArchived: false, 
      group: finalGroupId 
    });

    const parsedBalance = parseFloat(initialBalance.replace(/[^0-9.]/g, ''));
    if (!isNaN(parsedBalance) && parsedBalance > 0) {
      const convertedAmount = convertCurrency(parsedBalance, currency, settings.baseCurrency, rates);
      addPayment({
        clientId,
        amount: parsedBalance,
        currency,
        convertedAmount,
        date: new Date().toISOString(),
        status: 'received',
        note: 'Initial balance'
      });
    }

    onClose();
  };

  return (
    <ModalOverlay title="Add Client" onClose={onClose}>
      <div className="space-y-6">
        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Client Name</label>
          <input 
            autoFocus
            type="text" 
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Acme Corp"
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary text-lg font-bold"
          />
        </div>
        
        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Default Currency</label>
          <CurrencySelect 
            value={currency} 
            onChange={setCurrency}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Total Job Value (Main Money)</label>
          <div className="flex items-center border-b border-outline-variant focus-within:border-primary transition-colors">
             <span className="text-on-surface-variant text-xl font-bold mr-2">{getCurrencySymbol(currency)}</span>
             <input 
               type="text" 
               inputMode="decimal"
               value={totalValue}
               onChange={e => setTotalValue(e.target.value)}
               placeholder="0.00"
               className="w-full bg-transparent py-2 outline-none text-xl font-bold"
             />
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Initial Balance (Optional)</label>
          <div className="flex items-center border-b border-outline-variant focus-within:border-primary transition-colors">
             <span className="text-on-surface-variant text-xl font-bold mr-2">{getCurrencySymbol(currency)}</span>
             <input 
               type="text" 
               inputMode="decimal"
               value={initialBalance}
               onChange={e => setInitialBalance(e.target.value)}
               placeholder="0.00"
               className="w-full bg-transparent py-2 outline-none text-xl font-bold"
             />
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Client Group</label>
          <select 
            value={group} 
            onChange={e => setGroup(e.target.value)}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary mb-2"
          >
            <option value="default">No group</option>
            {clientGroups.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
            <option value="new">+ Create new group...</option>
          </select>
          {group === 'new' && (
            <input 
              type="text" 
              value={newGroupName}
              onChange={e => setNewGroupName(e.target.value)}
              placeholder="Group name"
              className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
            />
          )}
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Note (Optional)</label>
          <input 
            type="text" 
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="e.g. Contact: jane@acme.com"
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
          />
        </div>

        <button 
          onClick={handleSave}
          disabled={!name.trim()}
          className="w-full bg-primary text-on-primary font-bold py-3 rounded-xl mt-4 shadow-md hover:shadow-lg hover:opacity-95 transition-all disabled:opacity-50"
        >
          Add Client
        </button>
      </div>
    </ModalOverlay>
  );
}

export function EditClientModal({ onClose, client }: { onClose: () => void, client: any }) {
  const updateClient = useStore(state => state.updateClient);
  const clientGroups = useStore(state => state.clientGroups);
  const addClientGroup = useStore(state => state.addClientGroup);
  const settings = useStore(state => state.settings);

  const [name, setName] = useState(client.name || '');
  const [currency, setCurrency] = useState(client.defaultCurrency || settings.baseCurrency);
  const [group, setGroup] = useState(client.group || 'default');
  const [newGroupName, setNewGroupName] = useState('');
  const [notes, setNotes] = useState(client.notes || '');
  const [totalValue, setTotalValue] = useState(client.totalValue?.toString() || '');

  const handleSave = () => {
    if (!name.trim()) return;
    
    let finalGroupId = group;
    if (group === 'new' && newGroupName.trim()) {
      const id = generateId();
      addClientGroup({ id, name: newGroupName.trim(), color: '#6E8FAF' });
      finalGroupId = id;
    }

    const parsedTotalValue = parseFloat(totalValue.replace(/[^0-9.]/g, ''));
    updateClient(client.id, {
      name,
      defaultCurrency: currency,
      totalValue: !isNaN(parsedTotalValue) && parsedTotalValue > 0 ? parsedTotalValue : undefined,
      notes,
      group: finalGroupId === 'default' ? undefined : finalGroupId
    });

    onClose();
  };

  return (
    <ModalOverlay title="Edit Client" onClose={onClose}>
      <div className="space-y-6">
        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Client Name</label>
          <input 
            autoFocus
            type="text" 
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary text-lg font-bold"
          />
        </div>
        
        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Default Currency</label>
          <CurrencySelect 
            value={currency} 
            onChange={setCurrency}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Total Job Value (Main Money)</label>
          <div className="flex items-center border-b border-outline-variant focus-within:border-primary transition-colors">
             <span className="text-on-surface-variant text-xl font-bold mr-2">{getCurrencySymbol(currency)}</span>
             <input 
               type="text" 
               inputMode="decimal"
               value={totalValue}
               onChange={e => setTotalValue(e.target.value)}
               placeholder="0.00"
               className="w-full bg-transparent py-2 outline-none text-xl font-bold"
             />
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Client Group</label>
          <select 
            value={group} 
            onChange={e => setGroup(e.target.value)}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary mb-2"
          >
            <option value="default">No group</option>
            {clientGroups.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
            <option value="new">+ Create new group...</option>
          </select>
          {group === 'new' && (
            <input 
              type="text" 
              value={newGroupName}
              onChange={e => setNewGroupName(e.target.value)}
              placeholder="Group name"
              className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
            />
          )}
        </div>

        <div>
          <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Note (Optional)</label>
          <input 
            type="text" 
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full border-b border-outline-variant bg-transparent py-2 outline-none focus:border-primary"
          />
        </div>

        <button 
          onClick={handleSave}
          disabled={!name.trim()}
          className="w-full bg-primary text-on-primary font-bold py-3 rounded-xl mt-4 shadow-md hover:shadow-lg hover:opacity-95 transition-all disabled:opacity-50"
        >
          Save Changes
        </button>
      </div>
    </ModalOverlay>
  );
}
