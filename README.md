# Myntra — internship submission

The supplied Expo52 / React Native0.76 / Express5 / Mongoose8 repository now integrates all six internship tasks. See docs/SUBMISSION_STATUS.md for evidence and the physical-device verification boundary.

## Quick local demonstration
Prerequisite: Node22+ and npm. The user authorized downloading required dependencies and MongoDB after the initial offline restriction blocked validation. No external repository, asset, paid service or deployment is used.

1. In `backend`, run `npm ci`. In `myntra`, run `npm ci`.
2. In `backend`, run `npm run demo`. It launches a temporary real MongoDB replica set, seeds60 clearly marked synthetic products from the supplied catalog, generates temporary secrets and starts localhost:3000. MongoDB8.0.17 is downloaded on first use; subsequent runs use the local binary cache. Demo records are discarded on exit.
3. In another terminal, from `myntra`, run `npm run build:web`. The default API URL is localhost:3000. A verified web build is also included in `myntra/dist`.
4. In `backend`, run `npm run serve:web`. Open http://127.0.0.1:8080. Sign up with a synthetic test account and follow docs/DEMO_GUIDE.md.

Existing local image assets act as placeholders for remote/missing catalog images so demonstration browsing does not fetch external assets. The original catalog URLs remain as data; no external images were downloaded.

## Tests
- `backend`: `npm run test:all` starts a real isolated MongoDB replica set and runs the full53-test backend suite, including transactions/concurrency/rollback, authentication, history, cart, order lifecycle, notification events and signed payments.
- `myntra`: `npm run typecheck`; `npm test`; `npm run build:web`.
- Native bundling: `npx expo export --platform android --output-dir dist-native --max-workers 2`.
- With the local demo/server running, `backend`: `npm run test:browser` and `npm run test:sync`. Browser scripts use installed Windows Chrome and prohibit non-local requests. See their launch configuration if Chrome is installed elsewhere.

## Persistent local MongoDB / physical device
Copy each .env.example to .env and replace secrets. For persistent data use a LOCAL MongoDB replica set and `npm start` in backend. Resolve duplicate legacy bag/wishlist rows before indexes are created. `scripts/prepare-inventory.js` creates variant records with zero stock; set legitimate stock explicitly. Never run the synthetic seeder against real data.

Set EXPO_PUBLIC_API_URL to the computer LAN address for a physical device. Use Expo development tooling with the existing SDK52 dependencies. AsyncStorage stores preferences/history; SecureStore stores native JWTs. Optional native push requires your own EAS project ID and physical device; registration/permission/tap code and a disabled-by-default Expo transport are supplied. Local tests never send push to Expo or conduct real payments. NOTIFICATION_TRANSPORT defaults to local; enable external delivery only intentionally.

## Submission contents
Source, lockfiles, environment templates, deterministic synthetic seeder, automated tests, local demo launchers, verified web bundle, actual screenshots/invoice and complete documentation. No node_modules, credentials, temporary database files or downloaded MongoDB binary are included.

## Verified physical Android APK
The supplied `myntra-native-verified.apk` was built and installed on a Moto G85 5G. Native push receipt, tap navigation and invoice save passed. See `docs/NATIVE_VERIFICATION.md`. Use `adb reverse tcp:3000 tcp:3000` after starting the backend. The APK was signed for local testing with a debug certificate. To rebuild with a different Firebase project, provide your own `google-services.json` (excluded from submission), `EXPO_PUBLIC_EAS_PROJECT_ID`, and configured Expo FCM credentials. Use JDK17, Android SDK35/NDK26.1/CMake3.22.1; prebuild Android from a short Windows project path and run `android/gradlew.bat :app:assembleRelease`. For local delivery tests set `NOTIFICATION_TRANSPORT=expo` intentionally. The config plugin permits loopback HTTP for the USB-reversed local API.

## Production deployment
- Web: https://myntra-internship-project.vercel.app/
- API: https://myntra-internship-backend.onrender.com/health
- Original physically verified APK: [GitHub release v1.0.0](https://github.com/pm5120-alt/myntra-internship-project/releases/tag/v1.0.0). [Download original APK](https://github.com/pm5120-alt/myntra-internship-project/releases/download/v1.0.0/myntra-native-verified.apk). This exact APK uses a loopback API and was verified with a local ADB-reversed backend. Production APK testing requires a build with the production API URL.

- [Production-configured Android APK](https://github.com/pm5120-alt/myntra-internship-project/releases/download/v1.0.0/myntra-production-final.apk). Signed build with production API and Expo project embedded; the user waived a repeat physical device test. See [production Android artifact verification](docs/PRODUCTION_ANDROID.md).
- [Live production verification matrix](docs/PRODUCTION_REQUIREMENTS.md) and [source restoration manifest](docs/PRODUCTION_SOURCE_MANIFEST.tsv).
