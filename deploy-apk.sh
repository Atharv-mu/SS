#!/bin/bash
# 🤖 Automated APK Broadcaster & Vercel Publisher

APK_SRC="surplus_share/build/app/outputs/flutter-apk/app-release.apk"
APK_DEST="frontend/dist/app-release.apk"

echo "⏳ Waiting for APK build to compile..."
while [ ! -f "$APK_SRC" ]; do
  sleep 5
done

echo "🎉 APK compilation complete!"
echo "🚚 Copying APK to web public distribution directory..."
cp "$APK_SRC" "$APK_DEST"

echo "⚡ Triggering final production deployment to Vercel..."
cd frontend/dist
vercel --prod --yes

echo "🚀 SUCCESS! The native Android APK is now live and downloadable from:"
echo "👉 https://surplus-share-mobile-web.vercel.app/app-release.apk"
