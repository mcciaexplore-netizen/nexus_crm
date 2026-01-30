import { useState, useEffect, useCallback } from 'react';
import { Customer, Interaction, CustomerStatus } from '../types';
import { INITIAL_DATA, APP_CONFIG } from '../constants';

export const useCRM = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Load from LocalStorage on mount
  useEffect(() => {
    const loadData = () => {
      try {
        const stored = localStorage.getItem(APP_CONFIG.localStorageKey);
        if (stored) {
          setCustomers(JSON.parse(stored));
        } else {
          setCustomers(INITIAL_DATA);
        }
      } catch (error) {
        console.error("Failed to load CRM data", error);
        setCustomers(INITIAL_DATA);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Persist to LocalStorage whenever customers change
  useEffect(() => {
    if (!loading) {
      localStorage.setItem(APP_CONFIG.localStorageKey, JSON.stringify(customers));
    }
  }, [customers, loading]);

  const addCustomer = useCallback((customerData: Omit<Customer, 'id' | 'createdAt' | 'interactions'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: crypto.randomUUID(),
      interactions: [],
      createdAt: new Date().toISOString(),
      // Ensure lastContactDate is set if not provided, default to now for new leads
      lastContactDate: customerData.lastContactDate || new Date().toISOString() 
    };
    setCustomers(prev => [newCustomer, ...prev]);
  }, []);

  const updateCustomer = useCallback((id: string, updates: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    if (window.confirm("Are you sure you want to delete this customer? This action cannot be undone.")) {
      setCustomers(prev => prev.filter(c => c.id !== id));
    }
  }, []);

  const addInteraction = useCallback((customerId: string, interactionData: Omit<Interaction, 'id'>) => {
    const newInteraction: Interaction = {
      ...interactionData,
      id: crypto.randomUUID(),
    };

    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        return {
          ...c,
          interactions: [newInteraction, ...c.interactions],
          lastContactDate: newInteraction.date // Update last contact date automatically
        };
      }
      return c;
    }));
  }, []);

  // EXTENSIBILITY: Add analytics calculation hooks here
  // e.g., useSalesVelocity(customers)

  return {
    customers,
    loading,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addInteraction
  };
};
