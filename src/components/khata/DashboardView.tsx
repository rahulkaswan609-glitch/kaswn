import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  MessageCircle,
  Plus,
  UserPlus,
  Users,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import {
  CustomerSummary,
  Language,
  Transaction,
  TransactionType,
} from '../../types/khata';
import {
  formatDateTimeDisplay,
  formatINR,
  isSameLocalDay,
} from '../../utils/formatters';

interface DashboardViewProps {
  lang: Language;
  businessName: string;
  summaries: CustomerSummary[];
  transactions: Transaction[];
  onOpenCustomer: (customerId: string) => void;
  onAddTransaction: (type: TransactionType, customerId?: string) => void;
  onAddCustomer: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onOpenWhatsApp: (customer: CustomerSummary) => void;
  onGoToCustomers: () => void;
}

export function DashboardView({
  lang,
  businessName,
  summaries,
  transactions,
  onOpenCustomer,
  onAddTransaction,
  onAddCustomer,
  onEditTransaction,
  onOpenWhatsApp,
  onGoToCustomers,
}: DashboardViewProps) {
  const totalUdhar = summaries.reduce((sum, c) => sum + c.totalUdhar, 0);
  const totalJama = summaries.reduce((sum, c) => sum + c.totalJama, 0);
  const totalPending = totalUdhar - totalJama;

  const customerMap = new Map(summaries.map((c) => [c.id, c]));
  const today = new Date();
  const todaysTransactions = [...transactions]
    .filter((tx) => isSameLocalDay(tx.dateTime, today))
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime));

  const todayUdhar = todaysTransactions
    .filter((tx) => tx.type === 'udhar')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const todayJama = todaysTransactions
    .filter((tx) => tx.type === 'jama')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const topPendingCustomers = summaries
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-700 to-emerald-900 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-emerald-900">
        <div>
          <p className="text-xs font-medium text-emerald-100">{businessName}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {t(lang, 'appName')}
          </h1>
          <p className="mt-1 text-sm text-emerald-100">
            {lang === 'hi'
              ? `${summaries.length} ग्राहक · आज ${todaysTransactions.length} लेन-देन`
              : `${summaries.length} Customers · ${todaysTransactions.length} Today's Transactions`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onAddTransaction('udhar')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 transition-transform active:scale-[0.98] hover:bg-rose-50 whitespace-nowrap shrink-0"
          >
            <ArrowUpRight className="h-4 w-4" />
            {t(lang, 'addUdhar')}
          </button>
          <button
            type="button"
            onClick={() => onAddTransaction('jama')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] hover:bg-emerald-400 whitespace-nowrap shrink-0"
          >
            <ArrowDownLeft className="h-4 w-4" />
            {t(lang, 'addJama')}
          </button>
          <button
            type="button"
            onClick={onAddCustomer}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-800/60 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            {t(lang, 'addCustomer')}
          </button>
        </div>
      </div>

      {/* 4-Column KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t(lang, 'totalUdhar')}</span>
            <ArrowUpRight className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-rose-700 tabular-nums dark:text-rose-400">
            {formatINR(totalUdhar)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t(lang, 'totalUdharSub')}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t(lang, 'totalJama')}</span>
            <ArrowDownLeft className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
            {formatINR(totalJama)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t(lang, 'totalJamaSub')}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t(lang, 'totalPending')}</span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {totalPending >= 0 ? t(lang, 'youWillGet') : t(lang, 'youWillGive')}
            </span>
          </div>
          <div
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              totalPending > 0
                ? 'text-slate-900 dark:text-white'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {formatINR(Math.abs(totalPending))}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t(lang, 'totalPendingSub')}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToCustomers}
          className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800 dark:hover:bg-slate-800/70"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t(lang, 'totalCustomers')}</span>
            <Users className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {summaries.length}
          </div>
          <p className="mt-1 text-xs text-emerald-700 font-medium dark:text-emerald-400">
            {lang === 'hi' ? 'सभी ग्राहक देखें →' : 'View all customers →'}
          </p>
        </button>
      </div>

      {/* Two-column Workspace: Today's Transactions + Top Pending Balances */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Transactions */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {t(lang, 'todaysTransactions')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {todaysTransactions.length} {t(lang, 'entries')} · {t(lang, 'udharLabel')}{' '}
                {formatINR(todayUdhar)} · {t(lang, 'jamaLabel')} {formatINR(todayJama)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAddTransaction('udhar')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'नई एंट्री' : 'New Entry'}
            </button>
          </div>

          {todaysTransactions.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t(lang, 'noTransactionsToday')}
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onAddTransaction('udhar')}
                  className="min-h-[44px] rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  {t(lang, 'addUdhar')}
                </button>
                <button
                  type="button"
                  onClick={() => onAddTransaction('jama')}
                  className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t(lang, 'addJama')}
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {todaysTransactions.map((tx) => {
                const cust = customerMap.get(tx.customerId);
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {cust?.name ?? 'Customer'}
                        </span>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            tx.type === 'udhar'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {tx.type === 'udhar' ? t(lang, 'udharLabel') : t(lang, 'jamaLabel')}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {tx.description || (lang === 'hi' ? 'कोई विवरण नहीं' : 'No description')} ·{' '}
                        {formatDateTimeDisplay(tx.dateTime, lang)}
                      </div>
                    </button>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`font-mono text-sm font-bold tabular-nums ${
                          tx.type === 'udhar'
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {tx.type === 'udhar' ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </span>
                      {cust && (
                        <button
                          type="button"
                          onClick={() => onOpenCustomer(cust.id)}
                          aria-label={`Open ${cust.name} ledger`}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Top Pending Customers */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {lang === 'hi' ? 'मुख्य बकाया खाते' : 'Top Pending Balances'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? 'WhatsApp पर तुरंत रिमाइंडर भेजें'
                  : 'Send quick WhatsApp payment reminders'}
              </p>
            </div>
          </div>

          {topPendingCustomers.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? 'किसी ग्राहक पर कोई बकाया नहीं है।'
                : 'No pending dues across your customers.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {topPendingCustomers.map((cust) => (
                <div
                  key={cust.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <button
                    type="button"
                    onClick={() => onOpenCustomer(cust.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {cust.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {cust.phone} · {cust.transactionCount} {t(lang, 'entries')}
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="font-mono text-sm font-bold text-rose-700 tabular-nums dark:text-rose-400">
                        {formatINR(cust.balance)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t(lang, 'youWillGet')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenWhatsApp(cust)}
                      aria-label={`Send WhatsApp reminder to ${cust.name}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-400 dark:hover:bg-emerald-900/60"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
