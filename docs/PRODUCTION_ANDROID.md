# Production Android artifact

Build: the final gap-closure source (`1b559d75d393a728e33211a2ca6df04cfc397915`, with the subsequent evidence commits containing no application-code changes) built successfully with Expo 52, patched dependency lock, Gradle `:app:assembleRelease`, and arm64-v8a. Android apksigner verified APK signature v2 with one signer. The generated bundle contains the actual production API URL and configured Expo project ID.

- Original release APK SHA-256: `b267fb563ead90f8b3100c9779f2ed30661586590d632107b3b945e60b82eac7` (63,208,499 bytes). Previous physical installation, notification permission, real FCM delivery, Expo receipt, tap navigation and native invoice evidence are in `NATIVE_VERIFICATION.md`.
- Updated production APK SHA-256: `c4d910ace81818b86bf8e558689285fe163d274acaed1653ee6d1f5b86ca7592` (64,552,223 bytes). The build includes current quick-add, server session restoration, theme and notification refresh fixes, and native-compatible query serialization.
- Production Android download: https://github.com/pm5120-alt/myntra-internship-project/releases/download/v1.0.0/myntra-production-final.apk

The original APK remains byte-for-byte unchanged. The user explicitly waived repeat physical-device push verification; this new production APK has compilation, signing, and embedded-configuration evidence. The prior physical result applies to the original supplied APK and is retained separately.

GitHub confirmed the uploaded APK asset digest matches the local SHA-256 above. The previous generated production build was replaced under the same download URL. The original physically verified APK remains uploaded with its original digest.

The latest production APK also includes bundled catalog images and the corrected Women category photo. Its uploaded digest is recorded in production-apk-latest.json.
