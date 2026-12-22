# IELTS Guide and Practice

Tips and timed practice for all four IELTS papers, for Academic and General Training. It runs in the browser, and as an app on Windows, Mac, Android and iPhone. Everything works offline, and nothing a learner types or records leaves their device.

## Run it on your computer

```
npm install
npm run dev
```

`npm test` checks the marking, the writing check and every question in the content files.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/content` | All tips, texts, questions, answers and model answers. Edit these to change the practice |
| `src/ui` | The screens for each paper |
| `src/lib` | Marking, the writing check, saving and recording |
| `public/audio` | The recordings, made by `scripts/make-audio.py` from the scripts in `src/content` |
| `src-tauri` | The Windows and Mac app |
| `android`, `ios` | The phone apps |
| `downloads` | The installers that the website offers |

If you change a listening script, run `scripts/make-audio.py` again. The instructions are at the top of the file.

## Publish a new version

1. Push to `main`. Vercel updates the website.
2. To update the apps, change `version` in `package.json`, then run **Build the apps** in the Actions tab. It builds and opens each app, and puts the new installers on the website.

The Android build is signed with the key in the repository secrets `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD`. Keep a copy of that key. Without it, an update cannot install over an older version.

## iPhone and iPad

Learners install the website from Safari with **Share, Add to Home Screen**. To publish in the App Store, open `ios/App/App.xcodeproj` in Xcode on a Mac and sign in with a paid Apple Developer account.

## Credits

The voices are [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0). The fonts are Outfit and Atkinson Hyperlegible Next (SIL Open Font License). This is not official IELTS material, and IELTS is a trademark of its owners.

## Brand

The logo is `brand/jansma-logo.png`. `scripts/trace-logo.py` turns it into the outlines in `src/ui/logo-paths.ts`, which the flat logo (`src/ui/Logo.tsx`) and the 3D one (`src/ui/logo3d.ts`) share. After changing `public/icon.svg`, run `scripts/make-icons.mjs`, then `scripts/native-images.py`, then `npx tauri icon app-icons/icon.png` for the Windows and Mac icons.
