#!/usr/bin/env bash
# Run after assembleRelease and bundleRelease from mobile/.
set -euo pipefail
umask 077
: "${NOOR_KEYSTORE:?Set the absolute path of the private PKCS12 file}"
: "${NOOR_PASSWORD_FILE:?Set the absolute path of the private password file}"
out=${1:?Provide an empty output directory}
mkdir -p "$out"
name=Noor-Al-Qibla-1.3.3-rc3
base=android/app/build/outputs
apk="$out/$name.apk"
aab="$out/$name.aab"
test ! -e "$apk" && test ! -e "$aab" || exit 1
zipalign -c 4 "$base/apk/release/app-release-unsigned.apk"
apksigner sign --ks "$NOOR_KEYSTORE" --ks-key-alias noor --ks-pass "file:$NOOR_PASSWORD_FILE" --out "$apk" "$base/apk/release/app-release-unsigned.apk"
jarsigner -keystore "$NOOR_KEYSTORE" -storepass:file "$NOOR_PASSWORD_FILE" -signedjar "$aab" "$base/bundle/release/app-release.aab" noor
apksigner verify --verbose --print-certs "$apk"
zipalign -c 4 "$apk"
jarsigner -verify "$aab"
(cd "$out" && sha256sum "$name.apk" "$name.aab" > SHA256SUMS)
