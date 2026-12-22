import { AndroidProject, AppThemeColor, GradleDependency } from '../types/android';

export const THEME_PALETTES: Record<
  AppThemeColor,
  {
    label: string;
    primary: string;
    onPrimary: string;
    primaryContainer: string;
    onPrimaryContainer: string;
    darkPrimary: string;
    darkOnPrimary: string;
    darkPrimaryContainer: string;
    darkOnPrimaryContainer: string;
  }
> = {
  cobalt: {
    label: 'Cobalt Blue',
    primary: '#1D4ED8',
    onPrimary: '#FFFFFF',
    primaryContainer: '#DBEAFE',
    onPrimaryContainer: '#1E3A8A',
    darkPrimary: '#93C5FD',
    darkOnPrimary: '#0F172A',
    darkPrimaryContainer: '#1E3A8A',
    darkOnPrimaryContainer: '#DBEAFE',
  },
  emerald: {
    label: 'Android Emerald',
    primary: '#15803D',
    onPrimary: '#FFFFFF',
    primaryContainer: '#DCFCE7',
    onPrimaryContainer: '#14532D',
    darkPrimary: '#86EFAC',
    darkOnPrimary: '#052E16',
    darkPrimaryContainer: '#14532D',
    darkOnPrimaryContainer: '#DCFCE7',
  },
  amber: {
    label: 'Warm Amber',
    primary: '#B45309',
    onPrimary: '#FFFFFF',
    primaryContainer: '#FEF3C7',
    onPrimaryContainer: '#78350F',
    darkPrimary: '#FCD34D',
    darkOnPrimary: '#451A03',
    darkPrimaryContainer: '#78350F',
    darkOnPrimaryContainer: '#FEF3C7',
  },
  rose: {
    label: 'Crimson Rose',
    primary: '#BE123C',
    onPrimary: '#FFFFFF',
    primaryContainer: '#FFE4E6',
    onPrimaryContainer: '#881337',
    darkPrimary: '#FDA4AF',
    darkOnPrimary: '#4C0519',
    darkPrimaryContainer: '#881337',
    darkOnPrimaryContainer: '#FFE4E6',
  },
  slate: {
    label: 'Graphite Slate',
    primary: '#334155',
    onPrimary: '#FFFFFF',
    primaryContainer: '#E2E8F0',
    onPrimaryContainer: '#0F172A',
    darkPrimary: '#CBD5E1',
    darkOnPrimary: '#0F172A',
    darkPrimaryContainer: '#334155',
    darkOnPrimaryContainer: '#F8FAFC',
  },
};

export const AVAILABLE_PERMISSIONS = [
  {
    id: 'android.permission.INTERNET',
    label: 'INTERNET',
    description: 'Allows network requests and REST API calls.',
  },
  {
    id: 'android.permission.CAMERA',
    label: 'CAMERA',
    description: 'Required to capture photos, scan QR codes, or stream video.',
  },
  {
    id: 'android.permission.ACCESS_FINE_LOCATION',
    label: 'ACCESS_FINE_LOCATION',
    description: 'Grants precise GPS coordinates for maps and local services.',
  },
  {
    id: 'android.permission.POST_NOTIFICATIONS',
    label: 'POST_NOTIFICATIONS',
    description: 'Required on Android 13+ to display push and local alerts.',
  },
  {
    id: 'android.permission.READ_MEDIA_IMAGES',
    label: 'READ_MEDIA_IMAGES',
    description: 'Lets users pick photos from the Android gallery.',
  },
  {
    id: 'android.permission.VIBRATE',
    label: 'VIBRATE',
    description: 'Enables haptic feedback and notification vibration patterns.',
  },
];

