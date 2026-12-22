import {
  AppSecuritySettings,
  AutoBackupSnapshot,
  Customer,
  CustomerSummary,
  KhataBackupPayload,
  Language,
  Transaction,
} from '../types/khata';

const CUSTOMERS_KEY = 'rahul_khata_customers_v1';
const TRANSACTIONS_KEY = 'rahul_khata_transactions_v1';
const SETTINGS_KEY = 'rahul_khata_settings_v1';
const AUTOBACKUPS_KEY = 'rahul_khata_autobackups_v1';
const THEME_KEY = 'rahul_khata_theme_v1';
const LANG_KEY = 'rahul_khata_lang_v1';

export const DEFAULT_SECURITY_SETTINGS: AppSecuritySettings = {
  pinEnabled: false,
  pinHash: null,
  pinSalt: null,
  biometricEnabled: false,
  biometricCredentialId: null,
  autoBackupEnabled: true,
  lastAutoBackupAt: null,
  lastCloudBackupAt: null,
  businessName: 'Rahul Traders & General Store',
  ownerPhone: '9876543210',
};

function createInitialSeed(): { customers: Customer[]; transactions: Transaction[] } {
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000).toISOString();
  const daysAgo = (d: number, hour = 11) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - d);
    dt.setHours(hour, 30, 0, 0);
    return dt.toISOString();
  };

  const customers: Customer[] = [
    {
      id: 'cust_ramesh',
      name: 'Ramesh Kirana Store',
      phone: '9829012345',
      address: 'Main Bazaar, Sector 4',
      createdAt: daysAgo(25),
      updatedAt: hoursAgo(2),
    },
    {
      id: 'cust_suresh',
      name: 'Suresh Sharma',
      phone: '9784512390',
      address: 'Station Road, Ward 12',
      createdAt: daysAgo(18),
      updatedAt: hoursAgo(5),
    },
    {
      id: 'cust_priya',
      name: 'Priya Textiles & Sarees',
      phone: '9414098765',
      address: 'Gandhi Chowk Market',
      createdAt: daysAgo(14),
      updatedAt: daysAgo(2),
    },
    {
      id: 'cust_anil',
      name: 'Anil Hardware & Paints',
      phone: '9928123456',
      address: 'Industrial Area Phase 2',
      createdAt: daysAgo(10),
      updatedAt: daysAgo(1),
    },
    {
      id: 'cust_meena',
      name: 'Meena Dairy & Sweets',
      phone: '9660054321',
      address: 'Subhash Nagar Colony',
      createdAt: daysAgo(7),
      updatedAt: daysAgo(3),
    },
  ];

  const transactions: Transaction[] = [
    {
      id: 'tx_1',
      customerId: 'cust_ramesh',
      type: 'udhar',
      amount: 12500,
      description: 'Monthly Grocery & Flour Stock (Bill #401)',
      dateTime: daysAgo(9, 10),
      createdAt: daysAgo(9, 10),
      updatedAt: daysAgo(9, 10),
    },
    {
      id: 'tx_2',
      customerId: 'cust_ramesh',
      type: 'jama',
      amount: 5000,
      description: 'Cash payment received',
      dateTime: daysAgo(4, 17),
      createdAt: daysAgo(4, 17),
      updatedAt: daysAgo(4, 17),
    },
    {
      id: 'tx_3',
      customerId: 'cust_ramesh',
      type: 'udhar',
      amount: 3250,
      description: 'Cooking oil tins & sugar bags',
      dateTime: hoursAgo(2),
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
    },
    {
      id: 'tx_4',
      customerId: 'cust_suresh',
      type: 'udhar',
      amount: 4800,
      description: 'Household ration & spices',
      dateTime: daysAgo(6, 12),
      createdAt: daysAgo(6, 12),
      updatedAt: daysAgo(6, 12),
    },
    {
      id: 'tx_5',
      customerId: 'cust_suresh',
      type: 'jama',
      amount: 1800,
      description: 'UPI payment received (GPay)',
      dateTime: hoursAgo(4),
      createdAt: hoursAgo(4),
      updatedAt: hoursAgo(4),
    },
    {
      id: 'tx_6',
      customerId: 'cust_priya',
      type: 'udhar',
      amount: 18000,
      description: 'Festival stock wholesale invoice #389',
      dateTime: daysAgo(12, 14),
      createdAt: daysAgo(12, 14),
      updatedAt: daysAgo(12, 14),
    },
    {
      id: 'tx_7',
      customerId: 'cust_priya',
      type: 'jama',
      amount: 18000,
      description: 'Full NEFT settlement',
      dateTime: daysAgo(2, 16),
      createdAt: daysAgo(2, 16),
      updatedAt: daysAgo(2, 16),
    },
    {
      id: 'tx_8',
      customerId: 'cust_anil',
      type: 'udhar',
      amount: 9400,
      description: 'Cement & paint supplies',
      dateTime: daysAgo(5, 11),
      createdAt: daysAgo(5, 11),
      updatedAt: daysAgo(5, 11),
    },
    {
      id: 'tx_9',
      customerId: 'cust_anil',
      type: 'jama',
      amount: 3000,
      description: 'Part payment via PhonePe',
      dateTime: daysAgo(1, 15),
      createdAt: daysAgo(1, 15),
      updatedAt: daysAgo(1, 15),
    },
    {
      id: 'tx_10',
      customerId: 'cust_meena',
      type: 'jama',
      amount: 2500,
      description: 'Advance deposit for milk & ghee order',
      dateTime: daysAgo(3, 9),
      createdAt: daysAgo(3, 9),
      updatedAt: daysAgo(3, 9),
    },
    {
      id: 'tx_11',
      customerId: 'cust_meena',
      type: 'udhar',
      amount: 1650,
      description: 'Ghee & dry fruits box',
      dateTime: hoursAgo(1),
      createdAt: hoursAgo(1),
      updatedAt: hoursAgo(1),
    },
  ];

  return { customers, transactions };
}

