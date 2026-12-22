export type Language = 'en' | 'hi';

export type TransactionType = 'udhar' | 'jama';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  amount: number;
  description: string;
  dateTime: string; // ISO string
  createdAt: string;
  updatedAt: string;
}

export interface CustomerSummary extends Customer {
  totalUdhar: number;
  totalJama: number;
  balance: number; // positive = customer owes you (udhar remaining), negative = advance/jama
  transactionCount: number;
  lastTransactionAt: string | null;
}

export interface AppSecuritySettings {
  pinEnabled: boolean;
  pinHash: string | null;
  pinSalt: string | null;
  biometricEnabled: boolean;
  biometricCredentialId: string | null;
  autoBackupEnabled: boolean;
  lastAutoBackupAt: string | null;
  lastCloudBackupAt: string | null;
  businessName: string;
  ownerPhone: string;
}

export interface AutoBackupSnapshot {
  id: string;
  createdAt: string;
  customerCount: number;
  transactionCount: number;
  totalPending: number;
  data: {
    customers: Customer[];
    transactions: Transaction[];
  };
}

export interface KhataBackupPayload {
  app: 'Rahul Khata Book';
  schemaVersion: number;
  exportedAt: string;
  businessName: string;
  customers: Customer[];
  transactions: Transaction[];
}

export type ActiveTab = 'dashboard' | 'customers' | 'reports' | 'settings';
export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'customer';