export const DEFAULT_DEPENDENCIES: GradleDependency[] = [
  {
    id: 'core-ktx',
    name: 'AndroidX Core KTX',
    notation: "implementation 'androidx.core:core-ktx:1.15.0'",
    category: 'Architecture',
    description: 'Kotlin extensions for core Android framework APIs.',
    enabled: true,
    required: true,
  },
  {
    id: 'compose-bom',
    name: 'Jetpack Compose BOM & Material 3',
    notation:
      "implementation platform('androidx.compose:compose-bom:2024.12.01')\n    implementation 'androidx.compose.ui:ui'\n    implementation 'androidx.compose.ui:ui-graphics'\n    implementation 'androidx.compose.ui:ui-tooling-preview'\n    implementation 'androidx.compose.material3:material3'\n    implementation 'androidx.activity:activity-compose:1.9.3'",
    category: 'UI & Compose',
    description: 'Declarative UI toolkit with Material Design 3 components.',
    enabled: true,
    required: true,
  },
  {
    id: 'compose-icons',
    name: 'Material Icons Extended',
    notation: "implementation 'androidx.compose.material:material-icons-extended'",
    category: 'UI & Compose',
    description: 'Full Material icon set for navigation bars and action rows.',
    enabled: true,
  },
  {
    id: 'navigation-compose',
    name: 'Navigation Compose',
    notation: "implementation 'androidx.navigation:navigation-compose:2.8.5'",
    category: 'Architecture',
    description: 'Type-safe multi-screen navigation and bottom bar routing.',
    enabled: true,
  },
  {
    id: 'lifecycle-viewmodel',
    name: 'Lifecycle ViewModel Compose',
    notation: "implementation 'androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7'",
    category: 'Architecture',
    description: 'State management across configuration changes.',
    enabled: true,
  },
  {
    id: 'room-runtime',
    name: 'Room Local Database',
    notation: "implementation 'androidx.room:room-ktx:2.6.1'",
    category: 'Persistence',
    description: 'SQLite object-mapping persistence layer with Coroutines.',
    enabled: false,
  },
  {
    id: 'datastore',
    name: 'Preferences DataStore',
    notation: "implementation 'androidx.datastore:datastore-preferences:1.1.1'",
    category: 'Persistence',
    description: 'Asynchronous key-value storage replacing SharedPreferences.',
    enabled: false,
  },
  {
    id: 'retrofit',
    name: 'Retrofit & Gson Converter',
    notation:
      "implementation 'com.squareup.retrofit2:retrofit:2.11.0'\n    implementation 'com.squareup.retrofit2:converter-gson:2.11.0'",
    category: 'Networking',
    description: 'Type-safe HTTP client for REST APIs and JSON serialization.',
    enabled: false,
  },
  {
    id: 'coil',
    name: 'Coil Compose Image Loader',
    notation: "implementation 'io.coil-kt.coil3:coil-compose:3.0.4'",
    category: 'Media',
    description: 'Fast, Kotlin-first asynchronous image loading for Compose.',
    enabled: false,
  },
  {
    id: 'workmanager',
    name: 'WorkManager KTX',
    notation: "implementation 'androidx.work:work-runtime-ktx:2.10.0'",
    category: 'Architecture',
    description: 'Guaranteed background sync and scheduled notifications.',
    enabled: false,
  },
];

export interface AppTemplate {
  id: string;
  name: string;
  category: string;
  summary: string;
  createProject: (agpVersion: string) => AndroidProject;
}

function cloneDeps(enableIds: string[] = []): GradleDependency[] {
  return DEFAULT_DEPENDENCIES.map((dep) => ({
    ...dep,
    enabled: dep.enabled || enableIds.includes(dep.id),
  }));
}

