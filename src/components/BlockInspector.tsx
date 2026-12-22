import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
} from 'lucide-react';
import { THEME_PALETTES } from '../data/templates';
import {
  AndroidProject,
  AndroidScreen,
  AppThemeColor,
  ComponentBlock,
  ScreenIcon,
} from '../types/android';

interface BlockInspectorProps {
  project: AndroidProject;
  activeScreen: AndroidScreen;
  selectedBlockId: string | null;
  onUpdateProject: (patch: Partial<AndroidProject>) => void;
  onUpdateScreen: (screen: AndroidScreen) => void;
  onSelectBlock: (blockId: string | null) => void;
}

const BLOCK_TEMPLATES: Array<{
  type: ComponentBlock['type'];
  label: string;
  create: () => ComponentBlock;
}> = [
  {
    type: 'hero',
    label: 'Hero Card',
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'hero',
      title: 'Welcome Back',
      subtitle: 'Tap below to explore your new Android Compose feature.',
      buttonLabel: 'Explore',
    }),
  },
  {
    type: 'stats',
    label: 'KPI Row',
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'stats',
      items: [
        { label: 'Active Users', value: '1,240', delta: '+12%' },
        { label: 'Completion', value: '94%', delta: 'On track' },
      ],
    }),
  },
  {
    type: 'quick_form',
    label: 'Input Form',
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'quick_form',
      heading: 'Quick Entry',
      placeholder: 'Type something...',
      submitLabel: 'Save Item',
    }),
  },
  {
    type: 'checklist',
    label: 'Checklist',
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'checklist',
      heading: 'Action Items',
      items: [
        { id: `chk_${Date.now()}_1`, text: 'Review Gradle config', checked: true },
        { id: `chk_${Date.now()}_2`, text: 'Test on Android device', checked: false },
      ],
    }),
  },
  {
    type: 'action_list',
    label: 'Action List',
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'action_list',
      heading: 'Options',
      rows: [
        {
          id: `row_${Date.now()}_1`,
          title: 'Push Alerts',
          subtitle: 'Receive real-time updates',
          hasSwitch: true,
          enabled: true,
        },
        {
          id: `row_${Date.now()}_2`,
          title: 'Export Backup',
          subtitle: 'Download local data',
          hasSwitch: false,
        },
      ],
    }),
  },
  {
    type: 'feature_grid',
    label: '2x2 Grid',
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'feature_grid',
      heading: 'Quick Modules',
      tiles: [
        { id: `t_${Date.now()}_1`, title: 'Overview', metric: '4 items' },
        { id: `t_${Date.now()}_2`, title: 'Reports', metric: 'Updated' },
      ],
    }),
  },
];

const BLOCK_TYPE_NAMES: Record<ComponentBlock['type'], string> = {
  hero: 'Hero Card',
  stats: 'Metric Row',
  quick_form: 'Input Form',
  checklist: 'Checklist',
  action_list: 'Action List',
  feature_grid: 'Feature Grid',
};

