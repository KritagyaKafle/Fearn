import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { getExchangeRates, getCurrencySymbol, convertCurrency } from '../services/currency';
import clsx from 'clsx';
import { RateCard } from './RateCard';
import ClientDetail from '../pages/ClientDetail';

export function DashboardTabs() {
  const [activeTab, setActiveTab] = useState<'All' | 'Currency' | 'Client' | 'Monthly'>('All');
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const payments = useStore(state => state.payments);
  const settings = useStore(state => state.settings);
  const clients = useStore(state => state.clients);
  const clientGroups = useStore(state => state.clientGroups);
  
  const [rates, setRates] = useState<Record<string, number>>({});

  useEffect(() => {
    getExchangeRates(settings.baseCurrency).then(setRates);
  }, [settings.baseCurrency]);

  const currentMonth = new Date().toISOString().slice(0, 7);
  let earnedThisMonth = 0;
  let pendingThisMonth = 0;

  payments.forEach(p => {
    if (p.date.startsWith(currentMonth)) {
      if (p.status === 'received') {
        earnedThisMonth += p.convertedAmount;
      } else {
        const client = clients.find(c => c.id === p.clientId);
        // Only count manual pending payments if the client doesn't have a virtual totalValue
        if (!client?.totalValue) {
          const estAmount = Object.keys(rates).length ? convertCurrency(p.amount, p.currency, settings.baseCurrency, rates) : p.convertedAmount;
          pendingThisMonth += estAmount;
        }
      }
    }
  });

  // Add virtual pending amounts from all active clients
  clients.filter(c => !c.isArchived).forEach(client => {
    if (client.totalValue && client.totalValue > 0) {
      const lifetimeEarnedForClient = payments
        .filter(p => p.clientId === client.id && p.status === 'received')
        .reduce((sum, p) => sum + convertCurrency(p.amount, p.currency, settings.baseCurrency, rates), 0);
      
      const totalInBase = convertCurrency(client.totalValue, client.defaultCurrency, settings.baseCurrency, rates);
      pendingThisMonth += Math.max(0, totalInBase - lifetimeEarnedForClient);
    }
  });

  const goalProgress = Math.min((earnedThisMonth / settings.monthlyGoal) * 100, 100);
  const pendingProgress = Math.min((pendingThisMonth / settings.monthlyGoal) * 100, 100 - goalProgress);

  const renderTabs = () => (
    <div className="flex flex-col items-center justify-center mb-8">
      <h2 className="text-3xl font-bold text-primary mb-6">Dashboard</h2>
      <span className="text-[12px] font-bold text-outline uppercase tracking-widest mb-1">Earned This Month</span>
      <div className="text-6xl font-bold text-primary mb-10 tracking-tight">
        <span className="text-5xl mr-1">{getCurrencySymbol(settings.baseCurrency)}</span>
        {earnedThisMonth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
      
      <div className="flex justify-center w-full">
        <div className="flex w-full max-w-sm justify-between overflow-x-auto pb-2 scrollbar-hide border-b border-surface-container-low">
          {(['All', 'Currency', 'Client'] as const).map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                "whitespace-nowrap px-2 py-3 text-sm font-bold border-b-[3px] transition-colors",
                activeTab === tab ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
              )}
            >
              {tab === 'All' ? 'Overview' : tab === 'Currency' ? 'By Currency' : tab === 'Client' ? 'By Client' : 'Monthly'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="space-y-6">
      <section className="bg-surface japanese-bg rounded-2xl shadow-[0px_4px_20px_rgba(51,65,85,0.06)] border border-slate-200/70 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[12px] text-on-surface-variant uppercase font-bold">Goal Progress</h3>
          <span className="text-sm font-medium">
            {getCurrencySymbol(settings.baseCurrency)} {Math.round(earnedThisMonth/100)/10}k / {Math.round(settings.monthlyGoal/100)/10}k
          </span>
        </div>
        <div className="relative w-full h-4 bg-surface-container-low rounded-full overflow-hidden shadow-inner">
          <div className="absolute top-0 bottom-0 w-1 bg-outline z-10" style={{ left: '100%' }}></div>
          <div className="absolute top-0 bottom-0 bg-[#4F9D69] transition-all duration-1000" style={{ width: `${goalProgress}%` }}></div>
          <div className="absolute top-0 bottom-0 bg-[#F59E0B] transition-all duration-1000" style={{ left: `${goalProgress}%`, width: `${pendingProgress}%` }}></div>
        </div>
        <div className="flex flex-wrap gap-4 mt-4 text-sm font-medium">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#4F9D69]"></div>
            <span className="text-on-surface-variant">Received:</span>
            <span className="font-bold text-primary">{getCurrencySymbol(settings.baseCurrency)}{earnedThisMonth.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#F59E0B]"></div>
            <span className="text-on-surface-variant">Pending:</span>
            <span className="font-bold text-[#F59E0B]">{getCurrencySymbol(settings.baseCurrency)}{pendingThisMonth.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
          </div>
        </div>
      </section>

      {payments.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface japanese-bg rounded-xl shadow-[0px_2px_10px_rgba(51,65,85,0.04)] border border-slate-200/70 p-4 hover:shadow-md transition-shadow">
            <span className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Active Clients</span>
            <span className="text-2xl font-bold text-primary">{clients.filter(c => !c.isArchived).length}</span>
          </div>
          <div className="bg-surface japanese-bg rounded-xl shadow-[0px_2px_10px_rgba(51,65,85,0.04)] border border-slate-200/70 p-4 hover:shadow-md transition-shadow">
            <span className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Top Client (All Time)</span>
            <span className="text-xl font-bold text-primary truncate block">{
              Object.entries(payments.filter(p => p.status === 'received').reduce((acc, p) => {
                acc[p.clientId] = (acc[p.clientId] || 0) + p.convertedAmount;
                return acc;
              }, {} as Record<string, number>))
              .sort(([, a], [, b]) => b - a)
              .map(([clientId]) => clients.find(c => c.id === clientId)?.name)[0] || 'None'
            }</span>
          </div>
        </div>
      )}

      <RateCard />
    </div>
  );

  const renderByCurrency = () => {
    const currencyTotals: Record<string, { earned: number, pending: number }> = {};
    payments.forEach(p => {
      if (!currencyTotals[p.currency]) currencyTotals[p.currency] = { earned: 0, pending: 0 };
      if (p.status === 'received') currencyTotals[p.currency].earned += p.amount;
      else currencyTotals[p.currency].pending += p.amount;
    });

    return (
      <div className="space-y-4">
        {Object.entries(currencyTotals).map(([currency, { earned, pending }]) => {
          const rate = rates[currency.toUpperCase()];
          const rateText = rate ? `1 ${currency} = ${(1/rate).toFixed(2)} ${settings.baseCurrency}` : 'Loading...';
          return (
            <div key={currency} className="bg-surface rounded-xl p-4 shadow-[0px_2px_10px_rgba(51,65,85,0.04)] border border-slate-200/70 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-lg text-primary">{currency}</h3>
                <span className="text-xs font-bold text-on-surface-variant uppercase">{rateText}</span>
              </div>
              <div className="flex justify-between mt-4">
                <div>
                  <span className="block text-[10px] font-bold text-[#065f46] uppercase tracking-wider mb-1">Earned</span>
                  <span className="text-lg font-bold text-primary">{getCurrencySymbol(currency)}{earned.toLocaleString()}</span>
                </div>
                {pending > 0 && (
                  <div className="text-right">
                    <span className="block text-[10px] font-bold text-[#92400e] uppercase tracking-wider mb-1">Pending</span>
                    <span className="text-lg font-bold text-[#92400e]">{getCurrencySymbol(currency)}{pending.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {Object.keys(currencyTotals).length === 0 && <p className="text-center text-on-surface-variant py-8">No payments to show.</p>}
      </div>
    );
  };

  const renderByClient = () => {
    // Group payments by client group, then by client
    const groupedData: Record<string, Record<string, { earned: number, pending: number }>> = {};
    
    payments.forEach(p => {
      const client = clients.find(c => c.id === p.clientId);
      if (!client) return;
      const groupId = client.group || 'default';
      
      if (!groupedData[groupId]) groupedData[groupId] = {};
      if (!groupedData[groupId][client.id]) groupedData[groupId][client.id] = { earned: 0, pending: 0 };
      
      if (p.status === 'received') {
        groupedData[groupId][client.id].earned += p.convertedAmount;
      } else {
        const estAmount = Object.keys(rates).length ? convertCurrency(p.amount, p.currency, settings.baseCurrency, rates) : p.convertedAmount;
        groupedData[groupId][client.id].pending += estAmount;
      }
    });

    return (
      <div className="space-y-8">
        {Object.keys(groupedData).length === 0 && <p className="text-center text-on-surface-variant py-8">No payments to show.</p>}
        {Object.entries(groupedData).map(([groupId, clientData]) => {
          const group = clientGroups.find(g => g.id === groupId);
          return (
            <div key={groupId} className="space-y-3">
              <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: group?.color || '#737D86' }}></div>
                {group?.name || 'Ungrouped'}
              </h3>
              {Object.entries(clientData).map(([clientId, { earned, pending }]) => {
                const client = clients.find(c => c.id === clientId);
                return (
                  <div 
                    key={clientId} 
                    onClick={() => setSelectedClient(client)}
                    className="bg-surface rounded-xl p-5 shadow-[0px_2px_10px_rgba(51,65,85,0.04)] border border-slate-200/70 flex flex-col md:flex-row md:justify-between md:items-center gap-3 cursor-pointer hover:shadow-[0px_6px_20px_rgba(51,65,85,0.08)] transition-all hover:scale-[1.01]"
                  >
                    <span className="font-bold text-lg text-primary">{client?.name}</span>
                    <div className="flex gap-4 md:gap-6 justify-start md:justify-end">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Earned</span>
                        <span className="text-base font-bold text-primary">{getCurrencySymbol(settings.baseCurrency)}{earned.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                      </div>
                      {pending > 0 && (
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-[#92400e] uppercase tracking-wider mb-1">Pending</span>
                          <span className="text-base font-bold text-[#92400e]">{getCurrencySymbol(settings.baseCurrency)}{pending.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthly = () => {
    const monthlyTotals: Record<string, { earned: number, pending: number }> = {};
    payments.forEach(p => {
      const month = p.date.slice(0, 7); // YYYY-MM
      if (!monthlyTotals[month]) monthlyTotals[month] = { earned: 0, pending: 0 };
      
      if (p.status === 'received') {
        monthlyTotals[month].earned += p.convertedAmount;
      } else {
        const estAmount = Object.keys(rates).length ? convertCurrency(p.amount, p.currency, settings.baseCurrency, rates) : p.convertedAmount;
        monthlyTotals[month].pending += estAmount;
      }
    });

    const sortedMonths = Object.keys(monthlyTotals).sort((a, b) => b.localeCompare(a));

    return (
      <div className="space-y-4">
        {sortedMonths.length === 0 && <p className="text-center text-on-surface-variant py-8">No payments to show.</p>}
        {sortedMonths.map(month => {
          const { earned, pending } = monthlyTotals[month];
          const date = new Date(month + '-01');
          const monthName = date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
          return (
            <div key={month} className="bg-surface rounded-xl p-4 shadow-[0px_2px_10px_rgba(51,65,85,0.04)] border border-slate-200/70 hover:shadow-md transition-shadow flex justify-between items-center">
              <span className="font-bold text-primary">{monthName}</span>
              <div className="text-right">
                <span className="block text-sm font-bold text-[#065f46]">{getCurrencySymbol(settings.baseCurrency)}{earned.toLocaleString()}</span>
                {pending > 0 && <span className="block text-xs font-bold text-[#92400e]">{getCurrencySymbol(settings.baseCurrency)}{pending.toLocaleString()} pending</span>}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="pt-2 flex flex-col gap-4">

      {renderTabs()}

      <div className="pb-12">
        {activeTab === 'All' && renderOverview()}
        {activeTab === 'Currency' && renderByCurrency()}
        {activeTab === 'Client' && renderByClient()}
        {activeTab === 'Monthly' && renderMonthly()}
      </div>

      {selectedClient && <ClientDetail client={selectedClient} onClose={() => setSelectedClient(null)} />}
    </div>
  );
}
