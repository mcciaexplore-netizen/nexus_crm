import React, { useState, useMemo } from 'react';
import { Customer, CustomerStatus, SortField, SortDirection } from '../types';
import { Search, Filter, ArrowUpDown, MoreVertical, Phone, Mail, CheckCircle, Download, Plus } from 'lucide-react';

interface CustomerListProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
  onView: (customer: Customer) => void;
  onAddInteraction: (customerId: string, type: 'Call' | 'Email' | 'Note', content: string) => void;
  onAddNew: () => void;
}

export const CustomerList: React.FC<CustomerListProps> = ({ 
  customers, 
  onEdit, 
  onDelete, 
  onView,
  onAddInteraction,
  onAddNew
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | 'All'>('All');
  const [sortField, setSortField] = useState<SortField>('lastContactDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const filteredCustomers = useMemo(() => {
    return customers
      .filter(c => {
        const matchesSearch = 
          c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
          c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];
        
        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
  }, [customers, searchTerm, statusFilter, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Company', 'Email', 'Phone', 'Industry', 'Status', 'Last Contact', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...filteredCustomers.map(c => [
        `"${c.name}"`,
        `"${c.company}"`,
        c.email,
        c.phone,
        c.industry,
        c.status,
        c.lastContactDate,
        `"${c.notes}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `customers_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const StatusBadge = ({ status }: { status: CustomerStatus }) => {
    const colors = {
      [CustomerStatus.ACTIVE]: 'bg-emerald-100 text-emerald-800',
      [CustomerStatus.LEAD]: 'bg-amber-100 text-amber-800',
      [CustomerStatus.INACTIVE]: 'bg-slate-100 text-slate-600',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Header Actions */}
      <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search customers..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-600"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as CustomerStatus | 'All')}
          >
            <option value="All">All Statuses</option>
            {Object.values(CustomerStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg text-sm transition-colors"
          >
            <Download size={16} />
            Export
          </button>
          <button 
            onClick={onAddNew}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white hover:bg-primary-700 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus size={16} />
            Add Customer
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">Name <ArrowUpDown size={14} className="text-slate-400" /></div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('company')}>
                 <div className="flex items-center gap-1">Company <ArrowUpDown size={14} className="text-slate-400" /></div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('status')}>
                 <div className="flex items-center gap-1">Status <ArrowUpDown size={14} className="text-slate-400" /></div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('lastContactDate')}>
                 <div className="flex items-center gap-1">Last Contact <ArrowUpDown size={14} className="text-slate-400" /></div>
              </th>
              <th className="px-6 py-4 text-center">Quick Actions</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <button onClick={() => onView(customer)} className="font-medium text-slate-900 hover:text-primary-600">
                      {customer.name}
                    </button>
                    <div className="text-xs text-slate-400">{customer.email}</div>
                  </td>
                  <td className="px-6 py-4">{customer.company}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={customer.status} />
                  </td>
                  <td className="px-6 py-4 text-xs">
                    {new Date(customer.lastContactDate).toLocaleDateString()}
                    <div className="text-slate-400 text-[10px] mt-0.5">
                      {Math.floor((Date.now() - new Date(customer.lastContactDate).getTime()) / (1000 * 60 * 60 * 24))} days ago
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={() => {
                            window.location.href = `tel:${customer.phone}`;
                            onAddInteraction(customer.id, 'Call', 'Initiated phone call');
                        }}
                        title="Call" 
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                      >
                        <Phone size={16} />
                      </button>
                      <button 
                        onClick={() => {
                            window.location.href = `mailto:${customer.email}`;
                            onAddInteraction(customer.id, 'Email', 'Sent email');
                        }}
                        title="Email" 
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        <Mail size={16} />
                      </button>
                      <button 
                        onClick={() => onAddInteraction(customer.id, 'Note', 'Marked as contacted manually')}
                        title="Mark Contacted" 
                        className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                      >
                        <CheckCircle size={16} />
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                       <button onClick={() => onEdit(customer)} className="text-slate-400 hover:text-primary-600 text-xs font-medium px-2 py-1 rounded">Edit</button>
                       <button onClick={() => onDelete(customer.id)} className="text-slate-400 hover:text-red-600 text-xs font-medium px-2 py-1 rounded">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                  No customers found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
