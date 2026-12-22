import JSZip from 'jszip';
import { triggerBlobDownload } from '../utils/downloadHelper';

export interface AndroidSourceFile {
  path: string;
  language: 'kotlin' | 'gradle' | 'xml' | 'markdown' | 'shell' | 'properties';
  content: string;
}

export function getRahulKhataAndroidProjectFiles(): AndroidSourceFile[] {
  return [
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      content: `pluginManagement {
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

rootProject.name = "RahulKhataBook"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.26" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'keystore.properties.example',
      language: 'properties',
      content: `# Copy this file to keystore.properties before running ./gradlew assembleRelease
storeFile=rahul-khata-release.jks
storePassword=CHANGE_ME_STORE_PASSWORD
keyAlias=rahul_khata_key
keyPassword=CHANGE_ME_KEY_PASSWORD
`,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      content: `import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

val keystorePropsFile = rootProject.file("keystore.properties")
val keystoreProps = Properties().apply {
    if (keystorePropsFile.exists()) {
        load(keystorePropsFile.inputStream())
    }
}

android {
    namespace = "com.rahulkhatabook.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.rahulkhatabook.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        create("release") {
            if (keystorePropsFile.exists()) {
                storeFile = rootProject.file(keystoreProps.getProperty("storeFile"))
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            if (keystorePropsFile.exists()) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.10.01"))
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.fragment:fragment-ktx:1.8.5")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.4")

    // Room Database
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")

    // Biometric & Security
    implementation("androidx.biometric:biometric:1.1.0")
    implementation("androidx.security:security-crypto:1.1.0-alpha06")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
`,
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'properties',
      content: `-keepattributes *Annotation*
-keepclassmembers class * {
    @androidx.room.* <methods>;
}
-keep class com.rahulkhatabook.app.data.entity.** { *; }
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.USE_BIOMETRIC" />

    <queries>
        <package android:name="com.whatsapp" />
        <package android:name="com.whatsapp.w4b" />
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@android:drawable/sym_def_app_icon"
        android:label="Rahul Khata Book"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/res/xml/file_paths.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<paths>
    <cache-path name="exports" path="exports/" />
    <files-path name="backups" path="backups/" />
</paths>
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/data/entity/CustomerEntity.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.data.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "customers")
data class CustomerEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val phone: String,
    val address: String = "",
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/data/entity/TransactionEntity.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.data.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

enum class TxType { UDHAR, JAMA }

@Entity(
    tableName = "transactions",
    foreignKeys = [
        ForeignKey(
            entity = CustomerEntity::class,
            parentColumns = ["id"],
            childColumns = ["customerId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("customerId"), Index("timestamp")]
)
data class TransactionEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val customerId: Long,
    val type: String, // "UDHAR" or "JAMA"
    val amount: Double,
    val description: String = "",
    val timestamp: Long = System.currentTimeMillis(),
    val createdAt: Long = System.currentTimeMillis()
)
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/data/dao/KhataDao.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.data.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity
import kotlinx.coroutines.flow.Flow

data class CustomerBalanceRow(
    val id: Long,
    val name: String,
    val phone: String,
    val address: String,
    val totalUdhar: Double,
    val totalJama: Double,
    val txCount: Int
) {
    val balance: Double get() = totalUdhar - totalJama
}

@Dao
interface KhataDao {
    @Query("""
        SELECT c.id, c.name, c.phone, c.address,
               COALESCE(SUM(CASE WHEN t.type = 'UDHAR' THEN t.amount ELSE 0 END), 0.0) AS totalUdhar,
               COALESCE(SUM(CASE WHEN t.type = 'JAMA' THEN t.amount ELSE 0 END), 0.0) AS totalJama,
               COUNT(t.id) AS txCount
        FROM customers c
        LEFT JOIN transactions t ON c.id = t.customerId
        GROUP BY c.id
        ORDER BY c.updatedAt DESC
    """)
    fun observeCustomerBalances(): Flow<List<CustomerBalanceRow>>

    @Query("SELECT * FROM customers ORDER BY name ASC")
    suspend fun getAllCustomersOnce(): List<CustomerEntity>

    @Query("SELECT * FROM transactions ORDER BY timestamp DESC")
    fun observeAllTransactions(): Flow<List<TransactionEntity>>

    @Query("SELECT * FROM transactions ORDER BY timestamp DESC")
    suspend fun getAllTransactionsOnce(): List<TransactionEntity>

    @Query("SELECT * FROM transactions WHERE customerId = :customerId ORDER BY timestamp ASC")
    fun observeCustomerLedger(customerId: Long): Flow<List<TransactionEntity>>

    @Query("SELECT * FROM transactions WHERE timestamp BETWEEN :startMillis AND :endMillis ORDER BY timestamp DESC")
    fun observeTransactionsInRange(startMillis: Long, endMillis: Long): Flow<List<TransactionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCustomer(customer: CustomerEntity): Long

    @Update
    suspend fun updateCustomer(customer: CustomerEntity)

    @Delete
    suspend fun deleteCustomer(customer: CustomerEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTransaction(tx: TransactionEntity): Long

    @Update
    suspend fun updateTransaction(tx: TransactionEntity)

    @Delete
    suspend fun deleteTransaction(tx: TransactionEntity)

    @Query("DELETE FROM transactions")
    suspend fun clearAllTransactions()

    @Query("DELETE FROM customers")
    suspend fun clearAllCustomers()
}
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/data/database/KhataDatabase.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.data.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.rahulkhatabook.app.data.dao.KhataDao
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity

@Database(
    entities = [CustomerEntity::class, TransactionEntity::class],
    version = 1,
    exportSchema = false
)
abstract class KhataDatabase : RoomDatabase() {
    abstract fun khataDao(): KhataDao

    companion object {
        @Volatile
        private var INSTANCE: KhataDatabase? = null

        fun getInstance(context: Context): KhataDatabase {
            return INSTANCE ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    KhataDatabase::class.java,
                    "rahul_khata_book.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/data/preferences/SecurityPreferences.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.data.preferences

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import java.security.MessageDigest

class SecurityPreferences(context: Context) {
    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val prefs = EncryptedSharedPreferences.create(
        context,
        "rahul_khata_secure_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    var pinHash: String?
        get() = prefs.getString("pin_hash", null)
        set(value) = prefs.edit().putString("pin_hash", value).apply()

    var biometricEnabled: Boolean
        get() = prefs.getBoolean("biometric_enabled", false)
        set(value) = prefs.edit().putBoolean("biometric_enabled", value).apply()

    var darkMode: Boolean
        get() = prefs.getBoolean("dark_mode", false)
        set(value) = prefs.edit().putBoolean("dark_mode", value).apply()

    var language: String
        get() = prefs.getString("language", "en") ?: "en"
        set(value) = prefs.edit().putString("language", value).apply()

    var autoBackupEnabled: Boolean
        get() = prefs.getBoolean("auto_backup", true)
        set(value) = prefs.edit().putBoolean("auto_backup", value).apply()

    var businessName: String
        get() = prefs.getString("business_name", "Rahul Traders") ?: "Rahul Traders"
        set(value) = prefs.edit().putString("business_name", value).apply()

    fun setPin(pin: String) {
        pinHash = sha256(pin)
    }

    fun verifyPin(pin: String): Boolean = pinHash != null && pinHash == sha256(pin)

    fun clearPin() {
        pinHash = null
        biometricEnabled = false
    }

    private fun sha256(input: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(input.toByteArray())
        return bytes.joinToString("") { "%02x".format(it) }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/ui/theme/Theme.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val EmeraldPrimary = Color(0xFF15803D)
val EmeraldDark = Color(0xFF14532D)
val EmeraldContainer = Color(0xFFDCFCE7)
val UdharCrimson = Color(0xFFB91C1C)

private val LightColors = lightColorScheme(
    primary = EmeraldPrimary,
    onPrimary = Color.White,
    primaryContainer = EmeraldContainer,
    onPrimaryContainer = EmeraldDark,
    background = Color(0xFFF8FAFC),
    surface = Color.White,
    onBackground = Color(0xFF0F172A),
    onSurface = Color(0xFF0F172A)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF4ADE80),
    onPrimary = Color(0xFF052E16),
    primaryContainer = EmeraldDark,
    onPrimaryContainer = EmeraldContainer,
    background = Color(0xFF020617),
    surface = Color(0xFF0F172A),
    onBackground = Color(0xFFF8FAFC),
    onSurface = Color(0xFFF8FAFC)
)

@Composable
fun RahulKhataTheme(darkTheme: Boolean, content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/utils/WhatsAppHelper.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.utils

import android.content.Context
import android.content.Intent
import android.net.Uri
import java.net.URLEncoder
import java.text.NumberFormat
import java.util.Locale

object WhatsAppHelper {
    fun formatInr(amount: Double): String {
        val fmt = NumberFormat.getNumberInstance(Locale("en", "IN"))
        return "₹" + fmt.format(amount)
    }

    fun buildReminder(
        customerName: String,
        balance: Double,
        businessName: String,
        hindi: Boolean
    ): String {
        val amt = formatInr(kotlin.math.abs(balance))
        return if (hindi) {
            "नमस्ते $customerName जी,\\n\\n*$businessName* की ओर से निवेदन है कि आपके खाते में *$amt* बकाया (उधार) है। कृपया समय पर भुगतान करें। धन्यवाद!"
        } else {
            "Hello $customerName,\\n\\nGentle payment reminder from *$businessName*. Your pending balance is *$amt*. Kindly settle at your convenience. Thank you!"
        }
    }

    fun openWhatsApp(context: Context, phone: String, message: String) {
        val clean = phone.filter { it.isDigit() }
        val intl = if (clean.length == 10) "91$clean" else clean
        val encoded = URLEncoder.encode(message, "UTF-8")
        val uri = Uri.parse("https://wa.me/$intl?text=$encoded")
        val intent = Intent(Intent.ACTION_VIEW, uri).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/utils/ExportHelper.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.utils

import android.content.Context
import android.content.Intent
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import androidx.core.content.FileProvider
import com.rahulkhatabook.app.data.dao.CustomerBalanceRow
import com.rahulkhatabook.app.data.entity.TransactionEntity
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object ExportHelper {
    fun generatePdfStatement(
        context: Context,
        customer: CustomerBalanceRow,
        transactions: List<TransactionEntity>,
        businessName: String
    ): File {
        val doc = PdfDocument()
        val pageInfo = PdfDocument.PageInfo.Builder(595, 842, 1).create()
        val page = doc.startPage(pageInfo)
        val canvas = page.canvas
        val titlePaint = Paint().apply { textSize = 18f; isFakeBoldText = true }
        val bodyPaint = Paint().apply { textSize = 11f }

        var y = 48f
        canvas.drawText("$businessName — Rahul Khata Statement", 36f, y, titlePaint)
        y += 24f
        canvas.drawText("Customer: \${customer.name} (+91 \${customer.phone})", 36f, y, bodyPaint)
        y += 20f
        canvas.drawText(
            "Udhar: Rs. \${customer.totalUdhar} | Jama: Rs. \${customer.totalJama} | Net: Rs. \${customer.balance}",
            36f, y, bodyPaint
        )
        y += 28f

        val df = SimpleDateFormat("dd MMM yyyy hh:mm a", Locale.getDefault())
        transactions.take(30).forEach { tx ->
            canvas.drawText(
                "\${df.format(Date(tx.timestamp))} | \${tx.type} | Rs. \${tx.amount} | \${tx.description}",
                36f, y, bodyPaint
            )
            y += 18f
        }

        doc.finishPage(page)
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val file = File(dir, "\${customer.name.replace(" ", "_")}_Statement.pdf")
        FileOutputStream(file).use { doc.writeTo(it) }
        doc.close()
        return file
    }

    fun generateExcelCsv(
        context: Context,
        customers: List<CustomerBalanceRow>,
        transactions: List<TransactionEntity>
    ): File {
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val file = File(dir, "Rahul_Khata_Report.csv")
        val custMap = customers.associateBy { it.id }
        val sb = StringBuilder("Date,Customer,Mobile,Type,Amount,Description\\n")
        val df = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault())
        transactions.forEach { tx ->
            val c = custMap[tx.customerId]
            sb.append("\"\${df.format(Date(tx.timestamp))}\",\"\${c?.name ?: ""}\",\"\${c?.phone ?: ""}\",\${tx.type},\${tx.amount},\"\${tx.description.replace("\"", "'")}\"\\n")
        }
        file.writeText(sb.toString())
        return file
    }

    fun shareFile(context: Context, file: File, mimeType: String) {
        val uri = FileProvider.getUriForFile(context, "\${context.packageName}.fileprovider", file)
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, "Share via"))
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/utils/BackupManager.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app.utils

import android.content.Context
import com.rahulkhatabook.app.data.dao.KhataDao
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

object BackupManager {
    suspend fun createLocalAutoBackup(context: Context, dao: KhataDao): File {
        val customers = dao.getAllCustomersOnce()
        val transactions = dao.getAllTransactionsOnce()

        val root = JSONObject().apply {
            put("app", "Rahul Khata Book")
            put("exportedAt", System.currentTimeMillis())
            put("customers", JSONArray().apply {
                customers.forEach { c ->
                    put(JSONObject().apply {
                        put("id", c.id)
                        put("name", c.name)
                        put("phone", c.phone)
                        put("address", c.address)
                        put("createdAt", c.createdAt)
                    })
                }
            })
            put("transactions", JSONArray().apply {
                transactions.forEach { t ->
                    put(JSONObject().apply {
                        put("id", t.id)
                        put("customerId", t.customerId)
                        put("type", t.type)
                        put("amount", t.amount)
                        put("description", t.description)
                        put("timestamp", t.timestamp)
                    })
                }
            })
        }

        val dir = File(context.filesDir, "backups").apply { mkdirs() }
        val file = File(dir, "rahul_khata_auto_backup.json")
        file.writeText(root.toString(2))
        return file
    }

    suspend fun restoreFromJson(jsonText: String, dao: KhataDao) {
        val root = JSONObject(jsonText)
        val custArray = root.getJSONArray("customers")
        val txArray = root.getJSONArray("transactions")

        dao.clearAllTransactions()
        dao.clearAllCustomers()

        val idMap = mutableMapOf<Long, Long>()
        for (i in 0 until custArray.length()) {
            val obj = custArray.getJSONObject(i)
            val oldId = obj.getLong("id")
            val newId = dao.insertCustomer(
                CustomerEntity(
                    name = obj.getString("name"),
                    phone = obj.getString("phone"),
                    address = obj.optString("address", ""),
                    createdAt = obj.optLong("createdAt", System.currentTimeMillis())
                )
            )
            idMap[oldId] = newId
        }

        for (i in 0 until txArray.length()) {
            val obj = txArray.getJSONObject(i)
            val mappedCustomerId = idMap[obj.getLong("customerId")] ?: continue
            dao.insertTransaction(
                TransactionEntity(
                    customerId = mappedCustomerId,
                    type = obj.getString("type"),
                    amount = obj.getDouble("amount"),
                    description = obj.optString("description", ""),
                    timestamp = obj.optLong("timestamp", System.currentTimeMillis())
                )
            )
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/rahulkhatabook/app/MainActivity.kt',
      language: 'kotlin',
      content: `package com.rahulkhatabook.app

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.biometric.BiometricPrompt
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.rahulkhatabook.app.data.database.KhataDatabase
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity
import com.rahulkhatabook.app.data.preferences.SecurityPreferences
import com.rahulkhatabook.app.ui.theme.RahulKhataTheme
import com.rahulkhatabook.app.utils.BackupManager
import com.rahulkhatabook.app.utils.WhatsAppHelper
import kotlinx.coroutines.launch

class MainActivity : FragmentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val db = KhataDatabase.getInstance(this)
        val dao = db.khataDao()
        val prefs = SecurityPreferences(this)

        setContent {
            var darkTheme by remember { mutableStateOf(prefs.darkMode) }
            var hindi by remember { mutableStateOf(prefs.language == "hi") }
            var unlocked by remember { mutableStateOf(prefs.pinHash == null) }
            var pinAttempt by remember { mutableStateOf("") }
            var pinError by remember { mutableStateOf(false) }

            val customers by dao.observeCustomerBalances().collectAsState(initial = emptyList())
            val scope = rememberCoroutineScope()
            var showAddCustomer by remember { mutableStateOf(false) }

            RahulKhataTheme(darkTheme = darkTheme) {
                if (!unlocked) {
                    Surface(modifier = Modifier.fillMaxSize()) {
                        Column(
                            modifier = Modifier.padding(24.dp),
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(Icons.Default.Lock, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Spacer(Modifier.height(12.dp))
                            Text(
                                if (hindi) "राहुल खाता बुक लॉक है" else "Rahul Khata Book Locked",
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.Bold
                            )
                            Spacer(Modifier.height(12.dp))
                            OutlinedTextField(
                                value = pinAttempt,
                                onValueChange = { pinAttempt = it.take(4) },
                                label = { Text(if (hindi) "4-अंक का पिन" else "4-Digit PIN") }
                            )
                            if (pinError) {
                                Text(if (hindi) "गलत पिन" else "Incorrect PIN", color = Color.Red)
                            }
                            Spacer(Modifier.height(12.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(onClick = {
                                    if (prefs.verifyPin(pinAttempt)) unlocked = true else pinError = true
                                }) {
                                    Text(if (hindi) "खोलें" else "Unlock")
                                }
                                if (prefs.biometricEnabled) {
                                    OutlinedButton(onClick = {
                                        val prompt = BiometricPrompt(
                                            this@MainActivity,
                                            ContextCompat.getMainExecutor(this@MainActivity),
                                            object : BiometricPrompt.AuthenticationCallback() {
                                                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                                                    unlocked = true
                                                }
                                            }
                                        )
                                        prompt.authenticate(
                                            BiometricPrompt.PromptInfo.Builder()
                                                .setTitle("Unlock Rahul Khata Book")
                                                .setNegativeButtonText("Use PIN")
                                                .build()
                                        )
                                    }) {
                                        Text(if (hindi) "फिंगरप्रिंट" else "Fingerprint")
                                    }
                                }
                            }
                        }
                    }
                } else {
                    val totalUdhar = customers.sumOf { it.totalUdhar }
                    val totalJama = customers.sumOf { it.totalJama }
                    val pending = totalUdhar - totalJama

                    Scaffold(
                        topBar = {
                            @OptIn(ExperimentalMaterial3Api::class)
                            TopAppBar(
                                title = { Text(if (hindi) "राहुल खाता बुक" else "Rahul Khata Book") },
                                actions = {
                                    TextButton(onClick = {
                                        hindi = !hindi
                                        prefs.language = if (hindi) "hi" else "en"
                                    }) {
                                        Text(if (hindi) "EN" else "हिंदी")
                                    }
                                    TextButton(onClick = {
                                        darkTheme = !darkTheme
                                        prefs.darkMode = darkTheme
                                    }) {
                                        Text(if (darkTheme) "Light" else "Dark")
                                    }
                                }
                            )
                        },
                        floatingActionButton = {
                            FloatingActionButton(onClick = { showAddCustomer = true }) {
                                Icon(Icons.Default.Add, contentDescription = "Add Customer")
                            }
                        }
                    ) { padding ->
                        Column(
                            modifier = Modifier
                                .padding(padding)
                                .padding(16.dp)
                                .fillMaxSize()
                        ) {
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        if (hindi) "कुल बाकी: \${WhatsAppHelper.formatInr(pending)}"
                                        else "Pending Balance: \${WhatsAppHelper.formatInr(pending)}",
                                        style = MaterialTheme.typography.titleLarge,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Spacer(Modifier.height(6.dp))
                                    Text(
                                        if (hindi) "कुल उधार: \${WhatsAppHelper.formatInr(totalUdhar)} · कुल जमा: \${WhatsAppHelper.formatInr(totalJama)}"
                                        else "Total Udhar: \${WhatsAppHelper.formatInr(totalUdhar)} · Total Jama: \${WhatsAppHelper.formatInr(totalJama)}"
                                    )
                                }
                            }
                            Spacer(Modifier.height(16.dp))
                            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                items(customers, key = { it.id }) { cust ->
                                    ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(14.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Column {
                                                Text(cust.name, fontWeight = FontWeight.SemiBold)
                                                Text("+91 \${cust.phone}", style = MaterialTheme.typography.bodySmall)
                                            }
                                            Column {
                                                Text(
                                                    WhatsAppHelper.formatInr(kotlin.math.abs(cust.balance)),
                                                    fontWeight = FontWeight.Bold,
                                                    color = if (cust.balance > 0) Color(0xFFB91C1C) else MaterialTheme.colorScheme.primary
                                                )
                                                TextButton(onClick = {
                                                    val msg = WhatsAppHelper.buildReminder(cust.name, cust.balance, prefs.businessName, hindi)
                                                    WhatsAppHelper.openWhatsApp(this@MainActivity, cust.phone, msg)
                                                }) {
                                                    Text("WhatsApp")
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        if (showAddCustomer) {
                            var name by remember { mutableStateOf("") }
                            var phone by remember { mutableStateOf("") }
                            var address by remember { mutableStateOf("") }
                            AlertDialog(
                                onDismissRequest = { showAddCustomer = false },
                                title = { Text(if (hindi) "नया ग्राहक जोड़ें" else "Add Customer") },
                                text = {
                                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Name") })
                                        OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Mobile") })
                                        OutlinedTextField(value = address, onValueChange = { address = it }, label = { Text("Address") })
                                    }
                                },
                                confirmButton = {
                                    Button(onClick = {
                                        if (name.isNotBlank() && phone.length >= 10) {
                                            scope.launch {
                                                dao.insertCustomer(CustomerEntity(name = name.trim(), phone = phone.trim(), address = address.trim()))
                                                if (prefs.autoBackupEnabled) {
                                                    BackupManager.createLocalAutoBackup(this@MainActivity, dao)
                                                }
                                            }
                                            showAddCustomer = false
                                        }
                                    }) { Text("Save") }
                                },
                                dismissButton = {
                                    TextButton(onClick = { showAddCustomer = false }) { Text("Cancel") }
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}
`,
    },
    {
      path: 'build-release-apk.sh',
      language: 'shell',
      content: `#!/usr/bin/env bash
set -euo pipefail

# 1. Generate release keystore if it doesn't exist
if [ ! -f rahul-khata-release.jks ]; then
  keytool -genkeypair -v \\
    -keystore rahul-khata-release.jks \\
    -alias rahul_khata_key \\
    -keyalg RSA -keysize 2048 -validity 10000
fi

# 2. Ensure keystore.properties exists
if [ ! -f keystore.properties ]; then
  echo "Create keystore.properties from keystore.properties.example before building signed APK."
  exit 1
fi

# 3. Build signed release APK
./gradlew clean assembleRelease
echo "Signed APK generated at: app/build/outputs/apk/release/app-release.apk"
`,
    },
    {
      path: '.github/workflows/build-apk.yml',
      language: 'shell',
      content: `name: Build Installable Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
      - uses: android-actions/setup-android@v3
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'
      - name: Accept Android SDK Licenses
        run: yes | sdkmanager --licenses || true
      - name: Build Installable APK (Debug Signed)
        run: gradle assembleDebug --stacktrace
      - name: Upload Installable APK
        uses: actions/upload-artifact@v4
        with:
          name: rahul-khata-book-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      content: `# Rahul Khata Book — Android Studio Project (Kotlin + Jetpack Compose + Room)

## Included Architecture
- **UI**: Jetpack Compose Material 3 (Green & White + Dark Mode)
- **Database**: Room SQLite (\`CustomerEntity\`, \`TransactionEntity\`, \`KhataDao\`, \`KhataDatabase\`)
- **Security**: \`EncryptedSharedPreferences\` + SHA-256 PIN lock + \`BiometricPrompt\` Fingerprint unlock
- **Exports & Sharing**:
  - \`WhatsAppHelper.kt\`: Hindi & English payment reminders via WhatsApp Intent
  - \`ExportHelper.kt\`: Native Android \`PdfDocument\` PDF statements + Excel CSV via \`FileProvider\`
  - \`BackupManager.kt\`: Automatic local JSON database backup & restore

## How to Generate the Signed Release APK
1. Open this folder in **Android Studio Ladybug (or newer)** with JDK 17.
2. Copy \`keystore.properties.example\` to \`keystore.properties\` and set your keystore passwords.
3. Run \`./build-release-apk.sh\` (or **Build > Generate Signed Bundle / APK** in Android Studio).
4. Your signed APK will be output at:
   \`app/build/outputs/apk/release/app-release.apk\`
`,
    },
  ];
}

export async function buildRahulKhataAndroidZipBlob(): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder('RahulKhataBook');
  const files = getRahulKhataAndroidProjectFiles();
  for (const file of files) {
    root?.file(file.path, file.content);
  }
  return zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
}

export async function downloadRahulKhataAndroidZip(): Promise<void> {
  const blob = await buildRahulKhataAndroidZipBlob();
  triggerBlobDownload(blob, 'RahulKhataBook_AndroidStudio.zip');
}
