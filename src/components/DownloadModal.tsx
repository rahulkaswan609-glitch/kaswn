import React, { useState } from 'react';
import { Check, Download, FileArchive, Smartphone, X } from 'lucide-react';
import { AndroidProject } from '../types/android';

interface DownloadModalProps {
  project: AndroidProject;
  lang: 'en' | 'hi';
  onClose: () => void;
  onDownloadZip: () => Promise<void>;
  onDownloadHtml: () => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  project,
  lang,
  onClose,
  onDownloadZip,
  onDownloadHtml,
}) => {
  const [zipDone, setZipDone] = useState(false);
  const [htmlDone, setHtmlDone] = useState(false);
  const [loadingZip, setLoadingZip] = useState(false);

  const handleZip = async () => {
    setLoadingZip(true);
    try {
      await onDownloadZip();
      setZipDone(true);
    } finally {
      setLoadingZip(false);
    }
  };

  const handleHtml = () => {
    onDownloadHtml();
    setHtmlDone(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {lang === 'hi'
                ? `${project.appName} डाउनलोड करें`
                : `Download ${project.appName}`}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {project.packageName} · AGP {project.agpVersion} · SDK {project.targetSdk}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Option 1: Android Studio ZIP */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <FileArchive className="h-4 w-4 text-blue-700" />
                <span>
                  {lang === 'hi'
                    ? 'Android Studio प्रोजेक्ट (.zip)'
                    : 'Android Studio Project (.zip)'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {lang === 'hi'
                  ? 'पूरा Kotlin + Jetpack Compose + Gradle 8.7.3 सोर्स कोड। Android Studio में खोलकर तुरंत APK बनाएं।'
                  : 'Complete Kotlin, Jetpack Compose, AndroidManifest.xml, and Gradle 8.7.3 files ready to build an APK.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleZip}
              disabled={loadingZip}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
              {zipDone ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'ZIP डाउनलोड हो गया' : 'ZIP Downloaded'}
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  {loadingZip
                    ? lang === 'hi'
                      ? 'तैयार हो रहा है...'
                      : 'Packaging...'
                    : lang === 'hi'
                    ? 'ZIP डाउनलोड करें'
                    : 'Download .zip'}
                </>
              )}
            </button>
          </div>

          {/* Option 2: Instant Mobile HTML App */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Smartphone className="h-4 w-4 text-emerald-700" />
                <span>
                  {lang === 'hi'
                    ? 'मोबाइल वेब ऐप (.html)'
                    : 'Instant Mobile App (.html)'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {lang === 'hi'
                  ? 'एक सिंगल ऑफलाइन फाइल जिसे आप सीधे अपने फोन या ब्राउज़र में अभी चला सकते हैं।'
                  : 'Single offline file you can open right now on your phone or desktop browser with live screens.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleHtml}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
            >
              {htmlDone ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  {lang === 'hi' ? 'ऐप डाउनलोड हो गया' : 'App Downloaded'}
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'मोबाइल फाइल डाउनलोड करें' : 'Download .html'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* APK Build Guide */}
        <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
          <div className="font-semibold text-slate-800 mb-1.5">
            {lang === 'hi'
              ? 'ZIP से APK बनाने के 3 आसान स्टेप:'
              : '3 Steps to Build Your APK from the ZIP:'}
          </div>
          <ol className="list-decimal list-inside space-y-1">
            <li>
              {lang === 'hi'
                ? 'डाउनलोड की गई .zip फाइल को Extract (Unzip) करें।'
                : 'Unzip the downloaded Android Studio project folder.'}
            </li>
            <li>
              {lang === 'hi'
                ? 'Android Studio में Open करें — Gradle 8.7.3 अपने आप सिंक हो जाएगा।'
                : 'Open the folder in Android Studio (Gradle 8.7.3 syncs automatically).'}
            </li>
            <li>
              {lang === 'hi'
                ? 'ऊपर मेन्यू से Build > Build APK(s) चुनें या फोन पर Run करें।'
                : 'Click Build > Build Bundle(s) / APK(s) > Build APK(s) or Run on your device.'}
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};
