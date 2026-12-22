import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import { buildRahulKhataAndroidZipBlob } from '../../android/rahulKhataAndroidProject';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Language } from '../../types/khata';
import { canShareFile, shareBlobFile } from '../../utils/downloadHelper';

interface DownloadHubModalProps {
  lang: Language;
  isExportingAndroid: boolean;
  onClose: () => void;
  onDownloadAndroidZip: () => void | Promise<void>;
  onOpenAndroidSource: () => void;
  onDownloadJsonBackup: () => void;
}

function getDefaultInstallUrl(): { url: string; isDevPreview: boolean } {
  if (typeof window === 'undefined') return { url: '', isDevPreview: false };
  const origin = window.location.origin;
  if (origin.includes('://ais-dev-')) {
    return {
      url: origin.replace('://ais-dev-', '://ais-pre-'),
      isDevPreview: true,
    };
  }
  return { url: origin, isDevPreview: false };
}

export function DownloadHubModal({
  lang,
  isExportingAndroid,
  onClose,
  onDownloadAndroidZip,
  onOpenAndroidSource,
  onDownloadJsonBackup,
}: DownloadHubModalProps) {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const initialInfo = useMemo(() => getDefaultInstallUrl(), []);
  const [customUrl, setCustomUrl] = useState(initialInfo.url);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isSharingZip, setIsSharingZip] = useState(false);

  const supportsZipShare = useMemo(
    () => canShareFile('RahulKhataBook_AndroidStudio.zip', 'application/zip'),
    []
  );

  const trimmedUrl = customUrl.trim();
  const isValidUrl = /^https?:\/\/.+/i.test(trimmedUrl);
  const activeUrl = isValidUrl ? trimmedUrl : initialInfo.url;
  const isPrivatePreviewUrl =
    activeUrl.includes('://ais-dev-') || activeUrl.includes('://ais-pre-');

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  useEffect(() => {
    if (!activeUrl) return;
    let cancelled = false;
    QRCode.toDataURL(activeUrl, {
      width: 160,
      margin: 1,
      color: { dark: '#064e3b', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [activeUrl]);

  const handleCopyUrl = async () => {
    if (!activeUrl) return;
    try {
      await navigator.clipboard.writeText(activeUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = activeUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 1800);
      } catch {
        // Ignore
      }
      document.body.removeChild(textarea);
    }
  };

  const handleZipClick = async () => {
    try {
      await onDownloadAndroidZip();
      showNotice(
        'ok',
        lang === 'hi'
          ? 'RahulKhataBook_AndroidStudio.zip डाउनलोड शुरू हो गया। यदि फ़ाइल न दिखे तो "Share / Save" या पब्लिश लिंक Chrome में खोलें।'
          : 'Started downloading RahulKhataBook_AndroidStudio.zip. If preview blocks it, use Share / Save or open the published URL in Chrome.'
      );
    } catch {
      showNotice(
        'err',
        lang === 'hi'
          ? 'ZIP फ़ाइल बनाने में त्रुटि आई। कृपया पुनः प्रयास करें।'
          : 'Could not generate the ZIP file. Please try again.'
      );
    }
  };

  const handleShareZip = async () => {
    setIsSharingZip(true);
    try {
      const blob = await buildRahulKhataAndroidZipBlob();
      const shared = await shareBlobFile(
        blob,
        'RahulKhataBook_AndroidStudio.zip',
        'Rahul Khata Book Android Studio Source'
      );
      if (shared) {
        showNotice(
          'ok',
          lang === 'hi' ? 'ZIP फ़ाइल सफलतापूर्वक शेयर हुई।' : 'ZIP file shared successfully.'
        );
      } else {
        await onDownloadAndroidZip();
        showNotice(
          'ok',
          lang === 'hi' ? 'ZIP डाउनलोड शुरू हो गया।' : 'ZIP download started.'
        );
      }
    } catch {
      showNotice(
        'err',
        lang === 'hi' ? 'फ़ाइल शेयर नहीं हो पाई।' : 'Could not share the ZIP file.'
      );
    } finally {
      setIsSharingZip(false);
    }
  };

  const handleJsonClick = () => {
    try {
      onDownloadJsonBackup();
      showNotice(
        'ok',
        lang === 'hi'
          ? 'खाता बैकअप (.json) डाउनलोड शुरू हो गया।'
          : 'Started downloading ledger backup (.json).'
      );
    } catch {
      showNotice(
        'err',
        lang === 'hi' ? 'बैकअप डाउनलोड नहीं हो पाया।' : 'Could not download backup file.'
      );
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${lang === 'hi' ? 'राहुल खाता बुक मोबाइल ऐप इंस्टॉल करें:' : 'Install Rahul Khata Book Mobile App:'} ${activeUrl}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="animate-modal-enter max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-6 shadow-xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'hi'
                ? 'मोबाइल में इंस्टॉल / डाउनलोड करें'
                : 'Install on Mobile / Download'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? 'सीधे फोन में इंस्टॉल करें या सोर्स / बैकअप फ़ाइल सेव करें'
                : 'Install on your phone or save source / backup files'}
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

        {feedback && (
          <div
            className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="mt-5 space-y-4">
          {isPrivatePreviewUrl && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                {lang === 'hi' ? (
                  <>
                    <strong>जरूरी:</strong> AI Studio प्रीव्यू के अंदर कई बार फ़ाइल डाउनलोड
                    या इंस्टॉल ब्लॉक हो जाता है। चैट में <strong>Publish</strong> बटन से लाइव
                    करें और नया लिंक Chrome में खोलें।
                  </>
                ) : (
                  <>
                    <strong>Note:</strong> Inside the AI Studio preview iframe, file
                    downloads and PWA install can be blocked. Click <strong>Publish</strong>{' '}
                    in chat and open the live URL directly in Chrome.
                  </>
                )}
              </div>
            </div>
          )}

          {/* Option 1: Install on Android Phone */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'hi'
                      ? '1. Android मोबाइल में इंस्टॉल करें'
                      : '1. Install on Android Phone'}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {isInstalled
                    ? lang === 'hi'
                      ? 'यह ऐप आपके फोन में पहले से इंस्टॉल है।'
                      : 'Already installed on your device.'
                    : lang === 'hi'
                    ? 'Chrome में पब्लिक लिंक खोलें → ⋮ दबाएं → "Install app" / "Add to Home screen" चुनें।'
                    : 'Open the public link in Chrome → tap ⋮ → "Install app" / "Add to Home screen".'}
                </p>

                <div className="mt-3">
                  <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {lang === 'hi'
                      ? 'पब्लिक / शेयर्ड ऐप लिंक (QR के लिए)'
                      : 'Public / Shared App URL (for QR)'}
                  </label>
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://..."
                    className="min-h-[38px] w-full rounded-xl border border-emerald-200 bg-white px-3 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-emerald-800 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {isInstallable && !isInstalled && (
                    <button
                      type="button"
                      onClick={install}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'अभी इंस्टॉल करें' : 'Install App Now'}
                    </button>
                  )}

                  <a
                    href={activeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'Chrome में खोलें' : 'Open in Chrome'}
                  </a>

                  <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'फोन पर भेजें' : 'Send to Phone'}
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {copiedUrl ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedUrl
                      ? lang === 'hi'
                        ? 'कॉपी हुआ'
                        : 'Copied'
                      : lang === 'hi'
                      ? 'लिंक कॉपी'
                      : 'Copy Link'}
                  </button>
                </div>
              </div>

              {qrDataUrl && (
                <div className="flex flex-col items-center shrink-0 rounded-xl border border-emerald-200 bg-white p-2 dark:border-emerald-900">
                  <img
                    src={qrDataUrl}
                    alt="Scan to open Rahul Khata Book on phone"
                    referrerPolicy="no-referrer"
                    className="h-28 w-28"
                  />
                  <span className="mt-1 text-[10px] font-medium text-slate-600">
                    {lang === 'hi' ? 'फोन से स्कैन करें' : 'Scan on Phone'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Option 2: Download Android Studio ZIP + Cloud APK */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-800">
                <Code2 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'hi'
                    ? '2. Android APK प्रोजेक्ट डाउनलोड (.ZIP)'
                    : '2. Android Studio & APK Builder (.ZIP)'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {lang === 'hi'
                    ? 'Kotlin + Jetpack Compose + Room कोड और GitHub Cloud APK बिल्ड वर्कफ़्लो शामिल है।'
                    : 'Includes Kotlin + Jetpack Compose + Room source plus GitHub Actions (.github/workflows/build-apk.yml) to build your .apk.'}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleZipClick}
                    disabled={isExportingAndroid}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {isExportingAndroid
                      ? lang === 'hi'
                        ? 'बन रहा है...'
                        : 'Packaging...'
                      : lang === 'hi'
                      ? 'Android सोर्स (.zip) डाउनलोड'
                      : 'Download .ZIP Source'}
                  </button>

                  {supportsZipShare && (
                    <button
                      type="button"
                      onClick={handleShareZip}
                      disabled={isSharingZip}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'शेयर / सेव करें' : 'Share / Save'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAndroidSource();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {lang === 'hi' ? 'कोड देखें' : 'Browse Code'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Option 3: Backup Data */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                {lang === 'hi' ? '3. खाता डेटा बैकअप (.JSON)' : '3. Download Ledger Backup (.JSON)'}
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? 'सभी ग्राहकों और लेन-देन का बैकअप सेव करें'
                  : 'Save all customers and transactions'}
              </div>
            </div>
            <button
              type="button"
              onClick={handleJsonClick}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              .JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
