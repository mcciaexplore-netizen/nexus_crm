import React from 'react';
import { Customer, CustomerStatus } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Users, UserCheck, UserPlus, PhoneOutgoing } from 'lucide-react';

interface DashboardProps {
  customers: Customer[];
}

const COLORS = ['#3b82f6', '#10b981', '#94a3b8']; // Blue, Green, Slate

export const Dashboard: React.FC<DashboardProps> = ({ customers }) => {
  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === CustomerStatus.ACTIVE).length;
  const leadCustomers = customers.filter(c => c.status === CustomerStatus.LEAD).length;
  
  // Calculate contacts this week
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const contactedThisWeek = customers.filter(c => {
    return new Date(c.lastContactDate) >= oneWeekAgo;
  }).length;

  // Chart Data
  const data = [
    { name: 'Active', value: activeCustomers },
    { name: 'Leads', value: leadCustomers },
    { name: 'Inactive', value: totalCustomers - activeCustomers - leadCustomers },
  ];

  const StatCard = ({ title, value, icon: Icon, colorClass }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-full ${colorClass}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  );

  // Overdue follow-ups (Lead status + > 7 days no contact)
  const overdueCustomers = customers.filter(c => {
    const daysSinceContact = (new Date().getTime() - new Date(c.lastContactDate).getTime()) / (1000 * 3600 * 24);
    return c.status === CustomerStatus.LEAD && daysSinceContact > 7;
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Customers" 
          value={totalCustomers} 
          icon={Users} 
          colorClass="bg-blue-500" 
        />
        <StatCard 
          title="Active Clients" 
          value={activeCustomers} 
          icon={UserCheck} 
          colorClass="bg-emerald-500" 
        />
        <StatCard 
          title="Leads" 
          value={leadCustomers} 
          icon={UserPlus} 
          colorClass="bg-amber-500" 
        />
        <StatCard 
          title="Contacted This Week" 
          value={contactedThisWeek} 
          icon={PhoneOutgoing} 
          colorClass="bg-purple-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Customer Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* EXTENSIBILITY: Add more advanced analytics charts here (Deal Value, Pipeline Velocity) */}
        </div>

        {/* Reminders/Tasks */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Follow-up Needed</h3>
          <div className="space-y-4">
            {overdueCustomers.length === 0 ? (
              <p className="text-slate-500 text-sm">No overdue follow-ups. Great job!</p>
            ) : (
              overdueCustomers.slice(0, 5).map(c => (
                <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg bg-orange-50 border border-orange-100">
                  <div className="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.company}</p>
                    <p className="text-xs text-orange-600 mt-1">
                      {Math.floor((new Date().getTime() - new Date(c.lastContactDate).getTime()) / (1000 * 3600 * 24))} days since contact
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
