import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  FileDown,
  FileSpreadsheet,
  MessageCircle,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import {
  CustomerSummary,
  Language,
  Transaction,
  TransactionType,
} from '../../types/khata';
import { formatDateTimeDisplay, formatINR } from '../../utils/formatters';
import {
  exportCustomerStatementPdf,
  exportKhataExcel,
  WhatsAppMessageMode,
} from '../../utils/exportHelpers';

interface CustomerLedgerViewProps {
  lang: Language;
  businessName: string;
  customer: CustomerSummary;
  transactions: Transaction[];
  onBack: () => void;
  onAddTransaction: (type: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
  onEditCustomer: () => void;
  onDeleteCustomer: () => void;
  onOpenWhatsApp: (mode: WhatsAppMessageMode) => void;
}

export function CustomerLedgerView({
  lang,
  businessName,
  customer,
  transactions,
  onBack,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onEditCustomer,
  onDeleteCustomer,
  onOpenWhatsApp,
}: CustomerLedgerViewProps) {
  const [confirmDeleteCustomer, setConfirmDeleteCustomer] = useState(false);

  // Chronological order for accurate running balance, displayed newest first
  const ledgerRows = useMemo(() => {
    const asc = [...transactions].sort((a, b) => a.dateTime.localeCompare(b.dateTime));
    let running = 0;
    const withRunning = asc.map((tx) => {
      running += tx.type === 'udhar' ? tx.amount : -tx.amount;
      return { ...tx, runningBalance: running };
    });
    return withRunning.reverse();
  }, [transactions]);

  return (
    <div className="space-y-5">
      {/* Top Customer Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label={t(lang, 'back')}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {customer.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">+91 {customer.phone}</span>
                {customer.address && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{customer.address}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`tel:${customer.phone}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Phone className="h-3.5 w-3.5" />
              {t(lang, 'callCustomer')}
            </a>
            <button
              type="button"
              onClick={onEditCustomer}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Pencil className="h-3.5 w-3.5" />
              {t(lang, 'edit')}
            </button>
            {!confirmDeleteCustomer ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteCustomer(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t(lang, 'delete')}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onDeleteCustomer}
                  className="min-h-[44px] rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  {lang === 'hi' ? 'पक्का हटाएं' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteCustomer(false)}
                  className="min-h-[44px] rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  {t(lang, 'cancel')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Balance Strip */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t(lang, 'totalUdhar')}
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-rose-700 tabular-nums dark:text-rose-400">
              {formatINR(customer.totalUdhar)}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t(lang, 'totalJama')}
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
              {formatINR(customer.totalJama)}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t(lang, 'runningBalance')} ·{' '}
              {customer.balance > 0
                ? t(lang, 'youWillGet')
                : customer.balance < 0
                ? t(lang, 'youWillGive')
                : t(lang, 'settled')}
            </div>
            <div
              className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                customer.balance > 0
                  ? 'text-rose-700 dark:text-rose-400'
                  : customer.balance < 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {formatINR(Math.abs(customer.balance))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onAddTransaction('udhar')}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] hover:bg-rose-700 sm:flex-none whitespace-nowrap"
          >
            <ArrowUpRight className="h-4 w-4" />
            {t(lang, 'addUdhar')}
          </button>
          <button
            type="button"
            onClick={() => onAddTransaction('jama')}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] hover:bg-emerald-800 sm:flex-none whitespace-nowrap"
          >
            <ArrowDownLeft className="h-4 w-4" />
            {t(lang, 'addJama')}
          </button>
          <button
            type="button"
            onClick={() => onOpenWhatsApp('reminder')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60 whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" />
            {t(lang, 'whatsappReminder')}
          </button>
          <button
            type="button"
            onClick={() => onOpenWhatsApp('statement')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" />
            {t(lang, 'shareStatement')}
          </button>
          <button
            type="button"
            onClick={() =>
              exportCustomerStatementPdf({
                customer,
                transactions,
                businessName,
              })
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" />
            PDF
          </button>
          <button
            type="button"
            onClick={() =>
              exportKhataExcel({
                fileName: `${customer.name.replace(/[^a-zA-Z0-9_-]/g, '_')}_Ledger`,
                customers: [customer],
                transactions,
              })
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </button>
        </div>
      </div>

      {/* Ledger Entries */}
      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t(lang, 'transactions')} ({ledgerRows.length})
          </h2>
        </div>

        {ledgerRows.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {t(lang, 'noLedgerEntries')}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {ledgerRows.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        tx.type === 'udhar'
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {tx.type === 'udhar' ? t(lang, 'udharLabel') : t(lang, 'jamaLabel')}
                    </span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {formatDateTimeDisplay(tx.dateTime, lang)}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                    {tx.description || (tx.type === 'udhar' ? 'Udhar entry' : 'Jama payment')}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div
                      className={`font-mono text-sm font-bold tabular-nums ${
                        tx.type === 'udhar'
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {tx.type === 'udhar' ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      {t(lang, 'runningBalance')}: {formatINR(Math.abs(tx.runningBalance))}{' '}
                      {tx.runningBalance > 0 ? 'Dr' : tx.runningBalance < 0 ? 'Cr' : ''}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    aria-label={t(lang, 'edit')}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(tx.id)}
                    aria-label={t(lang, 'delete')}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
