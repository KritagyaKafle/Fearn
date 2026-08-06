import { useStore } from '../store/useStore';
import { getCurrencySymbol, getExchangeRates, convertCurrency } from '../services/currency';
import clsx from 'clsx';
import { useState, useEffect } from 'react';
import { CurrencySelect } from '../components/CurrencySelect';
import { LogPaymentModal, EditClientModal } from '../components/Modals';

export default function ClientDetail({ client, onClose }: { client: any, onClose: () => void }) {
  const updateClient = useStore(state => state.updateClient);
  const deletePayment = useStore(state => state.deletePayment);
  const updatePayment = useStore(state => state.updatePayment);
  const addPayment = useStore(state => state.addPayment);
  const allPayments = useStore(state => state.payments);
  const payments = allPayments.filter(p => p.clientId === client.id);
  const settings = useStore(state => state.settings);
  const clientGroups = useStore(state => state.clientGroups);

  const handleArchive = () => {
    updateClient(client.id, { isArchived: true });
    onClose();
  };

  const [rates, setRates] = useState<Record<string, number>>({});
  const [showLogPayment, setShowLogPayment] = useState(false);
  const [showEditClient, setShowEditClient] = useState(false);

  useEffect(() => {
    getExchangeRates(settings.baseCurrency).then(setRates);
  }, [settings.baseCurrency]);

  const lifetimeEarned = payments
    .filter(p => p.status === 'received')
    .reduce((sum, p) => sum + convertCurrency(p.amount, p.currency, settings.baseCurrency, rates), 0);

  let pendingAmount = 0;
  if (client.totalValue && client.totalValue > 0) {
    const totalInBase = convertCurrency(client.totalValue, client.defaultCurrency, settings.baseCurrency, rates);
    pendingAmount = Math.max(0, totalInBase - lifetimeEarned);
  } else {
    pendingAmount = payments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + convertCurrency(p.amount, p.currency, settings.baseCurrency, rates), 0);
  }

  const handleSettlePending = () => {
    if (client.totalValue && client.totalValue > 0) {
      if (pendingAmount <= 0) return;
      const remainingDefault = convertCurrency(pendingAmount, settings.baseCurrency, client.defaultCurrency, rates);
      
      addPayment({
        clientId: client.id,
        amount: remainingDefault,
        currency: client.defaultCurrency,
        convertedAmount: pendingAmount,
        date: new Date().toISOString(),
        status: 'received',
        note: 'Settled remaining balance'
      });
    } else {
      payments.filter(p => p.status === 'pending').forEach(p => {
        updatePayment(p.id, { status: 'received' });
      });
    }
  };

  const group = clientGroups.find(g => g.id === client.group);

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col md:p-8 animate-in slide-in-from-right duration-200">
      <div className="bg-surface japanese-bg md:rounded-2xl md:shadow-2xl border border-slate-200/80 flex-grow md:max-w-3xl md:mx-auto w-full flex flex-col">
        {/* Header */}
        <header className="flex items-center gap-4 p-4 md:p-6 border-b border-surface-container-low sticky top-0 bg-surface z-10 md:rounded-t-2xl">
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-low text-on-surface-variant">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex-grow">
            <h1 className="text-xl font-bold text-primary">{client.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <CurrencySelect 
                value={client.defaultCurrency}
                onChange={(code) => updateClient(client.id, { defaultCurrency: code })}
                className="text-xs font-bold text-on-surface-variant uppercase tracking-wider bg-transparent outline-none cursor-pointer hover:text-primary transition-colors w-16"
              />
              <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">DEFAULT</span>
              {group && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase text-white shadow-xs" style={{ backgroundColor: group.color }}>
                  {group.name}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowEditClient(true)} className="text-sm font-bold text-outline hover:text-primary transition-colors px-2 py-2">
              Edit
            </button>
            <button onClick={handleArchive} className="text-sm font-bold text-outline hover:text-error transition-colors px-2 py-2">
              Archive
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-8">
          <div className={clsx("grid gap-4", client.totalValue && client.totalValue > 0 ? "grid-cols-3" : "grid-cols-2")}>
            {client.totalValue && client.totalValue > 0 && (
              <div className="bg-surface-container-low/80 rounded-xl p-4 border border-slate-200/70 shadow-xs">
                <span className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Total Value</span>
                <span className="text-xl md:text-2xl font-bold text-primary">{getCurrencySymbol(client.defaultCurrency)}{client.totalValue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
              </div>
            )}
            <div className="bg-surface-container-low/80 rounded-xl p-4 border border-slate-200/70 shadow-xs">
              <span className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Lifetime Earned</span>
              <span className="text-xl md:text-2xl font-bold text-primary">{getCurrencySymbol(settings.baseCurrency)}{lifetimeEarned.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="bg-[#fef3c7]/60 rounded-xl p-4 border border-[#fde68a] shadow-xs relative group flex flex-col justify-between">
              <div>
                <span className="block text-[10px] font-bold text-[#92400e] uppercase tracking-wider mb-1">Pending</span>
                <span className="text-xl md:text-2xl font-bold text-[#92400e]">{getCurrencySymbol(settings.baseCurrency)}{pendingAmount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
              </div>
              {pendingAmount > 0 && (
                <button 
                  onClick={handleSettlePending}
                  className="mt-2 w-full py-1.5 bg-[#d97706]/10 hover:bg-[#d97706]/20 text-[#92400e] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1 border border-[#fde68a]/50"
                >
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  Mark as Received
                </button>
              )}
            </div>
          </div>

          <section>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Payment History</h2>
            </div>
            
            <div className="space-y-3">
              {payments.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No payments found for this client.</p>
              ) : (
                payments.sort((a, b) => new Date(b.date || Date.now()).getTime() - new Date(a.date || Date.now()).getTime()).map(payment => (
                  <div key={payment.id} className="bg-surface rounded-xl p-4 shadow-[0px_2px_10px_rgba(51,65,85,0.04)] border border-slate-200/70 hover:shadow-md transition-shadow flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="font-bold text-lg text-primary">{getCurrencySymbol(payment.currency)}{(payment.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="text-xs text-on-surface-variant mt-1">
                        {new Date(payment.date || Date.now()).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        {payment.note && ` • ${payment.note}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 md:gap-3">
                      {payment.status === 'pending' && (
                        <button 
                          onClick={() => updatePayment(payment.id, { status: 'received' })}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-outline hover:text-[#065f46] hover:bg-[#ecfdf5] transition-colors"
                          title="Mark as Received"
                        >
                          <span className="material-symbols-outlined text-[18px]">check</span>
                        </button>
                      )}
                      <button 
                        onClick={() => deletePayment(payment.id)} 
                        className="w-8 h-8 flex items-center justify-center rounded-full text-outline hover:text-error hover:bg-error/10 transition-colors"
                        title="Delete Payment"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                      <div className={clsx("px-3 py-1 rounded-full text-[10px] md:text-xs font-bold border shadow-xs", payment.status === 'received' ? "bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]" : "bg-[#fef3c7] text-[#92400e] border-[#fde68a]")}>
                        {payment.status === 'received' ? 'Received' : 'Pending'}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Floating Action Button for Logging Payment inside Client Detail */}
        <div className="absolute bottom-6 right-6 md:bottom-8 md:right-8 z-50">
          <button 
            onClick={() => setShowLogPayment(true)}
            className="w-14 h-14 bg-primary text-on-primary rounded-full shadow-[0_8px_32px_rgba(33,52,65,0.3)] flex items-center justify-center active:scale-90 transition-transform hover:scale-105"
          >
            <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>add_card</span>
          </button>
        </div>

      </div>
      
      {showLogPayment && (
        <LogPaymentModal onClose={() => setShowLogPayment(false)} prefillClientId={client.id} />
      )}
      
      {showEditClient && (
        <EditClientModal onClose={() => setShowEditClient(false)} client={client} />
      )}
    </div>
  );
}
