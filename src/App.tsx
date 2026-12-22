import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Download,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
  Users,
} from 'lucide-react';
import { downloadRahulKhataAndroidZip } from './android/rahulKhataAndroidProject';
import { AndroidSourceModal } from './components/khata/AndroidSourceModal';
import { CustomerLedgerView } from './components/khata/CustomerLedgerView';
import { CustomersView } from './components/khata/CustomersView';
import { DashboardView } from './components/khata/DashboardView';
import { DownloadHubModal } from './components/khata/DownloadHubModal';
import {
  CustomerModal,
  TransactionModal,
  WhatsAppModal,
} from './components/khata/Modals';
import { PinLockScreen } from './components/khata/PinLockScreen';
import {
  MobileInstallBanner,
  OfflineIndicator,
  PWAInstallButton,
} from './components/khata/PWAComponents';
import { ReportsView } from './components/khata/ReportsView';
import { SettingsView } from './components/khata/SettingsView';
import { t } from './i18n/translations';
import {
  ActiveTab,
  AppSecuritySettings,
  AutoBackupSnapshot,
  Customer,
  CustomerSummary,
  Language,
  Transaction,
  TransactionType,
} from './types/khata';
import { WhatsAppMessageMode } from './utils/exportHelpers';
import { triggerBlobDownload } from './utils/downloadHelper';
import {
  computeCustomerSummaries,
  loadInitialData,
  loadLanguagePreference,
  loadThemePreference,
  saveAutoBackups,
  saveCustomersAndTransactions,
  saveLanguagePreference,
  saveSettings,
  saveThemePreference,
} from './utils/khataStorage';

