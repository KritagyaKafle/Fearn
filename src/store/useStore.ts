import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Settings {
  baseCurrency: string;
  monthlyGoal: number;
  isSetupComplete: boolean;
}

export interface ClientGroup {
  id: string;
  name: string;
  color: string;
}

export interface Client {
  id: string;
  name: string;
  defaultCurrency: string;
  notes?: string;
  isArchived: boolean;
  group: string;
}

export interface Payment {
  id: string;
  clientId: string;
  amount: number;
  currency: string;
  convertedAmount: number; // locked at creation for received
  date: string; // ISO string
  status: 'received' | 'pending';
  note?: string;
}

interface AppState {
  settings: Settings;
  clients: Client[];
  payments: Payment[];
  clientGroups: ClientGroup[];
  lastUsedClientId: string | null;
  
  // Actions
  updateSettings: (settings: Partial<Settings>) => void;
  addClientGroup: (group: ClientGroup) => void;
  deleteClientGroup: (id: string) => void;
  addClient: (client: Omit<Client, 'id'>) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  updatePayment: (id: string, updates: Partial<Payment>) => void;
  deletePayment: (id: string) => void;
  setLastUsedClient: (clientId: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      settings: {
        baseCurrency: 'USD',
        monthlyGoal: 10000,
        isSetupComplete: false,
      },
      clients: [],
      payments: [],
      clientGroups: [
        { id: 'default', name: 'Ungrouped', color: '#737D86' }
      ],
      lastUsedClientId: null,
      
      updateSettings: (updates) => set((state) => ({
        settings: { ...state.settings, ...updates }
      })),

      addClientGroup: (group) => set((state) => ({
        clientGroups: [...state.clientGroups, group]
      })),

      deleteClientGroup: (id) => set((state) => ({
        clientGroups: state.clientGroups.filter(g => g.id !== id)
      })),
      
      addClient: (client) => set((state) => ({
        clients: [...state.clients, { ...client, id: crypto.randomUUID() }]
      })),
      
      updateClient: (id, updates) => set((state) => ({
        clients: state.clients.map(c => c.id === id ? { ...c, ...updates } : c)
      })),
      
      addPayment: (payment) => set((state) => ({
        payments: [...state.payments, { ...payment, id: crypto.randomUUID() }]
      })),
      
      updatePayment: (id, updates) => set((state) => ({
        payments: state.payments.map(p => p.id === id ? { ...p, ...updates } : p)
      })),
      
      deletePayment: (id) => set((state) => ({
        payments: state.payments.filter(p => p.id !== id)
      })),

      setLastUsedClient: (clientId) => set(() => ({
        lastUsedClientId: clientId
      })),
    }),
    {
      name: 'fearn-storage',
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          persistedState.clients = (persistedState.clients || []).map((c: any) => ({
            ...c,
            group: c.group ?? 'default',
          }));
          persistedState.clientGroups = persistedState.clientGroups || [
            { id: 'default', name: 'Ungrouped', color: '#737D86' }
          ];
          persistedState.lastUsedClientId = persistedState.lastUsedClientId || null;
        }
        return persistedState as AppState;
      },
    }
  )
);
