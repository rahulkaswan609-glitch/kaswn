import { useMemo, useState } from 'react';
import {
  ChevronRight,
  MessageCircle,
  Pencil,
  Search,
  UserPlus,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import { CustomerSummary, Language } from '../../types/khata';
import { formatDateOnly, formatINR } from '../../utils/formatters';

interface CustomersViewProps {
  lang: Language;
  summaries: CustomerSummary[];
  onOpenCustomer: (customerId: string) => void;
  onAddCustomer: () => void;
  onEditCustomer: (customer: CustomerSummary) => void;
  onOpenWhatsApp: (customer: CustomerSummary) => void;
}

type FilterMode = 'all' | 'pending' | 'settled' | 'advance';

export function CustomersView({
  lang,
  summaries,
  onOpenCustomer,
  onAddCustomer,
  onEditCustomer,
  onOpenWhatsApp,
}: CustomersViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return summaries.filter((c) => {
      if (filter === 'pending' && c.balance <= 0) return false;
      if (filter === 'settled' && c.balance !== 0) return false;
      if (filter === 'advance' && c.balance >= 0) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    });
  }, [summaries, search, filter]);

  return (
    <div className="space-y-5">
      {/* Search + Filters + Add CTA */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                { id: 'all', label: t(lang, 'allCustomers') },
                { id: 'pending', label: t(lang, 'pendingOnly') },
                { id: 'settled', label: t(lang, 'settledOnly') },
                { id: 'advance', label: t(lang, 'advanceOnly') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onAddCustomer}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            {t(lang, 'addCustomer')}
          </button>
        </div>
      </div>

      {/* Customer List */}
      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              {t(lang, 'noCustomersTitle')}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t(lang, 'noCustomersDesc')}
            </p>
            <button
              type="button"
              onClick={onAddCustomer}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <UserPlus className="h-4 w-4" />
              {t(lang, 'addCustomer')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((cust) => {
              const initial = cust.name.trim().charAt(0).toUpperCase() || 'C';
              return (
                <div
                  key={cust.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50 sm:px-5 dark:hover:bg-slate-800/60"
                >
                  <button
                    type="button"
                    onClick={() => onOpenCustomer(cust.id)}
                    className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {initial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {cust.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="tabular-nums">{cust.phone}</span>
                        {cust.address && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[200px]">{cust.address}</span>
                          </>
                        )}
                        {cust.lastTransactionAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatDateOnly(cust.lastTransactionAt, lang)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenCustomer(cust.id)}
                      className="text-right pr-1"
                    >
                      <div
                        className={`font-mono text-sm font-bold tabular-nums ${
                          cust.balance > 0
                            ? 'text-rose-700 dark:text-rose-400'
                            : cust.balance < 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {formatINR(Math.abs(cust.balance))}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {cust.balance > 0
                          ? t(lang, 'youWillGet')
                          : cust.balance < 0
                          ? t(lang, 'youWillGive')
                          : t(lang, 'settled')}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenWhatsApp(cust)}
                      aria-label={`WhatsApp ${cust.name}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/60"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditCustomer(cust)}
                      aria-label={`Edit ${cust.name}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenCustomer(cust.id)}
                      aria-label={`Open ${cust.name}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
