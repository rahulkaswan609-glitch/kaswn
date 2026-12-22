import React from 'react';
import { ArrowRight } from 'lucide-react';
import { APP_TEMPLATES, AppTemplate } from '../data/templates';

interface TemplatesGalleryProps {
  agpVersion: string;
  onUseTemplate: (template: AppTemplate) => void;
}

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  agpVersion,
  onUseTemplate,
}) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Starter Android App Blueprints
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Launch a ready-to-export Jetpack Compose Material 3 app configured for AGP{' '}
          <span className="font-mono tabular-nums">{agpVersion}</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {APP_TEMPLATES.map((tpl) => {
          const preview = tpl.createProject(agpVersion);
          return (
            <article
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
            >
              <div>
                <div className="text-xs text-slate-500">
                  {tpl.category} · {preview.screens.length}{' '}
                  {preview.screens.length === 1 ? 'screen' : 'screens'}
                </div>
                <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                  {tpl.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {tpl.summary}
                </p>
                <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-mono text-slate-500">
                  {preview.packageName}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUseTemplate(tpl)}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                Use Blueprint
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
