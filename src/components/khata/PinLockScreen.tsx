import { useState } from 'react';
import { Delete, Fingerprint, Lock } from 'lucide-react';
import { t } from '../../i18n/translations';
import { AppSecuritySettings, Language } from '../../types/khata';
import { hashPin } from '../../utils/khataStorage';

interface PinLockScreenProps {
  lang: Language;
  settings: AppSecuritySettings;
  onUnlock: () => void;
}

export function PinLockScreen({ lang, settings, onUnlock }: PinLockScreenProps) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [biometricBusy, setBiometricBusy] = useState(false);

  const verifyDigits = async (nextDigits: string) => {
    if (nextDigits.length !== 4 || !settings.pinHash || !settings.pinSalt) return;
    const { hash } = await hashPin(nextDigits, settings.pinSalt);
    if (hash === settings.pinHash) {
      setError('');
      onUnlock();
    } else {
      setError(t(lang, 'wrongPin'));
      setDigits('');
    }
  };

  const handlePress = (num: string) => {
    if (digits.length >= 4) return;
    const next = digits + num;
    setDigits(next);
    setError('');
    if (next.length === 4) {
      void verifyDigits(next);
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleBiometricUnlock = async () => {
    if (!settings.biometricEnabled || !settings.biometricCredentialId) return;
    if (typeof navigator === 'undefined' || !navigator.credentials) {
      setError(
        lang === 'hi'
          ? 'इस ब्राउज़र में बायोमेट्रिक समर्थित नहीं है। कृपया पिन दर्ज करें।'
          : 'Biometric prompt unavailable here. Please enter your 4-digit PIN.'
      );
      return;
    }
    setBiometricBusy(true);
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const rawId = Uint8Array.from(atob(settings.biometricCredentialId), (c) =>
        c.charCodeAt(0)
      );
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ id: rawId, type: 'public-key' }],
          userVerification: 'required',
          timeout: 45000,
        },
      });
      if (assertion) {
        onUnlock();
      }
    } catch {
      setError(
        lang === 'hi'
          ? 'फिंगरप्रिंट सत्यापित नहीं हुआ। पिन से अनलॉक करें।'
          : 'Fingerprint verification cancelled or unsupported. Use PIN.'
      );
    } finally {
      setBiometricBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <div className="w-full max-w-xs rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          {t(lang, 'enterPinTitle')}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(lang, 'enterPinSubtitle')}
        </p>

        {/* 4-dot PIN indicator */}
        <div className="mt-6 flex items-center justify-center gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-3.5 w-3.5 rounded-full border transition-colors ${
                idx < digits.length
                  ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-400 dark:bg-emerald-400'
                  : 'border-slate-300 bg-transparent dark:border-slate-600'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        {/* Keypad */}
        <div className="mt-6 grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handlePress(n)}
              className="flex min-h-[52px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 font-mono text-lg font-semibold text-slate-900 transition-transform active:scale-95 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-800"
            >
              {n}
            </button>
          ))}

          {settings.biometricEnabled && settings.biometricCredentialId ? (
            <button
              type="button"
              onClick={handleBiometricUnlock}
              disabled={biometricBusy}
              aria-label={t(lang, 'unlockBiometric')}
              className="flex min-h-[52px] items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-400"
            >
              <Fingerprint className="h-5 w-5" />
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={() => handlePress('0')}
            className="flex min-h-[52px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 font-mono text-lg font-semibold text-slate-900 transition-transform active:scale-95 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-800"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            className="flex min-h-[52px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
