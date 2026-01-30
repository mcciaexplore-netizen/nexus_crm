import React, { useState } from 'react';
import { Layout, LayoutDashboard, Users, LogOut, Settings } from 'lucide-react';
import { useCRM } from './hooks/useCRM';
import { Dashboard } from './components/Dashboard';
import { CustomerList } from './components/CustomerList';
import { CustomerDetail } from './components/CustomerDetail';
import { CustomerForm } from './components/CustomerForm';
import { Customer } from './types';

type View = 'dashboard' | 'customers' | 'detail';

function App() {
  const { customers, loading, addCustomer, updateCustomer, deleteCustomer, addInteraction } = useCRM();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>(undefined);

  const handleNavClick = (view: View) => {
    setCurrentView(view);
    setSelectedCustomer(null);
  };

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCurrentView('detail');
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingCustomer(undefined);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (data: any) => {
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, data);
    } else {
      addCustomer(data);
    }
  };

  // Sidebar Component
  const Sidebar = () => (
    <div className="w-64 bg-slate-900 text-white h-screen fixed left-0 top-0 flex flex-col z-10 hidden md:flex">
      <div className="p-6">
        <div className="flex items-center gap-3 text-blue-400 font-bold text-xl">
          <Layout size={28} />
          <span>Nexus CRM</span>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        <button 
          onClick={() => handleNavClick('dashboard')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left transition-colors ${currentView === 'dashboard' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <LayoutDashboard size={20} />
          Dashboard
        </button>
        <button 
          onClick={() => handleNavClick('customers')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left transition-colors ${currentView === 'customers' || currentView === 'detail' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <Users size={20} />
          Customers
        </button>
        
        {/* EXTENSIBILITY: Add Settings or Reports links here */}
        <div className="pt-4 border-t border-slate-700 mt-4">
            <button className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left text-slate-400 hover:bg-slate-800 transition-colors">
              <Settings size={20} />
              Settings
            </button>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center font-bold">JD</div>
            <div>
                <p className="text-sm font-medium">John Doe</p>
                <p className="text-xs text-slate-400">Admin</p>
            </div>
        </div>
      </div>
    </div>
  );

  // Mobile Header
  const MobileHeader = () => (
    <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center">
       <div className="flex items-center gap-2 font-bold text-lg text-blue-400">
          <Layout size={24} />
          <span>Nexus CRM</span>
       </div>
       <div className="flex gap-4">
          <button onClick={() => handleNavClick('dashboard')} className={currentView === 'dashboard' ? 'text-white' : 'text-slate-400'}>
            <LayoutDashboard size={24} />
          </button>
          <button onClick={() => handleNavClick('customers')} className={currentView === 'customers' || currentView === 'detail' ? 'text-white' : 'text-slate-400'}>
            <Users size={24} />
          </button>
       </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="md:ml-64 min-h-screen flex flex-col">
        <MobileHeader />
        
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {currentView === 'dashboard' && <Dashboard customers={customers} />}
          
          {currentView === 'customers' && (
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Customers</h2>
                  <p className="text-slate-500 text-sm mt-1">Manage your relationships and track interactions.</p>
                </div>
              </div>
              <CustomerList 
                customers={customers} 
                onEdit={handleEditCustomer} 
                onDelete={deleteCustomer}
                onView={handleViewCustomer}
                onAddInteraction={addInteraction}
                onAddNew={handleAddNew}
              />
            </div>
          )}

          {currentView === 'detail' && selectedCustomer && (
            <CustomerDetail 
              customer={selectedCustomer} 
              onBack={() => setCurrentView('customers')}
              onAddInteraction={addInteraction}
            />
          )}
        </main>
      </div>

      <CustomerForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSubmit={handleFormSubmit}
        initialData={editingCustomer}
      />
    </div>
  );
}

export default App;
