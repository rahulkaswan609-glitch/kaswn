import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import { getRahulKhataAndroidProjectFiles } from '../../android/rahulKhataAndroidProject';
import { Language } from '../../types/khata';

interface AndroidSourceModalProps {
  lang: Language;
  onClose: () => void;
  onDownloadZip: () => void;
  isExporting: boolean;
}

export function AndroidSourceModal({
  lang,
  onClose,
  onDownloadZip,
  isExporting,
}: AndroidSourceModalProps) {
  const files = useMemo(() => getRahulKhataAndroidProjectFiles(), []);
  const [selectedPath, setSelectedPath] = useState(files[0].path);
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6">
      <div className="animate-modal-enter flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Rahul Khata Book — Kotlin + Jetpack Compose + Room Source
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? 'इस वेब कंटेनर में Android SDK नहीं है, इसलिए लाइव ऐप यहाँ PWA के रूप में चलता है और पूरा Android Studio सोर्स कोड + Signed APK स्क्रिप्ट यहाँ से डाउनलोड किया जा सकता है।'
                : 'This web runtime does not include Android SDK/Gradle binaries, so the full live app runs here as an installable PWA and the complete Android Studio Kotlin project + signed APK setup is ready below.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownloadZip}
              disabled={isExporting}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {isExporting ? 'Packaging...' : 'Download .ZIP'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Split Explorer + Code */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <aside className="max-h-48 shrink-0 overflow-y-auto border-b border-slate-200 bg-slate-50 p-3 md:max-h-none md:w-72 md:border-r md:border-b-0 dark:border-slate-800 dark:bg-slate-950">
            <div className="space-y-1">
              {files.map((file) => {
                const active = file.path === activeFile.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'bg-emerald-700 font-semibold text-white'
                        : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-80" />
                    <span className="truncate font-mono">{file.path}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="flex min-h-0 flex-1 flex-col bg-slate-950 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs">
              <span className="font-mono text-emerald-400">{activeFile.path}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
