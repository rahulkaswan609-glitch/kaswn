import JSZip from 'jszip';
import { THEME_PALETTES } from '../data/templates';
import {
  AndroidProject,
  AndroidScreen,
  ComponentBlock,
  GeneratedFile,
} from '../types/android';

export function parseAgpVersionFromGradle(gradleContent: string): string {
  const match = gradleContent.match(
    /id\s+['"]com\.android\.application['"]\s+version\s+['"]([^'"]+)['"]/
  );
  return match?.[1] ?? '8.7.3';
}

function sanitizeIdentifier(value: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9]/g, '');
  return cleaned.length > 0 ? cleaned : 'AppScreen';
}

function escapeKotlinString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function hexToComposeColor(hex: string): string {
  const clean = hex.replace('#', '').toUpperCase();
  return `Color(0xFF${clean})`;
}

export function generateRootBuildGradle(
  project: AndroidProject,
  attachedRootGradle?: string
): string {
  const basePluginLine = `    id 'com.android.application' version '${project.agpVersion}' apply false`;
  if (attachedRootGradle && attachedRootGradle.includes('com.android.application')) {
    const updatedBase = attachedRootGradle.replace(
      /id\s+['"]com\.android\.application['"]\s+version\s+['"][^'"]+['"]\s+apply\s+false/,
      basePluginLine.trim()
    );
    if (!updatedBase.includes('org.jetbrains.kotlin.android')) {
      return updatedBase.replace(
        /plugins\s*\{/,
        `// Derived from attached build.gradle\nplugins {\n    id 'org.jetbrains.kotlin.android' version '${project.kotlinVersion}' apply false\n    id 'org.jetbrains.kotlin.plugin.compose' version '${project.kotlinVersion}' apply false`
      );
    }
    return updatedBase;
  }

  return `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
${basePluginLine}
    id 'org.jetbrains.kotlin.android' version '${project.kotlinVersion}' apply false
    id 'org.jetbrains.kotlin.plugin.compose' version '${project.kotlinVersion}' apply false
}
`;
}

export function generateSettingsGradle(project: AndroidProject): string {
  const safeName = project.appName.replace(/[^a-zA-Z0-9_-]/g, '') || 'AndroidApp';
  return `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${safeName}"
include ':app'
`;
}

export function generateAppBuildGradle(project: AndroidProject): string {
  const enabledDeps = project.dependencies
    .filter((d) => d.enabled)
    .map((d) => `    // ${d.name}\n    ${d.notation}`)
    .join('\n\n');

  return `plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
    id 'org.jetbrains.kotlin.plugin.compose'
}

android {
    namespace '${project.packageName}'
    compileSdk ${project.compileSdk}

    defaultConfig {
        applicationId "${project.packageName}"
        minSdk ${project.minSdk}
        targetSdk ${project.targetSdk}
        versionCode ${project.versionCode}
        versionName "${project.versionName}"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = '17'
    }

    buildFeatures {
        compose true
    }
}

dependencies {
${enabledDeps}

    debugImplementation 'androidx.compose.ui:ui-tooling'
    testImplementation 'junit:junit:4.13.2'
}
`;
}

export function generateManifestXml(project: AndroidProject): string {
  const permissionTags = project.permissions
    .map((perm) => `    <uses-permission android:name="${perm}" />`)
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

${permissionTags ? permissionTags + '\n' : ''}    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@android:style/Theme.Material.Light.NoActionBar">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>
`;
}

export function generateStringsXml(project: AndroidProject): string {
  const escaped = project.appName
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<resources>
    <string name="app_name">${escaped}</string>
</resources>
`;
}

export function generateThemeKt(project: AndroidProject): string {
  const palette = THEME_PALETTES[project.themeColor];
  return `package ${project.packageName}.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColorScheme = lightColorScheme(
    primary = ${hexToComposeColor(palette.primary)},
    onPrimary = ${hexToComposeColor(palette.onPrimary)},
    primaryContainer = ${hexToComposeColor(palette.primaryContainer)},
    onPrimaryContainer = ${hexToComposeColor(palette.onPrimaryContainer)},
    background = Color(0xFFF8FAFC),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF0F172A)
)

private val DarkColorScheme = darkColorScheme(
    primary = ${hexToComposeColor(palette.darkPrimary)},
    onPrimary = ${hexToComposeColor(palette.darkOnPrimary)},
    primaryContainer = ${hexToComposeColor(palette.darkPrimaryContainer)},
    onPrimaryContainer = ${hexToComposeColor(palette.darkOnPrimaryContainer)},
    background = Color(0xFF0F172A),
    surface = Color(0xFF1E293B),
    onSurface = Color(0xFFF8FAFC)
)

@Composable
fun AppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
`;
}

function renderBlockKotlin(block: ComponentBlock): string {
  switch (block.type) {
    case 'hero':
      return `            ElevatedCard(
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        text = "${escapeKotlinString(block.title)}",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "${escapeKotlinString(block.subtitle)}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(modifier = Modifier.height(14.dp))
                    Button(onClick = { onActionMessage("${escapeKotlinString(block.buttonLabel)} tapped") }) {
                        Text("${escapeKotlinString(block.buttonLabel)}")
                    }
                }
            }`;

    case 'stats':
      return `            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
${block.items
  .map(
    (item) => `                OutlinedCard(modifier = Modifier.weight(1f)) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = "${escapeKotlinString(item.label)}",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "${escapeKotlinString(item.value)}",
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }`
  )
  .join('\n')}
            }`;

    case 'quick_form':
      return `            var inputText_${sanitizeIdentifier(block.id)} by remember { mutableStateOf("") }
            OutlinedCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "${escapeKotlinString(block.heading)}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Medium
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    OutlinedTextField(
                        value = inputText_${sanitizeIdentifier(block.id)},
                        onValueChange = { inputText_${sanitizeIdentifier(block.id)} = it },
                        placeholder = { Text("${escapeKotlinString(block.placeholder)}") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Button(
                        onClick = {
                            if (inputText_${sanitizeIdentifier(block.id)}.isNotBlank()) {
                                onActionMessage("Saved: " + inputText_${sanitizeIdentifier(block.id)})
                                inputText_${sanitizeIdentifier(block.id)} = ""
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("${escapeKotlinString(block.submitLabel)}")
                    }
                }
            }`;

    case 'checklist':
      return `            OutlinedCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "${escapeKotlinString(block.heading)}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Medium
                    )
                    Spacer(modifier = Modifier.height(8.dp))
${block.items
  .map(
    (item, idx) => `                    var checked_${sanitizeIdentifier(block.id)}_${idx} by remember { mutableStateOf(${item.checked}) }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Checkbox(
                            checked = checked_${sanitizeIdentifier(block.id)}_${idx},
                            onCheckedChange = { checked_${sanitizeIdentifier(block.id)}_${idx} = it }
                        )
                        Text(
                            text = "${escapeKotlinString(item.text)}",
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }`
  )
  .join('\n')}
                }
            }`;

    case 'action_list':
      return `            OutlinedCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "${escapeKotlinString(block.heading)}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Medium
                    )
                    Spacer(modifier = Modifier.height(8.dp))
${block.rows
  .map(
    (row, idx) => `                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "${escapeKotlinString(row.title)}",
                                style = MaterialTheme.typography.bodyLarge,
                                fontWeight = FontWeight.Medium
                            )
                            Text(
                                text = "${escapeKotlinString(row.subtitle)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        ${
                          row.hasSwitch
                            ? `var enabled_${sanitizeIdentifier(block.id)}_${idx} by remember { mutableStateOf(${Boolean(row.enabled)}) }
                        Switch(
                            checked = enabled_${sanitizeIdentifier(block.id)}_${idx},
                            onCheckedChange = { enabled_${sanitizeIdentifier(block.id)}_${idx} = it }
                        )`
                            : `TextButton(onClick = { onActionMessage("${escapeKotlinString(row.title)}") }) {
                            Text("Open")
                        }`
                        }
                    }`
  )
  .join('\n')}
                }
            }`;

    case 'feature_grid':
      return `            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "${escapeKotlinString(block.heading)}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Medium
                )
${Array.from({ length: Math.ceil(block.tiles.length / 2) })
  .map((_, pairIndex) => {
    const pair = block.tiles.slice(pairIndex * 2, pairIndex * 2 + 2);
    return `                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
${pair
  .map(
    (tile) => `                    ElevatedCard(
                        onClick = { onActionMessage("${escapeKotlinString(tile.title)}") },
                        modifier = Modifier.weight(1f)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text(
                                text = "${escapeKotlinString(tile.title)}",
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.Medium
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "${escapeKotlinString(tile.metric)}",
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.primary,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }`
  )
  .join('\n')}
                }`;
  })
  .join('\n')}
            }`;
  }
}