export default function App() {
  const initial = useMemo(() => loadInitialData(), []);
  const [customers, setCustomers] = useState<Customer[]>(initial.customers);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [settings, setSettings] = useState<AppSecuritySettings>(initial.settings);
  const [autoBackups, setAutoBackups] = useState<AutoBackupSnapshot[]>(initial.autoBackups);
  const [darkMode, setDarkMode] = useState<boolean>(() => loadThemePreference());
  const [lang, setLang] = useState<Language>(() => loadLanguagePreference());
  const [isUnlocked, setIsUnlocked] = useState<boolean>(!initial.settings.pinEnabled);

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Modals
  const [customerModalState, setCustomerModalState] = useState<{
    open: boolean;
    editing: Customer | null;
  }>({ open: false, editing: null });

  const [txModalState, setTxModalState] = useState<{
    open: boolean;
    type: TransactionType;
    customerId?: string;
    editing: Transaction | null;
  }>({ open: false, type: 'udhar', editing: null });

  const [whatsAppModalState, setWhatsAppModalState] = useState<{
    open: boolean;
    customer: CustomerSummary | null;
    mode: WhatsAppMessageMode;
  }>({ open: false, customer: null, mode: 'reminder' });

  const [showAndroidModal, setShowAndroidModal] = useState(false);
  const [showDownloadHub, setShowDownloadHub] = useState(false);
  const [isExportingAndroid, setIsExportingAndroid] = useState(false);

  const isFirstRender = useRef(true);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    saveThemePreference(darkMode);
  }, [darkMode]);

  useEffect(() => {
    saveLanguagePreference(lang);
  }, [lang]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCustomersAndTransactions(customers, transactions);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!settings.autoBackupEnabled) return;

    const timer = window.setTimeout(() => {
      const summariesNow = computeCustomerSummaries(customers, transactions);
      const pendingNow = summariesNow.reduce((sum, c) => sum + c.balance, 0);
      const snapshot: AutoBackupSnapshot = {
        id: `snap_${Date.now()}`,
        createdAt: new Date().toISOString(),
        customerCount: customers.length,
        transactionCount: transactions.length,
        totalPending: pendingNow,
        data: { customers, transactions },
      };
      setAutoBackups((prev) => {
        const next = [snapshot, ...prev].slice(0, 6);
        saveAutoBackups(next);
        return next;
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [customers, transactions, settings.autoBackupEnabled]);

  const summaries = useMemo(
    () => computeCustomerSummaries(customers, transactions),
    [customers, transactions]
  );

  const selectedCustomer = useMemo(
    () => summaries.find((c) => c.id === selectedCustomerId) ?? null,
    [summaries, selectedCustomerId]
  );

  const selectedCustomerTransactions = useMemo(
    () =>
      selectedCustomerId
        ? transactions.filter((tx) => tx.customerId === selectedCustomerId)
        : [],
    [transactions, selectedCustomerId]
  );

  const handleCreateManualSnapshot = () => {
    const pendingNow = summaries.reduce((sum, c) => sum + c.balance, 0);
    const snapshot: AutoBackupSnapshot = {
      id: `snap_${Date.now()}`,
      createdAt: new Date().toISOString(),
      customerCount: customers.length,
      transactionCount: transactions.length,
      totalPending: pendingNow,
      data: { customers, transactions },
    };
    const next = [snapshot, ...autoBackups].slice(0, 6);
    setAutoBackups(next);
    saveAutoBackups(next);
    setSettings((prev) => ({ ...prev, lastAutoBackupAt: snapshot.createdAt }));
  };

  const handleSaveCustomer = (data: { name: string; phone: string; address: string }) => {
    const now = new Date().toISOString();
    if (customerModalState.editing) {
      const targetId = customerModalState.editing.id;
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, name: data.name, phone: data.phone, address: data.address, updatedAt: now }
            : c
        )
      );
    } else {
      const newCustomer: Customer = {
        id: `cust_${Date.now()}`,
        name: data.name,
        phone: data.phone,
        address: data.address,
        createdAt: now,
        updatedAt: now,
      };
      setCustomers((prev) => [newCustomer, ...prev]);
      setSelectedCustomerId(newCustomer.id);
      setActiveTab('customers');
    }
    setCustomerModalState({ open: false, editing: null });
  };

  const handleDeleteCustomer = (customerId: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    setTransactions((prev) => prev.filter((tx) => tx.customerId !== customerId));
    setSelectedCustomerId(null);
  };

  const handleSaveTransaction = (data: {
    customerId: string;
    type: TransactionType;
    amount: number;
    dateTime: string;
    description: string;
  }) => {
    const now = new Date().toISOString();
    if (txModalState.editing) {
      const editId = txModalState.editing.id;
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === editId
            ? {
                ...tx,
                customerId: data.customerId,
                type: data.type,
                amount: data.amount,
                dateTime: data.dateTime,
                description: data.description,
                updatedAt: now,
              }
            : tx
        )
      );
    } else {
      const newTx: Transaction = {
        id: `tx_${Date.now()}`,
        customerId: data.customerId,
        type: data.type,
        amount: data.amount,
        description: data.description,
        dateTime: data.dateTime,
        createdAt: now,
        updatedAt: now,
      };
      setTransactions((prev) => [newTx, ...prev]);
    }
    setCustomers((prev) =>
      prev.map((c) => (c.id === data.customerId ? { ...c, updatedAt: now } : c))
    );
    setTxModalState({ open: false, type: 'udhar', editing: null });
  };

  const handleDeleteTransaction = (txId: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== txId));
  };

  const handleDownloadAndroidZip = async () => {
    setIsExportingAndroid(true);
    try {
      await downloadRahulKhataAndroidZip();
    } finally {
      setIsExportingAndroid(false);
    }
  };

  const handleDownloadJsonBackup = () => {
    const payload = {
      app: 'Rahul Khata Book',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      businessName: settings.businessName,
      customers,
      transactions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    triggerBlobDownload(
      blob,
      `Rahul_Khata_Backup_${new Date().toISOString().slice(0, 10)}.json`
    );
  };

  const openWhatsAppForCustomer = (
    customer: CustomerSummary,
    mode: WhatsAppMessageMode = 'reminder'
  ) => {
    setWhatsAppModalState({ open: true, customer, mode });
  };

  if (!isUnlocked && settings.pinEnabled) {
    return (
      <PinLockScreen
        lang={lang}
        settings={settings}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'dashboard', label: t(lang, 'navDashboard'), icon: LayoutDashboard },
    { id: 'customers', label: t(lang, 'navCustomers'), icon: Users },
    { id: 'reports', label: t(lang, 'navReports'), icon: BarChart3 },
    { id: 'settings', label: t(lang, 'navSettings'), icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col dark:bg-slate-950 dark:text-slate-100">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:h-16 sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setSelectedCustomerId(null);
            setActiveTab('dashboard');
          }}
          className="font-display text-lg font-bold tracking-tight text-emerald-800 whitespace-nowrap shrink-0 dark:text-emerald-400"
        >
          {t(lang, 'appName')}
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const active = activeTab === item.id && !selectedCustomer;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedCustomerId(null);
                  setActiveTab(item.id);
                }}
                className={`border-b-2 py-5 text-sm transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-emerald-700 text-slate-900 dark:border-emerald-400 dark:text-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton lang={lang} />
          <button
            type="button"
            onClick={() => setShowDownloadHub(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'इंस्टॉल / डाउनलोड' : 'Install / Download'}
          </button>
        </div>
      </header>

      {/* Main Responsive Shell */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-400">
                <BookOpen className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {t(lang, 'tagline')}
                </span>
              </div>
              <div className="mt-2 truncate text-sm font-semibold text-slate-900 dark:text-white">
                {settings.businessName}
              </div>
            </div>

            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedCustomerId(null);
                      setActiveTab(item.id);
                    }}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-50 text-emerald-800 font-semibold dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Language & Theme Controls in Sidebar Footer */}
          <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t(lang, 'languageLabel')}
              </span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-md px-2 py-1 font-medium ${
                    lang === 'en'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`rounded-md px-2 py-1 font-medium ${
                    lang === 'hi'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="flex min-h-[40px] w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>{t(lang, 'darkMode')}</span>
              {darkMode ? (
                <Moon className="h-4 w-4 text-emerald-400" />
              ) : (
                <Sun className="h-4 w-4 text-emerald-700" />
              )}
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          <MobileInstallBanner lang={lang} />
          {selectedCustomer ? (
            <CustomerLedgerView
              lang={lang}
              businessName={settings.businessName}
              customer={selectedCustomer}
              transactions={selectedCustomerTransactions}
              onBack={() => setSelectedCustomerId(null)}
              onAddTransaction={(type) =>
                setTxModalState({
                  open: true,
                  type,
                  customerId: selectedCustomer.id,
                  editing: null,
                })
              }
              onEditTransaction={(tx) =>
                setTxModalState({
                  open: true,
                  type: tx.type,
                  customerId: tx.customerId,
                  editing: tx,
                })
              }
              onDeleteTransaction={handleDeleteTransaction}
              onEditCustomer={() =>
                setCustomerModalState({ open: true, editing: selectedCustomer })
              }
              onDeleteCustomer={() => handleDeleteCustomer(selectedCustomer.id)}
              onOpenWhatsApp={(mode) => openWhatsAppForCustomer(selectedCustomer, mode)}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  lang={lang}
                  businessName={settings.businessName}
                  summaries={summaries}
                  transactions={transactions}
                  onOpenCustomer={(id) => {
                    setSelectedCustomerId(id);
                    setActiveTab('customers');
                  }}
                  onAddTransaction={(type, custId) => {
                    if (customers.length === 0) {
                      setCustomerModalState({ open: true, editing: null });
                      return;
                    }
                    setTxModalState({
                      open: true,
                      type,
                      customerId: custId,
                      editing: null,
                    });
                  }}
                  onAddCustomer={() => setCustomerModalState({ open: true, editing: null })}
                  onEditTransaction={(tx) =>
                    setTxModalState({
                      open: true,
                      type: tx.type,
                      customerId: tx.customerId,
                      editing: tx,
                    })
                  }
                  onOpenWhatsApp={(cust) => openWhatsAppForCustomer(cust, 'reminder')}
                  onGoToCustomers={() => setActiveTab('customers')}
                />
              )}

              {activeTab === 'customers' && (
                <CustomersView
                  lang={lang}
                  summaries={summaries}
                  onOpenCustomer={(id) => setSelectedCustomerId(id)}
                  onAddCustomer={() => setCustomerModalState({ open: true, editing: null })}
                  onEditCustomer={(cust) =>
                    setCustomerModalState({ open: true, editing: cust })
                  }
                  onOpenWhatsApp={(cust) => openWhatsAppForCustomer(cust, 'reminder')}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  lang={lang}
                  businessName={settings.businessName}
                  summaries={summaries}
                  transactions={transactions}
                  onOpenCustomer={(id) => {
                    setSelectedCustomerId(id);
                    setActiveTab('customers');
                  }}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  lang={lang}
                  darkMode={darkMode}
                  settings={settings}
                  customers={customers}
                  transactions={transactions}
                  autoBackups={autoBackups}
                  onToggleDarkMode={() => setDarkMode((d) => !d)}
                  onChangeLang={setLang}
                  onUpdateSettings={(patch) =>
                    setSettings((prev) => ({ ...prev, ...patch }))
                  }
                  onLockNow={() => {
                    if (settings.pinEnabled) setIsUnlocked(false);
                  }}
                  onCreateAutoBackup={handleCreateManualSnapshot}
                  onRestoreData={(restoredCust, restoredTx, restoredBusiness) => {
                    setCustomers(restoredCust);
                    setTransactions(restoredTx);
                    if (restoredBusiness) {
                      setSettings((prev) => ({ ...prev, businessName: restoredBusiness }));
                    }
                    setSelectedCustomerId(null);
                  }}
                  onOpenAndroidStudioModal={() => setShowAndroidModal(true)}
                  onDownloadAndroidZip={handleDownloadAndroidZip}
                  isExportingAndroid={isExportingAndroid}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 items-center border-t border-slate-200 bg-white/95 pb-safe backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id && !selectedCustomer;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedCustomerId(null);
                setActiveTab(item.id);
              }}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-emerald-700 font-semibold dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[76px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator lang={lang} />

      {customerModalState.open && (
        <CustomerModal
          lang={lang}
          initialCustomer={customerModalState.editing}
          onClose={() => setCustomerModalState({ open: false, editing: null })}
          onSave={handleSaveCustomer}
        />
      )}

      {txModalState.open && (
        <TransactionModal
          lang={lang}
          customers={customers}
          initialType={txModalState.type}
          initialCustomerId={txModalState.customerId}
          editingTransaction={txModalState.editing}
          onClose={() => setTxModalState({ open: false, type: 'udhar', editing: null })}
          onSave={handleSaveTransaction}
        />
      )}

      {whatsAppModalState.open && whatsAppModalState.customer && (
        <WhatsAppModal
          lang={lang}
          businessName={settings.businessName}
          customer={whatsAppModalState.customer}
          transactions={transactions.filter(
            (tx) => tx.customerId === whatsAppModalState.customer?.id
          )}
          initialMode={whatsAppModalState.mode}
          onClose={() =>
            setWhatsAppModalState({ open: false, customer: null, mode: 'reminder' })
          }
        />
      )}

      {showAndroidModal && (
        <AndroidSourceModal
          lang={lang}
          onClose={() => setShowAndroidModal(false)}
          onDownloadZip={handleDownloadAndroidZip}
          isExporting={isExportingAndroid}
        />
      )}

      {showDownloadHub && (
        <DownloadHubModal
          lang={lang}
          isExportingAndroid={isExportingAndroid}
          onClose={() => setShowDownloadHub(false)}
          onDownloadAndroidZip={handleDownloadAndroidZip}
          onOpenAndroidSource={() => setShowAndroidModal(true)}
          onDownloadJsonBackup={handleDownloadJsonBackup}
        />
      )}
    </div>
  );
}
