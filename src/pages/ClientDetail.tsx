import { useStore } from '../store/useStore';
import { getCurrencySymbol } from '../services/currency';
import clsx from 'clsx';
import { CurrencySelect } from '../components/CurrencySelect';

export default function ClientDetail({ client, onClose }: { client: any, onClose: () => void }) {
  const updateClient = useStore(state => state.updateClient);
  const payments = useStore(state => state.payments.filter(p => p.clientId === client.id));
  const settings = useStore(state => state.settings);
  const clientGroups = useStore(state => state.clientGroups);

  const handleArchive = () => {
    updateClient(client.id, { isArchived: true });
    onClose();
  };

  const lifetimeEarned = payments
    .filter(p => p.status === 'received')
    .reduce((sum, p) => sum + p.convertedAmount, 0);

  const pendingAmount = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.convertedAmount, 0);

  const group = clientGroups.find(g => g.id === client.group);

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col md:p-8 animate-in slide-in-from-right duration-200">
      <div className="bg-surface md:rounded-2xl md:shadow-xl flex-grow md:max-w-3xl md:mx-auto w-full flex flex-col">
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
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase text-white" style={{ backgroundColor: group.color }}>
                  {group.name}
                </span>
              )}
            </div>
          </div>
          <button onClick={handleArchive} className="text-sm font-bold text-outline hover:text-error transition-colors px-4 py-2">
            Archive
          </button>
        </header>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-8">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low rounded-xl p-4">
              <span className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Lifetime Earned</span>
              <span className="text-2xl font-bold text-primary">{getCurrencySymbol(settings.baseCurrency)}{lifetimeEarned.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="bg-[#fef3c7]/50 rounded-xl p-4 border border-[#fef3c7]">
              <span className="block text-[10px] font-bold text-[#92400e] uppercase tracking-wider mb-1">Pending</span>
              <span className="text-2xl font-bold text-[#92400e]">{getCurrencySymbol(settings.baseCurrency)}{pendingAmount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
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
                payments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(payment => (
                  <div key={payment.id} className="bg-surface rounded-xl p-4 shadow-[0px_2px_10px_rgba(51,65,85,0.03)] border border-surface-container-low flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="font-bold text-lg text-primary">{getCurrencySymbol(payment.currency)}{payment.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="text-xs text-on-surface-variant mt-1">
                        {new Date(payment.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        {payment.note && ` • ${payment.note}`}
                      </span>
                    </div>
                    <div className={clsx("px-3 py-1 rounded-full text-xs font-bold", payment.status === 'received' ? "bg-[#ecfdf5] text-[#065f46]" : "bg-[#fef3c7] text-[#92400e]")}>
                      {payment.status === 'received' ? 'Received' : 'Pending'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

      </div>
    </div>
  );
}
