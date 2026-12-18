# Production Android artifact

Build: successful `:app:assembleRelease`, arm64-v8a, APK signature v2 verified by Android apksigner.

- Original release APK SHA-256: `b267fb563ead90f8b3100c9779f2ed30661586590d632107b3b945e60b82eac7` (63,208,499 bytes). Previous physical installation, push receipt and navigation evidence is in NATIVE_VERIFICATION.md.
- Production APK SHA-256: `f918b9073e3bcae1af4839e8b1e58aea639c97fa52778a4379a424b699bc1dce` (63,209,647 bytes). GitHub upload digest matched.
- Production API URL and Expo project ID were confirmed embedded in the APK bundle. Physical-device installation and production Expo/FCM receipt were not repeated at the user's request.
- https://github.com/pm5120-alt/myntra-internship-project/releases/download/v1.0.0/myntra-production-final.apk

The production APK includes the theme logout persistence fix. It was generated against the original compatible Expo 52 dependency lock, before subsequent web dependency audit patches. Physical testing was previously completed on the supplied original APK; repeat production-device verification was waived by the user.

The later web deployment adds an authentication-restoration guard before checkout and preserves the persisted session during transient API failures. The production-compatible APK precedes that web-only verification fix.
