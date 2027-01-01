# Offline access on phones

These are design recommendations based on browser documentation. Device testing is still required.

## Install and prepare

- [Chrome on Android](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en) offers **More → Install and create shortcut → Install**. Menu wording varies by version.
- [Chrome on iPhone or iPad](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DiOS&hl=en) uses **Share → Add to Home Screen → Add**. A shortcut can open the default browser. For a standalone app, open the icon while online before travelling. [WebKit documents](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/) that iOS 17.2 copies cookies at installation but leaves browser caches and IndexedDB behind. Set up offline access inside the installed app.

## What should work offline

Serve over HTTPS. Use a [service worker](https://web.dev/learn/pwa/service-workers) to cache the interface, fonts, calculator code and public reference tables. Show **Ready offline** only once the worker controls the page and the complete dataset is available locally. Display the South African tax year, effective dates and last successful check alongside results. If a year is missing, explain that it requires a download. Never silently substitute another year.

Treat local storage as disposable. [Chrome](https://web.dev/articles/persistent-storage) and [WebKit](https://webkit.org/blog/14403/updates-to-storage-policy/) can evict best-effort data under storage pressure. Check storage estimates, handle quota errors and offer a fresh download. For optional saved scenarios, use IndexedDB, request persistence when the user saves and provide export and deletion. Users can still clear data. Keep personal inputs out of shared cache entries and URLs.

## Refresh and recovery

Check for new tables on launch, resume and manual refresh. Treat [Background Sync](https://developer.chrome.com/docs/workbox/modules/workbox-background-sync) as optional on Android and plan for foreground refresh on iOS. The browser controls retry timing. Keep the last complete release until the replacement passes validation. [Worker updates](https://web.dev/articles/service-worker-lifecycle) normally wait for old tabs to close. Offer reload after saving edits.

On both platforms, test cold launch in airplane mode, an interrupted update, cleared storage and a change of tax year. Repeat from the Home Screen and a browser tab.