export const BlockInspector: React.FC<BlockInspectorProps> = ({
  project,
  activeScreen,
  selectedBlockId,
  onUpdateProject,
  onUpdateScreen,
  onSelectBlock,
}) => {
  const handleAddBlock = (creator: () => ComponentBlock) => {
    const newBlock = creator();
    onUpdateScreen({
      ...activeScreen,
      blocks: [...activeScreen.blocks, newBlock],
    });
    onSelectBlock(newBlock.id);
  };

  const handleMoveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= activeScreen.blocks.length) return;
    const next = [...activeScreen.blocks];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    onUpdateScreen({ ...activeScreen, blocks: next });
  };

  const handleRemoveBlock = (blockId: string) => {
    onUpdateScreen({
      ...activeScreen,
      blocks: activeScreen.blocks.filter((b) => b.id !== blockId),
    });
    if (selectedBlockId === blockId) {
      onSelectBlock(null);
    }
  };

  const handleUpdateBlock = (updated: ComponentBlock) => {
    onUpdateScreen({
      ...activeScreen,
      blocks: activeScreen.blocks.map((b) => (b.id === updated.id ? updated : b)),
    });
  };

  const selectedBlock = activeScreen.blocks.find((b) => b.id === selectedBlockId) ?? null;

  return (
    <div className="space-y-6">
      {/* App Identity & Material 3 Theme */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            App Identity & Material 3 Theme
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            AGP {project.agpVersion}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              App Name
            </label>
            <input
              type="text"
              value={project.appName}
              onChange={(e) => onUpdateProject({ appName: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Application ID (Package)
            </label>
            <input
              type="text"
              value={project.packageName}
              onChange={(e) => onUpdateProject({ packageName: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Seed Colors & Chrome Toggles */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div>
            <div className="text-xs font-medium text-slate-600 mb-2">
              Theme Seed Color
            </div>
            <div className="flex items-center gap-2">
              {(Object.keys(THEME_PALETTES) as AppThemeColor[]).map((key) => {
                const pal = THEME_PALETTES[key];
                const active = project.themeColor === key;
                return (
                  <button
                    key={key}
                    type="button"
                    title={pal.label}
                    onClick={() => onUpdateProject({ themeColor: key })}
                    className={`h-7 w-7 rounded-full border transition-transform ${
                      active
                        ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 border-white'
                        : 'border-slate-200 hover:scale-105'
                    }`}
                    style={{ backgroundColor: pal.primary }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={project.showBottomBar}
                onChange={(e) => onUpdateProject({ showBottomBar: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>Bottom Navigation</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={project.showFab}
                onChange={(e) => onUpdateProject({ showFab: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>Floating Button</span>
            </label>
          </div>
        </div>

        {project.showFab && (
          <div className="mt-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Floating Action Button Label
            </label>
            <input
              type="text"
              value={project.fabLabel}
              onChange={(e) => onUpdateProject({ fabLabel: e.target.value })}
              className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        )}
      </section>

      {/* Active Screen Builder */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Screen Layout · {activeScreen.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Add Compose blocks below or click any block on the phone to edit it.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={activeScreen.name}
              onChange={(e) =>
                onUpdateScreen({
                  ...activeScreen,
                  name: e.target.value,
                  route: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '') || 'screen',
                })
              }
              aria-label="Screen Name"
              className="w-28 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            />
            <select
              value={activeScreen.icon}
              onChange={(e) =>
                onUpdateScreen({
                  ...activeScreen,
                  icon: e.target.value as ScreenIcon,
                })
              }
              aria-label="Screen Tab Icon"
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="home">Home Icon</option>
              <option value="list">List Icon</option>
              <option value="wallet">Wallet Icon</option>
              <option value="activity">Activity Icon</option>
              <option value="settings">Settings Icon</option>
            </select>
          </div>
        </div>

        {/* Add Compose Block Palette */}
        <div className="mt-4">
          <div className="text-xs font-medium text-slate-600 mb-2">
            Add Compose Component
          </div>
          <div className="flex flex-wrap gap-2">
            {BLOCK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.type}
                type="button"
                onClick={() => handleAddBlock(tpl.create)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Block Order List */}
        <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
          {activeScreen.blocks.map((block, index) => {
            const isSelected = block.id === selectedBlockId;
            return (
              <div
                key={block.id}
                onClick={() => onSelectBlock(block.id)}
                className={`flex items-center justify-between py-2.5 px-2 cursor-pointer transition-colors ${
                  isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800">
                    {BLOCK_TYPE_NAMES[block.type]}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {block.type === 'hero' && block.title}
                    {block.type === 'stats' &&
                      block.items.map((i) => i.label).join(' · ')}
                    {block.type === 'quick_form' && block.heading}
                    {block.type === 'checklist' &&
                      `${block.heading} · ${block.items.length} items`}
                    {block.type === 'action_list' &&
                      `${block.heading} · ${block.rows.length} rows`}
                    {block.type === 'feature_grid' &&
                      `${block.heading} · ${block.tiles.length} tiles`}
                  </div>
                </div>
                <div
                  className="flex items-center gap-1 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMoveBlock(index, -1)}
                    aria-label="Move block up"
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === activeScreen.blocks.length - 1}
                    onClick={() => handleMoveBlock(index, 1)}
                    aria-label="Move block down"
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveBlock(block.id)}
                    aria-label="Remove block"
                    className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Selected Block Property Editor */}
      {selectedBlock && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
            Edit {BLOCK_TYPE_NAMES[selectedBlock.type]}
          </h3>

          <div className="mt-4 space-y-3">
            {selectedBlock.type === 'hero' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={selectedBlock.title}
                    onChange={(e) =>
                      handleUpdateBlock({ ...selectedBlock, title: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={selectedBlock.subtitle}
                    onChange={(e) =>
                      handleUpdateBlock({ ...selectedBlock, subtitle: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={selectedBlock.buttonLabel}
                    onChange={(e) =>
                      handleUpdateBlock({
                        ...selectedBlock,
                        buttonLabel: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            {selectedBlock.type === 'stats' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedBlock.items.map((item, idx) => (
                  <div key={idx} className="space-y-2 border border-slate-100 rounded-lg p-3">
                    <input
                      type="text"
                      value={item.label}
                      placeholder="Label"
                      onChange={(e) => {
                        const next = selectedBlock.items.map((it, i) =>
                          i === idx ? { ...it, label: e.target.value } : it
                        );
                        handleUpdateBlock({ ...selectedBlock, items: next });
                      }}
                      className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={item.value}
                      placeholder="Value"
                      onChange={(e) => {
                        const next = selectedBlock.items.map((it, i) =>
                          i === idx ? { ...it, value: e.target.value } : it
                        );
                        handleUpdateBlock({ ...selectedBlock, items: next });
                      }}
                      className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                    />
                    <input
                      type="text"
                      value={item.delta ?? ''}
                      placeholder="Delta note"
                      onChange={(e) => {
                        const next = selectedBlock.items.map((it, i) =>
                          i === idx ? { ...it, delta: e.target.value } : it
                        );
                        handleUpdateBlock({ ...selectedBlock, items: next });
                      }}
                      className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}

            {selectedBlock.type === 'quick_form' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={selectedBlock.heading}
                    onChange={(e) =>
                      handleUpdateBlock({ ...selectedBlock, heading: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Input Placeholder
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.placeholder}
                      onChange={(e) =>
                        handleUpdateBlock({
                          ...selectedBlock,
                          placeholder: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Submit Button
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.submitLabel}
                      onChange={(e) =>
                        handleUpdateBlock({
                          ...selectedBlock,
                          submitLabel: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            {selectedBlock.type === 'checklist' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={selectedBlock.heading}
                    onChange={(e) =>
                      handleUpdateBlock({ ...selectedBlock, heading: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  {selectedBlock.items.map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => {
                          const next = selectedBlock.items.map((it, i) =>
                            i === idx ? { ...it, text: e.target.value } : it
                          );
                          handleUpdateBlock({ ...selectedBlock, items: next });
                        }}
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = selectedBlock.items.filter((_, i) => i !== idx);
                          handleUpdateBlock({ ...selectedBlock, items: next });
                        }}
                        className="rounded p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateBlock({
                        ...selectedBlock,
                        items: [
                          ...selectedBlock.items,
                          {
                            id: `chk_${Date.now()}`,
                            text: 'New checklist item',
                            checked: false,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Checklist Row
                  </button>
                </div>
              </>
            )}

            {selectedBlock.type === 'action_list' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={selectedBlock.heading}
                    onChange={(e) =>
                      handleUpdateBlock({ ...selectedBlock, heading: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-2.5">
                  {selectedBlock.rows.map((row, idx) => (
                    <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={row.title}
                        placeholder="Title"
                        onChange={(e) => {
                          const next = selectedBlock.rows.map((r, i) =>
                            i === idx ? { ...r, title: e.target.value } : r
                          );
                          handleUpdateBlock({ ...selectedBlock, rows: next });
                        }}
                        className="col-span-5 rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={row.subtitle}
                        placeholder="Subtitle"
                        onChange={(e) => {
                          const next = selectedBlock.rows.map((r, i) =>
                            i === idx ? { ...r, subtitle: e.target.value } : r
                          );
                          handleUpdateBlock({ ...selectedBlock, rows: next });
                        }}
                        className="col-span-5 rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                      <label className="col-span-1 flex justify-center" title="Toggle switch">
                        <input
                          type="checkbox"
                          checked={Boolean(row.hasSwitch)}
                          onChange={(e) => {
                            const next = selectedBlock.rows.map((r, i) =>
                              i === idx ? { ...r, hasSwitch: e.target.checked } : r
                            );
                            handleUpdateBlock({ ...selectedBlock, rows: next });
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = selectedBlock.rows.filter((_, i) => i !== idx);
                          handleUpdateBlock({ ...selectedBlock, rows: next });
                        }}
                        className="col-span-1 flex justify-center text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateBlock({
                        ...selectedBlock,
                        rows: [
                          ...selectedBlock.rows,
                          {
                            id: `row_${Date.now()}`,
                            title: 'New Action',
                            subtitle: 'Configure behavior',
                            hasSwitch: false,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Row
                  </button>
                </div>
              </>
            )}

            {selectedBlock.type === 'feature_grid' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Grid Heading
                  </label>
                  <input
                    type="text"
                    value={selectedBlock.heading}
                    onChange={(e) =>
                      handleUpdateBlock({ ...selectedBlock, heading: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedBlock.tiles.map((tile, idx) => (
                    <div key={tile.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={tile.title}
                        onChange={(e) => {
                          const next = selectedBlock.tiles.map((t, i) =>
                            i === idx ? { ...t, title: e.target.value } : t
                          );
                          handleUpdateBlock({ ...selectedBlock, tiles: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={tile.metric}
                        onChange={(e) => {
                          const next = selectedBlock.tiles.map((t, i) =>
                            i === idx ? { ...t, metric: e.target.value } : t
                          );
                          handleUpdateBlock({ ...selectedBlock, tiles: next });
                        }}
                        className="w-24 rounded border border-slate-200 px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
