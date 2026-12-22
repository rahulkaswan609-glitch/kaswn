import React, { useState } from 'react';
import {
  Activity,
  BatteryFull,
  Check,
  Home,
  ListChecks,
  Plus,
  Settings,
  Signal,
  Sun,
  Moon,
  Wallet,
  Wifi,
} from 'lucide-react';
import { THEME_PALETTES } from '../data/templates';
import {
  AndroidProject,
  AndroidScreen,
  ComponentBlock,
  ScreenIcon,
} from '../types/android';

interface AndroidPhonePreviewProps {
  project: AndroidProject;
  activeScreenId: string;
  selectedBlockId: string | null;
  onSelectScreen: (screenId: string) => void;
  onSelectBlock: (blockId: string) => void;
  onUpdateBlock: (screenId: string, updatedBlock: ComponentBlock) => void;
  onToggleDarkPreview: () => void;
}

function renderScreenIcon(icon: ScreenIcon, className: string) {
  switch (icon) {
    case 'home':
      return <Home className={className} />;
    case 'list':
      return <ListChecks className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'activity':
      return <Activity className={className} />;
    case 'settings':
      return <Settings className={className} />;
  }
}

export const AndroidPhonePreview: React.FC<AndroidPhonePreviewProps> = ({
  project,
  activeScreenId,
  selectedBlockId,
  onSelectScreen,
  onSelectBlock,
  onUpdateBlock,
  onToggleDarkPreview,
}) => {
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [formInputs, setFormInputs] = useState<Record<string, string>>({});
  const [submittedNotes, setSubmittedNotes] = useState<Record<string, string[]>>({});

  const palette = THEME_PALETTES[project.themeColor];
  const isDark = project.previewDark;
  const activeScreen: AndroidScreen =
    project.screens.find((s) => s.id === activeScreenId) ?? project.screens[0];

  const primary = isDark ? palette.darkPrimary : palette.primary;
  const onPrimary = isDark ? palette.darkOnPrimary : palette.onPrimary;
  const primaryContainer = isDark
    ? palette.darkPrimaryContainer
    : palette.primaryContainer;
  const onPrimaryContainer = isDark
    ? palette.darkOnPrimaryContainer
    : palette.onPrimaryContainer;

  const surfaceBg = isDark ? '#0F172A' : '#F8FAFC';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.08)';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#475569';

  const triggerSnackbar = (msg: string) => {
    setSnackbar(msg);
    window.setTimeout(() => {
      setSnackbar((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleToggleChecklist = (
    block: Extract<ComponentBlock, { type: 'checklist' }>,
    itemId: string
  ) => {
    const nextItems = block.items.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    onUpdateBlock(activeScreen.id, { ...block, items: nextItems });
  };

  const handleToggleRowSwitch = (
    block: Extract<ComponentBlock, { type: 'action_list' }>,
    rowId: string
  ) => {
    const nextRows = block.rows.map((row) =>
      row.id === rowId ? { ...row, enabled: !row.enabled } : row
    );
    onUpdateBlock(activeScreen.id, { ...block, rows: nextRows });
  };

  const handleFormSubmit = (
    block: Extract<ComponentBlock, { type: 'quick_form' }>
  ) => {
    const val = (formInputs[block.id] ?? '').trim();
    if (!val) {
      triggerSnackbar('Enter text before submitting');
      return;
    }
    setSubmittedNotes((prev) => ({
      ...prev,
      [block.id]: [val, ...(prev[block.id] ?? [])].slice(0, 4),
    }));
    setFormInputs((prev) => ({ ...prev, [block.id]: '' }));
    triggerSnackbar(`Saved: ${val}`);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Device Preview Controls */}
      <div className="mb-4 flex w-full max-w-[356px] items-center justify-between text-xs text-slate-500">
        <span className="font-medium text-slate-700">
          Pixel Preview · SDK {project.targetSdk}
        </span>
        <button
          type="button"
          onClick={onToggleDarkPreview}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          {isDark ? 'Light Theme' : 'Dark Theme'}
        </button>
      </div>

      {/* Android Device Chassis */}
      <div
        className="relative flex h-[690px] w-[356px] flex-col overflow-hidden rounded-[38px] border-[8px] border-slate-900 shadow-xl"
        style={{ backgroundColor: surfaceBg, color: textPrimary }}
      >
        {/* Android Status Bar */}
        <div
          className="flex items-center justify-between px-6 pt-3 pb-2 text-[11px] font-medium tabular-nums select-none"
          style={{ backgroundColor: surfaceBg, color: textPrimary }}
        >
          <span>9:41</span>
          <div className="h-4 w-4 rounded-full bg-slate-950" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <Signal className="h-3 w-3" />
            <Wifi className="h-3 w-3" />
            <BatteryFull className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Material 3 TopAppBar */}
        <div
          className="flex items-center justify-between px-5 py-3 border-b"
          style={{ borderColor: cardBorder }}
        >
          <div className="min-w-0">
            <div className="truncate text-[17px] font-semibold tracking-tight">
              {project.appName}
            </div>
            <div className="truncate text-[11px]" style={{ color: textMuted }}>
              {activeScreen?.name ?? 'Home'}
            </div>
          </div>
          <span
            className="text-[11px] font-mono tabular-nums"
            style={{ color: textMuted }}
          >
            v{project.versionName}
          </span>
        </div>

        {/* Scrollable Screen Canvas */}
        <div className="relative flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
          {activeScreen?.blocks.length === 0 && (
            <div
              className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-12 px-4 text-center"
              style={{ borderColor: cardBorder, color: textMuted }}
            >
              <p className="text-sm font-medium">Empty Screen</p>
              <p className="mt-1 text-xs">
                Add Compose components from the Studio Inspector on the right.
              </p>
            </div>
          )}

          {activeScreen?.blocks.map((block) => {
            const isSelected = block.id === selectedBlockId;
            return (
              <div
                key={block.id}
                onClick={() => onSelectBlock(block.id)}
                className="cursor-pointer rounded-2xl transition-all"
                style={{
                  outline: isSelected ? `2px solid ${primary}` : '2px solid transparent',
                  outlineOffset: '2px',
                }}
              >
                {block.type === 'hero' && (
                  <div
                    className="rounded-2xl p-4 border"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: cardBorder,
                    }}
                  >
                    <h4 className="text-base font-semibold leading-snug">
                      {block.title}
                    </h4>
                    <p
                      className="mt-1.5 text-xs leading-relaxed"
                      style={{ color: textMuted }}
                    >
                      {block.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerSnackbar(`${block.buttonLabel} opened`);
                      }}
                      className="mt-3.5 rounded-xl px-4 py-2 text-xs font-medium transition-opacity hover:opacity-90"
                      style={{ backgroundColor: primary, color: onPrimary }}
                    >
                      {block.buttonLabel}
                    </button>
                  </div>
                )}

                {block.type === 'stats' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {block.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border p-3.5"
                        style={{
                          backgroundColor: cardBg,
                          borderColor: cardBorder,
                        }}
                      >
                        <div className="text-[11px]" style={{ color: textMuted }}>
                          {item.label}
                        </div>
                        <div className="mt-1 text-lg font-bold tabular-nums">
                          {item.value}
                        </div>
                        {item.delta && (
                          <div
                            className="mt-0.5 text-[11px] font-medium tabular-nums"
                            style={{ color: primary }}
                          >
                            {item.delta}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {block.type === 'quick_form' && (
                  <div
                    className="rounded-2xl border p-3.5"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: cardBorder,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBlock(block.id);
                    }}
                  >
                    <div className="text-xs font-semibold">{block.heading}</div>
                    <div className="mt-2.5 flex flex-col gap-2">
                      <input
                        type="text"
                        value={formInputs[block.id] ?? ''}
                        onChange={(e) =>
                          setFormInputs((prev) => ({
                            ...prev,
                            [block.id]: e.target.value,
                          }))
                        }
                        placeholder={block.placeholder}
                        className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                        style={{
                          backgroundColor: surfaceBg,
                          borderColor: cardBorder,
                          color: textPrimary,
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleFormSubmit(block)}
                        className="w-full rounded-xl py-2 text-xs font-medium"
                        style={{ backgroundColor: primary, color: onPrimary }}
                      >
                        {block.submitLabel}
                      </button>
                    </div>
                    {(submittedNotes[block.id] ?? []).length > 0 && (
                      <div className="mt-2.5 space-y-1 border-t pt-2" style={{ borderColor: cardBorder }}>
                        {(submittedNotes[block.id] ?? []).map((entry, idx) => (
                          <div
                            key={idx}
                            className="text-[11px] truncate"
                            style={{ color: textMuted }}
                          >
                            • {entry}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {block.type === 'checklist' && (
                  <div
                    className="rounded-2xl border p-3.5"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: cardBorder,
                    }}
                  >
                    <div className="text-xs font-semibold mb-2">{block.heading}</div>
                    <div className="space-y-2">
                      {block.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleChecklist(block, item.id);
                          }}
                          className="flex w-full items-center gap-2.5 text-left text-xs"
                        >
                          <span
                            className="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors"
                            style={{
                              backgroundColor: item.checked ? primary : 'transparent',
                              borderColor: item.checked ? primary : textMuted,
                              color: onPrimary,
                            }}
                          >
                            {item.checked && <Check className="h-3 w-3" />}
                          </span>
                          <span
                            className={item.checked ? 'line-through opacity-60' : ''}
                          >
                            {item.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {block.type === 'action_list' && (
                  <div
                    className="rounded-2xl border p-3.5"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: cardBorder,
                    }}
                  >
                    <div className="text-xs font-semibold mb-2">{block.heading}</div>
                    <div className="divide-y" style={{ borderColor: cardBorder }}>
                      {block.rows.map((row) => (
                        <div
                          key={row.id}
                          className="flex items-center justify-between py-2.5 first:pt-1 last:pb-0 gap-2"
                          style={{ borderColor: cardBorder }}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium">
                              {row.title}
                            </div>
                            <div
                              className="truncate text-[11px]"
                              style={{ color: textMuted }}
                            >
                              {row.subtitle}
                            </div>
                          </div>
                          {row.hasSwitch ? (
                            <button
                              type="button"
                              aria-label={`Toggle ${row.title}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleRowSwitch(block, row.id);
                              }}
                              className="relative h-5 w-9 shrink-0 rounded-full transition-colors"
                              style={{
                                backgroundColor: row.enabled
                                  ? primary
                                  : isDark
                                  ? '#334155'
                                  : '#CBD5E1',
                              }}
                            >
                              <span
                                className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform"
                                style={{
                                  left: row.enabled ? '18px' : '2px',
                                }}
                              />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerSnackbar(row.title);
                              }}
                              className="shrink-0 text-[11px] font-medium"
                              style={{ color: primary }}
                            >
                              Open
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {block.type === 'feature_grid' && (
                  <div>
                    <div className="mb-2 text-xs font-semibold">{block.heading}</div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {block.tiles.map((tile) => (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerSnackbar(`${tile.title} · ${tile.metric}`);
                          }}
                          className="rounded-2xl border p-3 text-left transition-transform active:scale-[0.98]"
                          style={{
                            backgroundColor: cardBg,
                            borderColor: cardBorder,
                          }}
                        >
                          <div className="text-xs font-medium truncate">
                            {tile.title}
                          </div>
                          <div
                            className="mt-1 text-sm font-semibold tabular-nums"
                            style={{ color: primary }}
                          >
                            {tile.metric}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <div className="h-14" />
        </div>

        {/* Extended Floating Action Button */}
        {project.showFab && (
          <button
            type="button"
            onClick={() => triggerSnackbar(`${project.fabLabel} triggered`)}
            className="absolute right-4 flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-md transition-transform active:scale-95"
            style={{
              bottom: project.showBottomBar && project.screens.length > 1 ? '76px' : '22px',
              backgroundColor: primaryContainer,
              color: onPrimaryContainer,
            }}
          >
            <Plus className="h-4 w-4" />
            <span>{project.fabLabel}</span>
          </button>
        )}

        {/* Snackbar Toast */}
        {snackbar && (
          <div
            className="absolute left-4 right-4 z-20 rounded-xl px-3.5 py-2.5 text-xs font-medium shadow-lg"
            style={{
              bottom: project.showBottomBar && project.screens.length > 1 ? '76px' : '22px',
              backgroundColor: isDark ? '#F8FAFC' : '#0F172A',
              color: isDark ? '#0F172A' : '#F8FAFC',
            }}
          >
            {snackbar}
          </div>
        )}

        {/* Material 3 Bottom NavigationBar */}
        {project.showBottomBar && project.screens.length > 1 && (
          <div
            className="flex items-center justify-around border-t px-2 py-2"
            style={{ backgroundColor: cardBg, borderColor: cardBorder }}
          >
            {project.screens.slice(0, 4).map((screen) => {
              const active = screen.id === activeScreen.id;
              return (
                <button
                  key={screen.id}
                  type="button"
                  onClick={() => onSelectScreen(screen.id)}
                  className="flex flex-1 flex-col items-center gap-1 py-1"
                >
                  <span
                    className="flex h-7 w-12 items-center justify-center rounded-full transition-colors"
                    style={{
                      backgroundColor: active ? primaryContainer : 'transparent',
                      color: active ? onPrimaryContainer : textMuted,
                    }}
                  >
                    {renderScreenIcon(screen.icon, 'h-4 w-4')}
                  </span>
                  <span
                    className="max-w-[72px] truncate text-[10px] font-medium"
                    style={{ color: active ? textPrimary : textMuted }}
                  >
                    {screen.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Android Navigation Gesture Pill */}
        <div
          className="flex justify-center py-2"
          style={{
            backgroundColor:
              project.showBottomBar && project.screens.length > 1 ? cardBg : surfaceBg,
          }}
        >
          <div
            className="h-1 w-24 rounded-full opacity-30"
            style={{ backgroundColor: textPrimary }}
          />
        </div>
      </div>
    </div>
  );
};
