import React, { useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { t } from '../../i18n/translations';
import {
  Customer,
  CustomerSummary,
  Language,
  Transaction,
  TransactionType,
} from '../../types/khata';
import {
  isValidIndianPhone,
  toLocalDateTimeInputValue,
} from '../../utils/formatters';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  WhatsAppMessageMode,
} from '../../utils/exportHelpers';

interface CustomerModalProps {
  lang: Language;
  initialCustomer?: Customer | null;
  onClose: () => void;
  onSave: (data: { name: string; phone: string; address: string }) => void;
}

export function CustomerModal({
  lang,
  initialCustomer,
  onClose,
  onSave,
}: CustomerModalProps) {
  const [name, setName] = useState(initialCustomer?.name ?? '');
  const [phone, setPhone] = useState(initialCustomer?.phone ?? '');
  const [address, setAddress] = useState(initialCustomer?.address ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(lang === 'hi' ? 'कृपया ग्राहक का नाम दर्ज करें।' : 'Please enter customer name.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError(
        lang === 'hi'
          ? 'कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }
    const cleanDigits = phone.replace(/\D/g, '').slice(-10);
    onSave({ name: name.trim(), phone: cleanDigits, address: address.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="animate-modal-enter w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-6 shadow-xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {initialCustomer ? t(lang, 'editCustomer') : t(lang, 'addCustomer')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t(lang, 'customerName')} *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'hi' ? 'जैसे: रमेश किराना स्टोर' : 'e.g., Ramesh Kirana Store'}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t(lang, 'mobileNumber')} *
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t(lang, 'address')}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={lang === 'hi' ? 'बाजार रोड, शहर' : 'Main Bazaar, Sector 4'}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t(lang, 'cancel')}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {initialCustomer ? t(lang, 'updateCustomer') : t(lang, 'saveCustomer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface TransactionModalProps {
  lang: Language;
  customers: Customer[];
  initialType: TransactionType;
  initialCustomerId?: string;
  editingTransaction?: Transaction | null;
  onClose: () => void;
  onSave: (data: {
    customerId: string;
    type: TransactionType;
    amount: number;
    dateTime: string;
    description: string;
  }) => void;
}

export function TransactionModal({
  lang,
  customers,
  initialType,
  initialCustomerId,
  editingTransaction,
  onClose,
  onSave,
}: TransactionModalProps) {
  const [customerId, setCustomerId] = useState(
    editingTransaction?.customerId ?? initialCustomerId ?? customers[0]?.id ?? ''
  );
  const [type, setType] = useState<TransactionType>(
    editingTransaction?.type ?? initialType
  );
  const [amount, setAmount] = useState(
    editingTransaction ? String(editingTransaction.amount) : ''
  );
  const [dateTime, setDateTime] = useState(
    toLocalDateTimeInputValue(editingTransaction?.dateTime)
  );
  const [description, setDescription] = useState(editingTransaction?.description ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      setError(lang === 'hi' ? 'कृपया ग्राहक चुनें।' : 'Please select a customer.');
      return;
    }
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError(
        lang === 'hi' ? 'कृपया 0 से अधिक राशि दर्ज करें।' : 'Please enter an amount greater than 0.'
      );
      return;
    }
    const isoDate = new Date(dateTime).toISOString();
    onSave({
      customerId,
      type,
      amount: Math.round(parsedAmount * 100) / 100,
      dateTime: isoDate,
      description: description.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="animate-modal-enter w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-6 shadow-xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingTransaction
              ? lang === 'hi'
                ? 'लेन-देन बदलें'
                : 'Edit Transaction'
              : type === 'udhar'
              ? t(lang, 'addUdhar')
              : t(lang, 'addJama')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Udhar / Jama Switch */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setType('udhar')}
              className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors ${
                type === 'udhar'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {t(lang, 'udharLabel')}
            </button>
            <button
              type="button"
              onClick={() => setType('jama')}
              className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors ${
                type === 'jama'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {t(lang, 'jamaLabel')}
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t(lang, 'customerName')} *
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t(lang, 'amount')} *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-lg font-bold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t(lang, 'dateTime')}
            </label>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t(lang, 'description')}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                lang === 'hi' ? 'बिल नंबर, सामान या UPI नोट' : 'Bill no., items, or payment note'
              }
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t(lang, 'cancel')}
            </button>
            <button
              type="submit"
              className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold text-white ${
                type === 'udhar'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-700 hover:bg-emerald-800'
              }`}
            >
              {t(lang, 'save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface WhatsAppModalProps {
  lang: Language;
  businessName: string;
  customer: CustomerSummary;
  transactions: Transaction[];
  initialMode: WhatsAppMessageMode;
  onClose: () => void;
}

export function WhatsAppModal({
  lang,
  businessName,
  customer,
  transactions,
  initialMode,
  onClose,
}: WhatsAppModalProps) {
  const [mode, setMode] = useState<WhatsAppMessageMode>(initialMode);
  const [msgLang, setMsgLang] = useState<Language>(lang);
  const [copied, setCopied] = useState(false);

  const generatedMessage = buildWhatsAppMessage({
    customer,
    transactions,
    mode,
    msgLang,
    businessName,
  });

  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const activeText = customMessage ?? generatedMessage;
  const whatsappUrl = buildWhatsAppUrl(customer.phone, activeText);

  const handleModeChange = (nextMode: WhatsAppMessageMode) => {
    setMode(nextMode);
    setCustomMessage(null);
  };

  const handleLangChange = (nextLang: Language) => {
    setMsgLang(nextLang);
    setCustomMessage(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="animate-modal-enter w-full max-w-lg rounded-t-3xl border border-slate-200 bg-white p-6 shadow-xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t(lang, 'whatsappReminder')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {customer.name} · +91 {customer.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                { id: 'reminder', label: lang === 'hi' ? 'रिमाइंडर' : 'Reminder' },
                { id: 'balance', label: lang === 'hi' ? 'बकाया' : 'Balance' },
                { id: 'statement', label: lang === 'hi' ? 'स्टेटमेंट' : 'Statement' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleModeChange(item.id)}
                className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  mode === item.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleLangChange('en')}
              className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium ${
                msgLang === 'en'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLangChange('hi')}
              className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium ${
                msgLang === 'hi'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        <textarea
          rows={8}
          value={activeText}
          onChange={(e) => setCustomMessage(e.target.value)}
          className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? t(lang, 'copied') : t(lang, 'copyMessage')}
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <ExternalLink className="h-4 w-4" />
            {t(lang, 'sendOnWhatsApp')}
          </a>
        </div>
      </div>
    </div>
  );
}
