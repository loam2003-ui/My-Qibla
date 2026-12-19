# Android RC3 · recovery remains blocked on owner custody

Android branch v15-android-rc3 at f279be572dc8d348c544fb4d116efa437429df78 packages web 894a024. Its only web-tree difference from f1bc7d3 is tests/readings.py. Package com.loam2003.nooralqibla, version 1.3.3-rc3, code 7. Reserve 8 or higher for any upgrade to this RC. Android 10 minimum. No signing key was generated or replaced.

The public SHA-256 certificate fingerprint for archived APKs 1.0.0, 1.3.2, RC3 and a separate recovery test was

`78fd526e8efcda8e5acc46820c125de177f6a998ead9b35c363e1c28df9dec97`

The signing container was already encrypted. Rehearsal used a temporary copy in memory with restricted permissions, checked its alias, signed an unsigned APK, verified it with apksigner, then removed the temporary container. This proves local recoverability with the existing credential. It does not prove recovery from a separately held owner backup. No credentials were copied to this repository, preview or reports.

## Owner procedure

1. On a trusted offline device install age from its official distribution. Run `age-keygen -o owner-identity.txt`. Keep the identity file offline and backed up. Provide only the public recipient beginning with age1 through the approved channel. Confirm it on an independent channel.
2. Arrange an owner-controlled encrypted vault and a separate password manager. A custodian with source access can encrypt the already protected PKCS12 to the confirmed recipient using `age -r "$OWNER_PUBLIC_RECIPIENT" -o noor.p12.age "$NOOR_KEYSTORE"`. Do not use chat, email, a public repository or the app preview to transfer signing files. Transfer the password directly into the separate owner password manager. No password belongs on a command line. No owner transfer was attempted.
3. On another trusted device use an encrypted temporary volume. Decrypt with `age -d -i owner-identity.txt -o restored.p12 noor.p12.age`. Use `keytool -list -v -keystore restored.p12 -alias noor` and enter the password at the prompt. Verify the fingerprint above.
4. Sign a disposable unsigned build using `apksigner sign --ks restored.p12 --ks-key-alias noor --out recovery.apk app-release-unsigned.apk`. Check `apksigner verify --verbose --print-certs recovery.apk`. Compare with a known installed release. Destroy the temporary volume and keep the backup and password in separate custody.
5. Record only the date, owner confirmation, fingerprint match and observed upgrade result. Do not attach private files. Store a second encrypted backup under owner control.

## Package checks

Gradle offline assembleRelease and bundleRelease, zipalign, apksigner v3, jarsigner verification and bundletool validation completed. Jarsigner reports the expected untrusted certificate chain for this self-signed app key. That check does not establish Play enrolment. Packaged HTML was run in mobile Chromium. No hardware WebView, upgrade, OS notification delivery or widget interaction has been certified. Use a spare device. Do not uninstall to downgrade.

APK SHA-256 `ae62bc73780813064b6e36d8644b5190102463633935eb9c6cc542b103806e0a`

AAB SHA-256 `4e52893d34146799faeb4c5fa54ba304a4639555edafbd927ff3f107018e834b`
