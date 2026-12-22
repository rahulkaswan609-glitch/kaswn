import { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { t } from '../../i18n/translations';
import {
  CustomerSummary,
  Language,
  ReportPeriod,
  Transaction,
} from '../../types/khata';
import { formatDateTimeDisplay, formatINR } from '../../utils/formatters';
import { exportKhataExcel, exportReportPdf } from '../../utils/exportHelpers';

interface ReportsViewProps {
  lang: Language;
  businessName: string;
  summaries: CustomerSummary[];
  transactions: Transaction[];
  onOpenCustomer: (customerId: string) => void;
}

function toInputDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function ReportsView({
  lang,
  businessName,
  summaries,
  transactions,
  onOpenCustomer,
}: ReportsViewProps) {
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const now = new Date();
  const [selectedDate, setSelectedDate] = useState<string>(toInputDate(now));
  const [selectedMonth, setSelectedMonth] = useState<string>(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  );
  const [selectedYear, setSelectedYear] = useState<string>(String(now.getFullYear()));
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('all');

  const customerMap = useMemo(
    () => new Map(summaries.map((c) => [c.id, c])),
    [summaries]
  );

  const availableYears = useMemo(() => {
    const years = new Set<string>([String(new Date().getFullYear())]);
    for (const tx of transactions) {
      const y = new Date(tx.dateTime).getFullYear();
      if (!Number.isNaN(y)) years.add(String(y));
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const base =
      selectedCustomerId === 'all'
        ? transactions
        : transactions.filter((tx) => tx.customerId === selectedCustomerId);

    return base
      .filter((tx) => {
        const dt = new Date(tx.dateTime);
        if (Number.isNaN(dt.getTime())) return false;

        if (period === 'daily') {
          return toInputDate(dt) === selectedDate;
        }
        if (period === 'weekly') {
          const anchor = new Date(`${selectedDate}T23:59:59`);
          const start = new Date(anchor);
          start.setDate(start.getDate() - 6);
          start.setHours(0, 0, 0, 0);
          return dt >= start && dt <= anchor;
        }
        if (period === 'monthly') {
          const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
          return ym === selectedMonth;
        }
        if (period === 'yearly') {
          return String(dt.getFullYear()) === selectedYear;
        }
        return true;
      })
      .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  }, [transactions, period, selectedDate, selectedMonth, selectedYear, selectedCustomerId]);

  const periodUdhar = filteredTransactions
    .filter((tx) => tx.type === 'udhar')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const periodJama = filteredTransactions
    .filter((tx) => tx.type === 'jama')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const periodNet = periodUdhar - periodJama;

  const customerWiseRows = useMemo(() => {
    if (selectedCustomerId === 'all') return summaries;
    return summaries.filter((c) => c.id === selectedCustomerId);
  }, [summaries, selectedCustomerId]);

  const periodLabel = useMemo(() => {
    if (period === 'daily') return selectedDate;
    if (period === 'weekly') return `7 Days ending ${selectedDate}`;
    if (period === 'monthly') return selectedMonth;
    if (period === 'yearly') return `Year ${selectedYear}`;
    return 'All Customers Summary';
  }, [period, selectedDate, selectedMonth, selectedYear]);

  const handleDownloadPdf = () => {
    if (period === 'customer') {
      exportReportPdf({
        title: 'Customer-wise Report',
        periodLabel: 'All Time Ledger Summary',
        businessName,
        totalUdhar: customerWiseRows.reduce((s, c) => s + c.totalUdhar, 0),
        totalJama: customerWiseRows.reduce((s, c) => s + c.totalJama, 0),
        netBalance: customerWiseRows.reduce((s, c) => s + c.balance, 0),
        rows: customerWiseRows.map((c) => ({
          date: `${c.transactionCount} entries`,
          customer: c.name,
          type: c.balance > 0 ? 'Pending Due' : c.balance < 0 ? 'Advance' : 'Settled',
          description: `Udhar ${formatINR(c.totalUdhar)} / Jama ${formatINR(c.totalJama)}`,
          amount: Math.abs(c.balance),
        })),
      });
      return;
    }

    exportReportPdf({
      title: `${period.charAt(0).toUpperCase() + period.slice(1)} Report`,
      periodLabel,
      businessName,
      totalUdhar: periodUdhar,
      totalJama: periodJama,
      netBalance: periodNet,
      rows: filteredTransactions.map((tx) => ({
        date: formatDateTimeDisplay(tx.dateTime, 'en'),
        customer: customerMap.get(tx.customerId)?.name ?? 'Customer',
        type: tx.type === 'udhar' ? 'Udhar (+)' : 'Jama (-)',
        description: tx.description,
        amount: tx.amount,
      })),
    });
  };

  const handleDownloadExcel = () => {
    exportKhataExcel({
      fileName: `Rahul_Khata_${period}_${periodLabel.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
      customers: customerWiseRows,
      transactions: period === 'customer' ? transactions : filteredTransactions,
    });
  };

  return (
    <div className="space-y-5">
      {/* Period Selector & Exports */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                { id: 'daily', label: t(lang, 'dailyReport') },
                { id: 'weekly', label: t(lang, 'weeklyReport') },
                { id: 'monthly', label: t(lang, 'monthlyReport') },
                { id: 'yearly', label: t(lang, 'yearlyReport') },
                { id: 'customer', label: t(lang, 'customerWiseReport') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriod(tab.id)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  period === tab.id
                    ? 'bg-white text-emerald-800 shadow-xs dark:bg-slate-900 dark:text-emerald-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(period === 'daily' || period === 'weekly') && (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            )}
            {period === 'monthly' && (
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            )}
            {period === 'yearly' && (
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="all">{t(lang, 'allCustomers')}</option>
              {summaries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
            >
              <FileDown className="h-4 w-4" />
              {t(lang, 'exportPdf')}
            </button>
            <button
              type="button"
              onClick={handleDownloadExcel}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              {t(lang, 'exportExcel')}
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t(lang, 'totalUdhar')}
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-rose-700 tabular-nums dark:text-rose-400">
              {formatINR(
                period === 'customer'
                  ? customerWiseRows.reduce((s, c) => s + c.totalUdhar, 0)
                  : periodUdhar
              )}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t(lang, 'totalJama')}
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
              {formatINR(
                period === 'customer'
                  ? customerWiseRows.reduce((s, c) => s + c.totalJama, 0)
                  : periodJama
              )}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t(lang, 'totalPending')}
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              {formatINR(
                Math.abs(
                  period === 'customer'
                    ? customerWiseRows.reduce((s, c) => s + c.balance, 0)
                    : periodNet
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Report Data Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {period === 'customer' ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="px-5 py-3.5">{t(lang, 'customerName')}</th>
                <th className="px-5 py-3.5">{t(lang, 'mobileNumber')}</th>
                <th className="px-5 py-3.5 text-right">{t(lang, 'totalUdhar')}</th>
                <th className="px-5 py-3.5 text-right">{t(lang, 'totalJama')}</th>
                <th className="px-5 py-3.5 text-right">{t(lang, 'runningBalance')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {customerWiseRows.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => onOpenCustomer(c.id)}
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                    {c.name}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {c.phone}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-medium text-rose-700 tabular-nums dark:text-rose-400">
                    {formatINR(c.totalUdhar)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
                    {formatINR(c.totalJama)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums">
                    <span
                      className={
                        c.balance > 0
                          ? 'text-rose-700 dark:text-rose-400'
                          : c.balance < 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }
                    >
                      {formatINR(Math.abs(c.balance))}{' '}
                      {c.balance > 0 ? 'Dr' : c.balance < 0 ? 'Cr' : ''}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : filteredTransactions.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi'
              ? 'चयनित अवधि में कोई लेन-देन नहीं मिला।'
              : 'No transactions found for the selected period.'}
          </div>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="px-5 py-3.5">{t(lang, 'dateTime')}</th>
                <th className="px-5 py-3.5">{t(lang, 'customerName')}</th>
                <th className="px-5 py-3.5">{t(lang, 'description')}</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5 text-right">{t(lang, 'amount')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTransactions.map((tx) => {
                const cust = customerMap.get(tx.customerId);
                return (
                  <tr
                    key={tx.id}
                    onClick={() => cust && onOpenCustomer(cust.id)}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {formatDateTimeDisplay(tx.dateTime, lang)}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {cust?.name ?? 'Customer'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {tx.description || '-'}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold">
                      <span
                        className={
                          tx.type === 'udhar'
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {tx.type === 'udhar' ? t(lang, 'udharLabel') : t(lang, 'jamaLabel')}
                      </span>
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-mono font-bold tabular-nums ${
                        tx.type === 'udhar'
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {tx.type === 'udhar' ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
