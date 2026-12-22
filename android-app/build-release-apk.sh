#!/usr/bin/env bash
set -euo pipefail

# 1. Generate release keystore if it doesn't exist
if [ ! -f rahul-khata-release.jks ]; then
  keytool -genkeypair -v \
    -keystore rahul-khata-release.jks \
    -alias rahul_khata_key \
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
