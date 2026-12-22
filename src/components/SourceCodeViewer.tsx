import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { GeneratedFile } from '../types/android';

interface SourceCodeViewerProps {
  files: GeneratedFile[];
  selectedFilePath: string;
  onSelectFile: (path: string) => void;
}

export const SourceCodeViewer: React.FC<SourceCodeViewerProps> = ({
  files,
  selectedFilePath,
  onSelectFile,
}) => {
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile = files.find((f) => f.path === selectedFilePath) ?? files[0];
  const lines = activeFile.content.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownloadSingleFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile.path.split('/').pop() ?? 'file.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* File List */}
      <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Generated Android Studio Files
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {files.length} files · synced with your screen design
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {files.map((file) => {
            const active = file.path === activeFile.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => onSelectFile(file.path)}
                className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors ${
                  active ? 'bg-blue-50/80 text-blue-900' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <FileCode2
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    active ? 'text-blue-700' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-medium">
                    {file.path}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-500">
                    {file.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Code Viewport */}
      <div className="lg:col-span-8 flex flex-col rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
          <div className="min-w-0">
            <div className="truncate font-mono text-xs font-semibold text-slate-100">
              {activeFile.path}
            </div>
            <div className="text-[11px] text-slate-400">
              {activeFile.language.toUpperCase()} · {lines.length} lines
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap"
            >
              {copiedPath === activeFile.path ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadSingleFile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Save File
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-6">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, index) => (
                <tr key={index} className="hover:bg-slate-900/60">
                  <td className="w-10 select-none pr-4 text-right text-slate-500 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
