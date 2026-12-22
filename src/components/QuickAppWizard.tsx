import React, { useState } from 'react';
import { X } from 'lucide-react';
import { APP_TEMPLATES, THEME_PALETTES } from '../data/templates';
import { AndroidProject, AppThemeColor } from '../types/android';

interface QuickAppWizardProps {
  agpVersion: string;
  lang: 'en' | 'hi';
  onClose: () => void;
  onCreate: (project: AndroidProject) => void;
}

export const QuickAppWizard: React.FC<QuickAppWizardProps> = ({
  agpVersion,
  lang,
  onClose,
  onCreate,
}) => {
  const [appName, setAppName] = useState('');
  const [templateId, setTemplateId] = useState(APP_TEMPLATES[0].id);
  const [themeColor, setThemeColor] = useState<AppThemeColor>('cobalt');
  const [includeBottomBar, setIncludeBottomBar] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tpl = APP_TEMPLATES.find((t) => t.id === templateId) ?? APP_TEMPLATES[0];
    const base = tpl.createProject(agpVersion);
    const trimmedName = appName.trim() || base.appName;
    const pkgSlug =
      trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 20) || 'myapp';

    onCreate({
      ...base,
      id: `proj_${Date.now()}`,
      appName: trimmedName,
      packageName: `com.droidforge.${pkgSlug}`,
      themeColor,
      showBottomBar: includeBottomBar,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {lang === 'hi' ? 'नया Android ऐप बनाएं' : 'Create Your Android App'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === 'hi'
                ? 'नाम और टाइप चुनें — पूरा Kotlin कोड और Gradle प्रोजेक्ट तुरंत तैयार होगा'
                : 'Choose a name and style to generate screens, Kotlin code, and Gradle files.'}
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {lang === 'hi' ? 'ऐप का नाम (App Name)' : 'App Name'}
            </label>
            <input
              type="text"
              required
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder={lang === 'hi' ? 'जैसे: मेरा खाता, टास्क ऐप' : 'e.g., Mera Khata, Daily Tasks'}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {lang === 'hi' ? 'ऐप की श्रेणी चुनें' : 'App Blueprint'}
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {APP_TEMPLATES.map((tpl) => {
                const selected = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50/70 text-blue-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-semibold">{tpl.name}</div>
                    <div className="text-[11px] text-slate-500">{tpl.category}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              {lang === 'hi' ? 'थीम रंग चुनें' : 'Primary Theme Color'}
            </label>
            <div className="flex items-center gap-2.5">
              {(Object.keys(THEME_PALETTES) as AppThemeColor[]).map((key) => {
                const pal = THEME_PALETTES[key];
                const active = themeColor === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setThemeColor(key)}
                    title={pal.label}
                    className={`h-7 w-7 rounded-full border transition-transform ${
                      active
                        ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 border-white'
                        : 'border-slate-200'
                    }`}
                    style={{ backgroundColor: pal.primary }}
                  />
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeBottomBar}
              onChange={(e) => setIncludeBottomBar(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span>
              {lang === 'hi'
                ? 'नीचे नेविगेशन बार शामिल करें (Bottom Navigation)'
                : 'Include Material 3 Bottom Navigation Bar'}
            </span>
          </label>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              {lang === 'hi' ? 'ऐप तैयार करें' : 'Build App'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
