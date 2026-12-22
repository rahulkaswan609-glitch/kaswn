export type AppThemeColor = 'cobalt' | 'emerald' | 'amber' | 'rose' | 'slate';

export type ScreenIcon = 'home' | 'list' | 'wallet' | 'activity' | 'settings';

export interface HeroBlock {
  id: string;
  type: 'hero';
  title: string;
  subtitle: string;
  buttonLabel: string;
}

export interface StatItem {
  label: string;
  value: string;
  delta?: string;
}

export interface StatsBlock {
  id: string;
  type: 'stats';
  items: StatItem[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface ChecklistBlock {
  id: string;
  type: 'checklist';
  heading: string;
  items: ChecklistItem[];
}

export interface QuickFormBlock {
  id: string;
  type: 'quick_form';
  heading: string;
  placeholder: string;
  submitLabel: string;
}

export interface ActionRowItem {
  id: string;
  title: string;
  subtitle: string;
  hasSwitch?: boolean;
  enabled?: boolean;
}

export interface ActionListBlock {
  id: string;
  type: 'action_list';
  heading: string;
  rows: ActionRowItem[];
}

export interface FeatureTile {
  id: string;
  title: string;
  metric: string;
}

export interface FeatureGridBlock {
  id: string;
  type: 'feature_grid';
  heading: string;
  tiles: FeatureTile[];
}

export type ComponentBlock =
  | HeroBlock
  | StatsBlock
  | ChecklistBlock
  | QuickFormBlock
  | ActionListBlock
  | FeatureGridBlock;

export interface AndroidScreen {
  id: string;
  name: string;
  route: string;
  icon: ScreenIcon;
  blocks: ComponentBlock[];
}

export interface GradleDependency {
  id: string;
  name: string;
  notation: string;
  category: 'UI & Compose' | 'Architecture' | 'Networking' | 'Persistence' | 'Media';
  description: string;
  enabled: boolean;
  required?: boolean;
}

export interface AndroidProject {
  id: string;
  appName: string;
  packageName: string;
  agpVersion: string;
  kotlinVersion: string;
  gradleVersion: string;
  minSdk: number;
  targetSdk: number;
  compileSdk: number;
  versionCode: number;
  versionName: string;
  themeColor: AppThemeColor;
  previewDark: boolean;
  showBottomBar: boolean;
  showFab: boolean;
  fabLabel: string;
  permissions: string[];
  dependencies: GradleDependency[];
  screens: AndroidScreen[];
  updatedAt: string;
}

export interface GeneratedFile {
  path: string;
  language: 'groovy' | 'kotlin' | 'xml' | 'properties';
  content: string;
  description: string;
}
