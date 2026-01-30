export enum CustomerStatus {
  LEAD = 'Lead',
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
}

export interface Interaction {
  id: string;
  date: string; // ISO String
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  status: CustomerStatus;
  lastContactDate: string; // ISO String
  notes: string;
  interactions: Interaction[];
  createdAt: string;
}

export type SortField = 'name' | 'company' | 'status' | 'lastContactDate';
export type SortDirection = 'asc' | 'desc';

export interface CRMState {
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'interactions'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addInteraction: (customerId: string, interaction: Omit<Interaction, 'id'>) => void;
}
