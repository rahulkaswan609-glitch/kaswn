import React, { useRef, useState } from 'react';
import {
  CloudUpload,
  Code2,
  Download,
  Fingerprint,
  HardDrive,
  Lock,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Upload,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import {
  AppSecuritySettings,
  AutoBackupSnapshot,
  Customer,
  KhataBackupPayload,
  Language,
  Transaction,
} from '../../types/khata';
import { formatDateTimeDisplay, formatINR } from '../../utils/formatters';
import { hashPin, validateBackupPayload } from '../../utils/khataStorage';
import { triggerBlobDownload } from '../../utils/downloadHelper';

interface SettingsViewProps {
  lang: Language;
  darkMode: boolean;
  settings: AppSecuritySettings;
  customers: Customer[];
  transactions: Transaction[];
  autoBackups: AutoBackupSnapshot[];
  onToggleDarkMode: () => void;
  onChangeLang: (lang: Language) => void;
  onUpdateSettings: (patch: Partial<AppSecuritySettings>) => void;
  onLockNow: () => void;
  onCreateAutoBackup: () => void;
  onRestoreData: (customers: Customer[], transactions: Transaction[], businessName?: string) => void;
  onOpenAndroidStudioModal: () => void;
  onDownloadAndroidZip: () => void;
  isExportingAndroid: boolean;
}

export function SettingsView({
  lang,
  darkMode,
  settings,
  customers,
  transactions,
  autoBackups,
  onToggleDarkMode,
  onChangeLang,
  onUpdateSettings,
  onLockNow,
  onCreateAutoBackup,
  onRestoreData,
  onOpenAndroidStudioModal,
  onDownloadAndroidZip,
  isExportingAndroid,
}: SettingsViewProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [showPinForm, setShowPinForm] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4500);
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinInput)) {
      notify(
        'err',
        lang === 'hi' ? 'पिन ठीक 4 अंकों का होना चाहिए।' : 'PIN must be exactly 4 digits.'
      );
      return;
    }
    if (pinInput !== pinConfirm) {
      notify('err', lang === 'hi' ? 'दोनों पिन मेल नहीं खाते।' : 'PIN confirmation does not match.');
      return;
    }
    const { hash, salt } = await hashPin(pinInput);
    onUpdateSettings({ pinEnabled: true, pinHash: hash, pinSalt: salt });
    setPinInput('');
    setPinConfirm('');
    setShowPinForm(false);
    notify('ok', lang === 'hi' ? '4-अंकीय पिन लॉक सक्रिय हो गया।' : '4-digit PIN lock enabled.');
  };

  const handleRemovePin = () => {
    onUpdateSettings({
      pinEnabled: false,
      pinHash: null,
      pinSalt: null,
      biometricEnabled: false,
      biometricCredentialId: null,
    });
    notify('ok', lang === 'hi' ? 'पिन लॉक हटा दिया गया।' : 'PIN lock disabled.');
  };

  const handleToggleBiometric = async () => {
    if (!settings.pinEnabled) {
      notify(
        'err',
        lang === 'hi'
          ? 'बायोमेट्रिक लॉक चालू करने से पहले 4-अंकीय पिन सेट करें।'
          : 'Set a 4-digit PIN first as a secure fallback before enabling Fingerprint lock.'
      );
      return;
    }

    if (settings.biometricEnabled) {
      onUpdateSettings({ biometricEnabled: false, biometricCredentialId: null });
      notify('ok', lang === 'hi' ? 'फिंगरप्रिंट लॉक बंद किया गया।' : 'Fingerprint lock disabled.');
      return;
    }

    if (
      typeof window === 'undefined' ||
      !window.PublicKeyCredential ||
      !navigator.credentials
    ) {
      notify(
        'err',
        lang === 'hi'
          ? 'यह ब्राउज़र WebAuthn बायोमेट्रिक का समर्थन नहीं करता। पिन लॉक सक्रिय है।'
          : 'WebAuthn biometric authentication is not supported in this browser context. PIN lock remains active.'
      );
      return;
    }

    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));
      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'Rahul Khata Book' },
          user: {
            id: userId,
            name: settings.businessName || 'Rahul Khata Owner',
            displayName: settings.businessName || 'Rahul Khata Owner',
          },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
          },
          timeout: 45000,
        },
      })) as PublicKeyCredential | null;

      if (credential) {
        const bytes = new Uint8Array(credential.rawId);
        const b64 = btoa(String.fromCharCode(...bytes));
        onUpdateSettings({ biometricEnabled: true, biometricCredentialId: b64 });
        notify(
          'ok',
          lang === 'hi'
            ? 'फिंगरप्रिंट / बायोमेट्रिक लॉक चालू हो गया!'
            : 'Fingerprint / Biometric lock enabled!'
        );
      }
    } catch {
      notify(
        'err',
        lang === 'hi'
          ? 'डिवाइस बायोमेट्रिक उपलब्ध नहीं है या रद्द कर दिया गया। पिन लॉक का उपयोग करें।'
          : 'Device biometric prompt was cancelled or unavailable in preview iframe. Use PIN lock or Android APK.'
      );
    }
  };

  const createBackupPayload = (): KhataBackupPayload => ({
    app: 'Rahul Khata Book',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    businessName: settings.businessName,
    customers,
    transactions,
  });

  const handleDownloadJsonBackup = () => {
    const payload = createBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const fileName = `Rahul_Khata_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    triggerBlobDownload(blob, fileName);
    notify(
      'ok',
      lang === 'hi'
        ? `बैकअप फ़ाइल (${fileName}) डाउनलोड शुरू हो गया।`
        : `Started downloading ${fileName}.`
    );
  };

  const handleCloudBackupShare = async () => {
    const payload = createBackupPayload();
    const jsonText = JSON.stringify(payload, null, 2);
    const fileName = `Rahul_Khata_CloudBackup_${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([jsonText], fileName, { type: 'application/json' });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Rahul Khata Book Cloud Backup',
          text: `Khata Backup (${customers.length} customers, ${transactions.length} transactions)`,
          files: [file],
        });
        onUpdateSettings({ lastCloudBackupAt: new Date().toISOString() });
        notify(
          'ok',
          lang === 'hi'
            ? 'क्लाउड बैकअप शेयर सफलतापूर्वक पूरा हुआ।'
            : 'Cloud backup shared successfully.'
        );
        return;
      } catch {
        // Fall through to file download if user dismissed share sheet
      }
    }

    handleDownloadJsonBackup();
    onUpdateSettings({ lastCloudBackupAt: new Date().toISOString() });
  };

  const handleFileRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = validateBackupPayload(parsed);
      if (!valid) {
        notify(
          'err',
          lang === 'hi'
            ? 'अमान्य बैकअप फ़ाइल। कृपया सही Rahul Khata Book JSON चुनें।'
            : 'Invalid backup file. Please choose a valid Rahul Khata Book JSON backup.'
        );
        return;
      }
      onRestoreData(valid.customers, valid.transactions, valid.businessName);
      notify(
        'ok',
        lang === 'hi'
          ? `${valid.customers.length} ग्राहक और ${valid.transactions.length} लेन-देन रीस्टोर हो गए!`
          : `Restored ${valid.customers.length} customers and ${valid.transactions.length} transactions!`
      );
    } catch {
      notify('err', lang === 'hi' ? 'फ़ाइल पढ़ने में त्रुटि।' : 'Could not read backup JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            statusMessage.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Business Profile & Appearance */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(lang, 'businessProfile')}
            </h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {t(lang, 'businessName')}
                </label>
                <input
                  type="text"
                  value={settings.businessName}
                  onChange={(e) => onUpdateSettings({ businessName: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(lang, 'appearanceTitle')}
            </h2>

            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {darkMode ? (
                    <Moon className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Sun className="h-4 w-4 text-emerald-700" />
                  )}
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {t(lang, 'darkMode')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold transition-colors ${
                    darkMode
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-200 bg-slate-100 text-slate-800'
                  }`}
                >
                  {darkMode ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {t(lang, 'languageLabel')}
                </span>
                <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => onChangeLang('en')}
                    className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${
                      lang === 'en'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLang('hi')}
                    className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${
                      lang === 'hi'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* App Lock & Security */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(lang, 'securityTitle')}
            </h2>
          </div>

          {/* PIN Lock */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t(lang, 'pinLock')}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {settings.pinEnabled
                      ? lang === 'hi'
                        ? 'सक्रिय (SHA-256 सुरक्षित)'
                        : 'Active (SHA-256 salted hash)'
                      : lang === 'hi'
                      ? 'निष्क्रिय'
                      : 'Not configured'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {settings.pinEnabled && (
                  <>
                    <button
                      type="button"
                      onClick={onLockNow}
                      className="min-h-[40px] rounded-xl bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      {t(lang, 'lockNow')}
                    </button>
                    <button
                      type="button"
                      onClick={handleRemovePin}
                      className="min-h-[40px] rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                    >
                      {t(lang, 'removePin')}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setShowPinForm((v) => !v)}
                  className="min-h-[40px] rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {settings.pinEnabled ? t(lang, 'changePin') : t(lang, 'setPin')}
                </button>
              </div>
            </div>

            {showPinForm && (
              <form
                onSubmit={handleSavePin}
                className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder={lang === 'hi' ? '4-अंक पिन' : 'New 4-digit PIN'}
                  className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinConfirm}
                  onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder={lang === 'hi' ? 'पिन दोहराएं' : 'Confirm PIN'}
                  className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  {t(lang, 'save')}
                </button>
              </form>
            )}
          </div>

          {/* Biometric Lock */}
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex items-start gap-2.5">
              <Fingerprint className="mt-0.5 h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t(lang, 'biometricLock')}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t(lang, 'biometricDesc')}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleBiometric}
              className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold transition-colors shrink-0 ${
                settings.biometricEnabled
                  ? 'bg-emerald-700 text-white'
                  : 'border border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {settings.biometricEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* Backup & Restore */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(lang, 'backupTitle')}
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t(lang, 'autoBackup')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t(lang, 'autoBackupDesc')}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ autoBackupEnabled: !settings.autoBackupEnabled })
              }
              className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold shrink-0 ${
                settings.autoBackupEnabled
                  ? 'bg-emerald-700 text-white'
                  : 'border border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {settings.autoBackupEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onCreateAutoBackup();
                notify(
                  'ok',
                  lang === 'hi' ? 'लोकल बैकअप स्नैपशॉट सेव हो गया।' : 'Local backup snapshot saved.'
                );
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <HardDrive className="h-4 w-4" />
              {t(lang, 'backupNow')}
            </button>
            <button
              type="button"
              onClick={handleDownloadJsonBackup}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              {t(lang, 'downloadBackup')}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-4 w-4" />
              {t(lang, 'restoreBackup')}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileRestore}
              className="hidden"
            />
          </div>

          {/* Cloud Backup */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t(lang, 'cloudBackup')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t(lang, 'cloudBackupDesc')}
                {settings.lastCloudBackupAt &&
                  ` · Last: ${formatDateTimeDisplay(settings.lastCloudBackupAt, lang)}`}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloudBackupShare}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <CloudUpload className="h-4 w-4" />
              {lang === 'hi' ? 'क्लाउड पर भेजें' : 'Export / Share'}
            </button>
          </div>

          {/* Local Auto-Backup Snapshots */}
          {autoBackups.length > 0 && (
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                {lang === 'hi' ? 'हाल के लोकल बैकअप स्नैपशॉट' : 'Saved Local Recovery Snapshots'}
              </div>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {autoBackups.slice(0, 4).map((snap) => (
                  <div
                    key={snap.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-slate-800 tabular-nums dark:text-slate-200">
                        {formatDateTimeDisplay(snap.createdAt, lang)}
                      </div>
                      <div className="text-slate-500 tabular-nums dark:text-slate-400">
                        {snap.customerCount} customers · {snap.transactionCount} entries · Pending{' '}
                        {formatINR(snap.totalPending)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onRestoreData(snap.data.customers, snap.data.transactions);
                        notify(
                          'ok',
                          lang === 'hi'
                            ? 'स्नैपशॉट से डेटा रीस्टोर हो गया।'
                            : 'Restored from local snapshot.'
                        );
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-slate-700 dark:text-emerald-400 dark:hover:bg-slate-800 shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'रीस्टोर' : 'Restore'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Android Studio Source Code & Signed APK Package */}
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(lang, 'androidSourceTitle')}
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t(lang, 'androidSourceDesc')}
          </p>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <li>• Kotlin + Jetpack Compose Material 3 (Green & White + Dark Mode)</li>
            <li>• Room Database (CustomerEntity, TransactionEntity, KhataDao)</li>
            <li>• BiometricPrompt + SHA-256 PIN Lock + Hindi/English Strings</li>
            <li>• WhatsApp Intent, PdfDocument Statement, Excel CSV, Backup & Signing Config</li>
          </ul>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onDownloadAndroidZip}
              disabled={isExportingAndroid}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              {isExportingAndroid
                ? lang === 'hi'
                  ? 'तैयार हो रहा है...'
                  : 'Packaging...'
                : t(lang, 'downloadAndroidZip')}
            </button>
            <button
              type="button"
              onClick={onOpenAndroidStudioModal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800"
            >
              <Code2 className="h-4 w-4" />
              {t(lang, 'viewAndroidSource')}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
