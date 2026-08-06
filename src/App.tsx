import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { useState, useEffect } from 'react';
import Setup from './pages/Setup';
import { LogPaymentModal, SettingsModal, AddClientModal } from './components/Modals';
import ClientDetail from './pages/ClientDetail';
import { useStore } from './store/useStore';
import { getCurrencySymbol, getExchangeRates, convertCurrency } from './services/currency';
import { DashboardTabs } from './components/DashboardTabs';

function Icon({ name, filled = false, className }: { name: string, filled?: boolean, className?: string }) {
  return (
    <span 
      className={clsx("material-symbols-outlined", className)}
      style={{ fontVariationSettings: filled ? "'FILL' 1" : "'FILL' 0" }}
    >
      {name}
    </span>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const [showPayment, setShowPayment] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAddClient, setShowAddClient] = useState(false);
  const addClient = useStore(state => state.addClient);

  const [showQuickAdd, setShowQuickAdd] = useState(false);
  
  return (
    <div className="bg-background text-on-surface min-h-screen flex flex-col pb-24 md:pb-0 relative overflow-x-hidden">
      {/* Decorative Origami Crane */}
      <div className="fixed top-24 -right-16 opacity-5 pointer-events-none z-0">
        <svg width="400" height="400" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g stroke="#1D2B3E" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M100 80 L140 100 L110 120 Z" />
            <path d="M100 80 L60 95 L95 115 Z" />
            <path d="M140 100 L180 80 L120 130 Z" />
            <path d="M60 95 L20 70 L80 125 Z" />
            <path d="M110 120 L100 160 L120 130 Z" />
            <path d="M95 115 L100 160 L80 125 Z" />
            <path d="M100 80 L110 40 L120 50 Z" />
          </g>
        </svg>
      </div>
      {/* Decorative Origami Crane 2 */}
      <div className="fixed bottom-32 -left-20 opacity-5 pointer-events-none z-0 rotate-[15deg]">
        <svg width="300" height="300" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g stroke="#1D2B3E" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M100 80 L140 100 L110 120 Z" />
            <path d="M100 80 L60 95 L95 115 Z" />
            <path d="M140 100 L180 80 L120 130 Z" />
            <path d="M60 95 L20 70 L80 125 Z" />
            <path d="M110 120 L100 160 L120 130 Z" />
            <path d="M95 115 L100 160 L80 125 Z" />
            <path d="M100 80 L110 40 L120 50 Z" />
          </g>
        </svg>
      </div>
      
      <header className="w-full sticky top-0 z-40 bg-background/90 backdrop-blur-md">
        <div className="flex justify-between items-center px-6 py-6 max-w-[1120px] mx-auto w-full relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary font-bold overflow-hidden border border-slate-200/80 shadow-xs">
              <span className="material-symbols-outlined">person</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center -ml-4">
            <img 
              src="/logo.png" 
              alt="FEARN Freelance Earnings Tracker" 
              className="h-28 md:h-36 w-auto object-contain" 
            />
          </div>
          
          <button onClick={() => setShowSettings(true)} className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant bg-surface border border-slate-200/80 shadow-xs hover:opacity-80 transition-all">
            <Icon name="settings" />
          </button>
        </div>
      </header>
      
      <main className="flex-grow w-full max-w-[1120px] mx-auto px-5 md:px-10 flex flex-col pt-4 relative">
        {children}
      </main>
      
      {showQuickAdd && (
        <div className="fixed inset-0 z-40 bg-[#0D1C2D]/40 backdrop-blur-sm" onClick={() => setShowQuickAdd(false)}></div>
      )}

      <div className="fixed bottom-24 right-4 md:bottom-8 md:right-8 z-50 flex flex-col items-end gap-3">
        {showQuickAdd && (
          <div className="bg-surface japanese-bg rounded-2xl shadow-2xl border border-slate-200/80 flex flex-col overflow-hidden mb-2 animate-in slide-in-from-bottom-5 duration-200 relative z-10">
            <button 
              onClick={() => { setShowQuickAdd(false); setShowPayment(true); }}
              className="px-6 py-4 text-sm font-bold text-primary hover:bg-surface-container-low flex items-center gap-3 transition-colors text-left"
            >
              <Icon name="receipt_long" />
              Log Payment
            </button>
            <div className="h-[1px] bg-surface-container-low w-full"></div>
            <button 
              onClick={() => { setShowQuickAdd(false); setShowAddClient(true); }}
              className="px-6 py-4 text-sm font-bold text-primary hover:bg-surface-container-low flex items-center gap-3 transition-colors text-left"
            >
              <Icon name="person_add" />
              Add Client
            </button>
          </div>
        )}

        <button 
          onClick={() => setShowQuickAdd(!showQuickAdd)} 
          className="w-14 h-14 bg-primary text-on-primary rounded-full shadow-lg border border-primary-container/30 flex items-center justify-center active:scale-90 transition-transform hover:scale-105 group relative"
        >
          <Icon name={showQuickAdd ? "close" : "add"} filled />
          {!showQuickAdd && (
            <div className="absolute right-16 bg-surface border border-slate-200/80 px-3 py-1.5 rounded-lg shadow-md whitespace-nowrap text-xs font-bold text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden md:block">
              Quick Add
            </div>
          )}
        </button>
      </div>

      {/* Glossy Liquid Glass Premium Nav Bar */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-3 bg-surface/90 backdrop-blur-2xl rounded-[32px] shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-slate-200/80 z-40 transition-all">
        <NavLink to="/" className={({isActive}) => clsx("flex items-center justify-center gap-2 h-12 rounded-full transition-all duration-300 overflow-hidden", isActive ? "bg-primary text-on-primary shadow-md border border-primary-container/40 px-6" : "text-on-surface-variant hover:bg-surface-container-low/50 px-4")}>
          {({isActive}) => (
            <>
              <Icon name="dashboard" filled={isActive} />
              {isActive && <span className="text-sm font-bold tracking-wide whitespace-nowrap">Home</span>}
            </>
          )}
        </NavLink>
        <NavLink to="/clients" className={({isActive}) => clsx("flex items-center justify-center gap-2 h-12 rounded-full transition-all duration-300 overflow-hidden", isActive ? "bg-primary text-on-primary shadow-md border border-primary-container/40 px-5" : "text-on-surface-variant hover:bg-surface-container-low/50 px-4")}>
          {({isActive}) => (
            <>
              <Icon name="group" filled={isActive} />
              {isActive && <span className="text-sm font-bold tracking-wide whitespace-nowrap">Clients</span>}
            </>
          )}
        </NavLink>
        <NavLink to="/payments" className={({isActive}) => clsx("flex items-center justify-center gap-2 h-12 rounded-full transition-all duration-300 overflow-hidden", isActive ? "bg-primary text-on-primary shadow-md border border-primary-container/40 px-5" : "text-on-surface-variant hover:bg-surface-container-low/50 px-4")}>
          {({isActive}) => (
            <>
              <Icon name="receipt_long" filled={isActive} />
              {isActive && <span className="text-sm font-bold tracking-wide whitespace-nowrap">Payments</span>}
            </>
          )}
        </NavLink>
      </nav>

      {showPayment && <LogPaymentModal onClose={() => setShowPayment(false)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showAddClient && <AddClientModal onClose={() => setShowAddClient(false)} onAdd={addClient} />}
    </div>
  );
}

function Dashboard() {
  return <DashboardTabs />;
}

function Clients() {
  const clients = useStore(state => state.clients);
  const payments = useStore(state => state.payments);
  const settings = useStore(state => state.settings);
  const addClient = useStore(state => state.addClient);
  
  const [showAdd, setShowAdd] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [logPaymentClientId, setLogPaymentClientId] = useState<string | null>(null);

  const activeClients = clients.filter(c => !c.isArchived && (c.name || '').toLowerCase().includes(search.toLowerCase()));

  const [rates, setRates] = useState<Record<string, number>>({});

  useEffect(() => {
    getExchangeRates(settings.baseCurrency).then(setRates);
  }, [settings.baseCurrency]);

  const getLifetimeEarnings = (clientId: string) => {
    return payments
      .filter(p => p.clientId === clientId && p.status === 'received')
      .reduce((sum, p) => sum + convertCurrency(p.amount, p.currency, settings.baseCurrency, rates), 0);
  };

  const getPendingEarnings = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    const received = getLifetimeEarnings(clientId);
    
    if (client && client.totalValue && client.totalValue > 0) {
      const totalInBase = convertCurrency(client.totalValue, client.defaultCurrency, settings.baseCurrency, rates);
      return Math.max(0, totalInBase - received);
    }

    return payments
      .filter(p => p.clientId === clientId && p.status === 'pending')
      .reduce((sum, p) => sum + convertCurrency(p.amount, p.currency, settings.baseCurrency, rates), 0);
  };

  const addPayment = useStore(state => state.addPayment);
  const updatePayment = useStore(state => state.updatePayment);

  const handleSettlePending = (e: React.MouseEvent, client: any) => {
    e.stopPropagation();
    const pendingAmount = getPendingEarnings(client.id);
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
      payments.filter(p => p.clientId === client.id && p.status === 'pending').forEach(p => {
        updatePayment(p.id, { status: 'received' });
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="relative w-full mb-2">
        <span className="material-symbols-outlined absolute left-0 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none">search</span>
        <input 
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-transparent border-0 border-b border-outline-variant py-3 pl-8 pr-4 focus:ring-0 focus:border-primary text-on-surface placeholder:text-outline transition-colors outline-none" 
          placeholder="Search clients..." 
          type="text"
        />
      </div>

      <div className="flex justify-between items-center">
        <button 
          onClick={() => setShowAdd(true)}
          className="text-sm font-bold text-primary bg-primary-container/10 border border-primary/20 shadow-xs px-4 py-2 rounded-full hover:bg-primary-container/20 transition-all"
        >
          + Add client
        </button>
      </div>

      {activeClients.length === 0 && search === '' ? (
        <section className="mt-8 flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-outline-variant rounded-2xl">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4 text-primary">
            <Icon name="person_add" />
          </div>
          <h3 className="text-lg font-bold text-primary mb-2">No active clients</h3>
          <p className="text-on-surface-variant text-sm max-w-xs mb-6">Add your first client to start tracking their payments.</p>
        </section>
      ) : (
        <div className="space-y-4">
          {activeClients.map(client => (
            <div 
              key={client.id}
              onClick={() => setSelectedClient(client)}
              className="bg-surface rounded-xl p-[24px] shadow-[0px_4px_20px_rgba(51,65,85,0.06)] border border-slate-200/70 hover:shadow-[0px_8px_28px_rgba(51,65,85,0.1)] transition-all hover:scale-[1.01] cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold text-primary">{client.name}</h2>
                {payments.some(p => p.clientId === client.id) && (
                  <span className="bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0] font-bold text-[12px] px-3 py-1 rounded-full shadow-xs">Recent</span>
                )}
              </div>
              <div className="flex justify-between items-end">
                <div className="flex gap-4 md:gap-8 flex-wrap">
                  {client.totalValue && client.totalValue > 0 && (
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Total Value</span>
                      <span className="text-2xl md:text-3xl font-bold text-outline">{getCurrencySymbol(client.defaultCurrency)}{client.totalValue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Received</span>
                    <span className="text-2xl md:text-3xl font-bold text-primary">{getCurrencySymbol(settings.baseCurrency)}{getLifetimeEarnings(client.id).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex flex-col group relative">
                    <span className="text-[10px] font-bold text-[#92400e] uppercase tracking-wider mb-1">Pending</span>
                    <span className="text-2xl md:text-3xl font-bold text-[#92400e]">{getCurrencySymbol(settings.baseCurrency)}{getPendingEarnings(client.id).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                    {getPendingEarnings(client.id) > 0 && (
                      <button
                        onClick={(e) => handleSettlePending(e, client)}
                        className="absolute -bottom-6 left-0 text-[10px] font-bold uppercase tracking-wider text-[#d97706] hover:text-[#92400e] transition-colors flex items-center gap-1 opacity-0 group-hover:opacity-100"
                      >
                        <span className="material-symbols-outlined text-[12px]">check_circle</span> Settle
                      </button>
                    )}
                  </div>
                </div>

                <button 
                  onClick={(e) => { e.stopPropagation(); setLogPaymentClientId(client.id); }}
                  className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg border border-primary-container/30 active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && <AddClientModal onClose={() => setShowAdd(false)} onAdd={addClient} />}
      {selectedClient && <ClientDetail client={selectedClient} onClose={() => setSelectedClient(null)} />}
      {logPaymentClientId && <LogPaymentModal onClose={() => setLogPaymentClientId(null)} prefillClientId={logPaymentClientId} />}
    </div>
  );
}

function Payments() {
  const payments = useStore(state => state.payments);
  const clients = useStore(state => state.clients);
  const [filter, setFilter] = useState<'all' | 'received' | 'pending' | 'month'>('all');

  const getClientName = (clientId: string) => {
    return clients.find(c => c.id === clientId)?.name || 'Unknown Client';
  };

  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const filteredPayments = payments.filter(p => {
    if (filter === 'received') return p.status === 'received';
    if (filter === 'pending') return p.status === 'pending';
    if (filter === 'month') return p.date.startsWith(currentMonth);
    return true;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const deletePayment = useStore(state => state.deletePayment);

  const updatePayment = useStore(state => state.updatePayment);

  // Group by month
  const groupedPayments: Record<string, typeof payments> = {};
  filteredPayments.forEach(p => {
    const month = new Date(p.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    if (!groupedPayments[month]) groupedPayments[month] = [];
    groupedPayments[month].push(p);
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button 
          onClick={() => setFilter('all')}
          className={clsx("whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-all shadow-xs border", filter === 'all' ? "bg-primary text-on-primary border-primary-container/50 shadow-md" : "bg-surface text-on-surface-variant border-slate-200/80 hover:border-outline-variant")}
        >
          All
        </button>
        <button 
          onClick={() => setFilter('received')}
          className={clsx("whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-all shadow-xs border", filter === 'received' ? "bg-primary text-on-primary border-primary-container/50 shadow-md" : "bg-surface text-on-surface-variant border-slate-200/80 hover:border-outline-variant")}
        >
          Received
        </button>
        <button 
          onClick={() => setFilter('pending')}
          className={clsx("whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-all shadow-xs border", filter === 'pending' ? "bg-primary text-on-primary border-primary-container/50 shadow-md" : "bg-surface text-on-surface-variant border-slate-200/80 hover:border-outline-variant")}
        >
          Pending
        </button>
        <button 
          onClick={() => setFilter('month')}
          className={clsx("whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-all shadow-xs border", filter === 'month' ? "bg-primary text-on-primary border-primary-container/50 shadow-md" : "bg-surface text-on-surface-variant border-slate-200/80 hover:border-outline-variant")}
        >
          This Month
        </button>
      </div>

      {filteredPayments.length === 0 ? (
        <section className="mt-4 flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-outline-variant rounded-2xl">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4 text-primary">
            <Icon name="receipt_long" />
          </div>
          <h3 className="text-lg font-bold text-primary mb-2">No payments found</h3>
        </section>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedPayments).map(([month, monthPayments]) => (
            <div key={month} className="space-y-4">
              <h2 className="text-xl font-bold text-on-surface-variant">{month}</h2>
              {monthPayments.map(payment => (
                <div 
                  key={payment.id}
                  className="bg-surface rounded-xl p-6 shadow-[0px_4px_20px_rgba(51,65,85,0.05)] border border-slate-200/70 hover:shadow-[0px_6px_24px_rgba(51,65,85,0.08)] transition-all flex justify-between items-start group relative"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-2xl text-primary mb-2">
                      {getCurrencySymbol(payment.currency)}{payment.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-sm text-on-surface-variant">
                      {getClientName(payment.clientId)}
                    </span>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                      {new Date(payment.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                    <div className="flex items-center gap-2">
                      {payment.status === 'pending' && (
                        <button 
                          onClick={() => updatePayment(payment.id, { status: 'received' })}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-outline hover:text-[#065f46] hover:bg-[#ecfdf5] transition-colors opacity-0 group-hover:opacity-100"
                          title="Mark as Received"
                        >
                          <span className="material-symbols-outlined text-[18px]">check</span>
                        </button>
                      )}
                      <button 
                        onClick={() => deletePayment(payment.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-outline hover:text-error hover:bg-error/10 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete Payment"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                      <div className={clsx("px-3 py-1 rounded-full text-[12px] font-bold border shadow-xs", payment.status === 'received' ? "bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]" : "bg-[#fef3c7] text-[#92400e] border-[#fde68a]")}>
                        {payment.status === 'received' ? 'Received' : 'Pending'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MainApp() {
  const isSetupComplete = useStore(state => state.settings.isSetupComplete);
  
  if (!isSetupComplete) {
    return <Setup />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/payments" element={<Payments />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default MainApp;