export const APP_TEMPLATES: AppTemplate[] = [
  {
    id: 'taskflow',
    name: 'TaskFlow',
    category: 'Productivity',
    summary: 'Daily task planner with interactive checklist, quick-add input, and habit reminders.',
    createProject: (agpVersion: string): AndroidProject => ({
      id: `proj_${Date.now()}`,
      appName: 'TaskFlow',
      packageName: 'com.droidforge.taskflow',
      agpVersion,
      kotlinVersion: '2.0.21',
      gradleVersion: '8.9',
      minSdk: 24,
      targetSdk: 35,
      compileSdk: 35,
      versionCode: 1,
      versionName: '1.0.0',
      themeColor: 'cobalt',
      previewDark: false,
      showBottomBar: true,
      showFab: true,
      fabLabel: 'New Task',
      permissions: ['android.permission.POST_NOTIFICATIONS', 'android.permission.VIBRATE'],
      dependencies: cloneDeps(['datastore']),
      updatedAt: new Date().toISOString(),
      screens: [
        {
          id: 'scr_today',
          name: 'Today',
          route: 'today',
          icon: 'home',
          blocks: [
            {
              id: 'blk_hero_1',
              type: 'hero',
              title: 'Focus on what matters',
              subtitle: 'Organize daily priorities, sprint checklists, and reminders offline.',
              buttonLabel: 'Review Sprint',
            },
            {
              id: 'blk_stats_1',
              type: 'stats',
              items: [
                { label: 'Completed', value: '14', delta: '+3 today' },
                { label: 'Focus Streak', value: '9 days', delta: 'Best: 12' },
              ],
            },
            {
              id: 'blk_form_1',
              type: 'quick_form',
              heading: 'Quick Add Task',
              placeholder: 'e.g., Ship APK release build',
              submitLabel: 'Add Task',
            },
            {
              id: 'blk_chk_1',
              type: 'checklist',
              heading: 'Priority Queue',
              items: [
                { id: 'c1', text: 'Verify build.gradle AGP 8.7.3 sync', checked: true },
                { id: 'c2', text: 'Test Material 3 dark theme contrast', checked: false },
                { id: 'c3', text: 'Generate signed release bundle', checked: false },
              ],
            },
          ],
        },
        {
          id: 'scr_projects',
          name: 'Projects',
          route: 'projects',
          icon: 'list',
          blocks: [
            {
              id: 'blk_grid_2',
              type: 'feature_grid',
              heading: 'Active Workspaces',
              tiles: [
                { id: 't1', title: 'Mobile Release', metric: '6 open' },
                { id: 't2', title: 'Design Polish', metric: '3 open' },
                { id: 't3', title: 'QA Checklist', metric: '12 checks' },
                { id: 't4', title: 'Play Store', metric: 'Ready' },
              ],
            },
          ],
        },
        {
          id: 'scr_settings',
          name: 'Settings',
          route: 'settings',
          icon: 'settings',
          blocks: [
            {
              id: 'blk_act_3',
              type: 'action_list',
              heading: 'App Preferences',
              rows: [
                {
                  id: 'r1',
                  title: 'Morning Digest',
                  subtitle: 'Notify daily at 08:30 AM',
                  hasSwitch: true,
                  enabled: true,
                },
                {
                  id: 'r2',
                  title: 'Haptic Completion',
                  subtitle: 'Vibrate when checking off tasks',
                  hasSwitch: true,
                  enabled: true,
                },
                {
                  id: 'r3',
                  title: 'Auto-Archive Done',
                  subtitle: 'Clear completed items every midnight',
                  hasSwitch: true,
                  enabled: false,
                },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    id: 'khatatrack',
    name: 'KhataTrack',
    category: 'Finance',
    summary: 'Clean daily expense ledger with cashflow KPIs, quick expense entry, and category breakdown.',
    createProject: (agpVersion: string): AndroidProject => ({
      id: `proj_${Date.now()}`,
      appName: 'KhataTrack',
      packageName: 'com.droidforge.khatatrack',
      agpVersion,
      kotlinVersion: '2.0.21',
      gradleVersion: '8.9',
      minSdk: 24,
      targetSdk: 35,
      compileSdk: 35,
      versionCode: 1,
      versionName: '1.0.0',
      themeColor: 'emerald',
      previewDark: false,
      showBottomBar: true,
      showFab: true,
      fabLabel: 'Add Entry',
      permissions: ['android.permission.INTERNET'],
      dependencies: cloneDeps(['room-runtime', 'datastore']),
      updatedAt: new Date().toISOString(),
      screens: [
        {
          id: 'scr_ledger',
          name: 'Ledger',
          route: 'ledger',
          icon: 'wallet',
          blocks: [
            {
              id: 'blk_stats_k1',
              type: 'stats',
              items: [
                { label: 'Monthly Spend', value: '₹18,450', delta: '-6% vs Nov' },
                { label: 'Remaining', value: '₹11,550', delta: 'Budget ₹30k' },
              ],
            },
            {
              id: 'blk_form_k1',
              type: 'quick_form',
              heading: 'Log Expense',
              placeholder: 'e.g., Groceries ₹480',
              submitLabel: 'Save Entry',
            },
            {
              id: 'blk_list_k1',
              type: 'action_list',
              heading: 'Recent Transactions',
              rows: [
                { id: 'k1', title: 'Metro Commute Pass', subtitle: 'Transport · ₹850', hasSwitch: false },
                { id: 'k2', title: 'Fresh Market Supplies', subtitle: 'Groceries · ₹1,240', hasSwitch: false },
                { id: 'k3', title: 'Fiber Broadband Bill', subtitle: 'Utilities · ₹999', hasSwitch: false },
              ],
            },
          ],
        },
        {
          id: 'scr_insights',
          name: 'Insights',
          route: 'insights',
          icon: 'activity',
          blocks: [
            {
              id: 'blk_grid_k2',
              type: 'feature_grid',
              heading: 'Category Totals',
              tiles: [
                { id: 'kt1', title: 'Groceries', metric: '₹6,420' },
                { id: 'kt2', title: 'Utilities', metric: '₹4,150' },
                { id: 'kt3', title: 'Travel', metric: '₹3,280' },
                { id: 'kt4', title: 'Dining', metric: '₹4,600' },
              ],
            },
          ],
        },
        {
          id: 'scr_prefs',
          name: 'Settings',
          route: 'settings',
          icon: 'settings',
          blocks: [
            {
              id: 'blk_act_k3',
              type: 'action_list',
              heading: 'Ledger Controls',
              rows: [
                { id: 'kr1', title: 'Weekly CSV Backup', subtitle: 'Save local ledger snapshot', hasSwitch: true, enabled: true },
                { id: 'kr2', title: 'Budget Alerts', subtitle: 'Warn at 80% monthly limit', hasSwitch: true, enabled: true },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    id: 'fitpulse',
    name: 'FitPulse',
    category: 'Health & Fitness',
    summary: 'Workout companion featuring daily step targets, training split checklist, and hydration alerts.',
    createProject: (agpVersion: string): AndroidProject => ({
      id: `proj_${Date.now()}`,
      appName: 'FitPulse',
      packageName: 'com.droidforge.fitpulse',
      agpVersion,
      kotlinVersion: '2.0.21',
      gradleVersion: '8.9',
      minSdk: 26,
      targetSdk: 35,
      compileSdk: 35,
      versionCode: 1,
      versionName: '1.0.0',
      themeColor: 'amber',
      previewDark: true,
      showBottomBar: true,
      showFab: true,
      fabLabel: 'Start Set',
      permissions: ['android.permission.POST_NOTIFICATIONS', 'android.permission.VIBRATE'],
      dependencies: cloneDeps(['room-runtime', 'workmanager']),
      updatedAt: new Date().toISOString(),
      screens: [
        {
          id: 'scr_fit_home',
          name: 'Activity',
          route: 'activity',
          icon: 'activity',
          blocks: [
            {
              id: 'blk_fit_hero',
              type: 'hero',
              title: 'Upper Body Strength',
              subtitle: '45 min structured session · 5 exercises queued for today.',
              buttonLabel: 'Begin Session',
            },
            {
              id: 'blk_fit_stats',
              type: 'stats',
              items: [
                { label: 'Active Steps', value: '7,840', delta: '78% goal' },
                { label: 'Calories', value: '420 kcal', delta: '+85 today' },
              ],
            },
            {
              id: 'blk_fit_chk',
              type: 'checklist',
              heading: 'Today’s Workout Sets',
              items: [
                { id: 'f1', text: 'Warm-up mobility · 8 min', checked: true },
                { id: 'f2', text: 'Incline Dumbbell Press · 4×10', checked: false },
                { id: 'f3', text: 'Pull-ups & Rows · 4×8', checked: false },
              ],
            },
          ],
        },
        {
          id: 'scr_fit_plans',
          name: 'Plans',
          route: 'plans',
          icon: 'list',
          blocks: [
            {
              id: 'blk_fit_grid',
              type: 'feature_grid',
              heading: 'Weekly Split',
              tiles: [
                { id: 'fg1', title: 'Push Day', metric: '45 min' },
                { id: 'fg2', title: 'Pull Day', metric: '50 min' },
                { id: 'fg3', title: 'Leg Power', metric: '55 min' },
                { id: 'fg4', title: 'Zone 2 Run', metric: '5.0 km' },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    id: 'shopkart',
    name: 'ShopKart',
    category: 'Commerce',
    summary: 'Mobile retail catalog app with featured drops, quick order lookup, and Coil image loading.',
    createProject: (agpVersion: string): AndroidProject => ({
      id: `proj_${Date.now()}`,
      appName: 'ShopKart',
      packageName: 'com.droidforge.shopkart',
      agpVersion,
      kotlinVersion: '2.0.21',
      gradleVersion: '8.9',
      minSdk: 24,
      targetSdk: 35,
      compileSdk: 35,
      versionCode: 1,
      versionName: '1.0.0',
      themeColor: 'rose',
      previewDark: false,
      showBottomBar: true,
      showFab: false,
      fabLabel: 'Cart',
      permissions: ['android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS'],
      dependencies: cloneDeps(['retrofit', 'coil']),
      updatedAt: new Date().toISOString(),
      screens: [
        {
          id: 'scr_shop_home',
          name: 'Store',
          route: 'store',
          icon: 'home',
          blocks: [
            {
              id: 'blk_shop_hero',
              type: 'hero',
              title: 'Winter Studio Drop',
              subtitle: 'Handcrafted ceramic deskware and mechanical accessories.',
              buttonLabel: 'Browse Catalog',
            },
            {
              id: 'blk_shop_grid',
              type: 'feature_grid',
              heading: 'Featured Items',
              tiles: [
                { id: 's1', title: 'Matte Desk Lamp', metric: '₹2,499' },
                { id: 's2', title: 'Keycap Set', metric: '₹1,899' },
                { id: 's3', title: 'Pour-Over Kettle', metric: '₹3,200' },
                { id: 's4', title: 'Wool Felt Pad', metric: '₹899' },
              ],
            },
          ],
        },
        {
          id: 'scr_shop_orders',
          name: 'Orders',
          route: 'orders',
          icon: 'list',
          blocks: [
            {
              id: 'blk_shop_list',
              type: 'action_list',
              heading: 'Order History',
              rows: [
                { id: 'o1', title: 'Order #SK-4821', subtitle: 'Dispatched · Arriving Friday', hasSwitch: false },
                { id: 'o2', title: 'Order #SK-4790', subtitle: 'Delivered · Dec 12', hasSwitch: false },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    id: 'blank',
    name: 'Blank Compose',
    category: 'Starter',
    summary: 'Minimal Jetpack Compose Material 3 project configured with your AGP 8.7.3 Gradle setup.',
    createProject: (agpVersion: string): AndroidProject => ({
      id: `proj_${Date.now()}`,
      appName: 'MyAndroidApp',
      packageName: 'com.example.myandroidapp',
      agpVersion,
      kotlinVersion: '2.0.21',
      gradleVersion: '8.9',
      minSdk: 24,
      targetSdk: 35,
      compileSdk: 35,
      versionCode: 1,
      versionName: '1.0.0',
      themeColor: 'slate',
      previewDark: false,
      showBottomBar: false,
      showFab: true,
      fabLabel: 'Action',
      permissions: ['android.permission.INTERNET'],
      dependencies: cloneDeps([]),
      updatedAt: new Date().toISOString(),
      screens: [
        {
          id: 'scr_main',
          name: 'Home',
          route: 'home',
          icon: 'home',
          blocks: [
            {
              id: 'blk_blank_hero',
              type: 'hero',
              title: 'Hello, Android',
              subtitle: 'Built on Android Gradle Plugin 8.7.3 and Jetpack Compose Material 3.',
              buttonLabel: 'Get Started',
            },
          ],
        },
      ],
    }),
  },
];