function renderScreenComposable(screen: AndroidScreen): string {
  const fnName = `${sanitizeIdentifier(screen.name)}Screen`;
  return `@Composable
fun ${fnName}(onActionMessage: (String) -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
${screen.blocks.map((block) => renderBlockKotlin(block)).join('\n            Spacer(modifier = Modifier.height(14.dp))\n')}
        }
    }
}`;
}

export function generateMainActivityKt(project: AndroidProject): string {
  const screens = project.screens;
  const screenTabs = screens
    .map((scr, idx) => `                    NavigationBarItem(
                        selected = selectedTab == ${idx},
                        onClick = { selectedTab = ${idx} },
                        icon = { Icon(Icons.Default.Apps, contentDescription = "${escapeKotlinString(scr.name)}") },
                        label = { Text("${escapeKotlinString(scr.name)}") }
                    )`)
    .join('\n');

  const whenBranches = screens
    .map((scr, idx) => `                ${idx} -> ${sanitizeIdentifier(scr.name)}Screen(onActionMessage = showMessage)`)
    .join('\n');

  const screenComposables = screens.map((scr) => renderScreenComposable(scr)).join('\n\n');

  return `package ${project.packageName}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Apps
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import ${project.packageName}.ui.theme.AppTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            AppTheme(darkTheme = ${project.previewDark}) {
                MainAppScaffold()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainAppScaffold() {
    var selectedTab by remember { mutableIntStateOf(0) }
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    val showMessage: (String) -> Unit = { message ->
        scope.launch {
            snackbarHostState.showSnackbar(message)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("${escapeKotlinString(project.appName)}") }
            )
        },
        snackbarHost = { SnackbarHost(hostState = snackbarHostState) },${
          project.showFab
            ? `
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = { showMessage("${escapeKotlinString(project.fabLabel)} clicked") },
                icon = { Icon(Icons.Default.Add, contentDescription = null) },
                text = { Text("${escapeKotlinString(project.fabLabel)}") }
            )
        },`
            : ''
        }${
          project.showBottomBar && screens.length > 1
            ? `
        bottomBar = {
            NavigationBar {
${screenTabs}
            }
        }`
            : ''
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (selectedTab) {
${whenBranches}
                else -> ${sanitizeIdentifier(screens[0]?.name ?? 'Home')}Screen(onActionMessage = showMessage)
            }
        }
    }
}

${screenComposables}
`;
}

