# Awasi curriculum tracker app

A native phone app (Android and iOS) for the Batch 99 curriculum tracker. It is not a web view: every screen is a React Native screen, built with Expo, the same setup as the Awasi Quiz Web app (`mobile/` in awasi-quizweb-project), with the same Awasi colours, light and dark.

## Screens

- **Home:** your progress ring, the batch's progress, subjects running now and the timeline.
- **Subjects:** all subjects with search and filters (started, not started).
- **Subject page:** the batch's progress and yours, chapters you can open and close, and a tick for every lesson. Filters: all, taught, not taught yet, not done by me, done by me. One button ticks every taught lesson in a subject or a chapter.
- **My progress:** your name, import from the website, a backup code, day/night/auto, update lessons, and a reset that asks twice.

## Where the lessons come from

`index.html` stays the only place lessons are edited. The app downloads the live page (https://awasi99.github.io/awasi-tracker-page/) and reads it with `src/data/parse.ts`, so a new lesson or a lesson marked as taught shows in the app as soon as the page is published, with no new app release.

The app also ships a copy of the lessons (`src/data/curriculum.json`), so it works offline from the first launch. After editing `index.html`, refresh that copy:

```sh
cd app
npm run curriculum
```

The tests fail if the copy no longer matches `index.html`, so the check on GitHub catches it.

## Ticks and moving progress over

Ticks are saved by the fixed lesson IDs, in the same format as the website (`awasi99-my-progress-v2`), and old v1 ticks are converted the same way the page converts them, including the hepatitis question.

To move progress from the website, press **📱 نقل تقدمي إلى التطبيق** on the page. It shows a code and an "open in the app" link (`awasitracker://import?code=…`). The app can also read a pasted code, a copied code, or the offline copy of the page (`.html`) that the website downloads. The app shows what it found and lets you merge it with your ticks or replace them.

Each tick also keeps the time it changed (`stamps`), so progress can later sync with an Awasi Quiz Web account, with the newest change winning.

## Home screen widgets (Android)

Three widgets, in the Awasi colours (light or dark, following the phone):

- **تقدّمي** (2×2): the student's own ring, with lessons done out of the total.
- **تقدّم الدفعة** (2×2): lessons the batch has been taught (marked taught in `index.html`), with the student's own percent under it.
- **لوحة تقدّم المواد** (4×3, scrolls): every subject with the batch's bar and the student's bar. A row opens that subject.

Add one from the «تقدّمي» tab (the launcher asks to confirm), or by holding the home screen and picking Widgets. They redraw a moment after any tick, and once an hour Android redraws them; that hourly run also downloads the tracker page, so the batch's numbers move even when the app isn't opened.

Code: `src/widgets/` (`summary.ts` works out the numbers, `AwasiWidgets.tsx` draws them, `taskHandler.tsx` runs in the background, `WidgetSync.tsx` redraws after changes). Built with [react-native-android-widget](https://github.com/sAleksovski/react-native-android-widget); the widget list is in `app.json` under its plugin, and `index.ts` registers the background task.

iOS widgets need a WidgetKit extension. The planned route is Expo's `expo-widgets` (SwiftUI layouts written with Expo UI), sharing the numbers through an App Group, built with EAS on an Apple Developer account.

## Running and checking

```sh
cd app
npm install
npm run typecheck
npm test          # logic, transfer codes, lesson data and screen tests
npx expo start    # then open in Expo Go or a development build
```

## Android APK

The **Tracker app** workflow (`.github/workflows/tracker-app.yml`) runs on every pull request and push to `main` that touches the app or `index.html`. It runs the checks, then builds an APK and attaches it to the run under **Artifacts** (`awasi-tracker-android-apk`). That APK is signed with the debug key, so it is for installing on phones to test, not for the Play Store.

For the Play Store, build an app bundle with EAS (`eas build -p android --profile production`), which needs a free Expo account and a Google Play developer account (one-time fee).

## iOS

The code is the same for iOS and already bundles for it. To put it on iPhones you need:

- an Apple Developer account (99 USD a year), for TestFlight and the App Store;
- either EAS Build (`eas build -p ios`, with a free Expo account, no Mac needed) or a Mac with Xcode (`npx expo run:ios`).

## App details

- Name: Awasi Tracker
- Android package and iOS bundle ID: `com.awasi99.tracker`
- Link scheme: `awasitracker://`
- The layout is right-to-left by hand (native RTL is switched off), so it looks the same whatever language the phone is set to.