export function loadInitialData(): {
  customers: Customer[];
  transactions: Transaction[];
  settings: AppSecuritySettings;
  autoBackups: AutoBackupSnapshot[];
} {
  let customers: Customer[] = [];
  let transactions: Transaction[] = [];
  let settings: AppSecuritySettings = DEFAULT_SECURITY_SETTINGS;
  let autoBackups: AutoBackupSnapshot[] = [];

  try {
    const rawCust = localStorage.getItem(CUSTOMERS_KEY);
    const rawTx = localStorage.getItem(TRANSACTIONS_KEY);
    if (rawCust && rawTx) {
      const parsedCust = JSON.parse(rawCust);
      const parsedTx = JSON.parse(rawTx);
      if (Array.isArray(parsedCust) && Array.isArray(parsedTx)) {
        customers = parsedCust;
        transactions = parsedTx;
      }
    } else {
      const seed = createInitialSeed();
      customers = seed.customers;
      transactions = seed.transactions;
      localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    }
  } catch {
    const seed = createInitialSeed();
    customers = seed.customers;
    transactions = seed.transactions;
  }

  try {
    const rawSettings = localStorage.getItem(SETTINGS_KEY);
    if (rawSettings) {
      settings = { ...DEFAULT_SECURITY_SETTINGS, ...JSON.parse(rawSettings) };
    }
  } catch {
    settings = DEFAULT_SECURITY_SETTINGS;
  }

  try {
    const rawBackups = localStorage.getItem(AUTOBACKUPS_KEY);
    if (rawBackups) {
      const parsed = JSON.parse(rawBackups);
      if (Array.isArray(parsed)) autoBackups = parsed;
    }
  } catch {
    autoBackups = [];
  }

  return { customers, transactions, settings, autoBackups };
}

export function saveCustomersAndTransactions(
  customers: Customer[],
  transactions: Transaction[]
): void {
  try {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch {
    // Handle storage quota silently
  }
}

export function saveSettings(settings: AppSecuritySettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Handle storage quota silently
  }
}

export function saveAutoBackups(snapshots: AutoBackupSnapshot[]): void {
  try {
    localStorage.setItem(AUTOBACKUPS_KEY, JSON.stringify(snapshots.slice(0, 6)));
  } catch {
    // Handle storage quota silently
  }
}

export function loadThemePreference(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark';
  } catch {
    return false;
  }
}