export function generateProjectFiles(
  project: AndroidProject,
  attachedRootGradle?: string
): GeneratedFile[] {
  const packagePath = project.packageName.replace(/\./g, '/');

  return [
    {
      path: 'build.gradle',
      language: 'groovy',
      description: 'Root project Gradle plugins configuration (AGP 8.7.3)',
      content: generateRootBuildGradle(project, attachedRootGradle),
    },
    {
      path: 'settings.gradle',
      language: 'groovy',
      description: 'Gradle repository resolution and module inclusion',
      content: generateSettingsGradle(project),
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      description: 'JVM memory args and AndroidX configuration',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'gradle/wrapper/gradle-wrapper.properties',
      language: 'properties',
      description: 'Gradle wrapper version compatible with AGP 8.7.3',
      content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-${project.gradleVersion}-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
    },
    {
      path: 'app/build.gradle',
      language: 'groovy',
      description: 'Module SDK versions, Compose compiler, and dependencies',
      content: generateAppBuildGradle(project),
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      description: 'Application permissions and MainActivity launcher declaration',
      content: generateManifestXml(project),
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      description: 'Localized application name resource',
      content: generateStringsXml(project),
    },
    {
      path: `app/src/main/java/${packagePath}/ui/theme/Theme.kt`,
      language: 'kotlin',
      description: 'Material 3 light and dark color schemes',
      content: generateThemeKt(project),
    },
    {
      path: `app/src/main/java/${packagePath}/MainActivity.kt`,
      language: 'kotlin',
      description: 'Jetpack Compose UI screens, scaffold, and interactive state',
      content: generateMainActivityKt(project),
    },
  ];
}

