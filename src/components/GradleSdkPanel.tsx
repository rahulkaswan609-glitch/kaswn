import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { AVAILABLE_PERMISSIONS } from '../data/templates';
import { AndroidProject } from '../types/android';

interface GradleSdkPanelProps {
  project: AndroidProject;
  attachedGradleRaw: string;
  onUpdateProject: (patch: Partial<AndroidProject>) => void;
}

export const GradleSdkPanel: React.FC<GradleSdkPanelProps> = ({
  project,
  attachedGradleRaw,
  onUpdateProject,
}) => {
  const [depQuery, setDepQuery] = useState('');

  const filteredDeps = project.dependencies.filter(
    (dep) =>
      dep.name.toLowerCase().includes(depQuery.toLowerCase()) ||
      dep.category.toLowerCase().includes(depQuery.toLowerCase()) ||
      dep.description.toLowerCase().includes(depQuery.toLowerCase())
  );

  const toggleDependency = (depId: string) => {
    const nextDeps = project.dependencies.map((d) =>
      d.id === depId && !d.required ? { ...d, enabled: !d.enabled } : d
    );
    onUpdateProject({ dependencies: nextDeps });
  };

  const togglePermission = (permId: string) => {
    const exists = project.permissions.includes(permId);
    const nextPerms = exists
      ? project.permissions.filter((p) => p !== permId)
      : [...project.permissions, permId];
    onUpdateProject({ permissions: nextPerms });
  };

  return (
    <div className="space-y-6">
      {/* Imported Root Gradle Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Imported Root Gradle Configuration
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Source: /assets/aistudio/build_c3c0cf04.gradle · Android Gradle Plugin {project.agpVersion}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            Gradle {project.gradleVersion}
          </span>
        </div>

        <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs text-slate-100">
          {attachedGradleRaw.trim()}
        </pre>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              AGP Version
            </label>
            <input
              type="text"
              value={project.agpVersion}
              onChange={(e) => onUpdateProject({ agpVersion: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Kotlin Version
            </label>
            <input
              type="text"
              value={project.kotlinVersion}
              onChange={(e) => onUpdateProject({ kotlinVersion: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              compileSdk
            </label>
            <select
              value={project.compileSdk}
              onChange={(e) =>
                onUpdateProject({ compileSdk: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs tabular-nums"
            >
              <option value={35}>35 (Android 15)</option>
              <option value={34}>34 (Android 14)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              minSdk
            </label>
            <select
              value={project.minSdk}
              onChange={(e) => onUpdateProject({ minSdk: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs tabular-nums"
            >
              <option value={24}>24 (Android 7.0)</option>
              <option value={26}>26 (Android 8.0)</option>
              <option value={28}>28 (Android 9.0)</option>
              <option value={30}>30 (Android 11)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              targetSdk
            </label>
            <select
              value={project.targetSdk}
              onChange={(e) =>
                onUpdateProject({ targetSdk: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs tabular-nums"
            >
              <option value={35}>35 (Android 15)</option>
              <option value={34}>34 (Android 14)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Version Name
            </label>
            <input
              type="text"
              value={project.versionName}
              onChange={(e) => onUpdateProject({ versionName: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs tabular-nums"
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Jetpack & Library Dependencies */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Gradle Dependencies (app/build.gradle)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {project.dependencies.filter((d) => d.enabled).length} of{' '}
                {project.dependencies.length} libraries enabled
              </p>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={depQuery}
                onChange={(e) => setDepQuery(e.target.value)}
                placeholder="Filter libraries..."
                className="rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-2 divide-y divide-slate-100">
            {filteredDeps.map((dep) => (
              <label
                key={dep.id}
                className={`flex items-start gap-3 py-3 ${
                  dep.required ? 'opacity-80 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <input
                  type="checkbox"
                  checked={dep.enabled}
                  disabled={dep.required}
                  onChange={() => toggleDependency(dep.id)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {dep.name}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {dep.category}
                      {dep.required ? ' · Core' : ''}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{dep.description}</p>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Manifest Permissions */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              AndroidManifest Permissions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {project.permissions.length} permissions declared
            </p>
          </div>

          <div className="mt-2 divide-y divide-slate-100">
            {AVAILABLE_PERMISSIONS.map((perm) => {
              const checked = project.permissions.includes(perm.id);
              return (
                <label
                  key={perm.id}
                  className="flex items-start gap-3 py-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePermission(perm.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-medium text-slate-900">
                      {perm.label}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {perm.description}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
