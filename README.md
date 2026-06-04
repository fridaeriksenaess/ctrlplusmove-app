# CTLR+move 🏃🏽‍♀️

A React Native fitness tracking app built with [Expo](https://expo.dev). It integrates with Apple HealthKit, Firebase, and supports push notifications and calendar access.

> **Note:** This project uses [`expo-dev-client`](https://docs.expo.dev/develop/development-builds/introduction/) and **cannot** be run with Expo Go. You must build and install a development build on your device or simulator.

---

## Prerequisites

Make sure the following are installed before getting started:

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org/) | 18+ | Use [nvm](https://github.com/nvm-sh/nvm) to manage versions |
| [npm](https://www.npmjs.com/) | Bundled with Node | Or use yarn/pnpm |
| [Expo CLI](https://docs.expo.dev/get-started/set-up-your-environment/) | Latest | `npm install -g expo-cli` |
| [Xcode](https://developer.apple.com/xcode/) | 15+ | macOS only, required for iOS builds |
| [CocoaPods](https://cocoapods.org/) | Latest | `sudo gem install cocoapods` |
| [Android Studio](https://developer.android.com/studio) | Latest | Required for Android builds |

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Install iOS pods

```bash
cd ios && pod install && cd ..
```

### 3. Firebase configuration

This project uses Firebase. The iOS config file (`GoogleService-Info.plist`) must be present at the project root and inside `ios/ctrlplusmove/`.

- For **iOS**: ensure `GoogleService-Info.plist` is in place (already committed).
- For **Android**: add `google-services.json` to `android/app/` (not committed — obtain from your Firebase project).

### 4. HealthKit (iOS only)

HealthKit access is configured in `app.json`. No additional setup is needed — permissions are requested from the user at runtime. Ensure you are running on a **real iOS device** or a simulator with HealthKit enabled (Xcode 16+).

---

## Running the app

Because this project uses `expo-dev-client`, you need to build the native app first before starting the JS bundler.

### iOS

```bash
npm run ios
# or
npx expo run:ios
```

### Android

```bash
npm run android
# or
npx expo run:android
```

### Start the bundler only (after a build is already installed)

```bash
npm start
# or
npx expo start --dev-client
```

---

## Project structure

```
src/
  app/           # Expo Router screens and layouts (file-based routing)
    (app)/       # Main authenticated app screens
    auth/        # Login / sign-up screens
    components/  # Shared UI components
    services/    # API and Firebase service wrappers
    hooks/       # Custom React hooks
    theme/       # Colors, typography, spacing
    types/       # TypeScript type definitions
  healthkit/     # Apple HealthKit integration (steps, fitness)
```

---

## Available scripts

| Script | Description |
|---|---|
| `npm start` | Start the Expo dev client bundler |
| `npm run ios` | Build and run on iOS simulator |
| `npm run android` | Build and run on Android emulator |
| `npm run web` | Start the web version |
| `npm run lint` | Run Expo linter |

---

## Tech stack

- [Expo](https://expo.dev) (v55) + [Expo Router](https://expo.github.io/router/docs) — file-based navigation
- [React Native](https://reactnative.dev) (0.83) + [TypeScript](https://www.typescriptlang.org/)
- [Firebase](https://firebase.google.com/) — authentication and backend (`@react-native-firebase/app`, `firebase`)
- [Apple HealthKit](https://developer.apple.com/health-fitness/) — steps and activity data (`react-native-health`)
- [React Native Paper](https://callstack.github.io/react-native-paper/) — UI component library
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) — animations
- [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) — push notifications
- [Expo Calendar](https://docs.expo.dev/versions/latest/sdk/calendar/) — calendar access