export async function exportProjectAsZip(
  project: AndroidProject,
  attachedRootGradle?: string
): Promise<void> {
  const zip = new JSZip();
  const files = generateProjectFiles(project, attachedRootGradle);

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  zip.file(
    'app/proguard-rules.pro',
    '# Add project specific ProGuard rules here.\n'
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const slug =
    project.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'android-app';

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}-android-studio.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportStandaloneWebAppHtml(project: AndroidProject): void {
  const palette = THEME_PALETTES[project.themeColor];
  const isDark = project.previewDark;
  const primary = isDark ? palette.darkPrimary : palette.primary;
  const onPrimary = isDark ? palette.darkOnPrimary : palette.onPrimary;
  const bg = isDark ? '#0F172A' : '#F8FAFC';
  const card = isDark ? '#1E293B' : '#FFFFFF';
  const text = isDark ? '#F8FAFC' : '#0F172A';
  const muted = isDark ? '#94A3B8' : '#475569';
  const border = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.08)';

  const safeProjectJson = JSON.stringify(project).replace(/</g, '\\u003c');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <meta name="theme-color" content="${primary}" />
  <title>${escapeHtml(project.appName)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: ${bg}; color: ${text}; min-height: 100vh;
      display: flex; flex-direction: column;
    }
    header {
      padding: 16px 20px; border-bottom: 1px solid ${border};
      background: ${bg}; position: sticky; top: 0; z-index: 10;
      display: flex; justify-content: space-between; align-items: center;
    }
    header h1 { font-size: 18px; font-weight: 700; }
    header span { font-size: 12px; color: ${muted}; }
    main { flex: 1; padding: 16px; max-width: 540px; width: 100%; margin: 0 auto 76px; display: flex; flex-direction: column; gap: 14px; }
    .card { background: ${card}; border: 1px solid ${border}; border-radius: 16px; padding: 16px; }
    .btn { background: ${primary}; color: ${onPrimary}; border: none; border-radius: 12px; padding: 10px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    input[type="text"] { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid ${border}; background: ${bg}; color: ${text}; margin-bottom: 8px; }
    nav {
      position: fixed; bottom: 0; left: 0; right: 0; background: ${card};
      border-top: 1px solid ${border}; display: flex; justify-content: space-around; padding: 10px 8px;
    }
    nav button { background: none; border: none; color: ${muted}; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 999px; cursor: pointer; }
    nav button.active { background: ${primary}; color: ${onPrimary}; }
    #toast { position: fixed; bottom: 72px; left: 50%; transform: translateX(-50%); background: ${text}; color: ${bg}; padding: 10px 16px; border-radius: 10px; font-size: 12px; display: none; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${escapeHtml(project.appName)}</h1>
      <span id="screenLabel"></span>
    </div>
    <span>v${escapeHtml(project.versionName)}</span>
  </header>
  <main id="content"></main>
  <div id="toast"></div>
  <nav id="bottomNav"></nav>
  <script>
    const PROJECT = ${safeProjectJson};
    let activeScreenIdx = 0;
    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.style.display = 'block';
      clearTimeout(window.__t);
      window.__t = setTimeout(() => { el.style.display = 'none'; }, 2200);
    }
    function esc(s) {
      return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }
    function render() {
      const scr = PROJECT.screens[activeScreenIdx] || PROJECT.screens[0];
      document.getElementById('screenLabel').textContent = scr.name;
      const main = document.getElementById('content');
      main.innerHTML = '';
      scr.blocks.forEach((b) => {
        const wrap = document.createElement('div');
        if (b.type === 'hero') {
          wrap.className = 'card';
          wrap.innerHTML = '<h2 style="font-size:16px;margin-bottom:6px">' + esc(b.title) + '</h2><p style="font-size:13px;color:${muted};margin-bottom:12px">' + esc(b.subtitle) + '</p><button class="btn">' + esc(b.buttonLabel) + '</button>';
          wrap.querySelector('button').onclick = () => showToast(b.buttonLabel + ' opened');
        } else if (b.type === 'stats') {
          wrap.className = 'grid2';
          b.items.forEach((it) => {
            const c = document.createElement('div');
            c.className = 'card';
            c.innerHTML = '<div style="font-size:11px;color:${muted}">' + esc(it.label) + '</div><div style="font-size:19px;font-weight:700;margin-top:4px">' + esc(it.value) + '</div>';
            wrap.appendChild(c);
          });
        } else if (b.type === 'quick_form') {
          wrap.className = 'card';
          wrap.innerHTML = '<div style="font-size:13px;font-weight:600;margin-bottom:8px">' + esc(b.heading) + '</div><input type="text" placeholder="' + esc(b.placeholder) + '" /><button class="btn" style="width:100%">' + esc(b.submitLabel) + '</button><div class="entries" style="margin-top:8px;font-size:12px;color:${muted}"></div>';
          const inp = wrap.querySelector('input');
          const list = wrap.querySelector('.entries');
          wrap.querySelector('button').onclick = () => {
            if (!inp.value.trim()) return showToast('Enter text first');
            const row = document.createElement('div');
            row.textContent = '• ' + inp.value.trim();
            list.prepend(row);
            showToast('Saved: ' + inp.value.trim());
            inp.value = '';
          };
        } else if (b.type === 'checklist') {
          wrap.className = 'card';
          wrap.innerHTML = '<div style="font-size:13px;font-weight:600;margin-bottom:8px">' + esc(b.heading) + '</div>';
          b.items.forEach((item) => {
            const row = document.createElement('label');
            row.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:13px;padding:4px 0;cursor:pointer';
            row.innerHTML = '<input type="checkbox" ' + (item.checked ? 'checked' : '') + ' /><span>' + esc(item.text) + '</span>';
            row.querySelector('input').onchange = (e) => { item.checked = e.target.checked; };
            wrap.appendChild(row);
          });
        } else if (b.type === 'action_list') {
          wrap.className = 'card';
          wrap.innerHTML = '<div style="font-size:13px;font-weight:600;margin-bottom:8px">' + esc(b.heading) + '</div>';
          b.rows.forEach((r) => {
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid ${border}';
            row.innerHTML = '<div><div style="font-size:13px;font-weight:600">' + esc(r.title) + '</div><div style="font-size:11px;color:${muted}">' + esc(r.subtitle) + '</div></div><button class="btn" style="padding:6px 10px;font-size:11px">Open</button>';
            row.querySelector('button').onclick = () => showToast(r.title);
            wrap.appendChild(row);
          });
        } else if (b.type === 'feature_grid') {
          wrap.className = 'grid2';
          b.tiles.forEach((t) => {
            const c = document.createElement('div');
            c.className = 'card';
            c.style.cursor = 'pointer';
            c.innerHTML = '<div style="font-size:12px;font-weight:600">' + esc(t.title) + '</div><div style="font-size:15px;font-weight:700;color:${primary};margin-top:4px">' + esc(t.metric) + '</div>';
            c.onclick = () => showToast(t.title + ' · ' + t.metric);
            wrap.appendChild(c);
          });
        }
        main.appendChild(wrap);
      });
      const nav = document.getElementById('bottomNav');
      nav.innerHTML = '';
      if (PROJECT.showBottomBar && PROJECT.screens.length > 1) {
        nav.style.display = 'flex';
        PROJECT.screens.slice(0, 4).forEach((s, idx) => {
          const btn = document.createElement('button');
          btn.textContent = s.name;
          if (idx === activeScreenIdx) btn.className = 'active';
          btn.onclick = () => { activeScreenIdx = idx; render(); };
          nav.appendChild(btn);
        });
      } else {
        nav.style.display = 'none';
      }
    }
    render();
  </script>
</body>
</html>`;

  const slug =
    project.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'android-app';
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}-mobile-app.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