export function saveThemePreference(dark: boolean): void {
  try {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  } catch {
    // Ignore
  }
}

export function loadLanguagePreference(): Language {
  try {
    const val = localStorage.getItem(LANG_KEY);
    return val === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguagePreference(lang: Language): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore
  }
}

export function computeCustomerSummaries(
  customers: Customer[],
  transactions: Transaction[]
): CustomerSummary[] {
  const txMap = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const list = txMap.get(tx.customerId);
    if (list) list.push(tx);
    else txMap.set(tx.customerId, [tx]);
  }

  return customers
    .map((cust) => {
      const custTxs = txMap.get(cust.id) ?? [];
      let totalUdhar = 0;
      let totalJama = 0;
      let lastTransactionAt: string | null = null;

      for (const tx of custTxs) {
        if (tx.type === 'udhar') totalUdhar += tx.amount;
        else totalJama += tx.amount;

        if (!lastTransactionAt || tx.dateTime > lastTransactionAt) {
          lastTransactionAt = tx.dateTime;
        }
      }

      return {
        ...cust,
        totalUdhar,
        totalJama,
        balance: totalUdhar - totalJama,
        transactionCount: custTxs.length,
        lastTransactionAt,
      };
    })
    .sort((a, b) => {
      const dateA = a.lastTransactionAt ?? a.updatedAt;
      const dateB = b.lastTransactionAt ?? b.updatedAt;
      return dateB.localeCompare(dateA);
    });
}

export async function hashPin(pin: string, salt?: string): Promise<{ hash: string; salt: string }> {
  const activeSalt = salt ?? Array.from(crypto.getRandomValues(new Uint8Array(8)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`${activeSalt}:${pin}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const hash = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return { hash, salt: activeSalt };
  }

  // Fallback deterministic hash if SubtleCrypto unavailable in non-HTTPS context
  let h = 2166136261;
  const input = `${activeSalt}:${pin}`;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return { hash: (h >>> 0).toString(16), salt: activeSalt };
}

export function validateBackupPayload(raw: unknown): KhataBackupPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.customers) || !Array.isArray(obj.transactions)) return null;

  const validCustomers: Customer[] = [];
  for (const c of obj.customers) {
    if (
      c &&
      typeof c === 'object' &&
      typeof (c as Customer).id === 'string' &&
      typeof (c as Customer).name === 'string' &&
      typeof (c as Customer).phone === 'string'
    ) {
      const cust = c as Customer;
      validCustomers.push({
        id: cust.id,
        name: cust.name.trim(),
        phone: cust.phone.trim(),
        address: typeof cust.address === 'string' ? cust.address.trim() : '',
        createdAt: cust.createdAt || new Date().toISOString(),
        updatedAt: cust.updatedAt || new Date().toISOString(),
      });
    }
  }

  const validCustomerIds = new Set(validCustomers.map((c) => c.id));
  const validTransactions: Transaction[] = [];
  for (const tx of obj.transactions) {
    if (
      tx &&
      typeof tx === 'object' &&
      typeof (tx as Transaction).id === 'string' &&
      typeof (tx as Transaction).customerId === 'string' &&
      validCustomerIds.has((tx as Transaction).customerId) &&
      ((tx as Transaction).type === 'udhar' || (tx as Transaction).type === 'jama') &&
      typeof (tx as Transaction).amount === 'number' &&
      Number.isFinite((tx as Transaction).amount) &&
      (tx as Transaction).amount > 0
    ) {
      const item = tx as Transaction;
      validTransactions.push({
        id: item.id,
        customerId: item.customerId,
        type: item.type,
        amount: item.amount,
        description: typeof item.description === 'string' ? item.description : '',
        dateTime: item.dateTime || new Date().toISOString(),
        createdAt: item.createdAt || new Date().toISOString(),
        updatedAt: item.updatedAt || new Date().toISOString(),
      });
    }
  }

  return {
    app: 'Rahul Khata Book',
    schemaVersion: 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    businessName:
      typeof obj.businessName === 'string'
        ? obj.businessName
        : DEFAULT_SECURITY_SETTINGS.businessName,
    customers: validCustomers,
    transactions: validTransactions,
  };
}
