# Rahul Khata Book — Android Studio Project (Kotlin + Jetpack Compose + Room)

## Included Architecture
- **UI**: Jetpack Compose Material 3 (Green & White + Dark Mode)
- **Database**: Room SQLite (`CustomerEntity`, `TransactionEntity`, `KhataDao`, `KhataDatabase`)
- **Security**: `EncryptedSharedPreferences` + SHA-256 PIN lock + `BiometricPrompt` Fingerprint unlock
- **Exports & Sharing**:
  - `WhatsAppHelper.kt`: Hindi & English payment reminders via WhatsApp Intent
  - `ExportHelper.kt`: Native Android `PdfDocument` PDF statements + Excel CSV via `FileProvider`
  - `BackupManager.kt`: Automatic local JSON database backup & restore

## How to Generate the Signed Release APK
1. Open this folder in **Android Studio Ladybug (or newer)** with JDK 17.
2. Copy `keystore.properties.example` to `keystore.properties` and set your keystore passwords.
3. Run `./build-release-apk.sh` (or **Build > Generate Signed Bundle / APK** in Android Studio).
4. Your signed APK will be output at:
   `app/build/outputs/apk/release/app-release.apk`
