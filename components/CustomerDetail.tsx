import React, { useState } from 'react';
import { Customer, Interaction } from '../types';
import { ArrowLeft, Building, Mail, Phone, Calendar, Clock, PlusCircle } from 'lucide-react';

interface CustomerDetailProps {
  customer: Customer;
  onBack: () => void;
  onAddInteraction: (customerId: string, type: 'Call' | 'Email' | 'Meeting' | 'Note', content: string) => void;
}

export const CustomerDetail: React.FC<CustomerDetailProps> = ({ customer, onBack, onAddInteraction }) => {
  const [noteContent, setNoteContent] = useState('');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    onAddInteraction(customer.id, 'Note', noteContent);
    setNoteContent('');
  };

  // Sort interactions by date desc
  const sortedInteractions = [...customer.interactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack} 
          className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{customer.name}</h1>
          <p className="text-slate-500 text-sm flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${
              customer.status === 'Active' ? 'bg-emerald-500' : 
              customer.status === 'Lead' ? 'bg-amber-500' : 'bg-slate-400'
            }`}></span>
            {customer.status} Customer
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info Card */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Contact Details</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Building className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-sm font-medium text-slate-700">Company</p>
                  <p className="text-slate-600">{customer.company}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-sm font-medium text-slate-700">Email</p>
                  <a href={`mailto:${customer.email}`} className="text-primary-600 hover:underline">{customer.email}</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-sm font-medium text-slate-700">Phone</p>
                  <a href={`tel:${customer.phone}`} className="text-primary-600 hover:underline">{customer.phone}</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-sm font-medium text-slate-700">Last Contact</p>
                  <p className="text-slate-600">{new Date(customer.lastContactDate).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-slate-100">
                <h4 className="text-sm font-medium text-slate-700 mb-2">Internal Notes</h4>
                <p className="text-sm text-slate-500 italic">
                  {customer.notes || "No notes added."}
                </p>
            </div>

            {/* EXTENSIBILITY: Add Customer Tags component here */}
          </div>
        </div>

        {/* Timeline & Actions */}
        <div className="lg:col-span-2 space-y-6">
           {/* Quick Add Note */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">Add Interaction</h3>
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input 
                  type="text" 
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Log a call, email, or meeting note..."
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                />
                <button 
                  type="submit"
                  disabled={!noteContent.trim()}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <PlusCircle size={20} />
                </button>
              </form>
           </div>

           {/* Timeline */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <h3 className="text-lg font-semibold text-slate-800 mb-6">Activity Timeline</h3>
             <div className="relative border-l-2 border-slate-100 ml-3 space-y-8 pl-8 pb-4">
                {sortedInteractions.length > 0 ? (
                  sortedInteractions.map((interaction) => (
                    <div key={interaction.id} className="relative">
                      {/* Timeline Dot */}
                      <span className={`absolute -left-[41px] top-1 h-5 w-5 rounded-full border-2 border-white 
                        ${interaction.type === 'Call' ? 'bg-blue-400' : 
                          interaction.type === 'Email' ? 'bg-purple-400' : 
                          interaction.type === 'Meeting' ? 'bg-emerald-400' : 'bg-slate-400'} 
                      flex items-center justify-center`}>
                      </span>
                      
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{interaction.type}</p>
                          <p className="text-sm text-slate-600 mt-1">{interaction.content}</p>
                        </div>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(interaction.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No interaction history yet.</p>
                )}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};
